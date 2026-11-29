import { useEffect, useRef, useState } from 'react'

// Full songs via the official YouTube embeds from each artist's channel (free and legal).
// `start` is in seconds; São Paulo starts at 1:55.
const TRACKS = [
  { title: 'São Paulo', artist: 'The Weeknd & Anitta', id: 'AQ5NlI-SJR0', start: 115, note: 'from 1:55' },
  { title: 'Billie Bossa Nova', artist: 'Billie Eilish', id: '4tZ969oc-yI', start: 0, note: 'lyric video' },
  { title: 'Just Keep Watching', artist: 'Tate McRae · F1 The Movie', id: 'dpvQqmX6SUI', start: 0, note: 'official video' },
]

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** Lets the welcome pop-up and the now-playing chip talk to the player section. */
const bus = new EventTarget()
const send = (type, detail) => bus.dispatchEvent(new CustomEvent(type, { detail }))

/** Loads the YouTube IFrame API once, only when the visitor first presses play. */
function loadYouTube() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  return new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve(window.YT)
    }
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(s)
    }
  })
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  )
}

export default function PitPlaylist() {
  const mount = useRef(null)
  const player = useRef(null)
  const [index, setIndex] = useState(0)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  // YouTube only starts a video that is on screen, so when the section is scrolled away
  // the player pops into the corner briefly, then slides back once the song is playing.
  const [docked, setDocked] = useState(false)
  const screen = useRef(null)
  const undockTimer = useRef(0)

  const dockIfHidden = () => {
    const r = screen.current?.getBoundingClientRect()
    if (r && (r.bottom < 0 || r.top > window.innerHeight)) setDocked(true)
  }

  const indexRef = useRef(index)
  useEffect(() => {
    indexRef.current = index
  }, [index])

  const play = async (i) => {
    setIndex(i)
    setStarted(true)
    dockIfHidden()
    const t = TRACKS[i]
    if (player.current?.loadVideoById) {
      player.current.loadVideoById({ videoId: t.id, startSeconds: t.start })
      return
    }
    const YT = await loadYouTube()
    player.current = new YT.Player(mount.current, {
      host: 'https://www.youtube-nocookie.com',
      videoId: t.id,
      playerVars: { autoplay: 1, start: t.start, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) {
            setPlaying(true)
            clearTimeout(undockTimer.current)
            undockTimer.current = setTimeout(() => setDocked(false), 2500)
          }
          if (e.data === YT.PlayerState.PAUSED) setPlaying(false)
          if (e.data === YT.PlayerState.ENDED) {
            const next = (indexRef.current + 1) % TRACKS.length
            setIndex(next)
            const n = TRACKS[next]
            e.target.loadVideoById({ videoId: n.id, startSeconds: n.start })
          }
        },
      },
    })
  }

  // remote control from the pop-up / chip
  const playRef = useRef(play)
  playRef.current = play
  useEffect(() => {
    const onPlay = () => playRef.current(indexRef.current)
    const onToggle = () => {
      const p = player.current
      if (!p?.getPlayerState) return playRef.current(indexRef.current)
      if (p.getPlayerState() === 1) p.pauseVideo()
      else {
        dockIfHidden()
        p.playVideo()
      }
    }
    const onNext = () => playRef.current((indexRef.current + 1) % TRACKS.length)
    bus.addEventListener('play', onPlay)
    bus.addEventListener('toggle', onToggle)
    bus.addEventListener('next', onNext)
    return () => {
      bus.removeEventListener('play', onPlay)
      bus.removeEventListener('toggle', onToggle)
      bus.removeEventListener('next', onNext)
    }
  }, [])

  // broadcast what's playing
  useEffect(() => {
    send('state', { started, playing, ...TRACKS[index] })
  }, [started, playing, index])

  const current = TRACKS[index]

  return (
    <div className={`playlist ${playing ? 'is-playing' : ''}`}>
      <div className={`playlist__screen ${docked ? 'is-docked' : ''}`} ref={screen}>
        <div className="playlist__frame">
          <div ref={mount} />
        </div>
        {!started && (
          <button type="button" className="playlist__cover" onClick={() => play(index)}>
            <img src={thumb(current.id)} alt="" />
            <span className="playlist__play">
              <PlayIcon />
            </span>
            <span className="playlist__label">
              Play “{current.title}” {current.start ? `from ${current.note.replace('from ', '')}` : ''}
            </span>
          </button>
        )}
      </div>

      {docked && !playing && (
        <button type="button" className="dock-hint" onClick={() => setDocked(false)}>
          Tap ▶ on the video to start the music <span aria-label="Close">✕</span>
        </button>
      )}

      <ol className="playlist__list">
        {TRACKS.map((t, i) => (
          <li key={t.id}>
            <button type="button" className={i === index ? 'is-on' : ''} onClick={() => play(i)}>
              <span className="playlist__n">{String(i + 1).padStart(2, '0')}</span>
              <img src={thumb(t.id)} alt="" />
              <span className="playlist__meta">
                <b>{t.title}</b>
                <span>{t.artist}</span>
              </span>
              {i === index && playing ? (
                <span className="playlist__eq" aria-label="Now playing">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span className="playlist__note">{t.note}</span>
              )}
            </button>
          </li>
        ))}
        <li className="playlist__credit">Official videos from each artist&apos;s YouTube channel.</li>
      </ol>
    </div>
  )
}

const ASKED_KEY = 'car-music-asked'

/** Welcome pop-up on first visit + a small now-playing chip once music starts. */
export function MusicPrompt() {
  const [ask, setAsk] = useState(false)
  const [state, setState] = useState({ started: false, playing: false })

  useEffect(() => {
    let asked = false
    try {
      asked = sessionStorage.getItem(ASKED_KEY) === '1'
    } catch {
      /* private mode */
    }
    if (asked) return
    const t = setTimeout(() => setAsk(true), 1200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const onState = (e) => setState(e.detail)
    bus.addEventListener('state', onState)
    return () => bus.removeEventListener('state', onState)
  }, [])

  const answer = (yes) => {
    try {
      sessionStorage.setItem(ASKED_KEY, '1')
    } catch {
      /* private mode */
    }
    setAsk(false)
    if (yes) send('play')
  }

  const goToPlayer = () => document.getElementById('playlist')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <>
      {ask && (
        <div className="prompt" role="dialog" aria-modal="true" aria-labelledby="prompt-title">
          <div className="prompt__card">
            <div className="prompt__discs" aria-hidden="true">
              {TRACKS.map((t) => (
                <img key={t.id} src={thumb(t.id)} alt="" />
              ))}
            </div>
            <span className="prompt__k">Car&apos;s pit playlist</span>
            <h2 id="prompt-title">Music while you browse?</h2>
            <p>São Paulo (from 1:55), Billie Bossa Nova and Just Keep Watching. Full songs from the artists&apos; official YouTube channels.</p>
            <div className="prompt__actions">
              <button type="button" className="btn btn--red" onClick={() => answer(true)}>
                ▶ Play music
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => answer(false)}>
                No thanks
              </button>
            </div>
          </div>
        </div>
      )}

      {state.started && (
        <div className={`np ${state.playing ? 'is-playing' : ''}`}>
          <button type="button" className="np__main" onClick={goToPlayer} aria-label="Show the player">
            <span className="playlist__eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="np__text">
              <b>{state.title}</b>
              <span>{state.artist}</span>
            </span>
          </button>
          <button type="button" className="np__btn" onClick={() => send('toggle')} aria-label={state.playing ? 'Pause' : 'Play'}>
            {state.playing ? '❚❚' : '▶'}
          </button>
          <button type="button" className="np__btn" onClick={() => send('next')} aria-label="Next song">
            ⏭
          </button>
        </div>
      )}
    </>
  )
}

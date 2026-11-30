import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import {
  LAYERS,
  apps,
  builds,
  education,
  experience,
  gaung,
  languages,
  lazulab,
  licence,
  marquee,
  moreProjects,
  organizations,
  profile,
  setup,
  timing,
} from './data'
import { Logo, iconTitle } from './Logos'
import ProjectArt from './ProjectArt'
import FlyBy from './FlyBy'
import PitPlaylist, { MusicPrompt } from './PitPlaylist'

const CarScene = lazy(() => import('./CarScene'))
const BenchScene = lazy(() => import('./BenchScene'))

const NAV = [
  ['profile', 'Profile'],
  ['setup', 'Setup'],
  ['garage', 'Garage'],
  ['builds', 'Builds'],
  ['lazulab', 'Lazulab'],
  ['experience', 'Experience'],
  ['licence', 'Certifications'],
  ['playlist', 'Playlist'],
  ['contact', 'Contact'],
]

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** [ref, seenOnce, visibleNow] — used to mount and pause the 3D bench. */
function useInView(rootMargin = '200px') {
  const ref = useRef(null)
  const [state, setState] = useState({ seen: false, visible: false })
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => setState((s) => ({ seen: s.seen || e.isIntersecting, visible: e.isIntersecting })),
      { rootMargin },
    )
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [rootMargin])
  return [ref, state.seen, state.visible]
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */

function SectionHead({ n, kicker, title, children, light }) {
  return (
    <header className={`sec-head reveal ${light ? 'sec-head--light' : ''}`}>
      <p className="kicker">
        <span className="kicker__n">{n}</span>
        {kicker}
      </p>
      <h2>{title}</h2>
      {children && <p className="sec-head__lede">{children}</p>}
    </header>
  )
}

function LogoChip({ id, size = 22 }) {
  return (
    <span className="logo-chip" title={iconTitle(id)}>
      <Logo id={id} size={size} />
      <span>{iconTitle(id)}</span>
    </span>
  )
}

/** Which layers of the system a project touched, shown like sector bars. */
function Sectors({ layers }) {
  return (
    <div className="sectors" aria-label={`Layers: ${layers.join(', ')}`}>
      {LAYERS.map((l) => (
        <span key={l} className={`sectors__s ${layers.includes(l) ? 'is-on' : ''}`}>
          <i />
          {l}
        </span>
      ))}
    </div>
  )
}

function Stripes({ className = '' }) {
  return (
    <span className={`stripes ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Nav                                                                */
/* ------------------------------------------------------------------ */

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <nav className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a href="#top" className="nav__mark" aria-label="Back to top">
        <span className="nav__bar" />
        <b>{profile.code}</b>
        <em>#{profile.number}</em>
      </a>
      <ul className="nav__links">
        {NAV.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`}>{label}</a>
          </li>
        ))}
      </ul>
      <a className="btn btn--red btn--small" href={profile.cv} download>
        Download CV
      </a>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

const SECTOR_TIMES = ['28.412', '31.077', '24.905']

/** Speedometer that accelerates as you scroll through the intro. */
function TelemetryHUD({ progress }) {
  const [t, setT] = useState(0)
  useEffect(() => {
    let raf
    let last = 0
    const loop = (now) => {
      if (now - last > 70) {
        setT(now / 1000)
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  const p = progress.current
  const jitter = Math.sin(t * 7) * 2 + Math.sin(t * 2.3) * 3
  const speed = Math.max(0, Math.round(72 + p * 268 + jitter))
  const gear = Math.min(8, 1 + Math.floor(p * 8))
  const throttle = Math.min(1, 0.35 + p * 0.75 + Math.sin(t * 3) * 0.05)
  const sector = Math.min(3, Math.floor(p * 3.2))
  return (
    <div className="hud" aria-hidden="true">
      <div className="hud__top">
        <span className="hud__live">
          <i /> LIVE
        </span>
        <span>
          {profile.code} · #{profile.number}
        </span>
      </div>
      <div className="hud__speed">
        <b>{speed}</b>
        <span>km/h</span>
        <em>{gear}</em>
      </div>
      <div className="hud__bars">
        <label>
          THR <span style={{ '--v': throttle }} className="hud__bar hud__bar--thr" />
        </label>
        <label>
          DRS <span style={{ '--v': p > 0.5 ? 1 : 0 }} className="hud__bar hud__bar--drs" />
        </label>
      </div>
      <div className="hud__sectors">
        {SECTOR_TIMES.map((s, i) => (
          <span key={s} className={i < sector ? (i === 1 ? 'is-pb' : 'is-done') : i === sector ? 'is-now' : ''}>
            S{i + 1} <b>{i < sector ? s : '—'}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

/* Title cards shown in turn while the camera moves around the car. [from, to] in scroll progress. */
const CARDS = [
  [0.16, 0.38],
  [0.4, 0.62],
  [0.64, 0.86],
]

function cardOpacity(p, [a, b]) {
  const fade = 0.05
  if (p < a || p > b) return 0
  return Math.min(1, (p - a) / fade, (b - p) / fade)
}

function Intro() {
  const wrap = useRef(null)
  const progress = useRef(0)
  const opening = useRef(null)
  const cards = useRef([])
  const stage = useRef(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = wrap.current
      if (!el) return
      const total = el.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, total)))
      progress.current = p
      stage.current.style.setProperty('--p', p.toFixed(4))
      const o = 1 - Math.min(1, Math.max(0, (p - 0.04) / 0.1))
      opening.current.style.opacity = o
      opening.current.style.transform = `translateY(${(1 - o) * -40}px)`
      opening.current.style.pointerEvents = o < 0.2 ? 'none' : ''
      cards.current.forEach((c, i) => {
        const v = cardOpacity(p, CARDS[i])
        c.style.opacity = v
        c.style.transform = `translateX(${(1 - v) * (i % 2 ? 60 : -60)}px)`
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="intro" id="top" ref={wrap}>
      <div className="intro__stage" ref={stage}>
        <Stripes className="stripes--hero" />
        <div className="intro__canvas">
          <Suspense fallback={<div className="scene-loading">Warming up the tyres…</div>}>
            <CarScene progress={progress} />
          </Suspense>
        </div>
        <div className="streaks" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <i key={i} style={{ '--y': `${(i * 37) % 100}%`, '--d': `${(i * 0.13) % 0.9}s` }} />
          ))}
        </div>

        <div className="intro__opening" ref={opening}>
          <p className="status">
            <span className="led" /> Open to work · Full-stack · Front-end · IoT · AI
          </p>
          <h1>
            <span className="hero__first">Cartika</span>
            <span className="hero__last">Sabrina</span>
          </h1>
          <p className="hero__role">
            <span>
              Full-Stack Developer <i /> Front-end at heart
            </span>
            <span>
              IoT <i /> AI &amp; automation
            </span>
          </p>
          <p className="hero__tag">
            Hardware that <span className="red">senses</span>.<br />
            Software that <span className="red">decides</span>.
          </p>
          <p className="hero__lede">
            I started on the front end and now build full stack: React + TypeScript interfaces, the APIs and
            databases behind them, and the ESP32 and Raspberry Pi hardware that feeds them data. Currently learning
            IT governance.
          </p>
          <div className="hero__cta">
            <a className="btn btn--red" href="#builds">
              See my builds
            </a>
            <a className="btn btn--ghost" href={`mailto:${profile.email}`}>
              Get in touch
            </a>
          </div>
        </div>

        <div className="title-card title-card--left" ref={(el) => (cards.current[0] = el)}>
          <span className="title-card__k">Sector 1 · Hardware</span>
          <h2>
            Hardware that <span className="red">senses</span>.
          </h2>
          <p>ESP32-S3 firmware, six calibrated sensors, custom PCBs routed in Eagle.</p>
        </div>
        <div className="title-card title-card--right" ref={(el) => (cards.current[1] = el)}>
          <span className="title-card__k">Sector 2 · Software</span>
          <h2>
            Software that <span className="red">decides</span>.
          </h2>
          <p>React + TypeScript dashboards and face recognition that turn raw data into action.</p>
        </div>
        <div className="title-card title-card--left title-card--driver" ref={(el) => (cards.current[2] = el)}>
          <span className="title-card__no">{profile.number}</span>
          <div>
            <span className="title-card__k">Sector 3 · Driver</span>
            <h2>
              Cartika <b>Sabrina</b>
            </h2>
            <p>
              {profile.code} · IPB University · Jakarta
            </p>
          </div>
        </div>

        <TelemetryHUD progress={progress} />
        <div className="lap" aria-hidden="true">
          <span>Scroll to drive</span>
          <i />
          <span>Lap 1 / 1</span>
        </div>
      </div>
    </section>
  )
}

function Hero() {
  return (
    <>
      <Intro />
      <section className="grid-row">
        <ol className="tower">
          {timing.map((r) => (
            <li key={r.label} className={r.best ? 'is-best' : ''}>
              <span className="tower__pos">{r.pos}</span>
              <span className="tower__label">{r.label}</span>
              <b className="tower__value">{r.value}</b>
              <span className="tower__note">{r.note}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

function Marquee() {
  const row = [...marquee, ...marquee]
  return (
    <div className="marquee" aria-label="Tools I use">
      <div className="marquee__track">
        {row.map((id, i) => (
          <span className="marquee__item" key={`${id}-${i}`} aria-hidden={i >= marquee.length}>
            <Logo id={id} size={26} />
            {iconTitle(id)}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function Profile() {
  return (
    <section className="section profile" id="profile">
      <div className="profile__photos reveal">
        <figure className="profile__main">
          <img src="/photos/graduation-portrait.jpg" alt="Cartika at her IPB University graduation" />
        </figure>
        <figure className="profile__inset">
          <img src="/photos/film.jpg" alt="Film-style portrait of Cartika" />
        </figure>
        <div className="driver-card">
          <span className="driver-card__no">{profile.number}</span>
          <div>
            <b>{profile.code}</b>
            <span>Team Lazulab · Jakarta</span>
          </div>
        </div>
      </div>

      <div className="profile__text">
        <SectionHead n="01" kicker="Driver profile" title="An engineer who can hold what she builds." />
        <div className="reveal">
          <p>
            I&apos;m a developer from Computer Engineering Technology at IPB University, and I still write code every
            day. I started on the front end: 15 months as an Application Development Intern at PT Permodalan Nasional
            Madani, shipping React and Vue features to real users through Sprint Planning and UAT. Today I&apos;m Director of Operations at PT Lazulab Teknologi Digital, and lately I build
            full stack, from the database and API up to the interface.
          </p>
          <p>
            Before that I wired ESP32 sensor rigs for water management at PT Toyo Sensing Indonesia. I love the moment
            a reading travels from a probe in a river, through firmware I wrote, onto a screen I designed. Knowing
            every layer makes me faster at fixing the one that is broken. Right now I&apos;m also learning IT
            governance, so the systems I build are easier to secure, audit and run.
          </p>
          <dl className="spec">
            <div>
              <dt>Base</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Languages</dt>
              <dd>Indonesian · English (IELTS 6.0) · Mandarin (HSK 3 in progress)</dd>
            </div>
            <div>
              <dt>Now learning</dt>
              <dd>IT governance</dd>
            </div>
            <div>
              <dt>Looking for</dt>
              <dd>Full-Stack Developer · Front-end Developer · IoT Engineer</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

function Setup() {
  const groups = [setup.hardware, setup.software, setup.ai, setup.delivery]
  return (
    <section className="section" id="setup">
      <SectionHead n="02" kicker="Car setup" title="Tuned for both sides of the pit wall.">
        Hardware that collects the data, software that makes sense of it, AI and automation that speed it up, and the
        process that ships it.
      </SectionHead>
      <div className="setup">
        {groups.map((g, i) => (
          <article key={g.title} className="setup__card reveal" style={{ transitionDelay: `${i * 80}ms` }}>
            <h3>
              <span className="setup__idx">{String(i + 1).padStart(2, '0')}</span>
              {g.title}
            </h3>
            <div className="setup__logos">
              {g.logos.map((id) => (
                <LogoChip key={id} id={id} />
              ))}
            </div>
            <ul className="setup__extra">
              {g.extra.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

function Garage() {
  const [ref, seen, visible] = useInView('300px')
  const [part, setPart] = useState(null)
  const onActive = useCallback((p) => setPart(p), [])
  return (
    <section className="section garage" id="garage">
      <SectionHead n="03" kicker="The garage" title="Every board on this bench is one I have programmed.">
        ESP32-S3, Arduino Uno, Raspberry Pi and an ultrasonic sensor, wired to the screen. Hover or tap a board to see
        where I used it.
      </SectionHead>
      <div className="garage__stage reveal" ref={ref}>
        {seen && (
          <Suspense fallback={<div className="scene-loading">Powering the bench…</div>}>
            <BenchScene onActive={onActive} active={visible} />
          </Suspense>
        )}
        <p className="stage-hint">{part ? <span className="red">● {part}</span> : 'Drag to rotate · hover or tap a board'}</p>
      </div>
    </section>
  )
}

function Builds() {
  return (
    <section className="section" id="builds">
      <SectionHead n="04" kicker="Race results" title="Built, deployed, and running outside a lab.">
        Each build shows the layers of the system I worked on, from the PCB up to the screen.
      </SectionHead>
      <div className="builds">
        {builds.map((b, i) => (
          <article key={b.id} className={`build reveal ${i % 2 ? 'build--flip' : ''}`}>
            <figure className="build__photo">
              <img src={b.photo} alt={b.title} loading="lazy" />
              <span className="build__pos">P{i + 1}</span>
              {b.inset && <img className="build__inset" src={b.inset} alt={`${b.title} hardware`} loading="lazy" />}
            </figure>
            <div className="build__body">
              <p className="build__kicker">
                {b.kicker}
                {b.date && <span> · {b.date}</span>}
              </p>
              <h3>{b.title}</h3>
              <p className="build__summary">{b.summary}</p>
              <ul className="build__points">
                {b.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <Sectors layers={b.layers} />
              <div className="build__logos">
                {b.logos.map((id) => (
                  <LogoChip key={id} id={id} size={18} />
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="pitlane">
        <p className="kicker kicker--plain">More from the pit lane</p>
        <div className="pitlane__grid">
          {moreProjects.map((m) => (
            <article key={m.title} className="pit reveal">
              <div className="pit__img">
                <img src={m.img} alt={m.title} loading="lazy" />
              </div>
              <div className="pit__body">
                <span className="pit__tag">{m.tag}</span>
                <h4>{m.title}</h4>
                <p>{m.desc}</p>
                {m.href ? (
                  <a className="pit__link" href={m.href} target="_blank" rel="noopener">
                    {m.linkLabel ?? 'Read more'} ↗
                  </a>
                ) : null}
                <span className="pit__date">{m.date}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Lazulab() {
  const [shot, setShot] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setShot((s) => (s + 1) % gaung.shots.length), 3800)
    return () => clearInterval(id)
  }, [])
  return (
    <section className="section constructor" id="lazulab">
      <SectionHead n="05" kicker="Constructor" title="Lazulab and Gaung: products I build and run." />

      <div className="lazulab reveal">
        <div className="lazulab__brand">
          <img src="/brand/lazulab-mark.png" alt="" className="lazulab__mark" />
          <div>
            <img src="/brand/lazulab-wordmark.png" alt="Lazulab" className="lazulab__word" />
            <span className="lazulab__tag">{lazulab.tagline}</span>
            <span className="lazulab__role">
              {lazulab.role} · {lazulab.company}
            </span>
          </div>
        </div>
        <p className="lazulab__blurb">{lazulab.blurb}</p>
        <ul className="lazulab__facts">
          {lazulab.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <a className="text-link" href={lazulab.url} target="_blank" rel="noreferrer">
          lazulab.com ↗
        </a>
      </div>

      <div className="gaung reveal">
        <div className="gaung__intro">
          <div className="gaung__brand">
            <img src="/brand/gaung-icon.svg" alt="" />
            <div>
              <b>gaung</b>
              <span>by Lazulab · SaaS</span>
            </div>
          </div>
          <h3>{gaung.tagline}</h3>
          <p>{gaung.blurb}</p>
          <div className="gaung__stack">
            {gaung.stack.map((id) => (
              <LogoChip key={id} id={id} size={18} />
            ))}
          </div>
          <a className="btn btn--dark btn--small" href={gaung.url} target="_blank" rel="noreferrer">
            Visit gaung.lazulab.com ↗
          </a>
        </div>
        <div className="gaung__screen">
          <div className="device">
            <div className="device__bar">
              <i />
              <i />
              <i />
              <span>gaung.lazulab.com</span>
            </div>
            <div className="device__view">
              {gaung.shots.map((s, i) => (
                <img
                  key={s.src}
                  src={s.src}
                  alt={`Gaung ${s.label} screen`}
                  className={i === shot ? 'is-on' : ''}
                  loading="lazy"
                />
              ))}
            </div>
          </div>
          <div className="gaung__tabs" role="tablist">
            {gaung.shots.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === shot}
                className={i === shot ? 'is-on' : ''}
                onClick={() => setShot(i)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="gaung__features">
          {gaung.features.map(([t, d]) => (
            <li key={t}>
              <b>{t}</b>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lazulab-work">
        <p className="kicker kicker--plain">More Lazulab work I coded</p>
        <div className="lazulab-work__grid">
          {lazulab.work.map((w) => (
            <article key={w.name} className="work reveal">
              <div className="work__img">
                <img src={w.img} alt={w.name} loading="lazy" />
              </div>
              <span className="work__type">{w.type}</span>
              <h4>{w.name}</h4>
              <p>{w.stack.join(' · ')}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Apps() {
  return (
    <section className="section" id="apps">
      <SectionHead n="06" kicker="Enterprise software" title="Systems people use at work, every day.">
        Internal platforms at PT PNM and beyond, built with React, Vue and TypeScript.
      </SectionHead>
      <div className="apps">
        {apps.map((a) => (
          <article key={a.title} className="app reveal">
            <ProjectArt kind={a.art} />
            <div className="app__body">
              <div className="app__meta">
                <span>{a.org}</span>
                <span className="app__logos">
                  {a.logos.map((id) => (
                    <Logo key={id} id={id} size={18} />
                  ))}
                </span>
              </div>
              <h3>
                {a.title} <span>{a.full}</span>
              </h3>
              <p>{a.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section className="section" id="experience">
      <SectionHead n="07" kicker="Teams" title="Where I learned to race." />
      <ol className="teams">
        {experience.map((e) => (
          <li key={e.org} className="team reveal">
            <div className="team__text">
              <div className="team__top">
                {e.logo && <img src={e.logo} alt="" className="team__logo" />}
                <span className={`team__date ${e.current ? 'team__date--now' : ''}`}>
                  {e.current && <i className="led" />}
                  {e.date}
                </span>
              </div>
              <h3>{e.role}</h3>
              <p className="team__org">{e.org}</p>
              <ul>
                {e.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="team__photos">
              {e.photos.map((p) => (
                <img key={p} src={p} alt={e.org} loading="lazy" />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Licence() {
  const f = licence.featured
  return (
    <section className="section" id="licence">
      <SectionHead n="08" kicker="Super licence" title="Certified to race.">
        A national competence certificate for hardware, plus courses in machine learning, networking security and
        software from Dicoding and Cisco.
      </SectionHead>
      <div className="licence">
        <article className="licence__hero reveal">
          <img src={f.logo} alt="BNSP" className="licence__logo licence__logo--big" />
          <div>
            <span className="licence__note">{f.note}</span>
            <h3>{f.title}</h3>
            <p>{f.by}</p>
            <div className="licence__meta">
              <span>Valid {f.date}</span>
              <span>ID {f.id}</span>
            </div>
          </div>
        </article>
        <div className="licence__grid">
          {licence.items.map((c) => (
            <article key={c.title} className="cert reveal">
              <img src={c.logo} alt={c.by} className="licence__logo" />
              <div className="cert__body">
                <b>{c.title}</b>
                <span>
                  {c.by}
                  {c.date && ` · ${c.date}`}
                </span>
              </div>
              {c.url ? (
                <a className="cert__verify" href={c.url} target="_blank" rel="noreferrer" aria-label={`Verify ${c.title}`}>
                  Verify ↗
                </a>
              ) : (
                <span className="cert__verify cert__verify--muted">Completed</span>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Credentials() {
  return (
    <section className="section" id="credentials">
      <SectionHead n="09" kicker="Paddock pass" title="Education, languages and teams." />
      <div className="creds">
        <div className="reveal">
          <h3 className="creds__h">Education</h3>
          {education.map((e) => (
            <div key={e.school} className={`cred ${e.logo ? 'cred--logo' : ''}`}>
              {e.logo && <img src={e.logo} alt="" className="cred__logo" />}
              <div>
                <span className="cred__date">{e.date}</span>
                <b>{e.degree}</b>
                <span>{e.school}</span>
                <small>{e.note}</small>
              </div>
            </div>
          ))}
        </div>
        <div className="reveal">
          <h3 className="creds__h">Languages</h3>
          {languages.map((c) => (
            <div key={c.title} className="cred">
              <b>{c.title}</b>
              <small>{c.by}</small>
            </div>
          ))}
        </div>
        <div className="reveal">
          <h3 className="creds__h">Organizations</h3>
          {organizations.map((o) => (
            <div key={o.name} className="cred">
              <span className="cred__date">{o.date}</span>
              <b>{o.name}</b>
              <small>{o.role}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Playlist() {
  return (
    <section className="section" id="playlist">
      <SectionHead n="10" kicker="Off track" title="Car&apos;s pit playlist.">
        What&apos;s on while I code. Press play and keep scrolling, the music keeps going.
      </SectionHead>
      <div className="reveal">
        <PitPlaylist />
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact" id="contact">
      <Stripes className="stripes--contact" />
      <div className="contact__inner reveal">
        <div className="lights" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="lights__pod" style={{ '--i': i }}>
              <i />
              <i />
            </span>
          ))}
        </div>
        <p className="kicker kicker--light">
          <span className="kicker__n">11</span>Lights out
        </p>
        <h2>
          Need someone who can debug the sensor <em>and</em> the API?
        </h2>
        <p className="contact__lede">
          I&apos;m looking for full-time roles in software engineering, IoT or embedded systems. Jakarta-based, open
          to hybrid and remote.
        </p>
        <div className="contact__links">
          <a className="btn btn--white" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <a className="btn btn--outline-light" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a className="btn btn--outline-light" href={profile.github} target="_blank" rel="noreferrer">
            <Logo id="github" size={16} mono /> GitHub ↗
          </a>
          <a className="btn btn--outline-light" href={`https://wa.me/${profile.phone}`} target="_blank" rel="noreferrer">
            WhatsApp {profile.phoneLabel}
          </a>
          <a className="btn btn--outline-light" href={profile.cv} download>
            Download CV
          </a>
        </div>
      </div>
      <footer className="footer">
        <span>
          © 2026 {profile.name} ·{' '}
          <a href={profile.github} target="_blank" rel="noreferrer">
            github.com/cartika2004
          </a>
        </span>
        <span>Built with React 19 · Vite · Three.js · React Three Fiber</span>
      </footer>
    </section>
  )
}

export default function App() {
  useReveal()
  return (
    <>
      <Nav />
      <FlyBy />
      <MusicPrompt />
      <main>
        <Hero />
        <Marquee />
        <Profile />
        <Setup />
        <Garage />
        <Builds />
        <Lazulab />
        <Apps />
        <Experience />
        <Licence />
        <Credentials />
        <Playlist />
        <Contact />
      </main>
    </>
  )
}

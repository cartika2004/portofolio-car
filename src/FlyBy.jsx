import { useEffect, useRef, useState } from 'react'

// 2026 grid (FIA entry list): team colours + car numbers. Colours only, no team logos.
const TEAMS = [
  { team: 'McLaren', cars: [1, 81], body: '#FF8000', shade: '#d96c00', wing: '#1d1d22', stripe: '#2b2b33', num: '#111111' },
  { team: 'Mercedes', cars: [63, 12], body: '#1c1c20', shade: '#0b0b0e', wing: '#00D7B6', stripe: '#c0c4c8', num: '#ffffff' },
  { team: 'Red Bull', cars: [3, 6], body: '#1E2A5A', shade: '#141d42', wing: '#E21B4D', stripe: '#FFC906', num: '#ffffff' },
  { team: 'Ferrari', cars: [16, 44], body: '#E8002D', shade: '#b30022', wing: '#1a1a1a', stripe: '#ffffff', num: '#ffffff' },
  { team: 'Williams', cars: [23, 55], body: '#1868DB', shade: '#0f4fb0', wing: '#041E42', stripe: '#ffffff', num: '#ffffff' },
  { team: 'Racing Bulls', cars: [30, 41], body: '#f4f4f6', shade: '#d6d8e2', wing: '#1634CB', stripe: '#E8002D', num: '#1634CB' },
  { team: 'Aston Martin', cars: [14, 18], body: '#00665E', shade: '#004a44', wing: '#CEDC00', stripe: '#CEDC00', num: '#ffffff' },
  { team: 'Haas', cars: [31, 87], body: '#f2f2f2', shade: '#d4d4d4', wing: '#E6002B', stripe: '#1a1a1a', num: '#E6002B' },
  { team: 'Audi', cars: [27, 5], body: '#9EA3A8', shade: '#7a7f84', wing: '#1a1a1a', stripe: '#F50537', num: '#F50537' },
  { team: 'Alpine', cars: [10, 43], body: '#0093CC', shade: '#0074a3', wing: '#FF87BC', stripe: '#FF87BC', num: '#ffffff' },
  { team: 'Cadillac', cars: [11, 77], body: '#141414', shade: '#000000', wing: '#f2f2f2', stripe: '#f2f2f2', num: '#ffffff' },
]

const DRIVERS = {
  12: 'Antonelli',
  63: 'Russell',
  81: 'Piastri',
  3: 'Verstappen',
  1: 'Norris',
  44: 'Hamilton',
  16: 'Leclerc',
  6: 'Hadjar',
  87: 'Bearman',
  31: 'Ocon',
}

// Cartika's picks: the top-8 finishers she follows plus both Haas cars.
// Ordered so no team appears twice in a row (also across the loop back to the start).
const ORDER = [12, 87, 81, 3, 44, 63, 31, 1, 16, 6]
const GRID = ORDER.map((n) => {
  const t = TEAMS.find((x) => x.cars.includes(n))
  return { ...t, n, driver: DRIVERS[n] }
})

/** Top-down F1 car (nose pointing right), painted with a team livery. */
function TopDownCar({ l, uid }) {
  const grad = `fb-body-${uid}`
  return (
    <svg className="flyby__svg" viewBox="0 0 300 120" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l.body} />
          <stop offset="1" stopColor={l.shade} />
        </linearGradient>
      </defs>
      {/* tyres */}
      <rect x="40" y="4" width="46" height="24" rx="7" fill="#17171c" />
      <rect x="40" y="92" width="46" height="24" rx="7" fill="#17171c" />
      <rect x="203" y="10" width="36" height="20" rx="6" fill="#17171c" />
      <rect x="203" y="90" width="36" height="20" rx="6" fill="#17171c" />
      {/* suspension */}
      <path d="M86 16 L120 44 M86 104 L120 76 M203 20 L178 48 M203 100 L178 72" stroke="#2a2a31" strokeWidth="3" />
      {/* floor */}
      <path d="M52 38 L190 46 L190 74 L52 82 Z" fill="#202027" />
      {/* sidepods + body */}
      <path d="M95 34 Q140 24 178 40 L178 80 Q140 96 95 86 Z" fill={`url(#${grad})`} stroke="rgba(0,0,0,0.12)" />
      <path
        d="M36 48 L118 42 Q150 34 182 46 L262 55 Q292 60 262 65 L182 74 Q150 86 118 78 L36 72 Z"
        fill={`url(#${grad})`}
        stroke="rgba(0,0,0,0.14)"
      />
      {/* livery stripe + number */}
      <path d="M60 58 L250 58 L250 62 L60 62 Z" fill={l.stripe} />
      <text x="80" y="55" fill={l.num} fontSize="17" fontWeight="900" fontStyle="italic" fontFamily="Titillium Web, sans-serif">
        {l.n}
      </text>
      {/* cockpit, halo, helmet */}
      <ellipse cx="160" cy="60" rx="20" ry="10" fill="#15151e" />
      <circle cx="156" cy="60" r="7" fill={l.stripe} />
      <path d="M140 52 Q170 46 182 60 Q170 74 140 68" fill="none" stroke="#15151e" strokeWidth="3" />
      {/* wings */}
      <rect x="8" y="14" width="24" height="92" rx="4" fill={l.wing} />
      <rect x="8" y="14" width="24" height="8" rx="3" fill="#15151e" />
      <rect x="8" y="98" width="24" height="8" rx="3" fill="#15151e" />
      <rect x="268" y="10" width="18" height="100" rx="4" fill={l.wing} />
      <path d="M262 56 L292 58 L292 62 L262 64 Z" fill={l.wing} />
    </svg>
  )
}

/** Small seeded random so a given pass always takes the same route (scrolling back looks right). */
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Each pass cuts across one corner of the screen (random corner, random angle),
 * entering on one side and leaving on the neighbouring side, so the middle stays clear.
 */
function route(lap, W, H) {
  const r = rng(lap * 2654435761 + 97)
  const m = 0.12 // start/finish just off screen
  // corners take turns (with a random skip) so passes come from all four sides
  const corner = (lap + (r() < 0.5 ? 0 : 2)) % 4 // 0 TL, 1 TR, 2 BR, 3 BL
  const fx = (0.3 + r() * 0.25) * W // how far along the top/bottom edge
  const fy = (0.35 + r() * 0.3) * H // how far along the left/right edge
  const left = corner === 0 || corner === 3
  const top = corner === 0 || corner === 1
  const edgeX = left ? -m * W : (1 + m) * W
  const edgeY = top ? -m * H : (1 + m) * H
  const onSide = [edgeX, top ? fy : H - fy] // on the left/right edge
  const onTopBottom = [left ? fx : W - fx, edgeY] // on the top/bottom edge
  return r() < 0.5 ? { a: onSide, b: onTopBottom } : { a: onTopBottom, b: onSide }
}

/**
 * Background F1 cars driving across the page as you scroll. Each pass takes a new random
 * route and a new car from the 2026 grid. Starts after the intro.
 */
export default function FlyBy() {
  const car = useRef(null)
  const tag = useRef(null)
  const [lap, setLap] = useState(0)
  const lapRef = useRef(0)

  useEffect(() => {
    const el = car.current
    const label = tag.current
    let raf = 0
    let lastY = window.scrollY
    let speed = 0

    const update = () => {
      raf = 0
      const intro = document.querySelector('.intro')
      const start = intro ? intro.offsetTop + intro.offsetHeight - window.innerHeight * 0.4 : 0
      const y = window.scrollY
      speed = speed * 0.8 + Math.min(1, Math.abs(y - lastY) / 60) * 0.2
      lastY = y
      const d = y - start
      if (d < 0) {
        el.style.opacity = '0'
        label.style.opacity = '0'
        return
      }
      const W = window.innerWidth
      const H = window.innerHeight
      const span = H * 1.2
      const n = Math.floor(d / span)
      const t = (d % span) / span
      if (n !== lapRef.current) {
        lapRef.current = n
        setLap(n)
      }
      const { a, b } = route(n, W, H)
      const x = a[0] + (b[0] - a[0]) * t
      const yy = a[1] + (b[1] - a[1]) * t
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
      el.style.opacity = '1'
      el.style.transform = `translate3d(${x}px, ${yy}px, 0) rotate(${angle}rad)`
      el.style.setProperty('--speed', speed.toFixed(3))
      label.style.opacity = '1'
      label.style.transform = `translate3d(${x}px, ${yy - 78}px, 0)`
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

  const livery = GRID[lap % GRID.length]

  return (
    <div className="flyby" aria-hidden="true">
      <div className="flyby__car" ref={car}>
        <span className="flyby__trail" style={{ '--trail': livery.wing }}>
          <i />
          <i />
          <i />
        </span>
        <TopDownCar l={livery} uid="main" />
      </div>
      <span className="flyby__tag" ref={tag}>
        <b style={{ background: livery.body, color: livery.num }}>{livery.n}</b>
        {livery.driver}
        <small>{livery.team}</small>
      </span>
    </div>
  )
}

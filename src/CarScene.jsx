import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, RoundedBox, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import HeroProps from './HeroProps'

const RED = '#E10600'
const INK = '#15151E'

/* ------------------------------------------------------------------ */
/*  Materials (shared)                                                 */
/* ------------------------------------------------------------------ */

function useMaterials() {
  return useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: '#f6f6f4', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: '#ffffff' }),
      red: new THREE.MeshPhysicalMaterial({ color: RED, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 }),
      carbon: new THREE.MeshStandardMaterial({ color: '#1d1d24', roughness: 0.45, metalness: 0.4 }),
      tyre: new THREE.MeshStandardMaterial({ color: '#1b1b20', roughness: 0.82 }),
      rim: new THREE.MeshStandardMaterial({ color: '#2b2b33', roughness: 0.3, metalness: 0.9 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#c9ccd1', roughness: 0.2, metalness: 1 }),
      soft: new THREE.MeshStandardMaterial({ color: RED, roughness: 0.6 }),
    }),
    [],
  )
}

/* ------------------------------------------------------------------ */
/*  Geometry helpers: smooth spline profiles, rounded sections          */
/* ------------------------------------------------------------------ */

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Flat bottom from x0 to x1 at y0, smooth spline over the top (points given right → left). */
function splineShape(x0, x1, y0, top) {
  const shape = new THREE.Shape()
  shape.moveTo(x0, y0)
  shape.lineTo(x1, y0)
  shape.lineTo(top[0][0], top[0][1])
  shape.splineThru(top.slice(1).map(([x, y]) => new THREE.Vector2(x, y)))
  shape.closePath()
  return shape
}

/** Height of a spline profile at x, by sampling it once. */
function topLookup(top) {
  const curve = new THREE.SplineCurve(top.map(([x, y]) => new THREE.Vector2(x, y)))
  const pts = curve.getPoints(200).sort((p, q) => p.x - q.x)
  return (x) => {
    if (x <= pts[0].x) return pts[0].y
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i].x) {
        const a = pts[i - 1]
        const b = pts[i]
        return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1)
      }
    }
    return pts[pts.length - 1].y
  }
}

/** Pull z in near the top of the section so it reads round, not slab-sided. */
function roundTop(y, base, topY, amount = 0.5) {
  const r = (y - base) / Math.max(0.01, topY - base)
  const k = Math.min(1, Math.max(0, (r - 0.45) / 0.55))
  return 1 - amount * (1 - Math.sqrt(Math.max(0, 1 - k * k)))
}

const BODY_TOP = [
  [3.04, 0.2],
  [2.6, 0.29],
  [2.0, 0.39],
  [1.3, 0.51],
  [0.85, 0.6],
  [0.4, 0.63],
  [0.05, 0.68],
  [-0.12, 0.93],
  [-0.42, 1.02],
  [-0.85, 0.9],
  [-1.45, 0.68],
  [-2.1, 0.5],
  [-2.45, 0.42],
]

function useBodyGeometry() {
  return useMemo(() => {
    const W = 0.6
    const g = new THREE.ExtrudeGeometry(splineShape(-2.45, 3.0, 0.18, BODY_TOP), {
      depth: W,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.06,
      bevelSegments: 8,
      curveSegments: 48,
    })
    g.translate(0, 0, -W / 2)
    const top = topLookup(BODY_TOP)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      let s = 1
      s *= THREE.MathUtils.lerp(1, 0.3, smoothstep(0.8, 3.0, x)) // nose
      s *= THREE.MathUtils.lerp(1, 0.6, smoothstep(-1.5, -2.5, x)) // gearbox
      s *= THREE.MathUtils.lerp(1, 0.5, smoothstep(0.66, 1.02, y)) // airbox
      s *= roundTop(y, 0.18, top(x), 0.5)
      p.setZ(i, p.getZ(i) * s)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

const POD_TOP = [
  [0.62, 0.42],
  [0.5, 0.52],
  [0.2, 0.56],
  [-0.6, 0.52],
  [-1.3, 0.38],
  [-1.85, 0.24],
]

function useSidepodGeometry() {
  return useMemo(() => {
    const D = 0.42
    const g = new THREE.ExtrudeGeometry(splineShape(-1.85, 0.62, 0.17, POD_TOP), {
      depth: D,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.07,
      bevelSegments: 8,
      curveSegments: 40,
    })
    const top = topLookup(POD_TOP)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      let s = THREE.MathUtils.lerp(1, 0.28, smoothstep(-0.4, -1.85, x)) // coke-bottle taper
      s *= roundTop(y, 0.17, top(x), 0.6)
      p.setZ(i, p.getZ(i) * s)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

/** Tyre with rounded shoulders, made by spinning a rounded-rectangle section. */
function useTyreGeometry(radius, width) {
  return useMemo(() => {
    const inner = radius * 0.6
    const c = Math.min(width * 0.32, (radius - inner) * 0.45)
    const pts = [new THREE.Vector2(inner, -width / 2)]
    const arc = (cx, cy, a0, a1) => {
      for (let i = 0; i <= 8; i++) {
        const a = a0 + ((a1 - a0) * i) / 8
        pts.push(new THREE.Vector2(cx + Math.cos(a) * c, cy + Math.sin(a) * c))
      }
    }
    arc(radius - c, -width / 2 + c, -Math.PI / 2, 0)
    arc(radius - c, width / 2 - c, 0, Math.PI / 2)
    pts.push(new THREE.Vector2(inner, width / 2))
    const g = new THREE.LatheGeometry(pts, 72)
    g.rotateX(Math.PI / 2)
    return g
  }, [radius, width])
}

/** A thin rod between two points (suspension arms, halo legs). */
function Rod({ from, to, r = 0.022, material }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { pos: a.add(b).multiplyScalar(0.5), quat, len }
  }, [from, to])
  return (
    <mesh position={pos} quaternion={quat} material={material}>
      <capsuleGeometry args={[r, Math.max(0.001, len - r * 2), 4, 10]} />
    </mesh>
  )
}

function useDecal(text, { color = RED, w = 512, h = 256, size = 190, italic = true } = {}) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${italic ? 'italic ' : ''}900 ${size}px "Titillium Web", system-ui, sans-serif`
    ctx.fillText(text, w / 2, h / 2 + 8)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [text, color, w, h, size, italic])
}

/* ------------------------------------------------------------------ */
/*  The car                                                            */
/* ------------------------------------------------------------------ */

function Wheel({ position, radius, width, m, flip, speedRef }) {
  const side = flip ? -1 : 1
  const tyre = useTyreGeometry(radius, width)
  const spin = useRef()
  useFrame((_, dt) => {
    if (speedRef && spin.current) spin.current.rotation.z -= speedRef.current * dt
  })
  return (
    <group position={position}>
      <group ref={spin}>
        <mesh geometry={tyre} material={m.tyre} castShadow />
        {/* rim barrel + face */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.rim}>
          <cylinderGeometry args={[radius * 0.61, radius * 0.61, width * 0.92, 48]} />
        </mesh>
        <mesh position={[0, 0, side * width * 0.47]} material={m.carbon}>
          <circleGeometry args={[radius * 0.58, 48]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[0, 0, side * width * 0.475]}
            rotation={[0, 0, (i / 5) * Math.PI * 2]}
            material={m.rim}
          >
            <boxGeometry args={[radius * 1.1, 0.035, 0.01]} />
          </mesh>
        ))}
        {/* soft-compound red sidewall band */}
        <mesh position={[0, 0, side * (width / 2 + 0.003)]} material={m.soft}>
          <ringGeometry args={[radius * 0.7, radius * 0.76, 64]} />
        </mesh>
        <mesh position={[0, 0, side * width * 0.48]} material={m.chrome}>
          <circleGeometry args={[radius * 0.1, 24]} />
        </mesh>
      </group>
    </group>
  )
}

/** Rounded wing element. */
function Plane({ args, r = 0.012, ...props }) {
  return <RoundedBox args={args} radius={Math.min(r, Math.min(...args) / 2 - 0.001)} smoothness={4} {...props} />
}

export function Car({ speedRef }) {
  const m = useMaterials()
  const body = useBodyGeometry()
  const pod = useSidepodGeometry()
  const num = useDecal('11')
  const code = useDecal('CAR', { color: '#ffffff', size: 150 })

  const FX = 1.85 // front axle
  const RX = -1.72 // rear axle
  const TZ = 0.98 // track half-width

  return (
    <group>
      <mesh geometry={body} material={m.paint} castShadow />
      {/* red nose tip */}
      <mesh position={[2.93, 0.22, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.75]} material={m.red}>
        <sphereGeometry args={[0.13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* airbox intake above the driver */}
      <mesh position={[-0.1, 0.9, 0]} scale={[0.6, 1, 1]} material={m.carbon}>
        <sphereGeometry args={[0.11, 32, 16]} />
      </mesh>

      {/* sidepods (right is mirrored) */}
      <mesh geometry={pod} material={m.paint} position={[0, 0, 0.24]} castShadow />
      <mesh geometry={pod} material={m.paint} position={[0, 0, -0.24]} scale={[1, 1, -1]} castShadow />
      {[1, -1].map((s) => (
        <group key={s}>
          {/* inlet */}
          <mesh position={[0.66, 0.36, s * 0.48]} scale={[0.35, 1, 1]} material={m.carbon}>
            <sphereGeometry args={[0.13, 32, 16]} />
          </mesh>
          {/* red sidepod stripe */}
          <Plane args={[1.1, 0.02, 0.05]} r={0.009} position={[0.0, 0.565, s * 0.5]} rotation={[0, 0, -0.04]} material={m.red} />
        </group>
      ))}

      {/* floor */}
      <Plane args={[4.3, 0.04, 1.55]} r={0.018} position={[0, 0.12, 0]} material={m.carbon} receiveShadow />

      {/* cockpit, driver, halo */}
      <mesh position={[0.42, 0.62, 0]} scale={[1, 0.18, 0.55]} material={m.carbon}>
        <sphereGeometry args={[0.38, 32, 16]} />
      </mesh>
      <group position={[0.22, 0.72, 0]}>
        <mesh material={m.paint}>
          <sphereGeometry args={[0.17, 40, 40]} />
        </mesh>
        <mesh position={[0.06, 0.02, 0]} rotation={[0, 0, -0.2]} material={m.red}>
          <sphereGeometry args={[0.172, 40, 16, -Math.PI / 2.4, Math.PI / 1.2, 1.1, 0.5]} />
        </mesh>
        <Plane args={[0.1, 0.07, 0.22]} r={0.03} position={[0.1, 0.02, 0]} material={m.carbon} />
      </group>
      <group position={[0.16, 0.92, 0]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh rotation={[0, 0, -Math.PI / 2]} material={m.carbon}>
            <torusGeometry args={[0.34, 0.032, 16, 56, Math.PI]} />
          </mesh>
        </group>
      </group>
      <Rod from={[0.5, 0.92, 0]} to={[0.78, 0.6, 0]} r={0.03} material={m.carbon} />
      <Rod from={[0.16, 0.92, 0.34]} to={[0.0, 0.66, 0.3]} r={0.028} material={m.carbon} />
      <Rod from={[0.16, 0.92, -0.34]} to={[0.0, 0.66, -0.3]} r={0.028} material={m.carbon} />

      {/* mirrors */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Rod from={[0.85, 0.6, s * 0.22]} to={[0.85, 0.7, s * 0.46]} r={0.012} material={m.carbon} />
          <Plane args={[0.07, 0.07, 0.16]} r={0.03} position={[0.85, 0.72, s * 0.5]} material={m.red} />
        </group>
      ))}

      {/* shark fin with number */}
      <Plane args={[1.25, 0.3, 0.02]} r={0.009} position={[-1.35, 0.9, 0]} rotation={[0, 0, 0.24]} material={m.paint} />
      {[1, -1].map((s) => (
        <mesh key={s} position={[-1.35, 0.91, s * 0.012]} rotation={[0, s > 0 ? 0 : Math.PI, 0.24]}>
          <planeGeometry args={[0.7, 0.35]} />
          <meshBasicMaterial map={num} transparent toneMapped={false} />
        </mesh>
      ))}

      {/* front wing */}
      <group position={[2.72, 0.1, 0]}>
        <Plane args={[0.55, 0.035, 2.15]} r={0.016} material={m.red} castShadow />
        <Plane args={[0.3, 0.025, 2.0]} r={0.011} position={[-0.12, 0.08, 0]} rotation={[0, 0, 0.32]} material={m.red} />
        <Plane args={[0.22, 0.02, 1.9]} r={0.009} position={[-0.2, 0.14, 0]} rotation={[0, 0, 0.5]} material={m.carbon} />
        {[1, -1].map((s) => (
          <Plane key={s} args={[0.62, 0.24, 0.025]} r={0.011} position={[-0.08, 0.1, s * 1.08]} material={m.carbon} />
        ))}
        <Rod from={[0, 0.02, 0.12]} to={[-0.25, 0.2, 0.08]} r={0.015} material={m.carbon} />
        <Rod from={[0, 0.02, -0.12]} to={[-0.25, 0.2, -0.08]} r={0.015} material={m.carbon} />
      </group>

      {/* rear wing */}
      <group position={[-2.42, 0, 0]}>
        <Plane args={[0.45, 0.045, 1.32]} r={0.02} position={[0, 1.0, 0]} material={m.red} castShadow />
        <Plane args={[0.32, 0.035, 1.32]} r={0.016} position={[0.08, 1.14, 0]} rotation={[0, 0, 0.42]} material={m.red} />
        <Plane args={[0.4, 0.04, 1.0]} r={0.018} position={[0, 0.42, 0]} material={m.carbon} />
        {[1, -1].map((s) => (
          <group key={s}>
            <Plane args={[0.78, 0.66, 0.028]} r={0.013} position={[0.02, 0.86, s * 0.67]} material={m.paint} />
            <mesh position={[0.02, 0.86, s * 0.686]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
              <planeGeometry args={[0.6, 0.3]} />
              <meshBasicMaterial map={num} transparent toneMapped={false} />
            </mesh>
          </group>
        ))}
        <Plane args={[0.12, 0.6, 0.05]} r={0.024} position={[0.1, 0.72, 0]} material={m.carbon} />
        {/* driver code on the main plane */}
        <mesh position={[0, 1.024, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
          <planeGeometry args={[0.9, 0.42]} />
          <meshBasicMaterial map={code} transparent toneMapped={false} />
        </mesh>
        {/* rain light */}
        <Plane args={[0.04, 0.08, 0.14]} r={0.019} position={[-0.02, 0.48, 0]}>
          <meshBasicMaterial color="#ff2a1f" toneMapped={false} />
        </Plane>
      </group>

      {/* wheels + suspension */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Wheel position={[FX, 0.34, s * TZ]} radius={0.34} width={0.36} m={m} flip={s < 0} speedRef={speedRef} />
          <Wheel position={[RX, 0.37, s * TZ]} radius={0.37} width={0.46} m={m} flip={s < 0} speedRef={speedRef} />
          <Rod from={[FX - 0.25, 0.46, s * 0.2]} to={[FX, 0.4, s * 0.8]} material={m.carbon} />
          <Rod from={[FX + 0.2, 0.36, s * 0.18]} to={[FX, 0.3, s * 0.8]} material={m.carbon} />
          <Rod from={[RX + 0.3, 0.5, s * 0.25]} to={[RX, 0.45, s * 0.75]} material={m.carbon} />
          <Rod from={[RX - 0.25, 0.3, s * 0.22]} to={[RX, 0.3, s * 0.75]} material={m.carbon} />
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Hotspots: each part of the car maps to something Cartika builds    */
/* ------------------------------------------------------------------ */

export const HOTSPOTS = [
  {
    id: 'iot',
    pos: [-2.42, 1.3, 0],
    title: 'Software · Hardware · IoT',
    text: 'React + TypeScript apps, APIs and databases, plus the ESP32 and Raspberry Pi devices that feed them.',
  },
  {
    id: 'governance',
    pos: [0.25, 1.05, 0],
    title: 'IT Governance',
    text: 'Sprint Planning, UAT, MIG and UT documentation, and learning IT governance frameworks.',
  },
  {
    id: 'ai',
    pos: [2.6, 0.35, 0.75],
    title: 'Automation & AI',
    text: 'AI-assisted coding with Claude, Claude ↔ Gaung via MCP, Gemini API and workflow automation.',
  },
]

function Hotspot({ spot, active, setActive, visible }) {
  const on = active === spot.id
  const card = useRef()

  // Keep the open card inside the viewport (matters on phones, where 230px cards hit the edge).
  useEffect(() => {
    const el = card.current
    if (!el) return
    el.style.setProperty('--dx', '0px')
    if (!on) return
    const r = el.getBoundingClientRect()
    const m = 12
    const vw = window.innerWidth
    let dx = 0
    if (r.left < m) dx = m - r.left
    else if (r.right > vw - m) dx = vw - m - r.right
    el.style.setProperty('--dx', `${dx}px`)
  }, [on])

  return (
    <Html position={spot.pos} center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
      <button
        type="button"
        className={`hotspot ${on ? 'is-on' : ''} ${visible ? '' : 'is-hidden'}`}
        tabIndex={visible ? 0 : -1}
        // hover only for a real mouse; on touch, pointerenter + click would open and instantly close
        onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(spot.id)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setActive((a) => (a === spot.id ? null : a))}
        onClick={() => setActive((a) => (a === spot.id ? null : spot.id))}
        aria-label={spot.title}
        aria-expanded={on}
      >
        <span className="hotspot__dot" />
        <span className="hotspot__card" ref={card}>
          <b>{spot.title}</b>
          <span>{spot.text}</span>
        </span>
      </button>
    </Html>
  )
}

/* ------------------------------------------------------------------ */
/*  Optional GLB model: drop a file at public/models/car.glb            */
/* ------------------------------------------------------------------ */

const MODEL_URL = '/models/car.glb'

/** Loads the GLB, lays it along +x and scales it to the procedural car's size. */
function ModelCar() {
  const { scene } = useGLTF(MODEL_URL)
  const fitted = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    const box = new THREE.Box3().setFromObject(root)
    const size = box.getSize(new THREE.Vector3())
    const wrap = new THREE.Group()
    // Longest horizontal axis becomes the car's length (x).
    if (size.z > size.x) root.rotation.y = Math.PI / 2
    wrap.add(root)
    const box2 = new THREE.Box3().setFromObject(wrap)
    const s2 = box2.getSize(new THREE.Vector3())
    const k = 5.7 / Math.max(s2.x, s2.z)
    wrap.scale.setScalar(k)
    const box3 = new THREE.Box3().setFromObject(wrap)
    const c = box3.getCenter(new THREE.Vector3())
    wrap.position.set(-c.x + 0.25, -box3.min.y, -c.z)
    return wrap
  }, [scene])
  return <primitive object={fitted} />
}

function useModelAvailable() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    fetch(MODEL_URL, { method: 'HEAD' })
      .then((r) => setOk(r.ok && !(r.headers.get('content-type') || '').includes('text/html')))
      .catch(() => setOk(false))
  }, [])
  return ok
}

/* ------------------------------------------------------------------ */
/*  Scroll-driven cinematic camera                                     */
/* ------------------------------------------------------------------ */

// [progress, camera position, look-at target]
const SHOTS = [
  [0.0, [6.6, 4.6, 11.9], [-3.4, -0.15, 0]], // wide hero, car sits right of the text
  [0.27, [5.6, -0.25, 2.4], [2.0, -0.35, 0]], // low on the front wing
  [0.5, [1.2, 2.9, 2.6], [0.1, 0.0, 0]], // over the cockpit and halo
  [0.74, [-5.6, 0.15, 3.0], [-2.2, 0.15, 0]], // low behind the rear wing
  [1.0, [2.5, 0.9, 9.0], [1.5, -0.2, 0]], // trackside as it launches
]

const smooth = (t) => t * t * (3 - 2 * t)

function shotAt(p, aspect) {
  let i = 0
  while (i < SHOTS.length - 2 && p > SHOTS[i + 1][0]) i++
  const [p0, a0, t0] = SHOTS[i]
  const [p1, a1, t1] = SHOTS[i + 1]
  const k = smooth(Math.min(1, Math.max(0, (p - p0) / (p1 - p0))))
  const pos = a0.map((v, j) => v + (a1[j] - v) * k)
  const tgt = t0.map((v, j) => v + (t1[j] - v) * k)
  // Narrow screens: pull back, and in the opening shot put the car under the text.
  const narrow = aspect < 1
  const pull = narrow ? 1.4 : aspect < 1.4 ? 1.15 : 1
  const open = 1 - smooth(Math.min(1, p / 0.2))
  if (narrow) {
    tgt[0] += 3.3 * open
    tgt[1] += 2.1 * open
  }
  const dir = pos.map((v, j) => v - tgt[j])
  return { pos: dir.map((v, j) => tgt[j] + v * pull), tgt }
}

function CameraRig({ progress, onSpots }) {
  const { camera, size, pointer } = useThree()
  const look = useRef(new THREE.Vector3())
  const shown = useRef(true)
  useFrame((_, dt) => {
    const p = progress.current
    const { pos, tgt } = shotAt(p, size.width / size.height)
    const par = 1 - Math.min(1, p * 6)
    const lam = 5
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pos[0] + pointer.x * 0.6 * par, lam, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pos[1] + pointer.y * 0.35 * par, lam, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pos[2], lam, dt)
    look.current.x = THREE.MathUtils.damp(look.current.x, tgt[0], lam, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, tgt[1], lam, dt)
    look.current.z = THREE.MathUtils.damp(look.current.z, tgt[2], lam, dt)
    camera.lookAt(look.current)
    const want = p < 0.06
    if (want !== shown.current) {
      shown.current = want
      onSpots(want)
    }
  })
  return null
}

/** Idle spin at the top of the page; squares up and launches as you scroll. */
function CarRig({ progress, paused, speedRef, children, props }) {
  const spin = useRef()
  const drive = useRef()
  useFrame((_, dt) => {
    const p = progress.current
    speedRef.current = p < 0.02 ? 0 : 3 + p * 22 + Math.max(0, p - 0.84) * 260
    const g = spin.current
    if (p < 0.02 && !paused) {
      g.rotation.y += dt * 0.18
    } else {
      const home = Math.round(g.rotation.y / (Math.PI * 2)) * Math.PI * 2
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, home, 4, dt)
    }
    // only the car launches; the set pieces stay on the turntable
    const launch = Math.max(0, (p - 0.84) / 0.16)
    drive.current.position.x = THREE.MathUtils.damp(drive.current.position.x, launch * launch * 16, 8, dt)
  })
  return (
    <group ref={spin}>
      <group ref={drive}>{children}</group>
      {props}
    </group>
  )
}

export default function CarScene({ progress }) {
  const [active, setActive] = useState(null)
  const [spots, setSpots] = useState(true)
  const hasModel = useModelAvailable()
  const fallback = useRef({ current: 0 }).current
  const prog = progress || fallback
  const speedRef = useRef(0)

  // Tap/click anywhere outside a hotspot closes the open card (touch has no "mouse leave").
  useEffect(() => {
    if (!active) return
    const close = (e) => {
      if (!e.target.closest?.('.hotspot')) setActive(null)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [active])

  // Hotspots fade out once you scroll; don't leave a card open behind them.
  useEffect(() => {
    if (!spots) setActive(null)
  }, [spots])

  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 30, position: [5, 3.3, 8.3] }} gl={{ antialias: true, alpha: true }} shadows>
      <CameraRig progress={prog} onSpots={setSpots} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 2, 3]} rotation={[0, Math.PI / 2.5, 0]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 2, -3]} rotation={[0, -Math.PI / 2.5, 0]} scale={[8, 2, 1]} />
        <Lightformer form="ring" color={RED} intensity={2} position={[0, 2, -8]} scale={4} />
      </Environment>

      <group position={[0, -0.6, 0]}>
        <CarRig progress={prog} paused={!!active} speedRef={speedRef} props={<HeroProps />}>
          <group position={[-0.25, 0, 0]}>
            <group>
              {/* drei drops the first Html root it mounts here (React 19 unmount race), so a hidden spare goes first */}
              <Html style={{ display: 'none' }}>
                <span />
              </Html>
              {HOTSPOTS.map((s) => (
                <Hotspot key={s.id} spot={s} active={active} setActive={setActive} visible={spots} />
              ))}
            </group>
            {hasModel ? (
              <Suspense fallback={<Car speedRef={speedRef} />}>
                <ModelCar />
              </Suspense>
            ) : (
              <Car speedRef={speedRef} />
            )}
          </group>
        </CarRig>
        {/* turntable disc */}
        <mesh position={[0, -0.02, 0]} receiveShadow>
          <cylinderGeometry args={[4.1, 4.1, 0.04, 96]} />
          <meshStandardMaterial color="#f4f4f4" roughness={0.35} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.0, 4.1, 128]} />
          <meshBasicMaterial color={RED} />
        </mesh>
        {/* start/finish line the car launches across */}
        <mesh position={[6, -0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[40, 3.2]} />
          <meshStandardMaterial color="#e9e9ec" roughness={0.9} />
        </mesh>
        <ContactShadows position={[0, 0.005, 0]} scale={14} blur={2.2} opacity={0.45} far={3} color={INK} />
      </group>
    </Canvas>
  )
}

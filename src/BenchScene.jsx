import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Car } from './CarScene'
import LicenceCard from './LicenceCard'

/* ------------------------------------------------------------------ */
/*  Canvas-texture helpers (no network assets needed)                  */
/* ------------------------------------------------------------------ */

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Printed text on a chip / shield can. */
function useLabelTexture(lines, { bg = '#111', fg = '#cfcfcf', w = 512, h = 256, size = 54 } = {}) {
  return useMemo(() => {
    const [c, ctx] = makeCanvas(w, h)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      const s = i === 0 ? size : size * 0.62
      ctx.font = `700 ${s}px "JetBrains Mono", monospace`
      ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.05)
    })
    return toTexture(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.join('|'), bg, fg, w, h, size])
}

/** The "desk" is itself a big PCB with copper traces & silkscreen. */
function usePcbTexture() {
  return useMemo(() => {
    const W = 2048
    const H = 1316
    const [c, ctx] = makeCanvas(W, H)
    ctx.fillStyle = '#f4f4f2'
    ctx.fillRect(0, 0, W, H)

    // faint grid
    ctx.strokeStyle = 'rgba(21,21,30,0.045)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    for (let y = 0; y < H; y += 32) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }

    // deterministic pseudo-random
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

    // copper traces with 45° bends
    for (let i = 0; i < 70; i++) {
      let x = Math.round((rnd() * W) / 16) * 16
      let y = Math.round((rnd() * H) / 16) * 16
      ctx.strokeStyle = rnd() > 0.35 ? `rgba(225,6,0,${0.25 + rnd() * 0.35})` : `rgba(21,21,30,${0.1 + rnd() * 0.15})`
      ctx.lineWidth = rnd() > 0.8 ? 7 : 3.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(x, y)
      const segs = 2 + Math.floor(rnd() * 4)
      for (let s = 0; s < segs; s++) {
        const len = 60 + rnd() * 260
        const dir = Math.floor(rnd() * 4)
        if (dir === 0) x += len
        else if (dir === 1) y += len
        else if (dir === 2) {
          x += len * 0.7
          y += len * 0.7
        } else {
          x -= len * 0.7
          y += len * 0.7
        }
        ctx.lineTo(x, y)
      }
      ctx.stroke()
      // via at the end
      ctx.fillStyle = 'rgba(184,134,59,0.8)'
      ctx.beginPath()
      ctx.arc(x, y, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f4f4f2'
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    // silkscreen
    ctx.fillStyle = 'rgba(21,21,30,0.7)'
    ctx.font = '700 34px "JetBrains Mono", monospace'
    ctx.fillText('CAR-PORTFOLIO  REV 2026', 60, H - 60)
    ctx.font = '500 24px "JetBrains Mono", monospace'
    ctx.fillText('CAR #11  ·  HW + SW  ·  JAKARTA', 60, H - 24)
    ctx.textAlign = 'right'
    ctx.fillText('designed & assembled by C.S. KHAIRUNISA', W - 60, H - 24)
    ctx.strokeStyle = 'rgba(21,21,30,0.35)'
    ctx.lineWidth = 3
    ctx.strokeRect(24, 24, W - 48, H - 48)
    // mounting holes
    ;[
      [70, 70],
      [W - 70, 70],
      [70, H - 140],
      [W - 70, H - 140],
    ].forEach(([hx, hy]) => {
      ctx.fillStyle = 'rgba(184,134,59,0.85)'
      ctx.beginPath()
      ctx.arc(hx, hy, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#d9d9d5'
      ctx.beginPath()
      ctx.arc(hx, hy, 15, 0, Math.PI * 2)
      ctx.fill()
    })
    return toTexture(c)
  }, [])
}

/* ------------------------------------------------------------------ */
/*  Monitor screen: types firmware, then React, forever                */
/* ------------------------------------------------------------------ */

const FIRMWARE = [
  '#include <WiFi.h>',
  '#include "sensors.h"',
  '',
  '// Si Cita: river monitor on ESP32-S3',
  'void setup() {',
  '  Serial.begin(115200);',
  '  sensors.calibrate(PH | TDS | TURBIDITY);',
  '  wifi.connect(SSID, PASS);',
  '}',
  '',
  'void loop() {',
  '  Reading r = sensors.read();',
  '  if (r.valid()) uplink.send(r);',
  '  power.sleep(30 * SECONDS);',
  '}',
]

const REACT = [
  'export function ExamMonitor({ session }: Props) {',
  '  const face = useFaceVerification(session.id);',
  "  const guard = useScreenGuard(['OBS']);",
  '',
  '  if (guard.detected) return <Lockout />;',
  '',
  '  return (',
  '    <Dashboard>',
  '      <LiveFeed verified={face.match} />',
  '      <Timer end={session.endsAt} />',
  '    </Dashboard>',
  '  );',
  '}',
]

const KEYWORDS = new Set([
  '#include',
  'void',
  'if',
  'return',
  'export',
  'function',
  'const',
])

function drawCodeLine(ctx, text, x, y) {
  if (text.trimStart().startsWith('//')) {
    ctx.fillStyle = '#5f7d6e'
    ctx.fillText(text, x, y)
    return
  }
  const parts = text.split(/(\s+|[(){};,.<>=|'"[\]/*])/)
  let cx = x
  for (const p of parts) {
    if (!p) continue
    if (KEYWORDS.has(p)) ctx.fillStyle = '#ff8fb1'
    else if (/^[A-Z][A-Za-z]+$/.test(p)) ctx.fillStyle = '#7df9c1'
    else if (/^\d+$/.test(p)) ctx.fillStyle = '#e0a458'
    else if (/^use[A-Z]/.test(p) || /^(setup|loop|begin|read|send|sleep|calibrate|connect|valid)$/.test(p))
      ctx.fillStyle = '#8ecbff'
    else ctx.fillStyle = '#dfe9e3'
    ctx.fillText(p, cx, y)
    cx += ctx.measureText(p).width
  }
}

function useScreenTexture() {
  const { ctx, texture } = useMemo(() => {
    const [c, ctx] = makeCanvas(1280, 760)
    return { ctx, texture: toTexture(c) }
  }, [])
  const clock = useRef({ t: 0, last: -1 })

  useFrame((_, dt) => {
    const s = clock.current
    s.t += Math.min(dt, 0.1)
    if (s.t - s.last < 1 / 24) return
    s.last = s.t

    const W = 1280
    const H = 760
    const CYCLE = 11
    const phase = Math.floor(s.t / CYCLE) % 2
    const pt = s.t % CYCLE
    const lines = phase === 0 ? FIRMWARE : REACT
    const file = phase === 0 ? 'sicita.ino' : 'ExamMonitor.tsx'

    ctx.fillStyle = '#07120d'
    ctx.fillRect(0, 0, W, H)

    // title bar
    ctx.fillStyle = '#0e1f17'
    ctx.fillRect(0, 0, W, 56)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(32 + i * 30, 28, 9, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.font = '500 24px "JetBrains Mono", monospace'
    ;['sicita.ino', 'ExamMonitor.tsx'].forEach((f, i) => {
      const x = 150 + i * 240
      const active = f === file
      ctx.fillStyle = active ? '#07120d' : 'transparent'
      if (active) ctx.fillRect(x - 16, 8, 228, 48)
      ctx.fillStyle = active ? '#e8efe9' : '#5f7d6e'
      ctx.fillText(f, x, 40)
    })

    // code, typed out
    ctx.font = '500 27px "JetBrains Mono", monospace'
    let budget = Math.floor(pt * 48)
    const lh = 36
    let cursor = null
    lines.forEach((line, i) => {
      const y = 104 + i * lh
      ctx.fillStyle = '#35503f'
      ctx.fillText(String(i + 1).padStart(2, ' '), 22, y)
      if (budget <= 0) return
      const shown = line.slice(0, budget)
      budget -= line.length + 1
      drawCodeLine(ctx, shown, 82, y)
      cursor = [82 + ctx.measureText(shown).width, y]
    })
    if (cursor && Math.floor(s.t * 2.5) % 2 === 0) {
      ctx.fillStyle = '#7df9c1'
      ctx.fillRect(cursor[0] + 3, cursor[1] - 24, 14, 30)
    }

    // bottom panel: serial monitor or dev server
    const py = H - 150
    ctx.fillStyle = '#0b1a13'
    ctx.fillRect(0, py, W, 150)
    ctx.fillStyle = '#1b3a2b'
    ctx.fillRect(0, py, W, 2)
    ctx.font = '700 22px "JetBrains Mono", monospace'
    ctx.fillStyle = '#e0a458'
    ctx.fillText(phase === 0 ? 'SERIAL MONITOR @ 115200' : 'TERMINAL', 22, py + 36)
    ctx.font = '500 24px "JetBrains Mono", monospace'
    if (phase === 0) {
      const ph = (7.1 + Math.sin(s.t * 0.9) * 0.08).toFixed(2)
      const tds = Math.round(312 + Math.sin(s.t * 1.3) * 9)
      const ntu = (4.2 + Math.sin(s.t * 0.7 + 1) * 0.3).toFixed(1)
      const tmp = (27.4 + Math.sin(s.t * 0.4) * 0.2).toFixed(1)
      ctx.fillStyle = '#7df9c1'
      ctx.fillText(`> pH ${ph}   TDS ${tds} ppm   turbidity ${ntu} NTU   temp ${tmp}°C`, 22, py + 80)
      ctx.fillStyle = '#5f7d6e'
      ctx.fillText(`> uplink ok · rssi -61 dBm · next sample in ${30 - (Math.floor(s.t) % 30)}s`, 22, py + 118)
    } else {
      ctx.fillStyle = '#7df9c1'
      ctx.fillText('VITE ready in 312 ms   ➜  Local: http://localhost:5173/', 22, py + 80)
      ctx.fillStyle = '#5f7d6e'
      ctx.fillText('✓ face verification online · screen guard armed', 22, py + 118)
    }

    texture.needsUpdate = true
  })
  return texture
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

/** A row of header pins, instanced. */
function PinRow({ count, spacing = 0.1, position, color = '#d8c38a', height = 0.22, female = false }) {
  const ref = useRef()
  useEffect(() => {
    const m = new THREE.Matrix4()
    for (let i = 0; i < count; i++) {
      m.setPosition((i - (count - 1) / 2) * spacing, 0, 0)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count, spacing])
  return (
    <group position={position}>
      {female ? (
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[count * spacing, 0.14, spacing * 1.05]} />
          <meshStandardMaterial color="#141414" roughness={0.7} />
        </mesh>
      ) : (
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[count * spacing, 0.06, spacing * 0.9]} />
          <meshStandardMaterial color="#141414" roughness={0.7} />
        </mesh>
      )}
      {!female && (
        <instancedMesh ref={ref} args={[undefined, undefined, count]} position={[0, height / 2, 0]}>
          <boxGeometry args={[0.025, height, 0.025]} />
          <meshStandardMaterial color={color} metalness={0.9} roughness={0.25} />
        </instancedMesh>
      )}
      {female && <instancedMesh ref={ref} args={[undefined, undefined, count]} visible={false} />}
    </group>
  )
}

function BlinkLed({ position, color = '#7df9c1', speed = 2.2, offset = 0 }) {
  const mat = useRef()
  useFrame(({ clock }) => {
    const on = Math.sin(clock.elapsedTime * speed + offset) > 0.2
    mat.current.emissiveIntensity = on ? 3.2 : 0.15
  })
  return (
    <mesh position={position}>
      <boxGeometry args={[0.07, 0.04, 0.05]} />
      <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={1} toneMapped={false} />
    </mesh>
  )
}

const pointerTypeOf = (e) => e.nativeEvent?.pointerType || e.pointerType || 'mouse'

/** Wraps a board: hover lift + floating info label. */
function Part({ id, position, rotation = [0, 0, 0], label, detail, active, setActive, children, wide, card }) {
  const group = useRef()
  const hovered = active === id
  useFrame((_, dt) => {
    const target = hovered ? 0.28 : 0
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, position[1] + target, 8, dt)
  })
  return (
    <group
      ref={group}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (pointerTypeOf(e) !== 'mouse') return
        setActive(id)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(e) => {
        if (pointerTypeOf(e) !== 'mouse') return
        setActive((a) => (a === id ? null : a))
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        // touch: tap a board to open its label, tap it again (or anywhere else) to close.
        // ignore taps that were really a drag-to-rotate
        e.stopPropagation()
        if (e.delta > 8) return
        if (pointerTypeOf(e) === 'mouse') setActive(id)
        else setActive((a) => (a === id ? null : id))
      }}
    >
      {children}
      <Html position={[0, 0.9, 0]} center distanceFactor={9} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        {card ? (
          <div className={`licard-wrap ${hovered ? 'is-on' : ''}`}>
            <LicenceCard />
          </div>
        ) : (
          <div
            className={`chip-tag ${hovered ? 'is-on' : ''} ${wide ? 'chip-tag--wide' : ''} ${position[0] > 2 ? 'chip-tag--left' : position[0] < -2 ? 'chip-tag--right' : ''}`}
          >
            <span className="chip-tag__name">{label}</span>
            {(Array.isArray(detail) ? detail : [detail]).map((d) => (
              <span key={d} className="chip-tag__detail">
                {d}
              </span>
            ))}
          </div>
        )}
        </Html>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Hardware                                                           */
/* ------------------------------------------------------------------ */

function Monitor() {
  const screen = useScreenTexture()
  return (
    <group position={[0, 0, -1.9]}>
      {/* base + neck */}
      <RoundedBox args={[2.2, 0.12, 1.2]} radius={0.05} position={[0, 0.06, 0.1]}>
        <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.95, -0.15]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.45, 1.7, 0.12]} />
        <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* body */}
      <RoundedBox args={[6.5, 3.95, 0.26]} radius={0.12} position={[0, 2.85, 0]}>
        <meshStandardMaterial color="#14171a" metalness={0.4} roughness={0.45} />
      </RoundedBox>
      {/* screen */}
      <mesh position={[0, 2.88, 0.135]}>
        <planeGeometry args={[6.2, 3.68]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      
    </group>
  )
}

function Keyboard() {
  const ref = useRef()
  const cols = 14
  const rows = 4
  useEffect(() => {
    const m = new THREE.Matrix4()
    let i = 0
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        m.setPosition((c - (cols - 1) / 2) * 0.31, 0.13, (r - (rows - 1) / 2) * 0.31)
        ref.current.setMatrixAt(i++, m)
      }
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={[0, 0, 1.25]} rotation={[0, 0, 0]}>
      <RoundedBox args={[4.7, 0.16, 1.5]} radius={0.06} position={[0, 0.08, 0]}>
        <meshStandardMaterial color="#d7dad6" roughness={0.5} />
      </RoundedBox>
      <instancedMesh ref={ref} args={[undefined, undefined, cols * rows]}>
        <boxGeometry args={[0.25, 0.08, 0.25]} />
        <meshStandardMaterial color="#f2f3ef" roughness={0.6} />
      </instancedMesh>
    </group>
  )
}

function Esp32() {
  const can = useLabelTexture(['ESP32-S3', 'WROOM-1', 'N16R8'], { bg: '#bfc3c7', fg: '#2a2d30', size: 64 })
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[2.7, 0.08, 1.15]} />
        <meshStandardMaterial color="#1b1d22" roughness={0.6} />
      </mesh>
      {/* module + shield can */}
      <mesh position={[0.55, 0.12, 0]}>
        <boxGeometry args={[1.25, 0.06, 0.82]} />
        <meshStandardMaterial color="#232a33" />
      </mesh>
      <mesh position={[0.45, 0.2, 0]}>
        <boxGeometry args={[0.95, 0.1, 0.74]} />
        <meshStandardMaterial color="#c2c6cb" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0.45, 0.252, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.9, 0.7]} />
        <meshStandardMaterial map={can} metalness={0.7} roughness={0.35} />
      </mesh>
      {/* antenna */}
      <mesh position={[1.08, 0.155, 0]}>
        <boxGeometry args={[0.2, 0.01, 0.72]} />
        <meshStandardMaterial color="#e0a458" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* USB-C */}
      <mesh position={[-1.3, 0.14, 0]}>
        <boxGeometry args={[0.22, 0.1, 0.32]} />
        <meshStandardMaterial color="#c9ccd1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* buttons */}
      {[-0.26, 0.26].map((z) => (
        <mesh key={z} position={[-0.95, 0.13, z]}>
          <boxGeometry args={[0.16, 0.08, 0.16]} />
          <meshStandardMaterial color="#e8e8e8" />
        </mesh>
      ))}
      <PinRow count={22} spacing={0.115} position={[0, 0.09, 0.5]} />
      <PinRow count={22} spacing={0.115} position={[0, 0.09, -0.5]} />
      <BlinkLed position={[-0.7, 0.12, 0]} color="#ff4fa0" speed={3.1} />
    </group>
  )
}

function ArduinoUno() {
  const chip = useLabelTexture(['ATMEGA328P'], { bg: '#121212', fg: '#9a9a9a', w: 512, h: 128, size: 60 })
  const silk = useLabelTexture(['UNO'], { bg: '#0a7e8c', fg: '#e8f7f8', w: 256, h: 128, size: 88 })
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[3.4, 0.08, 2.6]} />
        <meshStandardMaterial color="#0a7e8c" roughness={0.55} />
      </mesh>
      <mesh position={[0.35, 0.092, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.8, 0.4]} />
        <meshStandardMaterial map={silk} roughness={0.55} />
      </mesh>
      {/* USB-B + barrel jack */}
      <mesh position={[-1.45, 0.38, 0.62]}>
        <boxGeometry args={[0.8, 0.62, 0.66]} />
        <meshStandardMaterial color="#c4c7cc" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[-1.4, 0.3, -0.85]}>
        <boxGeometry args={[0.85, 0.5, 0.45]} />
        <meshStandardMaterial color="#121212" roughness={0.5} />
      </mesh>
      {/* ATmega DIP chip */}
      <mesh position={[0.55, 0.17, -0.55]}>
        <boxGeometry args={[1.75, 0.15, 0.42]} />
        <meshStandardMaterial color="#121212" roughness={0.4} />
      </mesh>
      <mesh position={[0.55, 0.247, -0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 0.36]} />
        <meshStandardMaterial map={chip} roughness={0.4} />
      </mesh>
      <PinRow count={14} spacing={0.115} position={[0.55, 0.09, -0.32]} height={0.12} />
      <PinRow count={14} spacing={0.115} position={[0.55, 0.09, -0.78]} height={0.12} />
      {/* female headers */}
      <PinRow count={18} spacing={0.115} position={[0.45, 0.09, 1.15]} female />
      <PinRow count={14} spacing={0.115} position={[0.65, 0.09, -1.15]} female />
      {/* reset */}
      <mesh position={[-1.25, 0.14, 0.0]}>
        <boxGeometry args={[0.2, 0.1, 0.2]} />
        <meshStandardMaterial color="#d33" />
      </mesh>
      <BlinkLed position={[-0.5, 0.11, 0.6]} color="#ffb347" speed={4.2} />
      <BlinkLed position={[-0.5, 0.11, 0.45]} color="#7df9c1" speed={1} offset={1} />
    </group>
  )
}

function RaspberryPi() {
  const soc = useLabelTexture(['BCM2711'], { bg: '#bfc3c7', fg: '#333', w: 256, h: 256, size: 46 })
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[3.4, 0.08, 2.25]} />
        <meshStandardMaterial color="#1e7a3c" roughness={0.55} />
      </mesh>
      {/* SoC */}
      <mesh position={[-0.35, 0.13, 0.05]}>
        <boxGeometry args={[0.6, 0.08, 0.6]} />
        <meshStandardMaterial color="#bfc3c7" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[-0.35, 0.172, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.56, 0.56]} />
        <meshStandardMaterial map={soc} metalness={0.6} roughness={0.35} />
      </mesh>
      {/* USB stacks + ethernet */}
      {[0.75, 0.15].map((z) => (
        <mesh key={z} position={[1.45, 0.36, z]}>
          <boxGeometry args={[0.7, 0.58, 0.5]} />
          <meshStandardMaterial color="#c4c7cc" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[1.45, 0.34, -0.55]}>
        <boxGeometry args={[0.7, 0.54, 0.6]} />
        <meshStandardMaterial color="#c4c7cc" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* GPIO */}
      <PinRow count={20} spacing={0.115} position={[-0.25, 0.09, -0.95]} />
      <PinRow count={20} spacing={0.115} position={[-0.25, 0.09, -0.83]} />
      <BlinkLed position={[-1.5, 0.11, 0.9]} color="#ff3b3b" speed={0} />
      <BlinkLed position={[-1.5, 0.11, 0.75]} color="#7df9c1" speed={5.5} />
    </group>
  )
}

function Ultrasonic() {
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[2.1, 0.08, 1.0]} />
        <meshStandardMaterial color="#1f4fa8" roughness={0.55} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0.09, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.6, 40]} />
            <meshStandardMaterial color="#cfd2d6" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.605, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 40]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <PinRow count={4} spacing={0.115} position={[0, 0.09, 0.42]} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Wires with travelling signal pulses                                */
/* ------------------------------------------------------------------ */

function Wire({ points, color, speed = 0.25, pulses = 2 }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points])
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 80, 0.035, 8, false), [curve])
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * speed + i / pulses) % 1
      m.position.copy(curve.getPointAt(t))
    })
  })
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      {Array.from({ length: pulses }).map((_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color="#ff2a1f" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Assembled scene                                                    */
/* ------------------------------------------------------------------ */

const PARTS = {
  esp: { label: 'ESP32-S3', detail: 'Si Cita · 6-sensor river monitor firmware' },
  uno: { label: 'Arduino Uno', detail: 'Sensor prototyping · Toyo Sensing IoT' },
  pi: { label: 'Raspberry Pi', detail: 'Smart Meeting Room · Dlib face recognition' },
  sonic: { label: 'HC-SR04 ultrasonic', detail: 'Water-level sensing · Si Cita' },
  pc: { label: 'React + TypeScript', detail: 'PASS proctoring dashboard · PNM' },
  car: {
    label: "Fun fact · driver's licence",
    detail: '',
    card: true,
  },
}

function Rig({ onActive }) {
  const pcb = usePcbTexture()
  const [active, setActive] = useState(null)
  const root = useRef()

  useEffect(() => onActive?.(active ? PARTS[active].label : null), [active, onActive])

  useFrame(({ clock }) => {
    root.current.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.06
  })

  const shared = { active, setActive }

  return (
    <group
      ref={root}
      position={[0, -1.1, 0]}
      // tapping the desk or empty space closes an open label
      onClick={(e) => e.delta <= 8 && setActive(null)}
      onPointerMissed={() => setActive(null)}
    >
      {/* the desk is a PCB */}
      <mesh position={[0, -0.09, 0]}>
        <boxGeometry args={[15, 0.18, 9.6]} />
        <meshStandardMaterial color="#e2e2de" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[15, 9.6]} />
        <meshStandardMaterial map={pcb} roughness={0.5} metalness={0.05} />
      </mesh>

      <Part id="pc" position={[0, 0, 0]} {...PARTS.pc} {...shared}>
        <Monitor />
        <Keyboard />
      </Part>

      <Part id="esp" position={[-4.6, 0, 1.6]} rotation={[0, 0.35, 0]} {...PARTS.esp} {...shared}>
        <Esp32 />
      </Part>

      <Part id="uno" position={[4.7, 0, 1.4]} rotation={[0, -0.3, 0]} {...PARTS.uno} {...shared}>
        <ArduinoUno />
      </Part>

      <Part id="pi" position={[-5.1, 0, -2.4]} rotation={[0, 0.25, 0]} {...PARTS.pi} {...shared}>
        <RaspberryPi />
      </Part>

      <Part id="car" position={[0.4, 0, 3.45]} rotation={[0, -0.32, 0]} {...PARTS.car} {...shared}>
        <group scale={0.5}>
          <Car />
          {/* invisible hit area so the whole car is easy to hover */}
          <mesh position={[0.2, 0.6, 0]}>
            <boxGeometry args={[6, 1.3, 2.4]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      </Part>

      <Part id="sonic" position={[5.2, 0, -2.6]} rotation={[0, -0.35, 0]} {...PARTS.sonic} {...shared}>
        <Ultrasonic />
      </Part>

      <Wire
        color="#E10600"
        speed={0.32}
        points={[
          [-3.4, 0.15, 1.9],
          [-2.4, 0.5, 1.0],
          [-1.2, 0.3, -0.6],
          [-0.4, 0.15, -1.5],
        ]}
      />
      <Wire
        color="#15151E"
        speed={0.22}
        points={[
          [3.2, 0.15, 1.9],
          [2.3, 0.6, 0.6],
          [1.0, 0.3, -0.7],
          [0.4, 0.15, -1.5],
        ]}
      />
      <Wire
        color="#E10600"
        speed={0.27}
        points={[
          [-3.6, 0.2, -2.6],
          [-2.4, 0.55, -2.4],
          [-1.1, 0.2, -1.8],
        ]}
      />
      <Wire
        color="#9a9aa2"
        speed={0.35}
        points={[
          [5.0, 0.2, -2.0],
          [5.6, 0.7, -0.6],
          [5.3, 0.25, 0.4],
        ]}
      />
    </group>
  )
}

/** Pull the camera back on narrow canvases so every board stays in frame. */
function CameraFit() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / size.height
    const dist = aspect > 1.6 ? 15 : aspect > 1.15 ? 17 : 20
    camera.position.set(0, dist * 0.55, dist)
    camera.lookAt(0, 0.6, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

export default function BenchScene({ onActive, active: running = true }) {
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const controls = useRef()

  // OrbitControls sets touch-action:none, which would trap page scrolling on phones.
  // pan-y keeps vertical swipes scrolling the page; horizontal swipes rotate the bench.
  useEffect(() => {
    const el = controls.current?.domElement
    if (coarse && el) el.style.touchAction = 'pan-y'
  })

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={running ? 'always' : 'never'}
      camera={{ position: [0, 7.2, 12.5], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.6, 0)}
    >
      <hemisphereLight args={['#ffffff', '#d8d8d8', 1.4]} />
      <directionalLight position={[6, 10, 6]} intensity={2.2} />
      <directionalLight position={[-8, 5, -4]} intensity={0.5} />
      <CameraFit />
      <Rig onActive={onActive} />
      <ContactShadows position={[0, -1.29, 0]} scale={22} blur={2.6} opacity={0.35} far={4} />
      <OrbitControls
        ref={controls}
        target={[0, 0.6, 0]}
        enableZoom={false}
        enablePan={false}
        enableDamping
        rotateSpeed={coarse ? 0.7 : 1}
        minPolarAngle={0.55}
        maxPolarAngle={1.25}
        minAzimuthAngle={-0.8}
        maxAzimuthAngle={0.8}
      />
    </Canvas>
  )
}

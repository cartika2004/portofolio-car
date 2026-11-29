import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// Little set pieces around the hero car: a laptop, an F1 steering wheel and an electric guitar.
// All built from primitives, no model files.

const RED = '#E10600'

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function useMats() {
  return useMemo(
    () => ({
      alu: new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: 0.85, roughness: 0.32 }),
      aluDark: new THREE.MeshStandardMaterial({ color: '#2a2b30', metalness: 0.4, roughness: 0.6 }),
      carbon: new THREE.MeshStandardMaterial({ color: '#1c1c22', metalness: 0.35, roughness: 0.45 }),
      rubber: new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.9 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#d7d9dd', metalness: 1, roughness: 0.18 }),
      red: new THREE.MeshPhysicalMaterial({ color: RED, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }),
      white: new THREE.MeshPhysicalMaterial({ color: '#f5f5f2', roughness: 0.35, clearcoat: 0.6 }),
      maple: new THREE.MeshStandardMaterial({ color: '#e2bd84', roughness: 0.55 }),
      rosewood: new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.7 }),
      black: new THREE.MeshStandardMaterial({ color: '#0f0f12', roughness: 0.5 }),
    }),
    [],
  )
}

/* ------------------------------------------------------------------ */
/*  Laptop                                                             */
/* ------------------------------------------------------------------ */

function useLaptopScreen() {
  return useMemo(
    () =>
      canvasTexture(1024, 680, (ctx, w, h) => {
        ctx.fillStyle = '#0d1117'
        ctx.fillRect(0, 0, w, h)
        ctx.fillStyle = '#161b22'
        ctx.fillRect(0, 0, w, 54)
        ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
          ctx.fillStyle = c
          ctx.beginPath()
          ctx.arc(30 + i * 28, 27, 9, 0, Math.PI * 2)
          ctx.fill()
        })
        ctx.fillStyle = '#e6edf3'
        ctx.font = '500 24px "JetBrains Mono", monospace'
        ctx.fillText('CarScene.jsx — portfolio', 140, 35)
        const lines = [
          ['#ff7b72', 'export function ', '#d2a8ff', 'Car', '#e6edf3', '({ speedRef }) {'],
          ['#ff7b72', '  const ', '#e6edf3', 'body = ', '#d2a8ff', 'useBodyGeometry', '#e6edf3', '()'],
          ['#ff7b72', '  const ', '#e6edf3', 'num  = ', '#d2a8ff', 'useDecal', '#a5d6ff', "('11')"],
          ['#8b949e', '  // white livery, red wings, CAR #11'],
          ['#ff7b72', '  return ', '#e6edf3', '('],
          ['#7ee787', '    <group>'],
          ['#7ee787', '      <mesh ', '#79c0ff', 'geometry', '#e6edf3', '={body} />'],
          ['#7ee787', '      <Wheel ', '#79c0ff', 'speedRef', '#e6edf3', '={speedRef} />'],
          ['#7ee787', '    </group>'],
          ['#e6edf3', '  )'],
          ['#e6edf3', '}'],
        ]
        ctx.font = '500 28px "JetBrains Mono", monospace'
        lines.forEach((parts, i) => {
          let x = 36
          const y = 110 + i * 44
          ctx.fillStyle = '#484f58'
          ctx.fillText(String(i + 1).padStart(2, ' '), x - 6, y)
          x += 56
          for (let k = 0; k < parts.length; k += 2) {
            ctx.fillStyle = parts[k]
            ctx.fillText(parts[k + 1], x, y)
            x += ctx.measureText(parts[k + 1]).width
          }
        })
        ctx.fillStyle = RED
        ctx.fillRect(0, h - 40, w, 40)
        ctx.fillStyle = '#fff'
        ctx.font = '700 22px "JetBrains Mono", monospace'
        ctx.fillText('● main   React 19 · Three.js   CAR #11', 24, h - 13)
      }),
    [],
  )
}

export function Laptop(props) {
  const m = useMats()
  const screen = useLaptopScreen()
  const W = 1.3
  const D = 0.9
  return (
    <group {...props}>
      <RoundedBox args={[W, 0.05, D]} radius={0.022} smoothness={4} position={[0, 0.025, 0]} material={m.alu} castShadow />
      {/* keyboard well + trackpad */}
      <mesh position={[0, 0.0505, -0.08]} rotation={[-Math.PI / 2, 0, 0]} material={m.aluDark}>
        <planeGeometry args={[W * 0.86, D * 0.46]} />
      </mesh>
      <mesh position={[0, 0.0505, 0.29]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.24]} />
        <meshStandardMaterial color="#b9bcc2" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* lid, hinged at the back edge */}
      <group position={[0, 0.05, -D / 2]} rotation={[-1.86, 0, 0]}>
        <RoundedBox args={[W, 0.03, D]} radius={0.014} smoothness={4} position={[0, 0.015, D / 2]} material={m.alu} castShadow />
        <mesh position={[0, -0.001, D / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W * 0.93, D * 0.9]} />
          <meshBasicMaterial color="#050505" toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.002, D / 2 + 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W * 0.88, D * 0.8]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  F1 steering wheel on a display stand                               */
/* ------------------------------------------------------------------ */

function useWheelScreen() {
  return useMemo(
    () =>
      canvasTexture(512, 300, (ctx, w, h) => {
        ctx.fillStyle = '#05070a'
        ctx.fillRect(0, 0, w, h)
        ctx.fillStyle = '#16c784'
        ctx.font = '700 30px "JetBrains Mono", monospace'
        ctx.fillText('LAP 11/58', 22, 46)
        ctx.textAlign = 'right'
        ctx.fillStyle = '#a855f7'
        ctx.fillText('1:18.411', w - 22, 46)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffffff'
        ctx.font = 'italic 900 150px "Titillium Web", sans-serif'
        ctx.fillText('7', w / 2, 205)
        ctx.font = '700 26px "JetBrains Mono", monospace'
        ctx.fillStyle = '#ffcc00'
        ctx.fillText('ERS 84%   DRS OPEN', w / 2, 270)
      }),
    [],
  )
}

const BUTTONS = [
  [-0.24, 0.12, '#1fbf8f'],
  [-0.13, 0.13, '#6d3bd6'],
  [-0.2, 0.02, '#e33'],
  [0.24, 0.12, '#f39c12'],
  [0.13, 0.13, '#6d3bd6'],
  [0.2, 0.02, '#f1c40f'],
  [-0.22, -0.1, '#e8e8e8'],
  [0.22, -0.1, '#2e86de'],
]

const DIALS = [
  [-0.12, -0.12, '#f1c40f'],
  [0, -0.13, '#e74c3c'],
  [0.12, -0.12, '#1abc9c'],
]

function RevLights() {
  const refs = useRef([])
  const colors = ['#16c784', '#16c784', '#16c784', '#16c784', '#e10600', '#e10600', '#e10600', '#a855f7', '#a855f7', '#a855f7']
  useFrame(({ clock }) => {
    const lit = Math.floor(((Math.sin(clock.elapsedTime * 1.6) + 1) / 2) * colors.length + 0.5)
    refs.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = i < lit ? 2.6 : 0.08
    })
  })
  return colors.map((c, i) => (
    <mesh key={i} position={[(i - (colors.length - 1) / 2) * 0.028, 0.115, 0.035]}>
      <sphereGeometry args={[0.009, 12, 12]} />
      <meshStandardMaterial ref={(el) => (refs.current[i] = el)} color={c} emissive={c} emissiveIntensity={1} toneMapped={false} />
    </mesh>
  ))
}

function useWheelBodyGeometry() {
  return useMemo(() => {
    // Front outline of the wheel body: wide top with "ears", narrower bottom.
    const s = new THREE.Shape()
    s.moveTo(-0.27, -0.17)
    s.lineTo(0.27, -0.17)
    s.quadraticCurveTo(0.33, -0.16, 0.33, -0.08)
    s.lineTo(0.33, 0.12)
    s.quadraticCurveTo(0.33, 0.2, 0.25, 0.2)
    s.lineTo(0.12, 0.2)
    s.quadraticCurveTo(0.08, 0.2, 0.06, 0.17)
    s.lineTo(-0.06, 0.17)
    s.quadraticCurveTo(-0.08, 0.2, -0.12, 0.2)
    s.lineTo(-0.25, 0.2)
    s.quadraticCurveTo(-0.33, 0.2, -0.33, 0.12)
    s.lineTo(-0.33, -0.08)
    s.quadraticCurveTo(-0.33, -0.16, -0.27, -0.17)
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 5,
      curveSegments: 16,
    })
    g.translate(0, 0, -0.025)
    return g
  }, [])
}

export function SteeringWheel({ lying = false, ...props }) {
  const m = useMats()
  const screen = useWheelScreen()
  const body = useWheelBodyGeometry()
  return (
    <group {...props}>
      {!lying && (
        <>
          {/* display stand */}
          <mesh position={[0, 0.02, 0]} material={m.carbon} receiveShadow>
            <cylinderGeometry args={[0.28, 0.32, 0.04, 40]} />
          </mesh>
          <mesh position={[0, 0.36, -0.05]} material={m.chrome}>
            <cylinderGeometry args={[0.018, 0.018, 0.68, 12]} />
          </mesh>
        </>
      )}

      <group
        position={lying ? [0, 0.17, 0] : [0, 0.78, 0]}
        rotation={lying ? [-Math.PI / 2 + 0.42, 0.18, 0.1] : [-0.12, 0, 0]}
        scale={1.6}
      >
        <mesh geometry={body} material={m.carbon} castShadow />
        {/* grips */}
        {[1, -1].map((s) => (
          <group key={s} position={[s * 0.36, -0.03, 0.005]} rotation={[0, 0, s * 0.16]}>
            <mesh material={m.rubber} castShadow>
              <capsuleGeometry args={[0.062, 0.24, 8, 20]} />
            </mesh>
          </group>
        ))}
        {/* screen + bezel */}
        <RoundedBox args={[0.22, 0.14, 0.012]} radius={0.005} smoothness={3} position={[0, 0.035, 0.036]} material={m.black} />
        <mesh position={[0, 0.035, 0.0425]}>
          <planeGeometry args={[0.2, 0.118]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <RevLights />
        {/* buttons */}
        {BUTTONS.map(([x, y, c]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.018, 24]} />
            <meshStandardMaterial color={c} roughness={0.35} />
          </mesh>
        ))}
        {/* rotary dials */}
        {DIALS.map(([x, y, c]) => (
          <group key={x} position={[x, y, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 0.012, 24]} />
              <meshStandardMaterial color={c} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.012, 0]} material={m.black}>
              <cylinderGeometry args={[0.02, 0.022, 0.022, 20]} />
            </mesh>
          </group>
        ))}
        {/* paddles behind */}
        {[1, -1].map((s) => (
          <RoundedBox
            key={s}
            args={[0.12, 0.2, 0.012]}
            radius={0.005}
            smoothness={3}
            position={[s * 0.22, -0.04, -0.05]}
            rotation={[0, s * -0.3, 0]}
            material={m.carbon}
          />
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Electric guitar on a stand                                         */
/* ------------------------------------------------------------------ */

const BODY = [
  [0.3, -0.48],
  [0.42, -0.3],
  [0.37, -0.08],
  [0.27, 0.05],
  [0.33, 0.24],
  [0.3, 0.42],
  [0.21, 0.46],
  [0.14, 0.3],
  [0.07, 0.2],
  [-0.07, 0.2],
  [-0.15, 0.25],
  [-0.24, 0.33],
  [-0.31, 0.29],
  [-0.32, 0.1],
  [-0.29, -0.05],
  [-0.41, -0.26],
  [-0.32, -0.46],
  [0, -0.51],
]

function useGuitarBody() {
  return useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.51)
    s.splineThru(BODY.map(([x, y]) => new THREE.Vector2(x, y)))
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 6,
      curveSegments: 64,
    })
    g.translate(0, 0, -0.035)
    // pickguard: same outline, scaled into the lower-left of the body
    const pg = new THREE.ShapeGeometry(s, 64)
    pg.scale(0.72, 0.72, 1)
    pg.translate(-0.03, -0.06, 0)
    return { g, pg }
  }, [])
}

export function Guitar({ lying = false, ...props }) {
  const m = useMats()
  const { g, pg } = useGuitarBody()
  const strings = [-0.025, -0.015, -0.005, 0.005, 0.015, 0.025]
  return (
    <group {...props}>
      {/* A-frame stand */}
      <group visible={!lying}>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.22, 0.03, 0.12]} rotation={[0, 0, s * 0.4]} material={m.black}>
            <boxGeometry args={[0.5, 0.025, 0.04]} />
          </mesh>
        ))}
        <mesh position={[0, 0.45, -0.18]} rotation={[0.35, 0, 0]} material={m.black}>
          <cylinderGeometry args={[0.014, 0.014, 0.95, 10]} />
        </mesh>
        <mesh position={[0, 0.2, 0.16]} rotation={[0, 0, Math.PI / 2]} material={m.rubber}>
          <cylinderGeometry args={[0.025, 0.025, 0.42, 12]} />
        </mesh>
      </group>

      {/* the guitar, leaning back on the stand */}
      <group
        position={lying ? [0, 0.075, 0] : [0, 0.66, 0.1]}
        rotation={lying ? [-Math.PI / 2 + 0.04, 0, 0.08] : [-0.2, 0, 0]}
      >
        <mesh geometry={g} material={m.red} castShadow />
        <mesh geometry={pg} position={[0, 0, 0.061]} material={m.white} />
        {/* pickups */}
        {[0.05, -0.08, -0.2].map((y, i) => (
          <RoundedBox
            key={y}
            args={[0.13, 0.04, 0.02]}
            radius={0.008}
            smoothness={3}
            position={[0, y, 0.07]}
            rotation={[0, 0, i === 2 ? 0.12 : 0]}
          >
            <meshStandardMaterial color="#f2f2ee" roughness={0.4} />
          </RoundedBox>
        ))}
        {/* bridge + knobs */}
        <RoundedBox args={[0.16, 0.05, 0.02]} radius={0.006} smoothness={3} position={[0, -0.32, 0.068]} material={m.chrome} />
        {[
          [0.17, -0.26],
          [0.21, -0.34],
          [0.16, -0.4],
        ].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.024, 0.03, 20]} />
            <meshStandardMaterial color="#f5f5f2" roughness={0.4} />
          </mesh>
        ))}
        {/* neck, fretboard, headstock */}
        <RoundedBox args={[0.075, 1.05, 0.045]} radius={0.012} smoothness={3} position={[0, 0.72, 0.02]} material={m.maple} />
        <mesh position={[0, 0.72, 0.044]}>
          <boxGeometry args={[0.068, 1.0, 0.006]} />
          <primitive object={m.rosewood} attach="material" />
        </mesh>
        {Array.from({ length: 14 }).map((_, i) => (
          <mesh key={i} position={[0, 0.27 + i * 0.065, 0.048]} material={m.chrome}>
            <boxGeometry args={[0.068, 0.004, 0.003]} />
          </mesh>
        ))}
        <RoundedBox
          args={[0.12, 0.26, 0.025]}
          radius={0.01}
          smoothness={3}
          position={[0.02, 1.36, 0.012]}
          rotation={[0, 0, -0.12]}
          material={m.maple}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[-0.045, 1.26 + i * 0.035, 0.03]} rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
            <cylinderGeometry args={[0.009, 0.009, 0.04, 10]} />
          </mesh>
        ))}
        {/* strings */}
        {strings.map((x, i) => (
          <mesh key={i} position={[x * 0.9, 0.48, 0.058]} material={m.chrome}>
            <cylinderGeometry args={[0.0018 + i * 0.0003, 0.0018 + i * 0.0003, 1.62, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** All three set pieces, arranged around the car on the turntable. */
export default function HeroProps() {
  return (
    <group>
      <Laptop position={[-1.35, 0, 2.7]} rotation={[0, 0.62, 0]} />
      {/* guitar dropped on the floor on the far side of the car */}
      <Guitar lying position={[0.2, 0, -3.0]} rotation={[0, -1.15, 0]} scale={1.15} />
      {/* wheel tossed down, resting tilted on its grips */}
      <SteeringWheel lying position={[1.95, 0, 2.15]} rotation={[0, -0.75, 0]} />
    </group>
  )
}

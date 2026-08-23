'use client'

import { Float, Line, RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

import { useSceneMotion } from './motion-context'

/**
 * Deterministic pseudo-random value in [0, 1) derived purely from a seed.
 *
 * Scenes need scattered-looking layouts that are identical on every render, and
 * they must not call `Math.random()` or carry a mutable counter: both break the
 * purity rules React 19 enforces during render. Indexing into this function
 * keeps layout generation a pure, referentially stable calculation.
 */
export function hashRandom(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/* ------------------------------------------------------------------ *
 * Lighting
 * ------------------------------------------------------------------ */

export function SceneLights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#93a4d8', '#05060a', 0.5]} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-6, 2, -4]} intensity={0.7} color={accent} />
      <pointLight
        position={[0, -3, 3]}
        intensity={18}
        distance={12}
        color={accent}
      />
    </>
  )
}

/* ------------------------------------------------------------------ *
 * Ground
 * ------------------------------------------------------------------ */

export function GridFloor({
  accent,
  y = -2.1,
  size = 22,
  divisions = 22,
}: {
  accent: string
  y?: number
  size?: number
  divisions?: number
}) {
  return (
    <gridHelper
      args={[size, divisions, accent, '#1b2033']}
      position={[0, y, 0]}
      material-transparent
      material-opacity={0.22}
    />
  )
}

/* ------------------------------------------------------------------ *
 * Motion helpers
 * ------------------------------------------------------------------ */

/** Slowly rotating group. Holds its start pose when motion is reduced. */
export function Spin({
  children,
  speed = 0.2,
  axis = 'y',
}: {
  children: ReactNode
  speed?: number
  axis?: 'x' | 'y' | 'z'
}) {
  const ref = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame((_, delta) => {
    if (!ref.current || !motion) return
    ref.current.rotation[axis] += delta * speed
  })

  return <group ref={ref}>{children}</group>
}

/** Places children on a ring and rotates the ring. */
export function Orbit({
  children,
  radius = 3,
  speed = 0.3,
  tilt = 0.35,
}: {
  children: ReactNode
  radius?: number
  speed?: number
  tilt?: number
}) {
  const items = Array.isArray(children) ? children : [children]
  const count = Math.max(items.length, 1)

  return (
    <group rotation={[tilt, 0, 0]}>
      <Spin speed={speed}>
        {items.map((child, i) => {
          const angle = (i / count) * Math.PI * 2
          return (
            <group
              key={i}
              position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            >
              {child}
            </group>
          )
        })}
      </Spin>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Shapes
 * ------------------------------------------------------------------ */

/** Solid block with a soft accent-tinted material. Used for files/commits. */
export function Block({
  size = [0.6, 0.6, 0.6],
  color = '#2a3149',
  accent,
  emissive = 0.18,
  radius = 0.08,
  ...props
}: {
  size?: [number, number, number]
  color?: string
  accent?: string
  emissive?: number
  radius?: number
} & ThreeElements['group']) {
  return (
    <group {...props}>
      <RoundedBox
        args={size}
        radius={Math.min(radius, Math.min(...size) / 2.2)}
        smoothness={4}
      >
        <meshStandardMaterial
          color={color}
          emissive={accent ?? color}
          emissiveIntensity={emissive}
          roughness={0.35}
          metalness={0.25}
        />
      </RoundedBox>
    </group>
  )
}

/** Concentric rings that expand and fade — "something happened here". */
export function PulseRings({
  accent,
  count = 3,
  maxRadius = 2.6,
  speed = 0.45,
  thickness = 0.02,
}: {
  accent: string
  count?: number
  maxRadius?: number
  speed?: number
  thickness?: number
}) {
  const group = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = motion ? clock.getElapsedTime() : 1.4
    group.current.children.forEach((child, i) => {
      const phase = (((t * speed + i / count) % 1) + 1) % 1
      const scale = 0.25 + phase * maxRadius
      child.scale.setScalar(scale)
      const mesh = child as THREE.Mesh
      const material = mesh.material as THREE.MeshBasicMaterial | undefined
      if (material) material.opacity = (1 - phase) * 0.5
    })
  })

  return (
    <group ref={group} rotation={[-Math.PI / 2, 0, 0]}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i}>
          <torusGeometry args={[1, thickness, 8, 96]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Sparse point cloud for depth. */
export function ParticleField({
  accent,
  count = 160,
  spread = 12,
  seed = 1,
}: {
  accent: string
  count?: number
  spread?: number
  seed?: number
}) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const base = seed * 1000 + i * 3
      arr[i * 3] = (hashRandom(base) - 0.5) * spread
      arr[i * 3 + 1] = (hashRandom(base + 1) - 0.5) * spread * 0.6
      arr[i * 3 + 2] = (hashRandom(base + 2) - 0.5) * spread
    }
    return arr
  }, [count, spread, seed])

  const ref = useRef<THREE.Points>(null)
  const motion = useSceneMotion()

  useFrame((_, delta) => {
    if (!ref.current || !motion) return
    ref.current.rotation.y += delta * 0.02
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={accent}
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  )
}

/* ------------------------------------------------------------------ *
 * App window mock — reused for GitHub Desktop, terminal and Vercel UI
 * ------------------------------------------------------------------ */

export function WindowPanel({
  width = 4.4,
  height = 2.9,
  accent,
  screen = '#0b0f1a',
  children,
  ...props
}: {
  width?: number
  height?: number
  accent: string
  screen?: string
  children?: ReactNode
} & ThreeElements['group']) {
  const barHeight = 0.34

  return (
    <group {...props}>
      {/* chassis */}
      <RoundedBox args={[width, height, 0.16]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color="#161b2b" roughness={0.5} metalness={0.3} />
      </RoundedBox>

      {/* screen */}
      <mesh position={[0, -barHeight / 2, 0.09]}>
        <planeGeometry args={[width - 0.24, height - barHeight - 0.24]} />
        <meshBasicMaterial color={screen} />
      </mesh>

      {/* title bar */}
      <mesh position={[0, height / 2 - barHeight / 2 - 0.12, 0.09]}>
        <planeGeometry args={[width - 0.24, barHeight]} />
        <meshBasicMaterial color="#1d2337" />
      </mesh>

      {/* window dots */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[
            -width / 2 + 0.32 + i * 0.22,
            height / 2 - barHeight / 2 - 0.12,
            0.11,
          ]}
        >
          <circleGeometry args={[0.055, 20]} />
          <meshBasicMaterial
            color={i === 0 ? '#ff6058' : i === 1 ? '#ffbd2e' : '#28ca42'}
          />
        </mesh>
      ))}

      {/* accent underline */}
      <mesh position={[0, -height / 2 + 0.16, 0.1]}>
        <planeGeometry args={[width - 0.6, 0.03]} />
        <meshBasicMaterial color={accent} transparent opacity={0.7} />
      </mesh>

      <group position={[0, -barHeight / 2, 0.1]}>{children}</group>
    </group>
  )
}

/** Rows of bars that read as lines of code without needing a font. */
export function CodeLines({
  rows = 6,
  width = 3.4,
  accent,
  typing = false,
  rowHeight = 0.1,
  gap = 0.24,
  seed = 1,
}: {
  rows?: number
  width?: number
  accent: string
  typing?: boolean
  rowHeight?: number
  gap?: number
  seed?: number
}) {
  const widths = useMemo(
    () =>
      Array.from(
        { length: rows },
        (_, i) => 0.35 + hashRandom(seed * 131 + i) * 0.6,
      ),
    [rows, seed],
  )

  const group = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!group.current || !typing) return
    const t = motion ? clock.getElapsedTime() : rows
    const revealed = (t * 1.6) % (rows + 2)
    group.current.children.forEach((child, i) => {
      const visible = i < revealed
      child.scale.x = visible ? 1 : 0.001
    })
  })

  return (
    <group ref={group}>
      {widths.map((w, i) => (
        <mesh
          key={i}
          position={[
            -width / 2 + (width * w) / 2,
            ((rows - 1) / 2 - i) * gap,
            0.01,
          ]}
        >
          <planeGeometry args={[width * w, rowHeight]} />
          <meshBasicMaterial
            color={i % 4 === 0 ? accent : '#3c4665'}
            transparent
            opacity={i % 4 === 0 ? 0.85 : 0.6}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Blinking caret. */
export function Caret({
  accent,
  position = [0, 0, 0.02],
}: {
  accent: string
  position?: [number, number, number]
}) {
  const ref = useRef<THREE.Mesh>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!ref.current) return
    const material = ref.current.material as THREE.MeshBasicMaterial
    material.opacity = motion
      ? clock.getElapsedTime() % 1 < 0.55
        ? 0.95
        : 0.1
      : 0.95
  })

  return (
    <mesh ref={ref} position={position}>
      <planeGeometry args={[0.1, 0.16]} />
      <meshBasicMaterial color={accent} transparent opacity={0.95} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ *
 * Cloud made of spheres — stands in for "GitHub" / "the remote"
 * ------------------------------------------------------------------ */

export function CloudCluster({
  accent,
  scale = 1,
  ...props
}: { accent: string; scale?: number } & ThreeElements['group']) {
  const blobs: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.72],
    [0.72, 0.1, 0.1, 0.52],
    [-0.72, 0.06, -0.08, 0.5],
    [0.34, 0.44, -0.16, 0.42],
    [-0.34, 0.4, 0.16, 0.4],
    [1.24, -0.12, 0, 0.34],
    [-1.24, -0.14, 0, 0.32],
  ]

  return (
    <group scale={scale} {...props}>
      {blobs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 32, 24]} />
          <meshStandardMaterial
            color="#202741"
            emissive={accent}
            emissiveIntensity={0.22}
            roughness={0.4}
            metalness={0.15}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Vercel-style triangle
 * ------------------------------------------------------------------ */

export function TrianglePrism({
  size = 1.3,
  depth = 0.3,
  color = '#f2f5fb',
  accent,
  emissiveIntensity = 0.35,
  ...props
}: {
  size?: number
  depth?: number
  color?: string
  /** Tints the glow so the triangle picks up the current slide accent. */
  accent?: string
  emissiveIntensity?: number
} & ThreeElements['group']) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-1, -0.62)
    shape.lineTo(1, -0.62)
    shape.lineTo(0, 0.95)
    shape.closePath()

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 3,
    })
    geo.center()
    geo.computeVertexNormals()
    return geo
  }, [depth])

  return (
    <group {...props}>
      <mesh geometry={geometry} scale={size}>
        <meshStandardMaterial
          color={color}
          emissive={accent ?? '#ffffff'}
          emissiveIntensity={emissiveIntensity}
          roughness={0.25}
          metalness={0.35}
        />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Curved connector with a travelling payload
 * ------------------------------------------------------------------ */

export function TravelPath({
  from,
  to,
  lift = 2.2,
  accent,
  payload,
  speed = 0.35,
  dashed = true,
}: {
  from: [number, number, number]
  to: [number, number, number]
  lift?: number
  accent: string
  payload?: ReactNode
  speed?: number
  dashed?: boolean
}) {
  const curve = useMemo(() => {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const mid = start
      .clone()
      .add(end)
      .multiplyScalar(0.5)
      .add(new THREE.Vector3(0, lift, 0))
    return new THREE.QuadraticBezierCurve3(start, mid, end)
  }, [from, to, lift])

  const points = useMemo(() => curve.getPoints(64), [curve])
  const rider = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!rider.current) return
    const t = motion ? (clock.getElapsedTime() * speed) % 1 : 0.5
    const p = curve.getPointAt(t)
    rider.current.position.copy(p)
    rider.current.rotation.y = t * Math.PI * 2
    const fade = Math.sin(t * Math.PI)
    rider.current.scale.setScalar(0.6 + fade * 0.55)
  })

  return (
    <>
      <Line
        points={points}
        color={accent}
        lineWidth={1.6}
        transparent
        opacity={0.55}
        dashed={dashed}
        dashSize={0.18}
        gapSize={0.14}
      />
      {payload ? <group ref={rider}>{payload}</group> : null}
    </>
  )
}

/* ------------------------------------------------------------------ *
 * Progress arc — used by the Vercel build scene
 * ------------------------------------------------------------------ */

export function ProgressArc({
  accent,
  radius = 1.75,
  thickness = 0.055,
  speed = 0.22,
}: {
  accent: string
  radius?: number
  thickness?: number
  speed?: number
}) {
  const segments = 60
  const group = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  // One small arc per segment; progress only toggles visibility, so nothing is
  // allocated per frame.
  const step = (Math.PI * 2) / segments

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = motion ? (clock.getElapsedTime() * speed) % 1 : 0.72
    const filled = Math.floor(t * segments)
    group.current.children.forEach((child, i) => {
      child.visible = i <= filled
    })
  })

  return (
    <group>
      <mesh>
        <torusGeometry args={[radius, thickness * 0.6, 8, 128]} />
        <meshBasicMaterial color="#2a3350" transparent opacity={0.7} />
      </mesh>
      <group ref={group} rotation={[0, 0, Math.PI / 2]}>
        {Array.from({ length: segments }, (_, i) => (
          <mesh key={i} rotation={[0, 0, -i * step]}>
            <torusGeometry args={[radius, thickness, 8, 6, step * 1.08]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ *
 * Gentle bob wrapper that respects reduced motion
 * ------------------------------------------------------------------ */

export function Bob({
  children,
  intensity = 1,
  ...rest
}: {
  children: ReactNode
  intensity?: number
} & Omit<React.ComponentProps<typeof Float>, 'children'>) {
  const motion = useSceneMotion()
  if (!motion) return <group>{children}</group>

  return (
    <Float
      speed={1.1 * intensity}
      rotationIntensity={0.22 * intensity}
      floatIntensity={0.6 * intensity}
      {...rest}
    >
      {children}
    </Float>
  )
}

/* ------------------------------------------------------------------ *
 * Small glyphs built from boxes (no font assets needed)
 * ------------------------------------------------------------------ */

export function CheckMark({
  color = '#39d353',
  scale = 1,
  ...props
}: { color?: string; scale?: number } & ThreeElements['group']) {
  return (
    <group scale={scale} {...props}>
      <mesh position={[-0.16, -0.06, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.34, 0.11, 0.11]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
      <mesh position={[0.1, 0.06, 0]} rotation={[0, 0, -Math.PI / 3.4]}>
        <boxGeometry args={[0.62, 0.11, 0.11]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  )
}

export function PlusSign({
  color = '#ffffff',
  scale = 1,
  ...props
}: { color?: string; scale?: number } & ThreeElements['group']) {
  return (
    <group scale={scale} {...props}>
      <mesh>
        <boxGeometry args={[0.62, 0.14, 0.14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[0.14, 0.62, 0.14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}

/** Rising/falling arrow used for download and upload motifs. */
export function Arrow({
  color,
  scale = 1,
  ...props
}: { color: string; scale?: number } & ThreeElements['group']) {
  return (
    <group scale={scale} {...props}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.62, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
        />
      </mesh>
      <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.22, 0.36, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
        />
      </mesh>
    </group>
  )
}

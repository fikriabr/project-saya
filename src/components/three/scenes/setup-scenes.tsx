'use client'

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

import { useSceneMotion } from '../motion-context'
import {
  Arrow,
  Block,
  Bob,
  Caret,
  CheckMark,
  CloudCluster,
  CodeLines,
  GridFloor,
  Orbit,
  ParticleField,
  PulseRings,
  Spin,
  TravelPath,
  WindowPanel,
} from '../primitives'

export type SceneProps = { accent: string }

/* ================================================================== *
 * Cover — a slowly turning core, orbited by commits
 * ================================================================== */

export function CoverScene({ accent }: SceneProps) {
  return (
    <group>
      <ParticleField accent={accent} count={220} spread={14} />
      <GridFloor accent={accent} y={-2.4} />

      <Bob intensity={0.7}>
        <Spin speed={0.18}>
          <mesh>
            <icosahedronGeometry args={[1.5, 1]} />
            <meshStandardMaterial
              color="#141a2c"
              emissive={accent}
              emissiveIntensity={0.3}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
          <mesh>
            <icosahedronGeometry args={[1.52, 1]} />
            <meshBasicMaterial color={accent} wireframe transparent opacity={0.35} />
          </mesh>
        </Spin>
      </Bob>

      <Orbit radius={2.9} speed={0.32} tilt={0.42}>
        <Block size={[0.44, 0.44, 0.44]} accent={accent} emissive={0.5} />
        <Block size={[0.34, 0.34, 0.34]} accent="#39d353" emissive={0.5} />
        <Block size={[0.38, 0.38, 0.38]} accent="#f0883e" emissive={0.5} />
        <Block size={[0.3, 0.3, 0.3]} accent="#c9d1d9" emissive={0.5} />
      </Orbit>

      <group position={[0, -2.35, 0]}>
        <PulseRings accent={accent} maxRadius={3.4} speed={0.3} />
      </group>
    </group>
  )
}

/* ================================================================== *
 * Roadmap — four platforms, one payload moving across them
 * ================================================================== */

export function RoadmapScene({ accent }: SceneProps) {
  const stops: Array<{ x: number; color: string }> = [
    { x: -3.6, color: '#f0883e' },
    { x: -1.2, color: '#58a6ff' },
    { x: 1.2, color: '#39d353' },
    { x: 3.6, color: '#c9d1d9' },
  ]

  return (
    <group position={[0, -0.3, 0]}>
      <ParticleField accent={accent} count={110} spread={13} />
      <GridFloor accent={accent} y={-1.85} size={16} divisions={16} />

      {stops.map((stop, i) => (
        <group key={stop.x} position={[stop.x, -1.4, 0]}>
          <mesh>
            <cylinderGeometry args={[0.78, 0.9, 0.22, 6]} />
            <meshStandardMaterial
              color="#1a2033"
              emissive={stop.color}
              emissiveIntensity={0.28}
              roughness={0.4}
              metalness={0.3}
            />
          </mesh>
          <Bob intensity={0.5}>
            <Block
              position={[0, 0.72, 0]}
              size={[0.62, 0.62, 0.62]}
              accent={stop.color}
              emissive={0.45}
            />
          </Bob>
          {/* step markers */}
          {Array.from({ length: i + 1 }, (_, d) => (
            <mesh key={d} position={[-0.3 + d * 0.2, 0.2, 0.62]}>
              <circleGeometry args={[0.055, 16]} />
              <meshBasicMaterial color={stop.color} />
            </mesh>
          ))}
        </group>
      ))}

      <TravelPath
        from={[-3.6, -0.9, 0]}
        to={[3.6, -0.9, 0]}
        lift={1.5}
        accent={accent}
        speed={0.22}
        payload={<Block size={[0.3, 0.3, 0.3]} accent={accent} emissive={0.8} />}
      />
    </group>
  )
}

/* ================================================================== *
 * Step 01 — installer landing on the machine, progress bar filling
 * ================================================================== */

export function InstallGitScene({ accent }: SceneProps) {
  const box = useRef<THREE.Group>(null)
  const bar = useRef<THREE.Mesh>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 1.6
    const cycle = (t * 0.42) % 1

    if (box.current) {
      // drop in, pause, then reset above the plate
      const drop = Math.min(cycle / 0.55, 1)
      const eased = 1 - Math.pow(1 - drop, 3)
      box.current.position.y = 2.5 - eased * 2.05
      box.current.rotation.y = t * 0.5
    }
    if (bar.current) {
      const fill = Math.max(0, Math.min((cycle - 0.5) / 0.45, 1))
      bar.current.scale.x = Math.max(fill, 0.001)
      bar.current.position.x = -1.5 + fill * 1.5
    }
  })

  return (
    <group position={[0, -0.2, 0]}>
      <ParticleField accent={accent} count={110} spread={12} />

      {/* the machine */}
      <group position={[0, -1.5, 0]}>
        <mesh>
          <cylinderGeometry args={[2.1, 2.3, 0.28, 48]} />
          <meshStandardMaterial
            color="#171d2e"
            emissive={accent}
            emissiveIntensity={0.16}
            roughness={0.45}
            metalness={0.35}
          />
        </mesh>
        <PulseRings accent={accent} maxRadius={2.9} speed={0.42} />
      </group>

      {/* installer package */}
      <group ref={box}>
        <Block size={[1.15, 1.15, 1.15]} accent={accent} emissive={0.4} radius={0.14} />
        <Arrow color={accent} position={[0, -0.95, 0]} scale={0.9} />
      </group>

      {/* progress bar */}
      <group position={[0, -2.25, 0]}>
        <mesh>
          <planeGeometry args={[3.06, 0.16]} />
          <meshBasicMaterial color="#222941" />
        </mesh>
        <mesh ref={bar} position={[-1.5, 0, 0.01]}>
          <planeGeometry args={[3, 0.12]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>
    </group>
  )
}

/* ================================================================== *
 * Step 02 — GitHub Desktop window with a diff view
 * ================================================================== */

export function GithubDesktopScene({ accent }: SceneProps) {
  const rows = [
    { w: 0.7, color: '#39d353' },
    { w: 0.52, color: '#39d353' },
    { w: 0.64, color: '#f85149' },
    { w: 0.44, color: '#39d353' },
    { w: 0.58, color: '#3c4665' },
    { w: 0.38, color: '#3c4665' },
  ]

  return (
    <group>
      <ParticleField accent={accent} count={90} spread={12} />

      <Bob intensity={0.55}>
        <group rotation={[0.06, -0.22, 0]}>
          <WindowPanel width={5} height={3.3} accent={accent}>
            {/* sidebar: changed files */}
            <mesh position={[-1.72, 0, 0]}>
              <planeGeometry args={[1.36, 2.5]} />
              <meshBasicMaterial color="#131828" />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[-1.72, 0.82 - i * 0.34, 0.01]}>
                <planeGeometry args={[1.1, 0.14]} />
                <meshBasicMaterial
                  color={i === 0 ? accent : '#39445f'}
                  transparent
                  opacity={i === 0 ? 0.9 : 0.6}
                />
              </mesh>
            ))}

            {/* diff rows */}
            <group position={[0.72, 0.34, 0]}>
              {rows.map((row, i) => (
                <group key={i} position={[0, 0.72 - i * 0.28, 0]}>
                  <mesh position={[-1.32, 0, 0.01]}>
                    <planeGeometry args={[0.1, 0.14]} />
                    <meshBasicMaterial color={row.color} />
                  </mesh>
                  <mesh position={[-1.18 + (2.4 * row.w) / 2, 0, 0.01]}>
                    <planeGeometry args={[2.4 * row.w, 0.11]} />
                    <meshBasicMaterial color={row.color} transparent opacity={0.55} />
                  </mesh>
                </group>
              ))}
            </group>

            {/* commit button */}
            <mesh position={[-1.72, -0.95, 0.02]}>
              <planeGeometry args={[1.16, 0.26]} />
              <meshBasicMaterial color={accent} />
            </mesh>
          </WindowPanel>
        </group>
      </Bob>
    </group>
  )
}

/* ================================================================== *
 * Step 03 — account identity locking into place
 * ================================================================== */

export function GithubLoginScene({ accent }: SceneProps) {
  const key = useRef<THREE.Group>(null)
  const shackle = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 2.4
    const cycle = (t * 0.35) % 1

    if (key.current) {
      const insert = Math.min(cycle / 0.45, 1)
      const eased = 1 - Math.pow(1 - insert, 2)
      key.current.position.x = 2.6 - eased * 1.55
      key.current.rotation.x = insert >= 1 ? (cycle - 0.45) * 6 : 0
    }
    if (shackle.current) {
      const close = Math.max(0, Math.min((cycle - 0.5) / 0.3, 1))
      shackle.current.position.y = 0.92 + (1 - close) * 0.3
    }
  })

  return (
    <group position={[0, -0.1, 0]}>
      <ParticleField accent={accent} count={120} spread={12} />
      <GridFloor accent={accent} y={-2.2} size={14} divisions={14} />

      <Bob intensity={0.45}>
        {/* lock body */}
        <mesh>
          <boxGeometry args={[1.9, 1.5, 0.9]} />
          <meshStandardMaterial
            color="#1b2135"
            emissive={accent}
            emissiveIntensity={0.22}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>

        {/* keyhole */}
        <mesh position={[0, 0.05, 0.46]}>
          <torusGeometry args={[0.2, 0.06, 12, 32]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.7} />
        </mesh>

        {/* shackle */}
        <group ref={shackle} position={[0, 0.92, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.11, 14, 40, Math.PI]} />
            <meshStandardMaterial
              color="#2a3350"
              emissive={accent}
              emissiveIntensity={0.3}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* key sliding in */}
        <group ref={key} position={[2.6, 0.05, 0.46]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.075, 1.1, 16]} />
            <meshStandardMaterial color="#e3b341" emissive="#e3b341" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.62, 0, 0]}>
            <torusGeometry args={[0.19, 0.06, 12, 28]} />
            <meshStandardMaterial color="#e3b341" emissive="#e3b341" emissiveIntensity={0.45} />
          </mesh>
        </group>
      </Bob>

      {/* the two places you sign in: browser + desktop app */}
      <Orbit radius={3.1} speed={0.24} tilt={0.5}>
        <Block size={[0.7, 0.5, 0.09]} accent="#58a6ff" emissive={0.5} />
        <Block size={[0.5, 0.5, 0.09]} accent={accent} emissive={0.5} />
        <mesh>
          <sphereGeometry args={[0.24, 24, 18]} />
          <meshStandardMaterial color="#2a3350" emissive={accent} emissiveIntensity={0.4} />
        </mesh>
      </Orbit>

      <group position={[0, -2.15, 0]}>
        <PulseRings accent={accent} maxRadius={3} speed={0.35} />
      </group>
    </group>
  )
}

/* ================================================================== *
 * Step 04 — terminal authenticating, credentials verified
 * ================================================================== */

export function TerminalLoginScene({ accent }: SceneProps) {
  const check = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!check.current) return
    const t = motion ? clock.getElapsedTime() : 3
    const cycle = (t * 0.4) % 1
    const show = cycle > 0.6 ? Math.min((cycle - 0.6) / 0.15, 1) : 0
    check.current.scale.setScalar(motion ? show : 1)
  })

  return (
    <group>
      <ParticleField accent={accent} count={90} spread={12} />

      <Bob intensity={0.5}>
        <group rotation={[0.05, 0.2, 0]}>
          <WindowPanel width={5} height={3.2} accent={accent} screen="#070a12">
            <group position={[0, 0.15, 0]}>
              <CodeLines rows={7} width={3.9} accent={accent} typing seed={7} />
            </group>
            <Caret accent={accent} position={[-1.6, -0.86, 0.02]} />

            {/* auth confirmation badge */}
            <group ref={check} position={[1.62, -0.82, 0.06]}>
              <mesh>
                <circleGeometry args={[0.28, 28]} />
                <meshBasicMaterial color="#0f2a1a" />
              </mesh>
              <mesh>
                <torusGeometry args={[0.28, 0.025, 10, 40]} />
                <meshBasicMaterial color="#39d353" />
              </mesh>
              <CheckMark scale={0.6} position={[0, 0, 0.06]} />
            </group>
          </WindowPanel>
        </group>
      </Bob>

      {/* token travelling from terminal up to GitHub */}
      <group position={[0, 0.4, 0]}>
        <TravelPath
          from={[-1.6, 0.6, 0.4]}
          to={[3.1, 1.3, -0.6]}
          lift={1.4}
          accent="#e3b341"
          speed={0.3}
          payload={
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.5, 12]} />
              <meshStandardMaterial
                color="#e3b341"
                emissive="#e3b341"
                emissiveIntensity={0.7}
              />
            </mesh>
          }
        />
      </group>

      <CloudCluster accent="#58a6ff" scale={0.5} position={[3.1, 1.3, -0.6]} />
    </group>
  )
}

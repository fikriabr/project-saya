'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

import { useSceneMotion } from '../motion-context'
import {
  Block,
  Bob,
  CheckMark,
  CloudCluster,
  GridFloor,
  hashRandom,
  Orbit,
  ParticleField,
  ProgressArc,
  PulseRings,
  Spin,
  TravelPath,
  TrianglePrism,
  WindowPanel,
} from '../primitives'
import type { SceneProps } from './setup-scenes'

/* ================================================================== *
 * Step 11 — importing the GitHub repo into Vercel
 * ================================================================== */

export function VercelImportScene({ accent }: SceneProps) {
  const triangle = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!triangle.current) return
    const t = motion ? clock.getElapsedTime() : 2
    triangle.current.rotation.y = Math.sin(t * 0.4) * 0.5
  })

  return (
    <group position={[0, -0.1, 0]}>
      <ParticleField accent={accent} count={120} spread={13} />
      <GridFloor accent={accent} y={-2.2} size={16} divisions={16} />

      {/* source: GitHub */}
      <group position={[-3.1, 0.6, 0]}>
        <Bob intensity={0.35}>
          <CloudCluster accent="#58a6ff" scale={0.8} />
        </Bob>
      </group>

      {/* destination: Vercel */}
      <group position={[2.6, 0.2, 0]}>
        <Bob intensity={0.4}>
          <group ref={triangle}>
            <TrianglePrism size={1.5} accent={accent} />
          </group>
        </Bob>
        <group position={[0, -1.3, 0]}>
          <PulseRings
            accent="#ffffff"
            maxRadius={2.6}
            speed={0.34}
            thickness={0.016}
          />
        </group>
      </group>

      {/* repo being handed over */}
      <TravelPath
        from={[-3.1, 0.4, 0]}
        to={[2.6, 0.1, 0]}
        lift={1.9}
        accent="#ffffff"
        speed={0.24}
        payload={
          <Block size={[0.4, 0.4, 0.4]} accent="#58a6ff" emissive={0.8} />
        }
      />
    </group>
  )
}

/* ================================================================== *
 * Step 12 — configure project, then hit Deploy
 * ================================================================== */

export function VercelConfigScene({ accent }: SceneProps) {
  const button = useRef<THREE.Mesh>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!button.current) return
    const t = motion ? clock.getElapsedTime() : 0.4
    const pulse = 1 + Math.sin(t * 2.4) * 0.05
    button.current.scale.set(pulse, motion ? pulse : 1, 1)
    const material = button.current.material as THREE.MeshBasicMaterial
    material.opacity = 0.85 + Math.sin(t * 2.4) * 0.15
  })

  return (
    <group>
      <ParticleField accent={accent} count={90} spread={12} />

      <Bob intensity={0.45}>
        <group rotation={[0.05, 0.16, 0]}>
          <WindowPanel
            width={5.1}
            height={3.4}
            accent={accent}
            screen="#0a0d17"
          >
            {/* framework preset row */}
            <group position={[0, 0.92, 0]}>
              <mesh position={[-1.6, 0, 0.01]}>
                <planeGeometry args={[1.5, 0.1]} />
                <meshBasicMaterial color="#8d95ad" transparent opacity={0.8} />
              </mesh>
              <mesh position={[0.9, 0, 0.01]}>
                <planeGeometry args={[2.4, 0.34]} />
                <meshBasicMaterial color="#1a2033" />
              </mesh>
              <mesh position={[0.05, 0, 0.02]}>
                <planeGeometry args={[0.6, 0.1]} />
                <meshBasicMaterial color={accent} />
              </mesh>
            </group>

            {/* setting rows with toggles */}
            {[0, 1, 2].map((i) => (
              <group key={i} position={[0, 0.34 - i * 0.44, 0]}>
                <mesh position={[-1.6, 0, 0.01]}>
                  <planeGeometry args={[1.5, 0.09]} />
                  <meshBasicMaterial
                    color="#576080"
                    transparent
                    opacity={0.35}
                  />
                </mesh>
                <mesh position={[-1.6, 0, 0.015]}>
                  <planeGeometry args={[1.1 - i * 0.2, 0.09]} />
                  <meshBasicMaterial
                    color="#6b7595"
                    transparent
                    opacity={0.7}
                  />
                </mesh>
                <mesh position={[1.35, 0, 0.01]}>
                  <planeGeometry args={[0.5, 0.2]} />
                  <meshBasicMaterial color="#222941" />
                </mesh>
                <mesh position={[1.45, 0, 0.02]}>
                  <circleGeometry args={[0.075, 18]} />
                  <meshBasicMaterial color={i === 2 ? '#4a5678' : accent} />
                </mesh>
              </group>
            ))}

            {/* env var field */}
            <group position={[0, -0.86, 0]}>
              <mesh position={[-0.5, 0, 0.01]}>
                <planeGeometry args={[3.6, 0.32]} />
                <meshBasicMaterial color="#141a29" />
              </mesh>
              <mesh position={[-1.9, 0, 0.02]}>
                <planeGeometry args={[0.7, 0.08]} />
                <meshBasicMaterial color="#e3b341" transparent opacity={0.85} />
              </mesh>
              <mesh position={[-0.6, 0, 0.02]}>
                <planeGeometry args={[1.4, 0.08]} />
                <meshBasicMaterial color="#4a5678" />
              </mesh>
            </group>

            {/* Deploy button */}
            <mesh ref={button} position={[1.72, -0.86, 0.03]}>
              <planeGeometry args={[1.05, 0.34]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
            </mesh>
          </WindowPanel>
        </group>
      </Bob>

      <TrianglePrism
        size={0.42}
        position={[-2.42, 1.28, 0.3]}
        accent={accent}
        emissiveIntensity={0.5}
      />
    </group>
  )
}

/* ================================================================== *
 * Step 13 — build running: logs streaming, progress climbing
 * ================================================================== */

export function VercelBuildingScene({ accent }: SceneProps) {
  const logs = useRef<THREE.Group>(null)
  const gear = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  const logRows = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => 0.3 + hashRandom(4919 + i) * 0.65),
    [],
  )

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 5
    if (logs.current) {
      const revealed = motion
        ? (t * 1.5) % (logRows.length + 3)
        : logRows.length
      logs.current.children.forEach((child, i) => {
        const visible = i < revealed
        child.scale.x = visible ? 1 : 0.001
        const mesh = child.children[0] as THREE.Mesh | undefined
        const material = mesh?.material as THREE.MeshBasicMaterial | undefined
        if (material) material.opacity = visible ? 0.75 : 0
      })
    }
    if (gear.current) {
      gear.current.rotation.z = -t * 0.8
    }
  })

  return (
    <group position={[0, -0.1, 0]}>
      <ParticleField accent={accent} count={110} spread={13} />

      {/* progress ring around the build */}
      <group position={[-2.5, 0.3, 0]}>
        <ProgressArc accent={accent} radius={1.4} speed={0.2} />
        <group ref={gear}>
          <mesh>
            <torusGeometry args={[0.62, 0.1, 8, 6]} />
            <meshStandardMaterial
              color="#2a3350"
              emissive={accent}
              emissiveIntensity={0.5}
              metalness={0.5}
              roughness={0.35}
            />
          </mesh>
        </group>
        <TrianglePrism
          size={0.34}
          accent={accent}
          emissiveIntensity={0.25}
          color="#8d95ad"
        />
      </group>

      {/* streaming build log */}
      <Bob intensity={0.35}>
        <group position={[1.75, 0.2, 0]} rotation={[0.04, -0.2, 0]}>
          <WindowPanel width={4} height={3} accent={accent} screen="#06080f">
            <group ref={logs}>
              {logRows.map((w, i) => (
                <group key={i} position={[-1.7, 1.02 - i * 0.24, 0.01]}>
                  <mesh position={[(3.4 * w) / 2, 0, 0]}>
                    <planeGeometry args={[3.4 * w, 0.085]} />
                    <meshBasicMaterial
                      color={
                        i === 0 ? accent : i % 4 === 3 ? '#39d353' : '#4a5678'
                      }
                      transparent
                      opacity={0.75}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          </WindowPanel>
        </group>
      </Bob>
    </group>
  )
}

/* ================================================================== *
 * Step 14 — deployment finished, site is live
 * ================================================================== */

export function VercelLiveScene({ accent }: SceneProps) {
  const badge = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  const confetti = useMemo(() => {
    const palette = ['#39d353', '#7c9cff', '#e3b341', '#ffffff']
    return Array.from({ length: 26 }, (_, i) => {
      const base = 8123 + i * 6
      return {
        x: (hashRandom(base) - 0.5) * 8,
        y: hashRandom(base + 1) * 5,
        z: (hashRandom(base + 2) - 0.5) * 5,
        size: 0.08 + hashRandom(base + 3) * 0.1,
        speed: 0.4 + hashRandom(base + 4) * 0.7,
        color: palette[Math.floor(hashRandom(base + 5) * palette.length)],
      }
    })
  }, [])

  const flakes = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 1.2
    if (badge.current) {
      badge.current.scale.setScalar(1 + Math.sin(t * 1.8) * 0.04)
    }
    if (flakes.current) {
      flakes.current.children.forEach((child, i) => {
        const c = confetti[i]
        if (!c) return
        const y = motion ? (((c.y - t * c.speed) % 6) + 6) % 6 : c.y
        child.position.set(c.x, y - 2.6, c.z)
        child.rotation.set(t * c.speed, t * c.speed * 0.8, 0)
      })
    }
  })

  return (
    <group>
      <ParticleField accent={accent} count={140} spread={14} />
      <GridFloor accent={accent} y={-2.3} size={18} divisions={18} />

      {/* the live deployment */}
      <group ref={badge}>
        <Bob intensity={0.4}>
          <TrianglePrism size={1.7} accent={accent} emissiveIntensity={0.6} />
          <mesh position={[0, 0, -0.4]}>
            <circleGeometry args={[1.9, 48]} />
            <meshBasicMaterial color={accent} transparent opacity={0.08} />
          </mesh>
        </Bob>
      </group>

      <group position={[0, -0.1, 0]}>
        <PulseRings
          accent={accent}
          maxRadius={4}
          speed={0.28}
          thickness={0.02}
        />
      </group>

      {/* success badge */}
      <group position={[1.9, 1.5, 0.6]}>
        <Bob intensity={0.6}>
          <mesh>
            <circleGeometry args={[0.42, 32]} />
            <meshBasicMaterial color="#0f2a1a" />
          </mesh>
          <mesh>
            <torusGeometry args={[0.42, 0.03, 10, 44]} />
            <meshBasicMaterial color="#39d353" />
          </mesh>
          <CheckMark scale={0.85} position={[0, 0, 0.05]} />
        </Bob>
      </group>

      {/* visitors reaching the site from the edge network */}
      <Orbit radius={3.6} speed={0.22} tilt={0.5}>
        <mesh>
          <sphereGeometry args={[0.14, 18, 14]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.12, 18, 14]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.13, 18, 14]} />
          <meshStandardMaterial
            color="#7c9cff"
            emissive="#7c9cff"
            emissiveIntensity={0.8}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.11, 18, 14]} />
          <meshStandardMaterial
            color="#e3b341"
            emissive="#e3b341"
            emissiveIntensity={0.8}
          />
        </mesh>
      </Orbit>

      {/* confetti */}
      <group ref={flakes}>
        {confetti.map((c, i) => (
          <mesh key={i}>
            <boxGeometry args={[c.size, c.size, c.size * 0.4]} />
            <meshStandardMaterial
              color={c.color}
              emissive={c.color}
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ================================================================== *
 * Closing — the whole pipeline in one loop
 * ================================================================== */

export function RecapScene({ accent }: SceneProps) {
  return (
    <group>
      <ParticleField accent={accent} count={150} spread={14} />
      <GridFloor accent={accent} y={-2.4} size={18} divisions={18} />

      <Bob intensity={0.5}>
        <Spin speed={0.14}>
          <mesh>
            <torusKnotGeometry args={[1, 0.22, 128, 20]} />
            <meshStandardMaterial
              color="#161c2e"
              emissive={accent}
              emissiveIntensity={0.4}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
        </Spin>
      </Bob>

      {/* the four stations of the pipeline */}
      <Orbit radius={3.4} speed={0.2} tilt={0.45}>
        <group>
          <Block size={[0.55, 0.55, 0.55]} accent="#f0883e" emissive={0.55} />
        </group>
        <CloudCluster accent="#58a6ff" scale={0.4} />
        <group>
          <Block size={[0.5, 0.62, 0.08]} accent="#39d353" emissive={0.55} />
        </group>
        <TrianglePrism size={0.55} accent={accent} emissiveIntensity={0.5} />
      </Orbit>

      <PulseRings accent={accent} maxRadius={3.6} speed={0.24} />
    </group>
  )
}

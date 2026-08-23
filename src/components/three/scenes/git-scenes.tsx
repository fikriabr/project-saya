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
  CodeLines,
  GridFloor,
  hashRandom,
  Orbit,
  ParticleField,
  PlusSign,
  PulseRings,
  Spin,
  TravelPath,
  WindowPanel,
} from '../primitives'
import type { SceneProps } from './setup-scenes'

/** Deterministic scatter positions so server and client render the same tree. */
function useScatter(count: number, spread = 3.4, seed = 11) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Five independent draws per item, indexed rather than accumulated, so
        // the calculation stays pure.
        const base = seed * 7919 + i * 5
        return {
          from: [
            (hashRandom(base) - 0.5) * spread * 2,
            (hashRandom(base + 1) - 0.5) * spread,
            (hashRandom(base + 2) - 0.5) * spread * 1.4,
          ] as [number, number, number],
          size: 0.2 + hashRandom(base + 3) * 0.2,
          spin: hashRandom(base + 4) * Math.PI,
        }
      }),
    [count, spread, seed],
  )
}

/* ================================================================== *
 * Step 05 — an empty repository waiting to be filled
 * ================================================================== */

export function NewRepoScene({ accent }: SceneProps) {
  const lid = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!lid.current) return
    const t = motion ? clock.getElapsedTime() : 1
    lid.current.position.y = 1.35 + Math.sin(t * 0.8) * 0.14
    lid.current.rotation.z = Math.sin(t * 0.5) * 0.06
  })

  const wallColor = '#1a2033'

  return (
    <group position={[0, -0.4, 0]}>
      <ParticleField accent={accent} count={120} spread={12} />
      <GridFloor accent={accent} y={-1.9} size={15} divisions={15} />

      {/* open crate: floor + three walls */}
      <group>
        <mesh position={[0, -0.7, 0]}>
          <boxGeometry args={[2.4, 0.1, 2.4]} />
          <meshStandardMaterial
            color={wallColor}
            emissive={accent}
            emissiveIntensity={0.2}
          />
        </mesh>
        <mesh position={[0, -0.05, -1.15]}>
          <boxGeometry args={[2.4, 1.2, 0.1]} />
          <meshStandardMaterial
            color={wallColor}
            emissive={accent}
            emissiveIntensity={0.16}
          />
        </mesh>
        <mesh position={[-1.15, -0.05, 0]}>
          <boxGeometry args={[0.1, 1.2, 2.4]} />
          <meshStandardMaterial
            color={wallColor}
            emissive={accent}
            emissiveIntensity={0.16}
          />
        </mesh>
        <mesh position={[1.15, -0.05, 0]}>
          <boxGeometry args={[0.1, 1.2, 2.4]} />
          <meshStandardMaterial
            color={wallColor}
            emissive={accent}
            emissiveIntensity={0.16}
          />
        </mesh>
      </group>

      {/* the "New" plus hovering above the empty repo */}
      <group ref={lid} position={[0, 1.35, 0]}>
        <Spin speed={0.5}>
          <PlusSign color={accent} scale={1.5} />
        </Spin>
      </group>

      <PulseRings accent={accent} maxRadius={2.6} speed={0.4} />

      <Orbit radius={3.3} speed={0.2} tilt={0.55}>
        <Block size={[0.42, 0.54, 0.06]} accent="#39445f" emissive={0.3} />
        <Block size={[0.42, 0.54, 0.06]} accent="#39445f" emissive={0.3} />
      </Orbit>
    </group>
  )
}

/* ================================================================== *
 * Step 06 — git init: a plain folder becomes a repository
 * ================================================================== */

export function GitInitScene({ accent }: SceneProps) {
  const shards = useScatter(22, 3.2, 5)
  const group = useRef<THREE.Group>(null)
  const core = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 4
    const cycle = motion ? (t * 0.3) % 1 : 1
    const gather = Math.min(cycle / 0.7, 1)
    const eased = 1 - Math.pow(1 - gather, 3)

    if (group.current) {
      group.current.children.forEach((child, i) => {
        const s = shards[i]
        if (!s) return
        child.position.set(
          s.from[0] * (1 - eased),
          s.from[1] * (1 - eased),
          s.from[2] * (1 - eased),
        )
        child.rotation.y = s.spin + t * 0.4
        const fade = child as THREE.Mesh
        const material = fade.material as THREE.MeshStandardMaterial | undefined
        if (material) material.opacity = 0.25 + (1 - eased) * 0.6
      })
    }
    if (core.current) {
      core.current.scale.setScalar(0.4 + eased * 0.9)
    }
  })

  return (
    <group>
      <ParticleField accent={accent} count={110} spread={12} />
      <GridFloor accent={accent} y={-2.2} size={15} divisions={15} />

      {/* the .git core forming */}
      <group ref={core}>
        <Bob intensity={0.5}>
          <mesh>
            <octahedronGeometry args={[1.1, 0]} />
            <meshStandardMaterial
              color="#1b2135"
              emissive={accent}
              emissiveIntensity={0.45}
              roughness={0.3}
              metalness={0.45}
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[1.14, 0]} />
            <meshBasicMaterial
              color={accent}
              wireframe
              transparent
              opacity={0.4}
            />
          </mesh>
        </Bob>
      </group>

      {/* loose files converging into it */}
      <group ref={group}>
        {shards.map((s, i) => (
          <mesh key={i}>
            <boxGeometry args={[s.size, s.size * 1.25, 0.05]} />
            <meshStandardMaterial
              color="#39445f"
              emissive={accent}
              emissiveIntensity={0.25}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
      </group>

      <PulseRings accent={accent} maxRadius={3} speed={0.32} />
    </group>
  )
}

/* ================================================================== *
 * Step 07 — git add . : files fly onto the staging platform
 * ================================================================== */

export function GitAddScene({ accent }: SceneProps) {
  const count = 9
  const files = useScatter(count, 3.6, 23)
  const group = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = motion ? clock.getElapsedTime() : 6
    const cycle = motion ? (t * 0.24) % 1 : 1

    group.current.children.forEach((child, i) => {
      const f = files[i]
      if (!f) return
      // staggered arrival, left to right
      const start = (i / count) * 0.6
      const p = Math.max(0, Math.min((cycle - start) / 0.3, 1))
      const eased = 1 - Math.pow(1 - p, 3)
      const targetX = -1.8 + i * 0.45
      const targetY = -1.2
      child.position.set(
        f.from[0] + (targetX - f.from[0]) * eased,
        f.from[1] + 1.4 + (targetY - (f.from[1] + 1.4)) * eased,
        f.from[2] * (1 - eased),
      )
      child.rotation.set(0, f.spin * (1 - eased), (1 - eased) * 0.5)
    })
  })

  return (
    <group position={[0, 0.1, 0]}>
      <ParticleField accent={accent} count={100} spread={12} />

      {/* staging platform */}
      <group position={[0, -1.62, 0]}>
        <mesh>
          <boxGeometry args={[4.6, 0.18, 1.5]} />
          <meshStandardMaterial
            color="#171d2e"
            emissive={accent}
            emissiveIntensity={0.24}
            roughness={0.4}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.1, 0.76]}>
          <planeGeometry args={[4.4, 0.05]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <PulseRings
          accent={accent}
          maxRadius={3.2}
          speed={0.4}
          thickness={0.016}
        />
      </group>

      {/* the files being staged */}
      <group ref={group}>
        {files.map((f, i) => (
          <mesh key={i}>
            <boxGeometry args={[0.34, 0.44, 0.06]} />
            <meshStandardMaterial
              color="#212a44"
              emissive={i % 3 === 0 ? accent : '#4a5678'}
              emissiveIntensity={0.4}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ================================================================== *
 * Step 08 — git commit: staged files sealed into one object
 * ================================================================== */

export function GitCommitScene({ accent }: SceneProps) {
  const stack = useRef<THREE.Group>(null)
  const seal = useRef<THREE.Group>(null)
  const motion = useSceneMotion()

  useFrame(({ clock }) => {
    const t = motion ? clock.getElapsedTime() : 3.4
    const cycle = motion ? (t * 0.32) % 1 : 0.9
    const compress = Math.min(cycle / 0.6, 1)
    const eased = 1 - Math.pow(1 - compress, 3)

    if (stack.current) {
      stack.current.children.forEach((child, i) => {
        const spread = (i - 2) * 0.5
        child.position.x = spread * (1 - eased)
        child.position.y = (i % 2 === 0 ? 0.12 : -0.12) * (1 - eased)
        child.scale.setScalar(1 - eased * 0.35)
        const mesh = child as THREE.Mesh
        const material = mesh.material as THREE.MeshStandardMaterial | undefined
        if (material) material.opacity = 1 - eased * 0.75
      })
    }
    if (seal.current) {
      const show = Math.max(0, Math.min((cycle - 0.55) / 0.25, 1))
      seal.current.scale.setScalar(0.2 + show * 1)
      seal.current.rotation.y = t * 0.5
    }
  })

  return (
    <group>
      <ParticleField accent={accent} count={100} spread={12} />
      <GridFloor accent={accent} y={-2.2} size={15} divisions={15} />

      {/* staged files collapsing */}
      <group ref={stack}>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i}>
            <boxGeometry args={[0.36, 0.48, 0.06]} />
            <meshStandardMaterial
              color="#212a44"
              emissive={accent}
              emissiveIntensity={0.3}
              transparent
              opacity={1}
            />
          </mesh>
        ))}
      </group>

      {/* the sealed commit object */}
      <group ref={seal}>
        <Bob intensity={0.4}>
          <mesh>
            <boxGeometry args={[1.35, 1.35, 1.35]} />
            <meshStandardMaterial
              color="#1c2338"
              emissive={accent}
              emissiveIntensity={0.4}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
          {/* seal bands */}
          <mesh>
            <boxGeometry args={[1.42, 0.14, 1.42]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.7}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.14, 1.42, 1.42]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.7}
            />
          </mesh>
          {/* hash ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.78, 0]}>
            <torusGeometry args={[0.5, 0.035, 10, 44]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </Bob>
      </group>

      <PulseRings accent={accent} maxRadius={2.8} speed={0.36} />
    </group>
  )
}

/* ================================================================== *
 * Step 09 — git push: commit travels from local disk to GitHub
 * ================================================================== */

export function GitPushScene({ accent }: SceneProps) {
  return (
    <group position={[0, -0.2, 0]}>
      <ParticleField accent={accent} count={130} spread={13} />
      <GridFloor accent={accent} y={-2.1} size={16} divisions={16} />

      {/* local machine */}
      <group position={[-3, -1.35, 0]}>
        <mesh>
          <cylinderGeometry args={[1.05, 1.2, 0.24, 32]} />
          <meshStandardMaterial
            color="#171d2e"
            emissive={accent}
            emissiveIntensity={0.2}
            roughness={0.45}
            metalness={0.35}
          />
        </mesh>
        <Bob intensity={0.45}>
          <Block
            position={[0, 0.75, 0]}
            size={[0.8, 0.8, 0.8]}
            accent={accent}
            emissive={0.45}
          />
        </Bob>
        <PulseRings
          accent={accent}
          maxRadius={1.9}
          speed={0.5}
          thickness={0.015}
        />
      </group>

      {/* remote: GitHub */}
      <group position={[3, 0.9, 0]}>
        <Bob intensity={0.35}>
          <CloudCluster accent="#58a6ff" scale={0.95} />
        </Bob>
        <PulseRings
          accent="#58a6ff"
          maxRadius={2.4}
          speed={0.3}
          thickness={0.015}
        />
      </group>

      {/* three commits in flight */}
      {[0, 0.33, 0.66].map((offset, i) => (
        <group key={i}>
          <TravelPath
            from={[-3, -0.5, 0]}
            to={[3, 0.7, 0]}
            lift={2 + i * 0.35}
            accent={accent}
            speed={0.26}
            dashed={i === 0}
            payload={
              <Block
                size={[0.32, 0.32, 0.32]}
                accent={accent}
                emissive={0.85}
                position={[0, offset * 0.001, 0]}
              />
            }
          />
        </group>
      ))}
    </group>
  )
}

/* ================================================================== *
 * Step 10 — the repo page on GitHub, files confirmed
 * ================================================================== */

export function RepoLiveScene({ accent }: SceneProps) {
  return (
    <group>
      <ParticleField accent={accent} count={100} spread={12} />

      <Bob intensity={0.5}>
        <group rotation={[0.04, -0.18, 0]}>
          <WindowPanel width={5} height={3.3} accent={accent}>
            {/* repo header row */}
            <mesh position={[-1.2, 1.02, 0.01]}>
              <planeGeometry args={[2.1, 0.16]} />
              <meshBasicMaterial color={accent} transparent opacity={0.85} />
            </mesh>

            {/* file rows */}
            {Array.from({ length: 6 }, (_, i) => (
              <group key={i} position={[0, 0.52 - i * 0.3, 0]}>
                <mesh position={[-2.05, 0, 0.01]}>
                  <planeGeometry args={[0.16, 0.18]} />
                  <meshBasicMaterial color="#4a5678" />
                </mesh>
                <mesh position={[-1.3, 0, 0.01]}>
                  <planeGeometry args={[1.2, 0.1]} />
                  <meshBasicMaterial
                    color="#8d95ad"
                    transparent
                    opacity={0.75}
                  />
                </mesh>
                <mesh position={[0.7, 0, 0.01]}>
                  <planeGeometry args={[1.6, 0.08]} />
                  <meshBasicMaterial
                    color="#3c4665"
                    transparent
                    opacity={0.7}
                  />
                </mesh>
                <mesh position={[1.95, 0, 0.01]}>
                  <planeGeometry args={[0.42, 0.08]} />
                  <meshBasicMaterial
                    color="#39445f"
                    transparent
                    opacity={0.7}
                  />
                </mesh>
              </group>
            ))}

            <group position={[1.86, 1.02, 0.06]}>
              <mesh>
                <circleGeometry args={[0.26, 28]} />
                <meshBasicMaterial color="#0f2a1a" />
              </mesh>
              <CheckMark scale={0.55} position={[0, 0, 0.03]} />
            </group>
          </WindowPanel>
        </group>
      </Bob>

      <CloudCluster
        accent="#58a6ff"
        scale={0.42}
        position={[-2.9, 1.9, -1.2]}
      />
      <Orbit radius={3.6} speed={0.16} tilt={0.62}>
        <Block size={[0.3, 0.38, 0.05]} accent="#4a5678" emissive={0.3} />
        <Block size={[0.3, 0.38, 0.05]} accent="#4a5678" emissive={0.3} />
        <Block size={[0.3, 0.38, 0.05]} accent="#4a5678" emissive={0.3} />
      </Orbit>
    </group>
  )
}

/** Small helper reused by the recap scene. */
export function CommitTrail({ accent }: SceneProps) {
  return (
    <Spin speed={0.12}>
      <CodeLines rows={4} width={2} accent={accent} />
    </Spin>
  )
}

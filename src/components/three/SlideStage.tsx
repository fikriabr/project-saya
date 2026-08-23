'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'framer-motion'
import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'

import type { SceneKey } from '@/data/slides'

import { SceneMotionContext } from './motion-context'
import { SceneLights } from './primitives'
import { sceneRegistry } from './scenes/registry'

/** Subtle parallax: the camera leans toward the pointer. */
function CameraRig({ enabled }: { enabled: boolean }) {
  const { camera } = useThree()
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!enabled) return
    const onMove = (event: PointerEvent) => {
      target.current.x = (event.clientX / window.innerWidth - 0.5) * 2
      target.current.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [enabled])

  useFrame((_, delta) => {
    if (!enabled) return
    const damping = 1 - Math.pow(0.001, delta)
    camera.position.x += (target.current.x * 1.1 - camera.position.x) * damping
    camera.position.y +=
      (-target.current.y * 0.7 + 0.2 - camera.position.y) * damping
    camera.lookAt(0, 0, 0)
  })

  return null
}

/** Fades and scales a scene in when the slide changes. */
function SceneIntro({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const life = useRef(0)

  useFrame((_, delta) => {
    if (!group.current) return
    life.current = Math.min(life.current + delta * 1.8, 1)
    const eased = 1 - Math.pow(1 - life.current, 3)
    group.current.scale.setScalar(0.82 + eased * 0.18)
    group.current.position.y = (1 - eased) * -0.6
  })

  return <group ref={group}>{children}</group>
}

export type SlideStageProps = {
  scene: SceneKey
  accent: string
  /** Bumped on every slide change so the scene remounts and replays. */
  playKey: string
}

export function SlideStage({ scene, accent, playKey }: SlideStageProps) {
  const reduced = useReducedMotion()
  const motionEnabled = !reduced
  const Scene = sceneRegistry[scene]

  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [0, 0.2, 8.4], fov: 42, near: 0.1, far: 60 }}
      frameloop={motionEnabled ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      // The deck is decorative; slide meaning always lives in the DOM text.
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <SceneMotionContext.Provider value={motionEnabled}>
        <fog attach="fog" args={['#05060a', 12, 26]} />
        <SceneLights accent={accent} />
        <Suspense fallback={null}>
          <SceneIntro key={playKey}>
            <Scene accent={accent} />
          </SceneIntro>
        </Suspense>
        <CameraRig enabled={motionEnabled} />
      </SceneMotionContext.Provider>
    </Canvas>
  )
}

export default SlideStage

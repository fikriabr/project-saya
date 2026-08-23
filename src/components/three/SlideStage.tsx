'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from 'framer-motion'
import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

import type { SceneKey } from '@/data/slides'

import { SceneMotionContext } from './motion-context'
import { SceneLights } from './primitives'
import { sceneRegistry } from './scenes/registry'

/**
 * How far right the scene sits on desktop, as a fraction of the canvas width.
 *
 * The canvas is wider than its column and bleeds left under the text (see
 * `.stage-bleed` in globals.css). Without this offset the subject would sit at
 * the centre of that wide canvas, which reads as too far left. Raise this value
 * to push the animation further right, lower it to bring it back.
 *
 * This is a *request*, not a guarantee: `SceneFraming` clamps it so the right
 * edge of the scene never leaves the frame.
 */
const DESKTOP_SCENE_SHIFT = 0.17

/** Scene is scaled down slightly on desktop so it reads as a panel, not a wall. */
const DESKTOP_SCENE_SCALE = 0.84

/**
 * Half-width of the widest scene subject in world units, measured from the
 * scene files: the roadmap platforms reach x = ±4.5 and `git push` puts a cloud
 * cluster at x ≈ 4.5. Ambient particles and the grid deliberately run past this
 * and are allowed to bleed off-screen.
 */
const SCENE_HALF_WIDTH = 4.7

/** World units kept clear on the right, absorbing the camera parallax sway. */
const EDGE_MARGIN = 0.6

/** True from the `lg` breakpoint up, matching the CSS that adds the bleed. */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return isDesktop
}

/**
 * Scales and positions the scene inside the canvas.
 *
 * The shift is expressed as a fraction of the visible world width so it stays
 * proportional at any window size, then clamped to whatever room is actually
 * left after accounting for the scene's own width. That clamp is what keeps the
 * right-hand side from being cut off on narrow or short windows, where the
 * frame is small and the requested shift would push the scene past the edge.
 */
function SceneFraming({
  desktop,
  children,
}: {
  desktop: boolean
  children: React.ReactNode
}) {
  const viewport = useThree((state) => state.viewport)

  const scale = desktop ? DESKTOP_SCENE_SCALE : 1
  const halfFrame = viewport.width / 2
  const halfContent = SCENE_HALF_WIDTH * scale

  // Never let the scene's right edge cross the frame edge.
  const maxShift = Math.max(0, halfFrame - halfContent - EDGE_MARGIN)
  const requested = viewport.width * DESKTOP_SCENE_SHIFT
  const shift = desktop ? Math.min(requested, maxShift) : 0

  return (
    <group position={[shift, 0, 0]} scale={scale}>
      {children}
    </group>
  )
}

/**
 * Subtle parallax: the camera leans toward the pointer.
 *
 * The camera is read from the per-frame state rather than `useThree()`, because
 * driving it imperatively is the idiomatic r3f approach but mutating a value
 * returned from a hook is not allowed under React 19's rules.
 */
function CameraRig({ enabled }: { enabled: boolean }) {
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

  useFrame((state, delta) => {
    if (!enabled) return
    const { camera } = state
    const damping = 1 - Math.pow(0.001, delta)
    // Kept gentle: a wide sway would swing the offset scene past the frame edge,
    // which is the very clipping `SceneFraming` works to avoid.
    camera.position.x += (target.current.x * 0.6 - camera.position.x) * damping
    camera.position.y +=
      (-target.current.y * 0.45 + 0.2 - camera.position.y) * damping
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
  const isDesktop = useIsDesktop()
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
          <SceneFraming desktop={isDesktop}>
            <SceneIntro key={playKey}>
              <Scene accent={accent} />
            </SceneIntro>
          </SceneFraming>
        </Suspense>
        <CameraRig enabled={motionEnabled} />
      </SceneMotionContext.Provider>
    </Canvas>
  )
}

export default SlideStage

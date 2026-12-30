import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, DepthOfField } from '@react-three/postprocessing'
import * as THREE from 'three'
import { Terrain, Grass, SpriteFlowers, LeafSprites, SpriteScale, Sky, Clouds, SUN, FOG } from './world/Landscape'
import { Pollen, DriftingPetals, LightRays } from './world/Atmosphere'
import Flowers from './flowers/Flowers'
import PhotoFlowers from './garden/PhotoFlowers'
import Butterflies from './creatures/Butterflies'
import Rabbits from './creatures/Rabbits'
import CameraDirector from './camera/CameraDirector'
import { windUniforms } from './shaders/wind'
import { live, useValley } from './store'
import { REEL, reel, tod, MOON, SUN_DAY_DIR, SUN_SET_DIR, FOG_DAY_COL, FOG_DUSK_COL, FOG_NIGHT_COL, MODE_TARGETS } from './night/tod'
import { NightGrade } from './night/NightGrade'
import Fireflies from './night/Fireflies'
import NightFlowers from './night/NightFlowers'
import FireflyHearts from './night/FireflyHearts'
import DayNightFlowers from './night/DayNightFlowers'
import RealGrass from './night/RealGrass'
import { ReelDriver, ReelCamera, updateOverlay } from './night/Reel'
import { PATH } from './world/terrain'

const QUALITY = {
  low: { flowers: 0.35, grass: 16000, realGrass: 18000, sprites: 40000, leaves: 25000, butterflies: 10, shadows: 512, dof: false, msaa: 0 },
  medium: { flowers: 0.55, grass: 28000, realGrass: 32000, sprites: 70000, leaves: 40000, butterflies: 16, shadows: 1024, dof: false, msaa: 0 },
  high: { flowers: 0.8, grass: 45000, realGrass: 55000, sprites: 110000, leaves: 65000, butterflies: 22, shadows: 1024, dof: false, msaa: 2 },
  ultra: { flowers: 1, grass: 120000, realGrass: 120000, sprites: 320000, leaves: 200000, butterflies: 24, shadows: 2048, dof: true, msaa: 4 },
}

const damp = THREE.MathUtils.damp
const SUNSET_C = new THREE.Color('#ff7a4a')
const MOON_C = new THREE.Color('#bcd0ff')
const HEMI_SKY_DAY = new THREE.Color('#ffd9b4')
const HEMI_SKY_DUSK = new THREE.Color('#f4a68e')
const HEMI_SKY_NIGHT = new THREE.Color('#6f85c4')
const HEMI_GND_DAY = new THREE.Color('#4f6a2a')
const HEMI_GND_NIGHT = new THREE.Color('#1d2838')

function Clock() {
  useFrame((_, dt) => {
    live.time = REEL ? 40 + reel.t : live.time + Math.min(dt, 0.05)   // reel mode: time comes from the frame number
    windUniforms.uTime.value = live.time
    if (REEL) updateOverlay(reel.t)
  }, -10)
  return null
}

/** Interactive day / dusk / night controller: smoothly transitions sky, sun, moon, fog,
 *  day-night flower twins, opening moonflowers, and waking fireflies. */
function TimeController() {
  const mode = useValley((s) => s.mode)
  const sunLerpRef = useRef(0)
  const moonInit = useRef(false)
  const bloomTRef = useRef(0)

  useEffect(() => {
    if (!moonInit.current) {
      // Position the moon in the upper-right sky ahead of the opening garden view
      const p0 = PATH.getPointAt(0.17)
      const p1 = PATH.getPointAt(0.22)
      const fw = p1.sub(p0).setY(0).normalize()
      const yaw = 0.28
      const fx = fw.x * Math.cos(yaw) - fw.z * Math.sin(yaw)
      const fz = fw.x * Math.sin(yaw) + fw.z * Math.cos(yaw)
      const el = 0.36
      MOON.set(fx * Math.cos(el), Math.sin(el), fz * Math.cos(el)).normalize()
      moonInit.current = true
    }
    // Notify overlay that WebGL scene is ready
    const t = requestAnimationFrame(() => useValley.getState().set({ ready: true }))
    return () => cancelAnimationFrame(t)
  }, [])

  useFrame(({ scene }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const target = MODE_TARGETS[mode] || MODE_TARGETS.day
    const speed = 1.65

    tod.uDusk.value = damp(tod.uDusk.value, target.dusk, speed, dt)
    tod.uNight.value = damp(tod.uNight.value, target.night, speed, dt)
    sunLerpRef.current = damp(sunLerpRef.current, target.sunLerp, speed, dt)

    // Night blooms open steadily when night deepens, gently peek at dusk, and close by day
    if (mode === 'night') {
      bloomTRef.current = Math.min(5.2, bloomTRef.current + dt * 1.15)
    } else if (mode === 'dusk') {
      bloomTRef.current = damp(bloomTRef.current, 1.35, 0.9, dt)
    } else {
      bloomTRef.current = Math.max(0, bloomTRef.current - dt * 1.8)
    }
    tod.uBloomT.value = bloomTRef.current

    SUN.copy(SUN_DAY_DIR).lerp(SUN_SET_DIR, sunLerpRef.current).lerp(MOON, tod.uNight.value).normalize()
    FOG.color.copy(FOG_DAY_COL).lerp(FOG_DUSK_COL, tod.uDusk.value).lerp(FOG_NIGHT_COL, tod.uNight.value)
    if (scene.fog) scene.fog.color.copy(FOG.color)
  }, -5)

  return null
}

/** Warm sun whose shadow frustum follows the camera (rabbits and butterflies cast soft shadows) */
function Sun({ mapSize }) {
  const light = useRef()
  const hemi = useRef()
  useFrame(({ camera }) => {
    const n = tod.uNight.value, d = tod.uDusk.value
    const l = light.current
    if (l) {
      l.target.position.set(camera.position.x, camera.position.y - 1, camera.position.z - 6)
      l.position.copy(l.target.position).addScaledVector(SUN, 40)
      l.target.updateMatrixWorld()
      l.intensity = 2.3 * (1 - 0.32 * d) * (1 - 0.25 * n)
      l.color.set('#ffb877').lerp(SUNSET_C, d).lerp(MOON_C, n)
    }
    const h = hemi.current
    if (h) {
      h.intensity = 1.05 * (1 - 0.15 * d) * (1 - 0.22 * n)
      h.color.copy(HEMI_SKY_DAY).lerp(HEMI_SKY_DUSK, d).lerp(HEMI_SKY_NIGHT, n)
      h.groundColor.copy(HEMI_GND_DAY).lerp(HEMI_GND_NIGHT, n)
    }
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#ffd9b4', '#4f6a2a', 1.05]} />
      <directionalLight
        ref={light} intensity={2.3} color="#ffb877" castShadow
        shadow-mapSize={[mapSize, mapSize]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-near={1} shadow-camera-far={90}
      />
    </>
  )
}

const FX = new URLSearchParams(window.location.search).get('fx') !== '0' // ?fx=0 turns off post effects (debugging)

export default function World({ quality = 'high' }) {
  const q = QUALITY[quality] || QUALITY.high
  return (
    <>
      <Clock />
      {!REEL && <TimeController />}
      <SpriteScale />
      <fog attach="fog" args={[FOG.color, FOG.near, FOG.far]} />
      <Sun mapSize={q.shadows} />
      <Sky />
      <Clouds />
      <Terrain />
      <Grass count={REEL ? Math.round(q.grass * 0.5) : q.grass} />
      {!location.search.includes('nog') && <RealGrass blades={q.realGrass} from={REEL ? 0.12 : 0.08} to={REEL ? 0.32 : 0.42} />}
      <LeafSprites count={q.leaves} />
      <SpriteFlowers count={q.sprites} />
      {/* Hand-built 3D species complement the photo flowers and day/night morphing blooms */}
      {!REEL && <Flowers density={q.flowers * 0.5} />}
      <PhotoFlowers quality={quality} />
      {!REEL && <Rabbits />}
      {!location.search.includes('nob') && <Butterflies count={q.butterflies} />}
      <Pollen />
      <DriftingPetals />
      <LightRays />
      {REEL ? <><ReelDriver /><ReelCamera /></> : <CameraDirector />}
      <DayNightFlowers />
      <NightFlowers />
      <Fireflies />
      {REEL && <FireflyHearts />}
      {FX && <EffectComposer multisampling={q.msaa}>
        {q.dof ? <DepthOfField worldFocusDistance={4.5} worldFocusRange={9} bokehScale={2.2} /> : <></>}
        <NightGrade />
        <Bloom mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.25} intensity={0.48} radius={0.68} />
        <Vignette eskil={false} offset={0.35} darkness={0.42} />
      </EffectComposer>}
    </>
  )
}

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const BASE_EVENT_HORIZON_RADIUS = 2.2

const DEFAULT_PROFILE = {
  colors: {
    hot: '#ffffff',
    mid: '#ff8a00',
    outer: '#e52e71',
  },
  diskInnerRadius: 2.5,
  diskWidth: 8,
  diskOpacity: 0.82,
  eventHorizonRadius: 2.2,
  rotationSpeed: 0.2,
  wobbleAmplitude: 0.05,
  starOpacity: 0.6,
  starScale: 1,
  diskTiltX: Math.PI / 18,
  diskTiltZ: Math.PI / 12,
}

function normalizeProfile(profile) {
  return {
    ...DEFAULT_PROFILE,
    ...profile,
    colors: {
      ...DEFAULT_PROFILE.colors,
      ...(profile?.colors || {}),
    },
  }
}

function pseudoRandom(seed) {
  const value = Math.sin(seed * 12.9898 + seed * 78.233) * 43758.5453123
  return value - Math.floor(value)
}

function createDiskGeometry(profile, seed) {
  const count = 48000
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)

  const hot = new THREE.Color(profile.colors.hot)
  const mid = new THREE.Color(profile.colors.mid)
  const outer = new THREE.Color(profile.colors.outer)

  for (let i = 0; i < count; i += 1) {
    const idx = i * 3
    const angle = pseudoRandom(seed + i * 1.37) * Math.PI * 2
    const radialNoise = Math.pow(pseudoRandom(seed + i * 2.19), 0.72)
    const radius = profile.diskInnerRadius + radialNoise * profile.diskWidth
    const thickness = (pseudoRandom(seed + i * 3.43) - 0.5) * (1 / Math.max(radius - 0.7, 0.25)) * 2.4

    positions[idx] = Math.cos(angle) * radius
    positions[idx + 1] = thickness
    positions[idx + 2] = Math.sin(angle) * radius

    const warmMix = Math.min(1, radialNoise * 1.85)
    const warmR = hot.r + (mid.r - hot.r) * warmMix
    const warmG = hot.g + (mid.g - hot.g) * warmMix
    const warmB = hot.b + (mid.b - hot.b) * warmMix

    colors[idx] = warmR + (outer.r - warmR) * radialNoise
    colors[idx + 1] = warmG + (outer.g - warmG) * radialNoise
    colors[idx + 2] = warmB + (outer.b - warmB) * radialNoise
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()

  return geometry
}

function createStarsGeometry(seed) {
  const count = 5200
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const spread = 220

  for (let i = 0; i < count * 3; i += 1) {
    positions[i] = (pseudoRandom(seed + i * 1.13) - 0.5) * spread
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.computeBoundingSphere()

  return geometry
}

function SingularityLayer({ profile, active, seed }) {
  const diskGroupRef = useRef(null)
  const starsRef = useRef(null)
  const horizonRef = useRef(null)
  const diskMaterialRef = useRef(null)
  const starsMaterialRef = useRef(null)
  const blendStateRef = useRef({
    opacity: active ? 1 : 0,
    scale: active ? 1 : 0.9,
  })

  const diskGeometry = useMemo(() => createDiskGeometry(profile, seed), [profile, seed])
  const starsGeometry = useMemo(() => createStarsGeometry(seed + 7000), [seed])

  useEffect(() => {
    return () => {
      diskGeometry.dispose()
      starsGeometry.dispose()
    }
  }, [diskGeometry, starsGeometry])

  useFrame((state, delta) => {
    const blendState = blendStateRef.current
    const blendSpeed = 1 - Math.exp(-delta * 5)
    const targetOpacity = active ? 1 : 0
    const targetScale = active ? 1 : 0.9

    blendState.opacity += (targetOpacity - blendState.opacity) * blendSpeed
    blendState.scale += (targetScale - blendState.scale) * blendSpeed

    if (diskMaterialRef.current) {
      diskMaterialRef.current.opacity = profile.diskOpacity * blendState.opacity
    }

    if (starsMaterialRef.current) {
      starsMaterialRef.current.opacity = profile.starOpacity * blendState.opacity
    }

    if (starsRef.current) {
      starsRef.current.visible = blendState.opacity > 0.01
      starsRef.current.rotation.y += delta * 0.01 * (active ? 1 : 0.6)
      starsRef.current.scale.setScalar(profile.starScale * (0.85 + blendState.opacity * 0.15))
    }

    if (diskGroupRef.current) {
      diskGroupRef.current.visible = blendState.opacity > 0.01
      diskGroupRef.current.rotation.y -= delta * profile.rotationSpeed * (0.5 + blendState.opacity * 0.5)
      diskGroupRef.current.rotation.x =
        profile.diskTiltX + Math.cos(state.clock.elapsedTime * 0.35 + seed) * profile.wobbleAmplitude
      diskGroupRef.current.rotation.z =
        profile.diskTiltZ + Math.sin(state.clock.elapsedTime * 0.5 + seed) * profile.wobbleAmplitude
      diskGroupRef.current.scale.setScalar(blendState.scale)
    }

    if (horizonRef.current) {
      horizonRef.current.scale.setScalar(profile.eventHorizonRadius / BASE_EVENT_HORIZON_RADIUS)
    }
  })

  return (
    <group>
      <points ref={starsRef} geometry={starsGeometry}>
        <pointsMaterial
          ref={starsMaterialRef}
          color="#ffffff"
          size={0.1}
          transparent
          opacity={active ? profile.starOpacity : 0}
          depthWrite={false}
        />
      </points>

      <group ref={diskGroupRef}>
        <points geometry={diskGeometry}>
          <pointsMaterial
            ref={diskMaterialRef}
            size={0.05}
            vertexColors
            blending={THREE.AdditiveBlending}
            transparent
            opacity={active ? profile.diskOpacity : 0}
            depthWrite={false}
          />
        </points>

        <mesh ref={horizonRef}>
          <sphereGeometry args={[BASE_EVENT_HORIZON_RADIUS, 64, 64]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
      </group>
    </group>
  )
}

export default function BlackHole({ profiles, activeIndex }) {
  const normalizedProfiles = useMemo(
    () => profiles.map((profile) => normalizeProfile(profile)),
    [profiles],
  )

  return (
    <group>
      {normalizedProfiles.map((profile, index) => (
        <SingularityLayer
          key={`singularity-layer-${index}`}
          profile={profile}
          active={index === activeIndex}
          seed={index * 10000 + 31}
        />
      ))}
    </group>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three' // wait it's just 'three'
import { Html } from '@react-three/drei'

// Just a quick way to import THREE
import * as THREE_LIBS from 'three'

// Shader for the Event Horizon (gravitational lens effect can be faked, but let's keep it simple first)
const blackHoleMaterial = new THREE_LIBS.MeshBasicMaterial({ color: 0x000000 })

export default function BlackHole() {
    const diskRef = useRef()
    const starsRef = useRef()
    const jetsRef = useRef()

    // Accretion disk particles
    const [diskGeometry, diskMaterial] = useMemo(() => {
        const particleCount = 50000
        const geometry = new THREE_LIBS.BufferGeometry()
        const positions = new Float32Array(particleCount * 3)
        const colors = new Float32Array(particleCount * 3)
        const sizes = new Float32Array(particleCount)

        const color1 = new THREE_LIBS.Color('#ff8a00') // Bright orange/yellow
        const color2 = new THREE_LIBS.Color('#e52e71') // Deep red/pink for outer edges
        const color3 = new THREE_LIBS.Color('#ffffff') // White hot inner

        for (let i = 0; i < particleCount; i++) {
            // Random angle and radius
            const angle = Math.random() * Math.PI * 2
            // Inner radius around event horizon (e.g. radius 2), outer radius up to 10
            const radius = 2.5 + Math.random() * 8

            // Elliptical distribution concentrated near equator
            const height = (Math.random() - 0.5) * (1 / (radius - 1)) * 2

            positions[i * 3] = Math.cos(angle) * radius
            positions[i * 3 + 1] = height
            positions[i * 3 + 2] = Math.sin(angle) * radius

            // Color gradient based on radius
            let mixRatio = (radius - 2.5) / 8
            let finalColor = color3.clone().lerp(color1, mixRatio * 2).lerp(color2, mixRatio * 1.5)

            colors[i * 3] = finalColor.r
            colors[i * 3 + 1] = finalColor.g
            colors[i * 3 + 2] = finalColor.b

            sizes[i] = Math.random() * 0.05
        }

        geometry.setAttribute('position', new THREE_LIBS.BufferAttribute(positions, 3))
        geometry.setAttribute('color', new THREE_LIBS.BufferAttribute(colors, 3))
        geometry.setAttribute('size', new THREE_LIBS.BufferAttribute(sizes, 1))

        const material = new THREE_LIBS.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            blending: THREE_LIBS.AdditiveBlending,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        })

        return [geometry, material]
    }, [])

    // Background stars
    const [starsGeometry, starsMaterial] = useMemo(() => {
        const geo = new THREE_LIBS.BufferGeometry()
        const pos = new Float32Array(5000 * 3)
        for (let i = 0; i < 5000 * 3; i++) {
            pos[i] = (Math.random() - 0.5) * 200
        }
        geo.setAttribute('position', new THREE_LIBS.BufferAttribute(pos, 3))
        const mat = new THREE_LIBS.PointsMaterial({
            color: 0xffffff,
            size: 0.1,
            transparent: true,
            opacity: 0.6
        })
        return [geo, mat]
    }, [])

    useFrame((state, delta) => {
        if (diskRef.current) {
            diskRef.current.rotation.y -= delta * 0.2
            // Add slight wobble
            diskRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.05
            diskRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.05
        }
        if (starsRef.current) {
            starsRef.current.rotation.y += delta * 0.01
        }
    })

    return (
        <group>
            {/* Background Stars */}
            <points ref={starsRef} geometry={starsGeometry} material={starsMaterial} />

            <group rotation={[Math.PI / 18, 0, Math.PI / 12]}>
                {/* Accretion Disk */}
                <points ref={diskRef} geometry={diskGeometry} material={diskMaterial} />

                {/* Event Horizon */}
                <mesh>
                    <sphereGeometry args={[2.2, 64, 64]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
            </group>
        </group>
    )
}

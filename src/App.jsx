import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import BlackHole from './BlackHole'
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Disc, Activity } from 'lucide-react'

const SINGULARITIES = [
  {
    id: 'ton-618',
    name: 'TON 618',
    subtitle: 'Cosmic Anomaly Unveiled',
    description:
      'An ultramassive black hole, one of the most massive classified objects within the observable universe. Residing at the center of an extremely luminous quasar. Emitting light 140 trillion times that of our sun.',
    metrics: [
      { label: 'Mass', value: '6.6 × 10¹⁰ M☉' },
      { label: 'Schwarzschild Radius', value: '0.021 Light-Years' },
      { label: 'Distance from Earth', value: '10.4 Billion Ly' },
      { label: 'Luminosity', value: '1.4 × 10¹⁴ L☉' },
    ],
    visual: {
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
    },
  },
  {
    id: 'sagittarius-a-star',
    name: 'SAGITTARIUS A*',
    subtitle: 'Galactic Core Lock',
    description:
      'The supermassive black hole at the center of the Milky Way. Compared to TON 618 it is far smaller, but much closer, making it the primary target for high-resolution event horizon observations.',
    metrics: [
      { label: 'Mass', value: '4.1 × 10⁶ M☉' },
      { label: 'Schwarzschild Radius', value: '12.1 Million Km' },
      { label: 'Distance from Earth', value: '26,700 Ly' },
      { label: 'Emission', value: 'Variable Radio / Infrared' },
    ],
    visual: {
      colors: {
        hot: '#f6fff1',
        mid: '#6fd3ff',
        outer: '#4e67ff',
      },
      diskInnerRadius: 1.25,
      diskWidth: 5.8,
      diskOpacity: 0.9,
      eventHorizonRadius: 1.3,
      rotationSpeed: 0.58,
      wobbleAmplitude: 0.03,
      starOpacity: 0.76,
      starScale: 0.82,
      diskTiltX: Math.PI / 15,
      diskTiltZ: Math.PI / 16,
    },
  },
]

const SINGULARITY_VISUALS = SINGULARITIES.map((singularity) => singularity.visual)

export default function App() {
  const [interactiveMode, setInteractiveMode] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const activeTarget = SINGULARITIES[activeIndex]

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => (current - 1 + SINGULARITIES.length) % SINGULARITIES.length)
  }, [])

  const showNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % SINGULARITIES.length)
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        showPrevious()
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        showNext()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showNext, showPrevious])

  return (
    <>
      <div id="canvas-container" style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0 }}>
        <Canvas gl={{ antialias: false }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 4, 15]} fov={45} />

          <ambientLight intensity={0.1} />
          <BlackHole
            profiles={SINGULARITY_VISUALS}
            activeIndex={activeIndex}
          />

          {/* Interactive controls */}
          <OrbitControls
            enablePan={false}
            enableZoom={interactiveMode}
            maxDistance={30}
            minDistance={5}
            autoRotate={!interactiveMode}
            autoRotateSpeed={0.5}
          />

          <EffectComposer disableNormalPass>
            {/* The bloom makes the accretion disk immensely glowing */}
            <Bloom mipmapBlur intensity={1.5} luminanceThreshold={0.1} luminanceSmoothing={0.9} />
          </EffectComposer>
        </Canvas>
      </div>

      <div className="overlay">
        <Motion.div
          className="header"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <div className="logo">OBSERVATORY_X</div>
          <div className="nav">
            <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Disc size={16} /> SIMULATION</span>
            <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={16} /> METRICS</span>
          </div>
        </Motion.div>

        <Motion.div
          className="content"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <AnimatePresence mode="wait">
            <Motion.div
              key={`${activeTarget.id}-content`}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 30, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <h2>{activeTarget.subtitle}</h2>
              <h1>{activeTarget.name}</h1>
              <p>{activeTarget.description}</p>
              <div className="content-actions">
                <button onClick={() => setInteractiveMode(!interactiveMode)}>
                  {interactiveMode ? 'Exit Interactive Mode' : 'Explore Singularity'}
                </button>
                <span className="switch-hint">Use left/right arrows to switch</span>
              </div>
            </Motion.div>
          </AnimatePresence>
        </Motion.div>

        <AnimatePresence mode="wait">
          <Motion.div
            key={`${activeTarget.id}-metrics`}
            className="data-panel"
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -60, opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            {activeTarget.metrics.map((item) => (
              <div className="data-item" key={item.label}>
                <span className="data-label">{item.label}</span>
                <span className="data-value">{item.value}</span>
              </div>
            ))}
          </Motion.div>
        </AnimatePresence>

        <Motion.div
          className="switch-controls"
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.9 }}
        >
          <button className="switch-btn" onClick={showPrevious} aria-label="Show previous singularity">
            <ChevronLeft size={20} />
          </button>
          <span className="switch-label">
            {activeIndex + 1} / {SINGULARITIES.length}
          </span>
          <button className="switch-btn" onClick={showNext} aria-label="Show next singularity">
            <ChevronRight size={20} />
          </button>
        </Motion.div>

        <Motion.div
          className="footer"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
        >
          <span>DATA SOURCE: HYPER-INTERFEROMETER NETWORK</span>
          <span>ACTIVE TARGET: {activeTarget.name}</span>
        </Motion.div>
      </div>
    </>
  )
}

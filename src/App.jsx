import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { motion } from 'framer-motion'
import BlackHole from './BlackHole'
import { useState } from 'react'
import { Disc, Maximize, Activity } from 'lucide-react'

export default function App() {
  const [interactiveMode, setInteractiveMode] = useState(false)

  return (
    <>
      <div id="canvas-container" style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0 }}>
        <Canvas gl={{ antialias: false }} dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[0, 4, 15]} fov={45} />

          <ambientLight intensity={0.1} />
          <BlackHole />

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
        <motion.div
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
        </motion.div>

        <motion.div
          className="content"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <h2>Cosmic Anomaly Unveiled</h2>
          <h1>TON 618</h1>
          <p>
            An ultramassive black hole, one of the most massive classified objects within the observable universe. Residing at the center of an extremely luminous quasar. Emitting light 140 trillion times that of our sun.
          </p>
          <button onClick={() => setInteractiveMode(!interactiveMode)}>
            {interactiveMode ? 'Exit Interactive Mode' : 'Explore Singularity'}
          </button>
        </motion.div>

        <motion.div
          className="data-panel"
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
        >
          <div className="data-item">
            <span className="data-label">Mass</span>
            <span className="data-value">6.6 × 10¹⁰ M☉</span>
          </div>
          <div className="data-item">
            <span className="data-label">Schwarzschild Radius</span>
            <span className="data-value">0.021 Light-Years</span>
          </div>
          <div className="data-item">
            <span className="data-label">Distance from Earth</span>
            <span className="data-value">10.4 Billion Ly</span>
          </div>
          <div className="data-item">
            <span className="data-label">Luminosity</span>
            <span className="data-value">1.4 × 10¹⁴ L☉</span>
          </div>
        </motion.div>

        <motion.div
          className="footer"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
        >
          <span>DATA SOURCE: HYPER-INTERFEROMETER NETWORK</span>
          <span>SYSTEM OFFLINE ORBIT: STABLE</span>
        </motion.div>
      </div>
    </>
  )
}

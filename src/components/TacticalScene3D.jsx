import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function TacticalHelicopter({ scrollProgress }) {
  const heliRef = useRef()
  const mainRotorRef = useRef()
  const tailRotorRef = useRef()

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const p = scrollProgress.current

    if (mainRotorRef.current) mainRotorRef.current.rotation.y += delta * 26
    if (tailRotorRef.current) tailRotorRef.current.rotation.x += delta * 32

    if (heliRef.current) {
      // Вертолёт плавно вылетает в центр экрана при прокрутке (p от 0.2 до 0.8)
      const angle = t * 0.55
      heliRef.current.position.x = Math.cos(angle) * 2.2 - 0.5
      heliRef.current.position.z = Math.sin(angle) * 1.8 + 1.5
      heliRef.current.position.y = -0.8 + Math.sin(t * 2) * 0.15 + (0.4 - p) * 2.5

      heliRef.current.rotation.y = -angle
      heliRef.current.rotation.z = -0.18
      heliRef.current.rotation.x = 0.1
    }
  })

  return (
    <group ref={heliRef} scale={0.55}>
      {/* Корпус */}
      <mesh>
        <boxGeometry args={[2.2, 0.7, 0.8]} />
        <meshStandardMaterial color="#1a261d" emissive="#2f4a1e" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Яркий голографический каркас корпуса */}
      <mesh>
        <boxGeometry args={[2.24, 0.74, 0.84]} />
        <meshBasicMaterial color="#8bae4f" wireframe transparent opacity={0.45} />
      </mesh>
      {/* Носовая кабина */}
      <mesh position={[1.3, -0.05, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.75, 0.52, 0.74]} />
        <meshBasicMaterial color="#a3e635" wireframe />
      </mesh>
      {/* Хвост */}
      <mesh position={[-1.85, 0.12, 0]}>
        <boxGeometry args={[1.8, 0.22, 0.22]} />
        <meshStandardMaterial color="#253629" emissive="#1e2e16" />
      </mesh>
      {/* Киль */}
      <mesh position={[-2.65, 0.42, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.32, 0.7, 0.08]} />
        <meshBasicMaterial color="#ef4444" wireframe />
      </mesh>
      {/* Несущий винт */}
      <group ref={mainRotorRef} position={[0.1, 0.5, 0]}>
        <mesh>
          <boxGeometry args={[4.8, 0.03, 0.18]} />
          <meshBasicMaterial color="#bef264" transparent opacity={0.85} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4.8, 0.03, 0.18]} />
          <meshBasicMaterial color="#bef264" transparent opacity={0.85} />
        </mesh>
      </group>
      {/* Рулевой винт */}
      <group ref={tailRotorRef} position={[-2.7, 0.5, 0.12]}>
        <mesh>
          <boxGeometry args={[0.08, 0.9, 0.03]} />
          <meshBasicMaterial color="#f87171" />
        </mesh>
      </group>
    </group>
  )
}

function SceneContent({ scrollProgress }) {
  const globeRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()
  const particlesRef = useRef()

  const beacons = useMemo(() => [
    [1.1, 0.9, 0.8], [-1.2, 0.6, 0.9], [0.4, -1.1, 1.1], [-0.7, -0.8, -1.2], [1.3, -0.3, -0.9],
  ], [])

  const particlePositions = useMemo(() => {
    const arr = new Float32Array(700 * 3)
    for (let i = 0; i < 700 * 3; i++) arr[i] = (Math.random() - 0.5) * 22
    return arr
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const p = scrollProgress.current

    const targetX = Math.sin(p * Math.PI * 1.4) * 2.8 + state.pointer.x * 0.6
    const targetY = 0.3 - p * 2.4 + state.pointer.y * 0.4
    const targetZ = 7.2 - p * 3.0

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.06)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.06)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.06)
    state.camera.lookAt(0, -p * 1.3, 0)

    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.25
      globeRef.current.position.y = 0.3 + p * 2.8
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.35
    if (ring2Ref.current) ring2Ref.current.rotation.z -= delta * 0.22
    if (particlesRef.current) particlesRef.current.rotation.y = t * 0.03 + p * 0.4
  })

  return (
    <group>
      <ambientLight intensity={0.8} />
      <pointLight position={[5, 5, 5]} intensity={3} color="#a3e635" />
      <pointLight position={[-5, -2, 4]} intensity={2.5} color="#ef4444" />

      <group ref={globeRef} position={[1.7, 0.3, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.65, 2]} />
          <meshBasicMaterial color="#8bae4f" wireframe transparent opacity={0.65} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.2, 24, 24]} />
          <meshStandardMaterial color="#0d140f" roughness={0.3} metalness={0.8} />
        </mesh>

        {beacons.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        ))}

        <mesh ref={ring1Ref} rotation={[1.1, 0, 0]}>
          <torusGeometry args={[2.25, 0.02, 16, 100]} />
          <meshBasicMaterial color="#a3e635" transparent opacity={0.8} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[0.5, 0.6, 0]}>
          <torusGeometry args={[2.65, 0.018, 16, 100]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
        </mesh>
      </group>

      <TacticalHelicopter scrollProgress={scrollProgress} />

      <gridHelper args={[32, 32, '#6e8b3d', '#1c261e']} position={[0, -2.6, 0]} />

      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={particlePositions.length / 3} array={particlePositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#bef264" transparent opacity={0.75} />
      </points>
    </group>
  )
}

export default function TacticalScene3D({ scrollProgress }) {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0.3, 7.2], fov: 50 }} dpr={[1, 1.5]}>
        <fog attach="fog" args={['#090b0a', 7, 20]} />
        <SceneContent scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  )
}

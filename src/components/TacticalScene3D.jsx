import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// 3D-модель тактического вертолёта (UH-60 стиль) с вращающимися винтами
function TacticalHelicopter({ scrollProgress }) {
  const heliRef = useRef()
  const mainRotorRef = useRef()
  const tailRotorRef = useRef()

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const p = scrollProgress.current

    // Вращение лопастей
    if (mainRotorRef.current) mainRotorRef.current.rotation.y += delta * 24
    if (tailRotorRef.current) tailRotorRef.current.rotation.x += delta * 30

    // Траектория полёта вертолёта в зависимости от скролла
    if (heliRef.current) {
      const angle = t * 0.45 + p * 2.5
      const radius = 2.6 - p * 0.6
      heliRef.current.position.x = Math.cos(angle) * radius
      heliRef.current.position.z = Math.sin(angle) * radius
      heliRef.current.position.y = -1.2 + Math.sin(t * 1.8) * 0.15 + (1 - p) * 1.8

      // Поворот носом по курсу + лёгкий крен вперёд
      heliRef.current.rotation.y = -angle
      heliRef.current.rotation.z = -0.14
      heliRef.current.rotation.x = 0.08
    }
  })

  return (
    <group ref={heliRef} scale={0.42}>
      {/* Фюзеляж */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.2, 0.75, 0.85]} />
        <meshStandardMaterial color="#1f2922" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Кабина пилотов (нос) */}
      <mesh position={[1.3, -0.08, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.8, 0.55, 0.78]} />
        <meshStandardMaterial color="#8bae4f" emissive="#2a3b12" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Хвостовая балка */}
      <mesh position={[-1.9, 0.12, 0]}>
        <boxGeometry args={[1.9, 0.25, 0.25]} />
        <meshStandardMaterial color="#1a221c" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Киль */}
      <mesh position={[-2.75, 0.45, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.35, 0.75, 0.1]} />
        <meshStandardMaterial color="#253128" />
      </mesh>
      {/* Несущий винт */}
      <group ref={mainRotorRef} position={[0.1, 0.52, 0]}>
        <mesh>
          <boxGeometry args={[4.6, 0.03, 0.16]} />
          <meshBasicMaterial color="#a3e635" transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4.6, 0.03, 0.16]} />
          <meshBasicMaterial color="#a3e635" transparent opacity={0.75} />
        </mesh>
      </group>
      {/* Рулевой винт */}
      <group ref={tailRotorRef} position={[-2.8, 0.55, 0.12]}>
        <mesh>
          <boxGeometry args={[0.08, 0.85, 0.03]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
        </mesh>
      </group>
      {/* Прожектор сканирования */}
      <pointLight position={[1.2, -0.6, 0]} intensity={2.5} distance={6} color="#8bae4f" />
    </group>
  )
}

function SceneContent({ scrollProgress }) {
  const globeRef = useRef()
  const ring1Ref = useRef()
  const ring2Ref = useRef()
  const particlesRef = useRef()

  // Координаты красных маяков POD на 3D-сфере
  const beacons = useMemo(() => [
    [1.1, 0.9, 0.8],
    [-1.2, 0.6, 0.9],
    [0.4, -1.1, 1.1],
    [-0.7, -0.8, -1.2],
    [1.3, -0.3, -0.9],
  ], [])

  const particlePositions = useMemo(() => {
    const arr = new Float32Array(700 * 3)
    for (let i = 0; i < 700 * 3; i++) arr[i] = (Math.random() - 0.5) * 24
    return arr
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const p = scrollProgress.current

    // Плавный облёт камеры через 3 сюжетные сцены
    const targetX = Math.sin(p * Math.PI * 1.4) * 3.5 + state.pointer.x * 0.5
    const targetY = 0.4 - p * 2.8 + state.pointer.y * 0.35
    const targetZ = 7.8 - p * 3.4

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.05)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.05)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.05)
    state.camera.lookAt(0, -p * 1.5, 0)

    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.22
      globeRef.current.position.y = 0.3 + p * 2.5 // При скролле глобус уходит вверх, уступая место вертолёту
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.3
    if (ring2Ref.current) ring2Ref.current.rotation.z -= delta * 0.2
    if (particlesRef.current) particlesRef.current.rotation.y = t * 0.025 + p * 0.4
  })

  return (
    <group>
      <ambientLight intensity={0.45} />
      <pointLight position={[6, 6, 6]} intensity={2.5} color="#8bae4f" />
      <pointLight position={[-6, -2, 4]} intensity={2} color="#ef4444" />

      {/* СЦЕНА 1: Орбитальный глобус сектора с красными точками POD */}
      <group ref={globeRef} position={[1.9, 0.3, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.6, 2]} />
          <meshStandardMaterial color="#6e8b3d" emissive="#2f4214" wireframe transparent opacity={0.5} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.15, 24, 24]} />
          <meshStandardMaterial color="#0b100d" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Красные маяки баз OPFOR / POD */}
        {beacons.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        ))}

        <mesh ref={ring1Ref} rotation={[1.1, 0, 0]}>
          <torusGeometry args={[2.25, 0.016, 16, 100]} />
          <meshBasicMaterial color="#8bae4f" transparent opacity={0.65} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[0.5, 0.6, 0]}>
          <torusGeometry args={[2.65, 0.014, 16, 100]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* СЦЕНА 2: Патрульный 3D-вертолёт над зоной высадки */}
      <TacticalHelicopter scrollProgress={scrollProgress} />

      {/* СЦЕНА 3: Тактическая сетка поверхности */}
      <gridHelper args={[32, 32, '#5a7332', '#171f19']} position={[0, -2.8, 0]} />

      {/* Частицы ПНВ */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={particlePositions.length / 3} array={particlePositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.045} color="#a3e635" transparent opacity={0.55} />
      </points>
    </group>
  )
}

export default function TacticalScene3D({ scrollProgress }) {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0.4, 7.8], fov: 50 }} dpr={[1, 1.5]}>
        <fog attach="fog" args={['#090b0a', 6, 19]} />
        <SceneContent scrollProgress={scrollProgress} />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-[#090b0a]/35 via-transparent to-[#090b0a]/90" />
    </div>
  )
}

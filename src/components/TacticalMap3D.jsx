import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MapPin } from 'lucide-react'

export const BRM5_LOCATIONS = [
  { id: 'blacksite', name: 'Blacksite (Подземный комплекс)', x: -1.4, z: -1.1 },
  { id: 'sochraina', name: 'Sochraina City (Городские бои)', x: 1.5, z: 0.9 },
  { id: 'mountain', name: 'Mountain Radar (Высота)', x: 0.2, z: -1.7 },
  { id: 'fort', name: 'Fort Ronograd (Крепость POD)', x: 1.7, z: -1.2 },
  { id: 'naval', name: 'Naval Base (Порт / Конвой)', x: -1.6, z: 1.3 },
]

function TerrainMesh({ selectedPoint }) {
  const groupRef = useRef()
  const beaconRef = useRef()

  useFrame((state, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.18
    if (beaconRef.current) {
      beaconRef.current.scale.setScalar(1 + Math.sin(state.clock.getElapsedTime() * 5) * 0.25)
    }
  })

  return (
    <group ref={groupRef} rotation={[0.35, 0, 0]}>
      <gridHelper args={[5.5, 16, '#6e8b3d', '#1c261e']} />
      <mesh position={[0.2, 0.45, -1.7]}>
        <coneGeometry args={[0.7, 0.9, 5]} />
        <meshStandardMaterial color="#1f2b22" wireframe />
      </mesh>
      <mesh position={[1.7, 0.3, -1.2]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial color="#263329" wireframe />
      </mesh>
      <mesh position={[-1.4, 0.2, -1.1]}>
        <cylinderGeometry args={[0.45, 0.55, 0.4, 6]} />
        <meshStandardMaterial color="#263329" wireframe />
      </mesh>

      {BRM5_LOCATIONS.map(loc => {
        const isSelected = selectedPoint?.name === loc.name || selectedPoint?.id === loc.id
        return (
          <group key={loc.id} position={[loc.x, 0.05, loc.z]}>
            <mesh ref={isSelected ? beaconRef : null}>
              <sphereGeometry args={[isSelected ? 0.14 : 0.07, 12, 12]} />
              <meshBasicMaterial color={isSelected ? '#ef4444' : '#8bae4f'} />
            </mesh>
            {isSelected && (
              <mesh position={[0, 0.6, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 1.2, 8]} />
                <meshBasicMaterial color="#ef4444" transparent opacity={0.7} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}

export default function TacticalMap3D({ value, onChange, readOnly = false }) {
  const current = value || BRM5_LOCATIONS[0]

  return (
    <div className="tac-panel overflow-hidden border border-olive-light/30">
      <div className="h-48 relative bg-[#070908]">
        <Canvas camera={{ position: [0, 3.2, 4.2], fov: 42 }}>
          <ambientLight intensity={0.6} />
          <TerrainMesh selectedPoint={current} />
        </Canvas>
        <div className="absolute top-2.5 left-3 font-mono text-[10px] text-olive-light bg-black/70 px-2 py-0.5 rounded border border-olive-light/30 flex items-center gap-1">
          <MapPin size={11} className="text-red-400" /> СЕКТОР: {current.name}
        </div>
      </div>

      {!readOnly && (
        <div className="p-2.5 bg-ink-900/90 border-t border-white/10 flex flex-wrap gap-1.5">
          {BRM5_LOCATIONS.map(loc => {
            const active = current.id === loc.id || current.name === loc.name
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onChange?.(loc)}
                className={`font-mono text-[10px] px-2.5 py-1 rounded border transition-colors ${
                  active
                    ? 'bg-red-500/20 border-red-500/50 text-red-300'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {loc.name.split(' ')[0]}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

import * as THREE from 'three'
import { Updatable } from '../core/Loop'

export class GhostSigil implements Updatable {
  public mesh: THREE.LineSegments
  private material: THREE.LineBasicMaterial

  constructor() {
    const points: THREE.Vector3[] = []
    
    // Generate complex sigil patterns
    this.generateSigil(points)
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    
    this.material = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      opacity: 0.05,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    this.mesh = new THREE.LineSegments(geometry, this.material)
    this.mesh.position.z = -5 // Behind the core
    this.mesh.scale.set(5, 5, 5) // Large
  }

  private generateSigil(points: THREE.Vector3[]) {
    const layers = 6
    for (let l = 0; l < layers; l++) {
      const radius = 1.0 + l * 0.4
      const segments = 64 + l * 32
      const step = (Math.PI * 2) / segments
      
      // Concentric rings with "broken" segments
      for (let i = 0; i < segments; i++) {
        // Skip some segments for "broken symmetry"
        if (Math.random() > 0.4) {
          const angle1 = i * step
          const angle2 = (i + 1) * step
          
          points.push(
            new THREE.Vector3(Math.cos(angle1) * radius, Math.sin(angle1) * radius, 0),
            new THREE.Vector3(Math.cos(angle2) * radius, Math.sin(angle2) * radius, 0)
          )
        }
      }
      
      // Radial spokes
      if (l % 2 === 0) {
        const spokes = 8 + l * 4
        for (let s = 0; s < spokes; s++) {
          if (Math.random() > 0.5) {
            const angle = (s / spokes) * Math.PI * 2
            points.push(
              new THREE.Vector3(Math.cos(angle) * (radius - 0.2), Math.sin(angle) * (radius - 0.2), 0),
              new THREE.Vector3(Math.cos(angle) * (radius + 0.2), Math.sin(angle) * (radius + 0.2), 0)
            )
          }
        }
      }
    }
  }

  update(time: number, _delta: number) {
    // Extremely slow rotation
    this.mesh.rotation.z = time * 0.02
  }
}

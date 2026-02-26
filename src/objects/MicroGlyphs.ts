import * as THREE from 'three'
import { Updatable } from '../core/Loop'

interface GlyphData {
  position: THREE.Vector3
  rotation: THREE.Euler
  orbitSpeed: number
  orbitRadius: number
  orbitOffset: number
  phase: number
}

export class MicroGlyphs implements Updatable {
  public mesh: THREE.InstancedMesh
  private glyphs: GlyphData[] = []
  private count: number = 40
  private dummy: THREE.Object3D

  constructor() {
    // Small cross/fragment geometry
    const geometry = new THREE.BufferGeometry()
    const size = 0.05
    const vertices = new Float32Array([
      -size, 0, 0, size, 0, 0,
      0, -size, 0, 0, size, 0,
      -size * 0.5, -size * 0.5, 0, size * 0.5, size * 0.5, 0
    ])
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    
    const material = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      opacity: 0.2,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    this.mesh = new THREE.InstancedMesh(geometry, material, this.count)
    this.dummy = new THREE.Object3D()

    this.initGlyphs()
  }

  private initGlyphs() {
    for (let i = 0; i < this.count; i++) {
      const radius = 4 + Math.random() * 6
      const angle = Math.random() * Math.PI * 2
      
      this.glyphs.push({
        position: new THREE.Vector3(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 8,
          Math.sin(angle) * radius
        ),
        rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        orbitSpeed: 0.05 + Math.random() * 0.1,
        orbitRadius: radius,
        orbitOffset: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2
      })
    }
  }

  update(time: number, _delta: number) {
    for (let i = 0; i < this.count; i++) {
      const g = this.glyphs[i]
      
      // Horizontal Orbit
      const angle = time * g.orbitSpeed + g.orbitOffset
      g.position.x = Math.cos(angle) * g.orbitRadius
      g.position.z = Math.sin(angle) * g.orbitRadius
      
      // Vertical bobbing
      g.position.y += Math.sin(time + g.phase) * 0.002
      
      g.rotation.x += 0.01
      g.rotation.y += 0.01
      
      this.dummy.position.copy(g.position)
      this.dummy.rotation.copy(g.rotation)
      this.dummy.updateMatrix()
      this.mesh.setMatrixAt(i, this.dummy.matrix)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

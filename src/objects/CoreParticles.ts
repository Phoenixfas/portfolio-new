import * as THREE from 'three'
import gsap from 'gsap'
import { Updatable } from '../core/Loop'

interface Particle {
  position: THREE.Vector3
  rotation: THREE.Euler
  scale: THREE.Vector3
  targetPosition: THREE.Vector3 // For clustering/explosion
  velocity: THREE.Vector3
  orbitOffset: number
  orbitSpeed: number
}

export class CoreParticles implements Updatable {
  public mesh: THREE.InstancedMesh
  public isIdle: boolean = true
  private particles: Particle[] = []
  private dummy: THREE.Object3D
  private count: number = 500

  constructor() {
    // T5: Create glwoing particles using InstancedMesh
    // Using Tetrahedron for "data particle" look
    const geometry = new THREE.TetrahedronGeometry(0.03, 0)
    
    // Glowing material (additive blending)
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.8,
      depthWrite: false
    })

    this.mesh = new THREE.InstancedMesh(geometry, material, this.count)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage) // Important for updates
    this.dummy = new THREE.Object3D()

    this.initParticles()
  }

  private initParticles() {
    // 1. Central Nucleus (first 10 particles)
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2
      )
      this.addParticleData(i, p, 0.4)
    }

    // 2. Inner Rings (layered)
    let index = 10
    const layers = 4
    for (let l = 0; l < layers; l++) {
      const radius = 0.5 + l * 0.25
      const layerParticles = 60 + l * 20
      const speed = (l % 2 === 0 ? 1 : -1) * (0.3 + Math.random() * 0.2)
      
      for (let i = 0; i < layerParticles; i++) {
        if (index >= this.count) break
        const angle = (i / layerParticles) * Math.PI * 2
        const p = new THREE.Vector3(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 0.1,
          Math.sin(angle) * radius
        )
        this.addParticleData(index++, p, speed)
      }
    }

    // 3. Hex Lattice / Outer Cloud (remaining)
    while (index < this.count) {
      const p = new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      )
      if (p.length() > 1.5) p.setLength(1.0 + Math.random() * 0.5)
      this.addParticleData(index++, p, 0.1)
    }
    
    this.updateMesh()
  }

  private addParticleData(index: number, p: THREE.Vector3, speed: number) {
    this.particles[index] = {
      position: p.clone(),
      rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
      scale: new THREE.Vector3(1, 1, 1),
      targetPosition: p.clone(),
      velocity: new THREE.Vector3(0, 0, 0),
      orbitOffset: Math.random() * Math.PI * 2,
      orbitSpeed: speed
    }
  }

  private updateMesh() {
    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i]
      this.dummy.position.copy(p.position)
      this.dummy.rotation.copy(p.rotation)
      this.dummy.scale.copy(p.scale)
      this.dummy.updateMatrix()
      this.mesh.setMatrixAt(i, this.dummy.matrix)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }

  update(time: number, _delta: number) {
    // T6: Sync pulse with NeuralCore breathing cycle (sin(time * 2.0))
    const breath = Math.sin(time * 2.0);
    (this.mesh.material as THREE.MeshBasicMaterial).opacity = 0.5 + breath * 0.3;

    // T5: Add orbital drift and noise motion
    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i]
      
      // Layered rotation logic for non-exploded state
      // We check distance from center to determine if it's an "internal engine" part
      const dist = p.targetPosition.length()
      if (dist < 1.5 && this.isIdle) {
        // Rotate around Y axis based on orbitSpeed
        const angle = time * p.orbitSpeed + p.orbitOffset
        const radius = Math.sqrt(p.targetPosition.x * p.targetPosition.x + p.targetPosition.z * p.targetPosition.z)
        
        // Only apply rotation if not in EXPLODED state (approx check)
        // Actually, we'll just update position relative to center
        p.position.x = Math.cos(angle) * radius
        p.position.z = Math.sin(angle) * radius
      }

      p.rotation.y += 0.01
      p.rotation.x += 0.005
    }

    this.updateMesh()
  }

  expand() {
    // T10: Sync with Core explosion
    this.particles.forEach(p => {
      gsap.killTweensOf(p.position)
      
      const direction = p.position.clone().normalize()
      const target = direction.multiplyScalar(3 + Math.random() * 2) 
      
      gsap.to(p.position, {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: 1.0, // Increased to 1.0s to allow chaos before clustering
        ease: 'power3.out'
      })
    })
  }

  contract() {
    // T10: Sync with Core reassembly
    this.particles.forEach(p => {
      gsap.killTweensOf(p.position)

      // Use the original random position to restore spherical shape
      // (Instead of calculating direction from current clustered position)
      gsap.to(p.position, {
        x: p.targetPosition.x,
        y: p.targetPosition.y,
        z: p.targetPosition.z,
        duration: 1.2,
        ease: 'power3.inOut'
      })
    })
  }

  organizeIntoClusters() {
    // T5: Implement organizeIntoClusters()
    // Define some cluster centers
    // Define some cluster centers matched to UI anchors (Top, Left, Right)
    const centers = [
      new THREE.Vector3(0, 3, 0),    // Top (BIO)
      new THREE.Vector3(-4, 0, 0),   // Left (SKILLS)
      new THREE.Vector3(4, 0, 0),    // Right (EXPERIENCE)
      new THREE.Vector3(0, -3, 0),   // Bottom (PROJECTS)
      new THREE.Vector3(0, 0, 0)     // Center (CONTACT)
    ]

    this.particles.forEach((p, i) => {
      gsap.killTweensOf(p.position) // Prevent conflict/snapping

      const center = centers[i % centers.length]
      const offset = new THREE.Vector3((Math.random()-0.5), (Math.random()-0.5), (Math.random()-0.5))
      const target = center.clone().add(offset)

      gsap.to(p.position, {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: 2,
        ease: 'power2.inOut'
      })
    })
  }

  setColor(color: THREE.Color) {
    const material = this.mesh.material as THREE.MeshBasicMaterial
    gsap.to(material.color, {
      r: color.r,
      g: color.g,
      b: color.b,
      duration: 1.0,
      ease: 'power2.inOut'
    })
  }
}

import * as THREE from 'three'

import { Updatable } from './Loop'

export class Camera implements Updatable {
  public instance: THREE.PerspectiveCamera
  private initialPosition: THREE.Vector3

  constructor() {
    this.instance = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    )
    this.initialPosition = new THREE.Vector3(0, 0, 10)
    this.instance.position.copy(this.initialPosition)
  }

  resize() {
    this.instance.aspect = window.innerWidth / window.innerHeight
    this.instance.updateProjectionMatrix()
  }

  update(time: number, _delta: number) {
    // T16: Cinematic Sway
    // Subtle floating motion
    // T16/A11: Cinematic Multi-Layered Sway
    const swayX = Math.sin(time * 0.3) * 0.2 + Math.sin(time * 0.7) * 0.05
    const swayY = Math.cos(time * 0.2) * 0.2 + Math.sin(time * 0.5) * 0.05
    const swayZ = Math.sin(time * 0.4) * 0.1
    
    this.instance.position.x = this.initialPosition.x + swayX
    this.instance.position.y = this.initialPosition.y + swayY
    this.instance.position.z = this.initialPosition.z + swayZ
    
    this.instance.lookAt(0, 0, 0)
  }
}

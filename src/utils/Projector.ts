import * as THREE from 'three'

export class Projector {
  private vector: THREE.Vector3

  constructor() {
    this.vector = new THREE.Vector3()
  }

  // Project a 3D point to 2D CSS coordinates (pixels)
  project(point: THREE.Vector3, camera: THREE.Camera): THREE.Vector2 {
    this.vector.copy(point)
    this.vector.project(camera)

    const x = (this.vector.x * 0.5 + 0.5) * window.innerWidth
    const y = (-(this.vector.y * 0.5) + 0.5) * window.innerHeight

    return new THREE.Vector2(x, y)
  }
}

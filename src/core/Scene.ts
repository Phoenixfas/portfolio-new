import * as THREE from 'three'

export class Scene {
  public instance: THREE.Scene

  constructor() {
    this.instance = new THREE.Scene()
    this.instance.background = new THREE.Color(0x050505)
    this.instance.fog = new THREE.FogExp2(0x050505, 0.02)

    this.setupLights()
  }

  private setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    this.instance.add(ambientLight)

    const pointLight = new THREE.PointLight(0xffffff, 100)
    pointLight.position.set(0, 5, 5)
    this.instance.add(pointLight)
  }
}

import * as THREE from 'three'
import { Camera } from './Camera'
import { Scene } from './Scene'
import { Renderer } from './Renderer'

export interface Updatable {
  update(time: number, delta: number): void
}

export class Loop {
  private camera: Camera
  private scene: Scene
  private renderer: Renderer
  private clock: THREE.Clock
  private isRunning: boolean = false
  public updatables: Updatable[] = []

  constructor(camera: Camera, scene: Scene, renderer: Renderer) {
    this.camera = camera
    this.scene = scene
    this.renderer = renderer
    this.clock = new THREE.Clock()
    
    // T11: Setup Post Processing
    this.renderer.setupPostProcessing(this.scene, this.camera)

    window.addEventListener('resize', () => this.resize())
  }

  start() {
    this.isRunning = true
    this.renderer.instance.setAnimationLoop(() => {
      this.tick()
    })
  }

  stop() {
    this.isRunning = false
    this.renderer.instance.setAnimationLoop(null)
  }

  add(updatable: Updatable) {
    this.updatables.push(updatable)
  }

  private tick() {
    if (!this.isRunning) return

    const delta = this.clock.getDelta()
    const elapsedTime = this.clock.getElapsedTime()

    for (const object of this.updatables) {
      object.update(elapsedTime, delta)
    }

    this.renderer.render(this.scene, this.camera, elapsedTime)
  }

  private resize() {
    this.camera.resize()
    this.renderer.resize()
  }
}

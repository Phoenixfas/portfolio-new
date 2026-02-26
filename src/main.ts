import './style.css'
import { Renderer } from './core/Renderer'
import { Camera } from './core/Camera'
import { Scene } from './core/Scene'
import { Loop } from './core/Loop'
import { NeuralCore } from './objects/NeuralCore'
import { CoreParticles } from './objects/CoreParticles'
import { InputManager } from './input/InputManager'
import { StateMachine } from './core/StateMachine'
import { UIManager } from './ui/UIManager'
import { Cursor } from './ui/Cursor'
import { Background } from './objects/Background'
import { GhostSigil } from './objects/GhostSigil'
import { MicroGlyphs } from './objects/MicroGlyphs'
import { VectorCircuit } from './objects/VectorCircuit'
import { HUDQuadrant } from './ui/HUDQuadrant'

class App {
  private renderer: Renderer
  private camera: Camera
  private scene: Scene
  private loop: Loop
  private background: Background
  private ghostSigil: GhostSigil
  private microGlyphs: MicroGlyphs
  private vectorCircuit: VectorCircuit
  private core: NeuralCore
  private particles: CoreParticles
  private inputManager: InputManager
  private stateMachine: StateMachine
  private uiManager: UIManager
  private cursor: Cursor

  constructor() {
    this.renderer = new Renderer()
    this.camera = new Camera()
    this.scene = new Scene()
    this.loop = new Loop(this.camera, this.scene, this.renderer)
    this.loop.add(this.camera) // T16: Add camera sway to loop

    this.inputManager = new InputManager()

    this.core = new NeuralCore()
    this.core.setInputManager(this.inputManager)
    this.particles = new CoreParticles()
    
    this.uiManager = new UIManager(this.camera)

    this.stateMachine = new StateMachine(
      this.core, 
      this.particles, 
      this.inputManager,
      this.uiManager
    )

    this.cursor = new Cursor(this.inputManager)
    this.background = new Background()
    this.ghostSigil = new GhostSigil()
    this.microGlyphs = new MicroGlyphs()
    this.vectorCircuit = new VectorCircuit(this.uiManager.anchorsList)
    new HUDQuadrant()

    this.scene.instance.add(this.background.mesh)
    this.scene.instance.add(this.ghostSigil.mesh)
    this.scene.instance.add(this.microGlyphs.mesh)
    this.scene.instance.add(this.vectorCircuit.mesh)
    this.scene.instance.add(this.core.mesh)
    this.scene.instance.add(this.particles.mesh)

    this.loop.add(this.background)
    this.loop.add(this.ghostSigil)
    this.loop.add(this.microGlyphs)
    this.loop.add(this.vectorCircuit)
    this.loop.add(this.core)
    this.loop.add(this.particles)
    this.loop.add(this.stateMachine)
    this.loop.add(this.uiManager)
    this.loop.add(this.cursor)

    // Temporary Test for T12: Add a dummy anchor
    // We need an element in index.html to test
    // uiManager.addShard('test-shard', new THREE.Vector3(2, 0, 0))

    document.getElementById('canvas-container')?.appendChild(this.renderer.domElement)
    
    this.initVisionToggle()

    this.loop.start()
  }

  private initVisionToggle() {
    const toggle = document.getElementById('vision-toggle')
    let isEnabled = false
    
    // Set initial state
    if (toggle) {
      toggle.classList.add('disabled')
    }

    toggle?.addEventListener('click', async () => {
      isEnabled = !isEnabled
      toggle.classList.toggle('disabled', !isEnabled)
      await this.inputManager.setVisionEnabled(isEnabled)
    })
  }
}

new App()

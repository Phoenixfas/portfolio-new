import * as THREE from 'three'
import { Updatable } from './Loop'
import { NeuralCore } from '../objects/NeuralCore'
import { CoreParticles } from '../objects/CoreParticles'
import { InputManager } from '../input/InputManager'
import { UIManager } from '../ui/UIManager'

export enum State {
  IDLE = 'IDLE',
  EXPLODING = 'EXPLODING',
  CONTENT_MODE = 'CONTENT_MODE',
  REASSEMBLING = 'REASSEMBLING'
}

export class StateMachine implements Updatable {
  public currentState: State = State.IDLE
  private neuralCore: NeuralCore
  private particles: CoreParticles
  private inputManager: InputManager
  private uiManager: UIManager
  private transitionTimer: number = 0
  private cooldownTimer: number = 0
  private lastPinchTime: number = 0
  private doublePinchThreshold: number = 0.3 // 300ms for double tap

  constructor(core: NeuralCore, particles: CoreParticles, input: InputManager, ui: UIManager) {
    this.neuralCore = core
    this.particles = particles
    this.inputManager = input
    this.uiManager = ui

    // Only allow shard clicks when the system is fully entered into CONTENT_MODE
    this.uiManager.setStateMachineResolver(() => this.currentState === State.CONTENT_MODE)
  }

  update(_time: number, delta: number) {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= delta
    }

    // Handle State Logic
    switch (this.currentState) {
      case State.IDLE:
        this.handleIdle()
        break
      case State.EXPLODING:
        // Transition handled by GSAP callbacks or timer?
        // For simplicity, let's use a timer or check if animation is done.
        // NeuralCore.explode takes 1s.
        if (this.transitionTimer > 0) {
          this.transitionTimer -= delta
          if (this.transitionTimer <= 0) {
            this.transition(State.CONTENT_MODE)
          }
        }
        break
      case State.CONTENT_MODE:
        this.handleContentMode()
        break
      case State.REASSEMBLING:
        if (this.transitionTimer > 0) {
          this.transitionTimer -= delta
          if (this.transitionTimer <= 0) {
            this.transition(State.IDLE)
          }
        }
        break
    }
  }

  transition(newState: State) {
    if (this.currentState === newState) return

    this.currentState = newState

    switch (newState) {
      case State.EXPLODING:
        this.particles.isIdle = false
        this.neuralCore.explode()
        this.particles.expand()
        // T17: Red Color Shift
        this.neuralCore.setColor(new THREE.Color('#ff0000'))
        this.particles.setColor(new THREE.Color('#ff0000'))
        
        this.transitionTimer = 1.0 // Duration of explosion (matched T10 refined)
        break
      
      case State.CONTENT_MODE:
        this.particles.organizeIntoClusters()
        this.uiManager.show()
        // Reset toggle flag
        this.hasReleasedPinch = false
        break

      case State.REASSEMBLING:
        this.neuralCore.reassemble()
        this.particles.contract()
        this.uiManager.hide()
        
        // T17: Revert to Cyan
        this.neuralCore.setColor(new THREE.Color('#00ffff'))
        this.particles.setColor(new THREE.Color('#00ffff'))

        this.transitionTimer = 1.2 // Duration of reassembly
        break
      
      case State.IDLE:
        // Reset
        this.particles.isIdle = true
        this.cooldownTimer = 0.5
        break
    }
  }

  private hasReleasedPinch: boolean = false

  private handleIdle() {
    if (this.cooldownTimer > 0) return

    // Trigger: Pinch (Vision) or Click (Mouse)
    if (this.inputManager.isPinching) {
       this.transition(State.EXPLODING)
    }
  }

  private handleContentMode() {
    // T17: Sustained Mode (Toggle)
    // T18: Double Interaction Exit (Back button behavior)

    const isPinching = this.inputManager.isPinching
    const currentTime = performance.now() / 1000

    if (!this.hasReleasedPinch) {
      if (!isPinching) {
        this.hasReleasedPinch = true
      }
    } else {
      // User has released, now listening for new pinch
      if (isPinching) {
        // Double pinch detection
        const timeSinceLastPinch = currentTime - this.lastPinchTime
        if (timeSinceLastPinch < this.doublePinchThreshold && !this.uiManager.isModalActive) {
          this.transition(State.REASSEMBLING)
        }
        
        this.lastPinchTime = currentTime
        // We need to release before we check for double pinch "event" again 
        // effectively making it require release between taps
        this.hasReleasedPinch = false 
      }
    }
  }
}

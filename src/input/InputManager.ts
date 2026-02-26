import * as THREE from 'three'
import { MouseTracker } from './MouseTracker'
import { VisionTracker } from './VisionTracker'

export class InputManager {
  private mouseTracker: MouseTracker
  private visionTracker: VisionTracker
  
  // Track mouse pinch state manually -> MouseTracker should ideally handle this but doing it here for speed
  private isMousePinching: boolean = false

  constructor() {
    this.mouseTracker = new MouseTracker()
    this.visionTracker = new VisionTracker()
    
    // Mouse "pinch" = Click and Hold
    window.addEventListener('mousedown', () => this.isMousePinching = true)
    window.addEventListener('mouseup', () => this.isMousePinching = false)

    // Touch "pinch" = Tap / Hold
    window.addEventListener('touchstart', () => this.isMousePinching = true, { passive: true })
    window.addEventListener('touchend', () => this.isMousePinching = false, { passive: true })
  }

  async setVisionEnabled(enabled: boolean) {
    await this.visionTracker.setEnabled(enabled)
  }

  get position(): THREE.Vector2 {
    if (this.visionTracker.hasHand) {
      return this.visionTracker.handPosition
    }
    return this.mouseTracker.normalizedPosition
  }

  get mouseNormalizedPosition(): THREE.Vector2 {
    return this.mouseTracker.normalizedPosition
  }

  get isPinching(): boolean {
    if (this.visionTracker.hasHand) {
      return this.visionTracker.isPinching
    }
    return this.isMousePinching
  }
  
  get source(): string {
      return this.visionTracker.hasHand ? 'vision' : 'mouse'
  }
}

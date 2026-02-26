import * as THREE from 'three'

export class MouseTracker {
  public position: THREE.Vector2
  public normalizedPosition: THREE.Vector2

  constructor() {
    this.position = new THREE.Vector2(0, 0)
    this.normalizedPosition = new THREE.Vector2(0, 0)

    window.addEventListener('mousemove', this.onMouseMove.bind(this))
    window.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false })
  }

  private onMouseMove(event: MouseEvent) {
    this.updatePosition(event.clientX, event.clientY)
  }

  private onTouchMove(event: TouchEvent) {
    if (event.touches.length > 0) {
      // Prevent default scrolling when dragging the core
      event.preventDefault()
      this.updatePosition(event.touches[0].clientX, event.touches[0].clientY)
    }
  }

  private updatePosition(clientX: number, clientY: number) {
    this.position.x = clientX
    this.position.y = clientY

    // Normalize to -1 to 1
    this.normalizedPosition.x = (clientX / window.innerWidth) * 2 - 1
    this.normalizedPosition.y = -(clientY / window.innerHeight) * 2 + 1
  }
}

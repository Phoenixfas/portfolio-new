import gsap from 'gsap'
import { Updatable } from '../core/Loop'
import { InputManager } from '../input/InputManager'

export class Cursor implements Updatable {
  private element: HTMLElement
  private inputManager: InputManager
  private isPinching: boolean = false

  constructor(inputManager: InputManager) {
    this.inputManager = inputManager
    this.element = this.createCursorElement()
    document.body.appendChild(this.element)
    
    // Hide default cursor
    document.body.style.cursor = 'none'
  }

  private createCursorElement(): HTMLElement {
    const el = document.createElement('div')
    el.id = 'custom-cursor'
    el.className = 'cyber-cursor'
    
    // Improved Hexagon SVG with cyber elements
    // Perimeter is approx 120. dasharray="200" ensures it's fully closed by default.
    el.innerHTML = `
      <svg width="60" height="60" viewBox="0 0 60 60">
        <!-- Outer hexagon -->
        <polygon points="30,5 52,17.5 52,42.5 30,55 8,42.5 8,17.5" 
                 fill="none" 
                 stroke="#00ffff" 
                 stroke-width="1.5" 
                 stroke-dasharray="200" 
                 stroke-dashoffset="0"
                 opacity="0.5" />
        
        <!-- Inner hexagon (solid) -->
        <polygon points="30,12 45.5,21 45.5,39 30,48 14.5,39 14.5,21" 
                 fill="none" 
                 stroke="#00ffff" 
                 stroke-width="2" />
        
        <!-- Center point/cross -->
        <circle cx="30" cy="30" r="2" fill="#00ffff" />
      </svg>
    `
    return el
  }

  update(_time: number, _delta: number) {
    const pos = this.inputManager.mouseNormalizedPosition
    // InputManager position is -1 to 1 (normalized device coordinates)
    const x = (pos.x * 0.5 + 0.5) * window.innerWidth
    const y = (-pos.y * 0.5 + 0.5) * window.innerHeight

    // Update position
    gsap.set(this.element, {
      x: x,
      y: y,
      xPercent: -50,
      yPercent: -50
    })

    // Animation on pinch/click
    const currentlyPinching = this.inputManager.isPinching
    if (currentlyPinching !== this.isPinching) {
      this.isPinching = currentlyPinching
      this.animateStateChange()
    }
  }

  private animateStateChange() {
    if (this.isPinching) {
      gsap.to(this.element, {
        scale: 0.8,
        rotate: 30,
        opacity: 1,
        duration: 0.2,
        ease: 'power2.out'
      })
      gsap.to(this.element.querySelectorAll('polygon, circle'), {
        stroke: '#ff0000',
        fill: (_i, target: Element) => target.tagName === 'circle' ? '#ff0000' : 'none',
        strokeWidth: (_i, target: Element) => target.tagName === 'polygon' ? 4 : 2,
        duration: 0.2
      })
    } else {
      gsap.to(this.element, {
        scale: 1,
        rotate: 0,
        opacity: 0.8,
        duration: 0.3,
        ease: 'back.out(1.7)'
      })
      gsap.to(this.element.querySelectorAll('polygon, circle'), {
        stroke: '#00ffff',
        fill: (_i, target: Element) => target.tagName === 'circle' ? '#00ffff' : 'none',
        strokeWidth: 2,
        duration: 0.3
      })
    }
  }
}

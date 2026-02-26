export class HUDQuadrant {
  private container: HTMLElement

  constructor() {
    this.container = document.body
    this.initHUD()
  }

  private initHUD() {
    // Top Left: Interaction Manual
    const topLeft = this.createCorner('top-left', `
      <div class="hud-glyph">⧉</div>
      <div>[ INTERACTION_PROTOCOL ]</div>
      <div>> DRAG / SWIPE : ROTATE CORE</div>
      <div>> CLICK / TAP : INITIATE SEQUENCE</div>
      <div>> PINCH (VISION) : EXPLODE</div>
    `)

    // Top Right: Grid Fragment
    const topRight = this.createCorner('top-right', `
      <div>VECTOR_MAP_v2.0</div>
      <div class="hud-grid">
        ${Array(8).fill('<div class="grid-box"></div>').join('')}
      </div>
    `)

    // Bottom Left: Micro HUD Text
    const bottomLeft = this.createCorner('bottom-left', `
      <div>THREAT_LEVEL: NULL</div>
      <div>ENCRYPTION: AES-256</div>
      <div>GESTOR_STATE: IDLE</div>
    `)

    // Bottom Right: Numeric Pulse Counter
    const bottomRight = this.createCorner('bottom-right', `
      <div>PULSE_FREQUENCY</div>
      <div class="pulse-counter" id="hud-pulse">60.00</div>
      <div>HERTZ / CLOCK</div>
    `)

    this.container.appendChild(topLeft)
    this.container.appendChild(topRight)
    this.container.appendChild(bottomLeft)
    this.container.appendChild(bottomRight)

    this.updatePulse()
  }

  private createCorner(className: string, innerHTML: string): HTMLElement {
    const el = document.createElement('div')
    el.className = `hud-corner ${className}`
    el.innerHTML = innerHTML
    return el
  }

  private updatePulse() {
    const el = document.getElementById('hud-pulse')
    if (el) {
      setInterval(() => {
        const val = (59.90 + Math.random() * 0.2).toFixed(2)
        el.innerText = val
      }, 500)
    }
  }
}

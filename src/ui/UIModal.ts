import gsap from 'gsap'

export class UIModal {
  public element: HTMLElement
  private container: HTMLElement
  private onClose: () => void

  constructor(onClose: () => void) {
    this.container = document.getElementById('ui-container') as HTMLElement
    this.element = document.createElement('div')
    this.element.id = 'cyber-modal'
    this.element.className = 'cyber-modal'
    
    this.onClose = onClose

    this.element.innerHTML = `
      <div class="modal-sigil-top">✦</div>
      <button class="modal-close">[X] CLOSE_LINK</button>
      <h2 class="modal-title"></h2>
      <div class="modal-content-scroll">
        <div class="modal-content"></div>
      </div>
      <div class="modal-sigil-bottom">✧</div>
    `

    const closeBtn = this.element.querySelector('.modal-close') as HTMLElement
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      this.hide()
      this.onClose()
    })

    this.element.style.opacity = '0'
    this.element.style.pointerEvents = 'none' 
    this.element.style.transform = 'translate(-50%, -50%) scale(0.95)'
    
    this.container.appendChild(this.element)
  }

  show(title: string, content: string) {
    const titleEl = this.element.querySelector('.modal-title') as HTMLElement
    const contentEl = this.element.querySelector('.modal-content') as HTMLElement
    const scrollEl = this.element.querySelector('.modal-content-scroll') as HTMLElement
    
    titleEl.innerText = title
    contentEl.innerHTML = content
    scrollEl.scrollTop = 0

    this.element.style.pointerEvents = 'auto'
    
    gsap.killTweensOf(this.element)
    gsap.to(this.element, {
      opacity: 1,
      scale: 1,
      duration: 0.8,
      ease: 'power3.out'
    })
  }

  hide() {
    this.element.style.pointerEvents = 'none'
    gsap.killTweensOf(this.element)
    gsap.to(this.element, {
      opacity: 0,
      scale: 0.95,
      duration: 0.5,
      ease: 'power3.in'
    })
  }
}

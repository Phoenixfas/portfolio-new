import gsap from 'gsap'

export class UIShard {
  public element: HTMLElement
  private container: HTMLElement
  private fill: HTMLElement
  public isLoaded: boolean = false
  public title: string
  public content: string

  constructor(id: string, title: string, content: string, onTryClick: () => boolean, onComplete: (shard: UIShard) => void) {
    this.title = title
    this.content = content
    this.container = document.getElementById('ui-container') as HTMLElement
    this.element = document.createElement('div')
    this.element.id = id
    this.element.className = 'ui-shard'
    
    this.element.innerHTML = `
      <h3>${title}</h3>
      <div class="loading-bar-container">
        <div class="loading-bar-fill"></div>
      </div>
    `
    this.fill = this.element.querySelector('.loading-bar-fill') as HTMLElement
    
    // Add click listener
    this.element.addEventListener('click', (e) => {
      e.stopPropagation() // Prevent bubbling
      if (onTryClick() && !this.isLoaded) {
        this.triggerLoad(onComplete)
      }
    })

    // Initial State: Hidden
    this.element.style.opacity = '0'
    this.element.style.pointerEvents = 'none' 
    
    this.container.appendChild(this.element)
  }

  triggerLoad(callback: (shard: UIShard) => void) {
    this.isLoaded = true
    gsap.to(this.fill, {
      scaleX: 1,
      duration: 0.8,
      ease: 'power2.out',
      onComplete: () => {
        callback(this)
      }
    })
  }

  reset() {
    this.isLoaded = false
    gsap.set(this.fill, { scaleX: 0 })
  }

  show() {
    this.element.style.opacity = '1'
    this.element.style.pointerEvents = 'auto'
    this.element.style.transform += ' scale(1)'
  }

  hide() {
    this.element.style.opacity = '0'
    this.element.style.pointerEvents = 'none'
    this.element.style.transform += ' scale(0.8)'
  }
}

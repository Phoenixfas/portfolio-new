import * as THREE from 'three'
import { Projector } from '../utils/Projector'
import { Updatable } from '../core/Loop'
import { Camera } from '../core/Camera'
import { UIShard } from './UIShard'
import { UIModal } from './UIModal'

export class UIManager implements Updatable {
  private projector: Projector
  private camera: Camera
  private shards: UIShard[] = []
  private anchors: THREE.Vector3[] = []
  private modal: UIModal
  private modalActive: boolean = false

  get anchorsList(): THREE.Vector3[] {
    return this.anchors
  }

  get isModalActive(): boolean {
    return this.modalActive
  }

  constructor(camera: Camera) {
    this.camera = camera
    this.projector = new Projector()
    
    // Initialize modal with close callback
    this.modal = new UIModal(() => {
      this.modalActive = false
      this.show() // Restore shards when modal closes
      this.shards.forEach(s => s.reset()) // Reset loading bars
    })

    this.initShards()
  }

  private handleShardComplete = (shard: UIShard) => {
    this.hide() // Hide all shards
    this.modalActive = true
    this.modal.show(shard.title, shard.content) // Show modal
  }

  private stateMachineResolver?: () => boolean

  setStateMachineResolver(resolver: () => boolean) {
    this.stateMachineResolver = resolver
  }

  private onTryClick = (): boolean => {
    return this.stateMachineResolver ? this.stateMachineResolver() : true
  }

  private initShards() {
    const aboutContent = `
      <h2 class="bio-name">FASIKA DAGNACHEW</h2>
      <p>I’m a <strong>Full-Stack Engineer</strong> building scalable, high-performance systems for modern products.</p>
      <p>My work spans full-stack architecture, real-time infrastructure, AI integration, and interactive 3D web experiences. I operate with end-to-end ownership — from system design and backend architecture to frontend execution and deployment.</p>
      <p>I focus on building software that scales, performs under load, and remains maintainable as it grows. I think in systems, data flow, and long-term technical direction — not just features.</p>
      <p><em>Open to global remote roles where engineering quality, autonomy, and technical depth matter.</em></p>
    `
    const aboutTitle = 'BIO'
    const aboutShard = new UIShard('shard-about', aboutTitle, aboutContent, this.onTryClick, this.handleShardComplete)
    this.addShard(aboutShard, new THREE.Vector3(0, 3, 0)) // Top

    const skillsContent = `
      <br/>
      <p><strong>[ FULL-STACK ]</strong></p>
      <ul>
        <li>JavaScript / TypeScript, React, Next.js (App Router, SSR)</li>
        <li>Node.js & Express, MongoDB, REST & GraphQL API Design</li>
      </ul>
      <p><strong>[ ARCHITECTURE_SYSTEMS ]</strong></p>
      <ul>
        <li>Scalable Backend Architecture, Auth & RBAC Systems</li>
        <li>Real-Time Data & Streaming Workflows, Event-Driven Design</li>
        <li>Performance Optimization, Modular & Maintainable Codebases</li>
      </ul>
      <p><strong>[ 3D_INTERACTIVE ]</strong></p>
      <ul>
        <li>Three.js, WebGL Fundamentals, Instanced Mesh Systems</li>
        <li>Interactive 3D Interfaces, Blender (Geonodes)</li>
      </ul>
      <p><strong>[ AI_&_ADVANCED ]</strong></p>
      <ul>
        <li>AI API Integration, Computer Vision (OpenCV)</li>
        <li>Media & Data Processing Pipelines, System Optimization</li>
      </ul>
      <p><strong>[ TOOLING_DEPLOY ]</strong></p>
      <ul>
        <li>Git/GitHub, Vercel, CI/CD Workflows, Prod Debugging</li>
      </ul>
    `
    const skillsShard = new UIShard('shard-skills', 'SKILLS', skillsContent, this.onTryClick, this.handleShardComplete)
    this.addShard(skillsShard, new THREE.Vector3(-4, 0, 0)) // Left

    const expContent = `
      <br/>
      <p><strong>Full-Stack Engineer / Technical Lead</strong></p>
      <p><em>[ 2022 – Present ]</em></p>
      <ul>
        <li>Architected and delivered scalable full-stack applications from concept to production</li>
        <li>Designed secure backend systems with structured access control and clean API contracts</li>
        <li>Led technical decisions impacting scalability, performance, and maintainability</li>
        <li>Optimized database queries, reduced latency, and improved system efficiency</li>
        <li>Collaborated cross-functionally to ship high-quality, production-ready software</li>
      </ul>
    `
    const expShard = new UIShard('shard-exp', 'EXPERIENCE', expContent, this.onTryClick, this.handleShardComplete)
    this.addShard(expShard, new THREE.Vector3(4, 0, 0)) // Right

    const projectsContent = `
      <p>DATABANKS: PREVIOUS CLASSIFIED PROJECTS</p>
      <div class="project-grid">
        <div class="project-card">
          <img class="project-image" src="https://iili.io/qfWk8RR.png" alt="Tech Trade Show" />
          <div class="project-info">
            <h4 class="project-title">Tech Trade Show</h4>
            <a href="https://tts-new-eight.vercel.app" target="_blank" class="project-link">[ ACCESS ]</a>
          </div>
        </div>
        <div class="project-card">
          <img class="project-image" src="https://iili.io/qfWvihB.png" alt="Impact Makers Events" />
          <div class="project-info">
            <h4 class="project-title">Impact Makers Events</h4>
            <a href="https://impactmakersevents.com/" target="_blank" class="project-link">[ ACCESS ]</a>
          </div>
        </div>
        <div class="project-card">
          <img class="project-image" src="https://iili.io/qfW8np4.png" alt="Foundation Business Consulting" />
          <div class="project-info">
            <h4 class="project-title">Foundation Bus. Consulting</h4>
            <a href="https://thefbc.xyz/" target="_blank" class="project-link">[ ACCESS ]</a>
          </div>
        </div>
      </div>
    `
    const projectsShard = new UIShard('shard-projects', 'PREVIOUS PROJECTS', projectsContent, this.onTryClick, this.handleShardComplete)
    this.addShard(projectsShard, new THREE.Vector3(0, -3, 0)) // Bottom

    const contactContent = `
      <p>INITIALIZING COMMUNICATION PROTOCOL...</p>
      <p>Secure channels established.</p>
      <br/>
      <ul>
        <li><strong>Email:</strong> <a href="mailto:fasika1515@gmail.com" style="color: #0ff; text-decoration: none;">fasika1515@gmail.com</a></li>
        <li><strong>GitHub:</strong> <a href="https://github.com/phoenixfas" target="_blank" style="color: #0ff; text-decoration: none;">github.com/phoenixfas</a></li>
        <li><strong>Telegram:</strong> <a href="https://t.me/ras_metat" target="_blank" style="color: #0ff; text-decoration: none;">t.me/ras_metat</a></li>
      </ul>
      <br/>
      <p>[ SIGNAL DETECTED - AWAITING TRANSMISSION ]</p>
    `
    const contactShard = new UIShard('shard-contact', 'CONTACT', contactContent, this.onTryClick, this.handleShardComplete)
    this.addShard(contactShard, new THREE.Vector3(0, 0, 0)) // Center
  }

  addShard(shard: UIShard, anchor: THREE.Vector3) {
    this.shards.push(shard)
    this.anchors.push(anchor)
  }

  show() {
    this.shards.forEach(shard => shard.show())
  }

  hide() {
    this.shards.forEach(shard => shard.hide())
  }

  update(_time: number, _delta: number) {
    if (this.modalActive) return

    for (let i = 0; i < this.shards.length; i++) {
      const shard = this.shards[i]
      const anchor = this.anchors[i]
      
      const screenPos = this.projector.project(anchor, this.camera.instance)
      
      shard.element.style.left = `${screenPos.x}px`
      shard.element.style.top = `${screenPos.y}px`
      shard.element.style.transform = `translate(-50%, -50%)`
    }
  }
}

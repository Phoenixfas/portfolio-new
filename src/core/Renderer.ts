import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { Scene } from './Scene'
import { Camera } from './Camera'

export class Renderer {
  public instance: THREE.WebGLRenderer

  constructor() {
    this.instance = new THREE.WebGLRenderer({
      antialias: false, // Better to use FXAA or just rely on post processing for performance
      powerPreference: 'high-performance',
      alpha: false
    })
    
    this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.instance.setSize(window.innerWidth, window.innerHeight)
    this.instance.toneMapping = THREE.ACESFilmicToneMapping
    this.instance.toneMappingExposure = 1.0
    this.instance.outputColorSpace = THREE.SRGBColorSpace
  }

  public composer: EffectComposer | null = null

  setupPostProcessing(scene: Scene, camera: Camera) {
    this.composer = new EffectComposer(this.instance)
    this.composer.addPass(new RenderPass(scene.instance, camera.instance))

    // T11: Unreal Bloom
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.6, // reduced strength for Task A10
      0.4, // radius
      0.85 // threshold
    )
    this.composer.addPass(bloomPass)

    // Cinematic Pass (Task A10)
    const cinematicShader = {
      uniforms: {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uCAAmount: { value: 0.002 },
        uVignette: { value: 0.5 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform float uCAAmount;
        uniform float uVignette;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec2 uv = vUv;
          
          // Chromatic Aberration
          float r = texture2D(tDiffuse, uv + vec2(uCAAmount, 0.0)).r;
          float g = texture2D(tDiffuse, uv).g;
          float b = texture2D(tDiffuse, uv - vec2(uCAAmount, 0.0)).b;
          vec3 color = vec3(r, g, b);
          
          // Vignette
          float d = length(uv - 0.5);
          color *= smoothstep(0.8, 0.8 - uVignette, d);
          
          // Film Grain
          color += (hash(uv + uTime) - 0.5) * 0.02;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `
    }
    const cinematicPass = new ShaderPass(cinematicShader)
    this.composer.addPass(cinematicPass)
  }

  render(scene: Scene, camera: Camera, time: number = 0) {
    if (this.composer) {
      if (this.composer.passes.length > 2) {
        const cinematicPass = this.composer.passes[2] as ShaderPass
        if (cinematicPass.uniforms.uTime) {
          cinematicPass.uniforms.uTime.value = time
        }
      }
      this.composer.render()
    } else {
      this.instance.render(scene.instance, camera.instance)
    }
  }

  get domElement() {
    return this.instance.domElement
  }

  resize() {
    this.instance.setSize(window.innerWidth, window.innerHeight)
    this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    this.composer?.setSize(window.innerWidth, window.innerHeight)
  }
}

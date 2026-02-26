import * as THREE from 'three'
import { Updatable } from '../core/Loop'

export class Background implements Updatable {
  public mesh: THREE.Mesh
  private material: THREE.ShaderMaterial

  constructor() {
    const geometry = new THREE.PlaneGeometry(100, 100)
    
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uResolution;
        varying vec2 vUv;

        // Simple noise function
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        void main() {
          vec2 uv = vUv;
          
          // Radial Gradient
          // Center: #0B0F19 (0.043, 0.059, 0.098)
          // Edges: #05060A (0.020, 0.024, 0.039)
          vec3 centerColor = vec3(0.043, 0.059, 0.098);
          vec3 edgeColor = vec3(0.020, 0.024, 0.039);
          
          float d = length(uv - 0.5) * 1.5;
          vec3 color = mix(centerColor, edgeColor, clamp(d, 0.0, 1.0));
          
          // Low-frequency noise
          float n = noise(uv * 3.0 + uTime * 0.1);
          color += (n - 0.5) * 0.02;
          
          // Film grain
          float grain = (hash(uv + uTime) - 0.5) * 0.015;
          color += grain;
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthWrite: false,
      depthTest: false
    })

    this.mesh = new THREE.Mesh(geometry, this.material)
    this.mesh.renderOrder = -1 // Ensure it's rendered background first
    
    window.addEventListener('resize', () => {
      this.material.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight)
    })
  }

  update(time: number, _delta: number) {
    this.material.uniforms.uTime.value = time
  }
}

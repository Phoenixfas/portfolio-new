import * as THREE from 'three'
import { Updatable } from '../core/Loop'

export class VectorCircuit implements Updatable {
  public mesh: THREE.LineSegments
  private material: THREE.ShaderMaterial

  constructor(anchors: THREE.Vector3[]) {
    const points: THREE.Vector3[] = []
    const lineIndices: number[] = []
    
    // Connect anchors in a circuit (Top-Right-Bottom-Left-Top)
    for (let i = 0; i < anchors.length; i++) {
        points.push(anchors[i].clone())
        const next = (i + 1) % anchors.length
        lineIndices.push(i, next)
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    geometry.setIndex(lineIndices)
    
    // Add custom attribute for "line progression" to handle pulse
    const progression = new Float32Array(points.length)
    for(let i=0; i<points.length; i++) progression[i] = i / points.length
    geometry.setAttribute('progression', new THREE.BufferAttribute(progression, 1))

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x00ffff) }
      },
      vertexShader: `
        varying float vProg;
        attribute float progression;
        void main() {
          vProg = progression;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying float vProg;

        void main() {
          // Pulse traveling along the line
          float pulse = step(0.9, fract(vProg * 2.0 - uTime * 0.5));
          vec3 color = mix(uColor * 0.2, uColor, pulse);
          gl_FragColor = vec4(color, 0.3 + pulse * 0.7);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })

    this.mesh = new THREE.LineSegments(geometry, this.material)
  }

  update(time: number, _delta: number) {
    this.material.uniforms.uTime.value = time
  }
}

import * as THREE from 'three'
import gsap from 'gsap'
import { Updatable } from '../core/Loop'
import { InputManager } from '../input/InputManager'

export class NeuralCore implements Updatable {
  public mesh: THREE.Group
  private faces: { mesh: THREE.Mesh; originalPos: THREE.Vector3; originalRot: THREE.Euler }[] = []
  private material: THREE.ShaderMaterial
  private time: number = 0
  private inputManager: InputManager | null = null

  constructor() {
    this.mesh = new THREE.Group()
    // ... material setup ...
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#00ffff') },
        uFresnelColor: { value: new THREE.Color('#ffffff') },
        uFresnelPower: { value: 2.0 },
        uOpacity: { value: 0.6 }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vBarycentric;

        attribute vec3 barycentric;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vBarycentric = barycentric;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;

          float breath = sin(uTime * 2.0) * 0.05;
          vec3 newPosition = position + normal * breath;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uFresnelColor;
        uniform float uFresnelPower;
        uniform float uOpacity;
        uniform float uTime;
        
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying vec3 vBarycentric;

        void main() {
          vec3 viewDir = normalize(vViewPosition);
          vec3 normal = normalize(vNormal);
          
          float fresnelTerm = pow(1.0 - abs(dot(viewDir, normal)), uFresnelPower);
          vec3 finalColor = mix(uColor, uFresnelColor, fresnelTerm);

          // Procedural Sigil Etching using barycentric coords
          // Find distance to nearest edge
          float edge = min(min(vBarycentric.x, vBarycentric.y), vBarycentric.z);
          
          // Outer edge line
          float line = smoothstep(0.01, 0.0, edge);
          
          // "Sigil" inner lines - procedural based on time and barycentric
          float innerLine = step(0.98, sin(edge * 100.0 + uTime * 2.0));
          innerLine *= step(0.1, edge); // Keep away from main edge
          
          // Pulse effect
          float pulse = (0.5 + 0.5 * sin(uTime * 4.0)) * 0.5;
          
          vec3 etchColor = vec3(1.0, 1.0, 1.0); // Bright white etch
          finalColor = mix(finalColor, etchColor, (line + innerLine) * pulse);

          // Energy Filaments (Task A6)
          // Simple noise-like pattern for filaments
          float filament = step(0.98, sin(edge * 50.0 + vViewPosition.x * 2.0 + uTime * 3.0));
          filament *= step(0.05, edge); // Mask away from edges
          
          vec3 filamentColor = vec3(0.0, 1.0, 1.0); // Cyan glow
          finalColor = mix(finalColor, filamentColor, filament * pulse * 2.0);

          gl_FragColor = vec4(finalColor, uOpacity * (0.5 + 0.5 * fresnelTerm + line + filament));
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false
    })

    this.initFaces()
  }

  setInputManager(manager: InputManager) {
    this.inputManager = manager
  }

  // ... initFaces, explode, reassemble ...
  private initFaces() {
    // T4: Decompose icosahedron into individual triangle meshes
    const baseGeometry = new THREE.IcosahedronGeometry(2, 1).toNonIndexed()
    const positionAttribute = baseGeometry.getAttribute('position')

    for (let i = 0; i < positionAttribute.count; i += 3) {
      const v1 = new THREE.Vector3().fromBufferAttribute(positionAttribute, i)
      const v2 = new THREE.Vector3().fromBufferAttribute(positionAttribute, i + 1)
      const v3 = new THREE.Vector3().fromBufferAttribute(positionAttribute, i + 2)

      // Calculate centroid
      const centroid = new THREE.Vector3().addVectors(v1, v2).add(v3).divideScalar(3)

      // Local positions relative to centroid
      const localV1 = v1.clone().sub(centroid)
      const localV2 = v2.clone().sub(centroid)
      const localV3 = v3.clone().sub(centroid)

      const geometry = new THREE.BufferGeometry()
      const vertices = new Float32Array([
        localV1.x, localV1.y, localV1.z,
        localV2.x, localV2.y, localV2.z,
        localV3.x, localV3.y, localV3.z
      ])
      
      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
      
      // Add barycentric coordinates for edge detection/etching
      const barycentric = new Float32Array([
        1, 0, 0,
        0, 1, 0,
        0, 0, 1
      ])
      geometry.setAttribute('barycentric', new THREE.BufferAttribute(barycentric, 3))
      
      geometry.computeVertexNormals()

      const mesh = new THREE.Mesh(geometry, this.material)
      mesh.position.copy(centroid)
      
      // Store original transform
      const originalPos = mesh.position.clone()
      const originalRot = mesh.rotation.clone()

      this.faces.push({ mesh, originalPos, originalRot })
      this.mesh.add(mesh)
    }
  }

  explode() {
    this.faces.forEach((face) => {
      const direction = face.originalPos.clone().normalize()
      // T10: Physics-Based Explosion - "Energetic outward motion"
      // Randomize distance slightly for distinct shards
      const distance = 4 + Math.random() * 3
      const targetPos = face.originalPos.clone().add(direction.multiplyScalar(distance))

      gsap.to(face.mesh.position, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration: 0.8, // 800ms
        ease: 'power3.out' // Cubic out
      })
      
      // T10: Rotational torque
      gsap.to(face.mesh.rotation, {
        x: Math.random() * Math.PI * 2,
        y: Math.random() * Math.PI * 2,
        z: Math.random() * Math.PI * 2,
        duration: 0.8,
        ease: 'power3.out'
      })
    })
  }

  reassemble() {
    this.faces.forEach((face) => {
      // T10: smooth magnetic return
      gsap.to(face.mesh.position, {
        x: face.originalPos.x,
        y: face.originalPos.y,
        z: face.originalPos.z,
        duration: 1.2,
        ease: 'power3.inOut' // Magnetic easing
      })

      gsap.to(face.mesh.rotation, {
        x: face.originalRot.x,
        y: face.originalRot.y,
        z: face.originalRot.z,
        duration: 1.2,
        ease: 'power3.inOut'
      })
    })
  }

  setColor(color: THREE.Color) {
    gsap.to(this.material.uniforms.uColor.value, {
      r: color.r,
      g: color.g,
      b: color.b,
      duration: 1.0,
      ease: 'power2.inOut'
    })
  }

  update(time: number, delta: number) {
    this.time = time
    this.material.uniforms.uTime.value = this.time

    // T7/T8: Magnetic Tracking using InputManager
    if (this.inputManager) {
      const pos = this.inputManager.position
      const targetX = pos.y * 0.5
      const targetY = pos.x * 0.5

      this.mesh.rotation.x += (targetX - this.mesh.rotation.x) * 5.0 * delta
      this.mesh.rotation.y += (targetY - this.mesh.rotation.y) * 5.0 * delta
    }

    // Task A11: Multi-speed rotation layers for faces
    this.faces.forEach((face, i) => {
      const speedMult = (i % 3 === 0) ? 1.0 : (i % 3 === 1) ? 1.5 : -1.0
      face.mesh.rotation.y += 0.2 * speedMult * delta
      face.mesh.rotation.x += 0.1 * speedMult * delta
    })
  }
}

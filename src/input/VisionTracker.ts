import {
  FilesetResolver,
  HandLandmarker,
  HandLandmarkerResult
} from '@mediapipe/tasks-vision'
import * as THREE from 'three'

export class VisionTracker {
  private handLandmarker: HandLandmarker | undefined
  private video: HTMLVideoElement
  private lastVideoTime = -1
  public isPinching: boolean = false
  public hasHand: boolean = false
  public handPosition: THREE.Vector2 = new THREE.Vector2(0, 0)
  public isReady: boolean = false
  private isEnabled: boolean = false
  private stream: MediaStream | null = null

  constructor() {
    this.video = document.createElement('video')
    this.video.autoplay = true
    this.video.playsInline = true
    
    // Hide video element (debug only)
    this.video.style.position = 'absolute'
    this.video.style.opacity = '0'
    this.video.style.pointerEvents = 'none'
    // document.body.appendChild(this.video) 

    this.init()
  }

  public async setEnabled(enabled: boolean) {
    this.isEnabled = enabled
    if (!enabled) {
      this.stopWebcam()
      this.hasHand = false
      this.isPinching = false
    } else {
      if (this.isReady) {
        await this.startWebcam()
      }
    }
  }

  private async init() {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm'
      )

      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      })

      this.isReady = true
      if (this.isEnabled) {
        await this.startWebcam()
      }
    } catch (error) {
      console.error('Failed to initialize VisionTracker:', error)
    }
  }

  private async startWebcam() {
    if (!this.isEnabled) return
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 }
      })
      this.video.srcObject = this.stream
      this.video.addEventListener('loadeddata', () => {
        this.update()
      }, { once: true })
    } catch (error) {
      console.warn('Webcam access denied or unavailable', error)
    }
  }

  private stopWebcam() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }
    this.video.srcObject = null
  }

  public update() {
    if (!this.handLandmarker || !this.isReady || !this.isEnabled) return

    requestAnimationFrame(this.update.bind(this))

    if (this.video.currentTime !== this.lastVideoTime && this.video.readyState >= 2) {
      this.lastVideoTime = this.video.currentTime
      const result = this.handLandmarker.detectForVideo(this.video, performance.now())
      this.processResult(result)
    }
  }

  private processResult(result: HandLandmarkerResult) {
    if (result.landmarks && result.landmarks.length > 0) {
      this.hasHand = true
      const landmarks = result.landmarks[0]
      
      // Calculate hand position (centroid or wrist)
      // Landmarks: 0 is wrist. 9 is middle finger mcp. Using 9 for stability.
      const point = landmarks[9] 
      
      // Map to normalized coordinates (-1 to 1) 
      // MediaPipe x is 0-1 (left-right), y is 0-1 (top-bottom)
      // We flip X to mirror the user
      this.handPosition.x = -(point.x * 2 - 1)
      this.handPosition.y = (point.y * 2 - 1)

      // Pinch Detection: Distance between Thumb Tip (4) and Index Tip (8)
      const thumbTip = landmarks[4]
      const indexTip = landmarks[8]
      
      const distance = Math.hypot(
        thumbTip.x - indexTip.x,
        thumbTip.y - indexTip.y,
        thumbTip.z - indexTip.z // z is relative depth
      )

      // Threshold tuning needed. 0.05 is a rough starting point.
      this.isPinching = distance < 0.05
    } else {
      this.hasHand = false
      this.isPinching = false
    }
  }
}

declare module 'three/examples/jsm/postprocessing/EffectComposer' {
    import { WebGLRenderer, WebGLRenderTarget } from 'three';
    import { Pass } from 'three/examples/jsm/postprocessing/Pass';

    export class EffectComposer {
        constructor(renderer: WebGLRenderer, renderTarget?: WebGLRenderTarget);
        renderer: WebGLRenderer;
        renderTarget1: WebGLRenderTarget;
        renderTarget2: WebGLRenderTarget;
        writeBuffer: WebGLRenderTarget;
        readBuffer: WebGLRenderTarget;
        passes: Pass[];
        copyPass: Pass;
        pixelRatio: number;
        addPass(pass: Pass): void;
        insertPass(pass: Pass, index: number): void;
        render(deltaTime?: number): void;
        reset(renderTarget?: WebGLRenderTarget): void;
        setSize(width: number, height: number): void;
        setPixelRatio(pixelRatio: number): void;
    }
}

declare module 'three/examples/jsm/postprocessing/RenderPass' {
    import { Scene, Camera, Material, Color } from 'three';
    import { Pass } from 'three/examples/jsm/postprocessing/Pass';

    export class RenderPass extends Pass {
        constructor(scene: Scene, camera: Camera, overrideMaterial?: Material, clearColor?: Color, clearAlpha?: number);
        scene: Scene;
        camera: Camera;
        overrideMaterial: Material;
        clearColor: Color;
        clearAlpha: number;
        clear: boolean;
        clearDepth: boolean;
    }
}

declare module 'three/examples/jsm/postprocessing/UnrealBloomPass' {
    import { Vector2, Color } from 'three';
    import { Pass } from 'three/examples/jsm/postprocessing/Pass';

    export class UnrealBloomPass extends Pass {
        constructor(resolution: Vector2, strength: number, radius: number, threshold: number);
        resolution: Vector2;
        strength: number;
        radius: number;
        threshold: number;
        clearColor: Color;
        renderTargetsHorizontal: any[];
        renderTargetsVertical: any[];
        nMips: number;
        renderTargetBright: any;
        highPassUniforms: object;
        materialHighPassFilter: any;
        separableBlurMaterials: any[];
        compositeMaterial: any;
        bloomTintColors: Vector2[];
        copyUniforms: object;
        materialCopy: any;
        oldClearColor: Color;
        oldClearAlpha: number;
        basic: object;
        fsQuad: object;
        dispose(): void;
    }
}

declare module 'three/examples/jsm/postprocessing/Pass' {
    import { WebGLRenderer, WebGLRenderTarget } from 'three';

    export class Pass {
        constructor();
        enabled: boolean;
        needsSwap: boolean;
        clear: boolean;
        renderToScreen: boolean;
        setSize(width: number, height: number): void;
        render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget, deltaTime: number, maskActive: boolean): void;
    }
}

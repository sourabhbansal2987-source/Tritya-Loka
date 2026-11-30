declare module '@mkkellogg/gaussian-splats-3d' {
  import type * as THREE from 'three';

  export const SceneFormat: {
    Splat: number;
    KSplat: number;
    Ply: number;
  };

  export class DropInViewer extends THREE.Group {
    constructor(options?: {
      gpuAcceleratedSort?: boolean;
      integerBasedSort?: boolean;
      halfPrecisionCovariancesOnGPU?: boolean;
      sharedMemoryForWorkers?: boolean;
      sphericalHarmonicsDegree?: number;
      maxScreenSpaceSplatSize?: number;
      [key: string]: unknown;
    });

    addSplatScene(
      path: string,
      options?: {
        format?: number;
        showLoadingUI?: boolean;
        progressiveLoad?: boolean;
        splatAlphaRemovalThreshold?: number;
        [key: string]: unknown;
      }
    ): Promise<void>;

    dispose(): void;
  }
}

declare module "butterchurn" {
  export type ButterchurnPreset = Record<string, unknown>;

  export type Visualizer = {
    connectAudio: (node: AudioNode) => void;
    disconnectAudio: (node: AudioNode) => void;
    loadPreset: (preset: ButterchurnPreset, blendTime?: number) => void;
    setRendererSize: (width: number, height: number, opts?: { pixelRatio?: number }) => void;
    setInternalMeshSize: (width: number, height: number) => void;
    setOutputAA: (useAA: boolean) => void;
    render: (opts?: Record<string, unknown>) => void;
    launchSongTitleAnim: (text: string) => void;
    toDataURL: () => string;
  };

  export default class Butterchurn {
    static createVisualizer: (
      context: AudioContext,
      canvas: HTMLCanvasElement,
      opts?: { width?: number; height?: number; pixelRatio?: number },
    ) => Visualizer;
  }
}
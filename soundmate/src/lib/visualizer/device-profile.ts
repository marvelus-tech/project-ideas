export type VisualizerDeviceProfile = {
  enableWebGL: boolean;
  liteMode: boolean;
  meshWidth: number;
  meshHeight: number;
  targetFps: number;
};

export function getVisualizerDeviceProfile(): VisualizerDeviceProfile {
  if (typeof window === "undefined") {
    return {
      enableWebGL: false,
      liteMode: true,
      meshWidth: 48,
      meshHeight: 36,
      targetFps: 30,
    };
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData,
  );
  const coarseMobile = window.matchMedia("(max-width: 640px) and (hover: none)").matches;
  const lowCores = typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4;

  if (reducedMotion) {
    return {
      enableWebGL: false,
      liteMode: true,
      meshWidth: 48,
      meshHeight: 36,
      targetFps: 30,
    };
  }

  const liteMode = coarseMobile || saveData || lowCores;

  return {
    enableWebGL: true,
    liteMode,
    meshWidth: liteMode ? 40 : 64,
    meshHeight: liteMode ? 30 : 48,
    targetFps: liteMode ? 30 : 60,
  };
}
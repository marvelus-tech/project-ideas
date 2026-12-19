/** Inaudible oscillator graph so Butterchurn has analyser input without Spotify audio. */
export type AmbientAudioHandle = {
  analyser: AnalyserNode;
  resume: () => Promise<void>;
  applyMood: (params: {
    baseFrequencyHz: number;
    lfoRateHz: number;
    secondaryGain: number;
  }) => void;
  dispose: () => void;
};

export function createAmbientAudioDriver(
  audioContext: AudioContext,
): AmbientAudioHandle {
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.82;

  const master = audioContext.createGain();
  master.gain.value = 0.0008;

  const osc1 = audioContext.createOscillator();
  osc1.type = "sine";
  osc1.frequency.value = 72;

  const osc2 = audioContext.createOscillator();
  osc2.type = "triangle";
  osc2.frequency.value = 140;

  const osc2Gain = audioContext.createGain();
  osc2Gain.gain.value = 0.25;

  const lfo = audioContext.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.12;
  const lfoGain = audioContext.createGain();
  lfoGain.gain.value = 28;

  lfo.connect(lfoGain);
  lfoGain.connect(osc1.frequency);

  osc1.connect(master);
  osc2.connect(osc2Gain);
  osc2Gain.connect(master);
  master.connect(analyser);

  osc1.start();
  osc2.start();
  lfo.start();

  return {
    analyser,
    resume: async () => {
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }
    },
    applyMood: ({ baseFrequencyHz, lfoRateHz, secondaryGain }) => {
      osc1.frequency.setTargetAtTime(baseFrequencyHz, audioContext.currentTime, 0.4);
      osc2.frequency.setTargetAtTime(
        baseFrequencyHz * 1.618,
        audioContext.currentTime,
        0.4,
      );
      lfo.frequency.setTargetAtTime(lfoRateHz, audioContext.currentTime, 0.4);
      osc2Gain.gain.setTargetAtTime(secondaryGain, audioContext.currentTime, 0.4);
    },
    dispose: () => {
      try {
        osc1.stop();
        osc2.stop();
        lfo.stop();
      } catch {
        /* already stopped */
      }
      master.disconnect();
      analyser.disconnect();
    },
  };
}
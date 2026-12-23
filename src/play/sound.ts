/** Sounds for the entry page, synthesised on the spot: no audio files. */
let context: AudioContext | null = null;
let muted = false;

export const setMuted = (value: boolean): void => {
  muted = value;
};

function audio(): AudioContext | null {
  if (muted) return null;
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') void context.resume();
    return context;
  } catch {
    return null;
  }
}

interface Tone {
  /** Hz at the start. */
  from: number;
  to?: number;
  seconds?: number;
  type?: OscillatorType;
  volume?: number;
  /** Seconds from now. */
  delay?: number;
}

export function tone({ from, to = from, seconds = 0.15, type = 'sine', volume = 0.25, delay = 0 }: Tone): void {
  const a = audio();
  if (!a) return;
  const [osc, gain, start] = [a.createOscillator(), a.createGain(), a.currentTime + delay];
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(a.destination);
  osc.start(start);
  osc.stop(start + seconds);
}

/** Filtered noise that fades out: an engine, a snap, a gust. */
export function hiss(seconds: number, cutoff: number, volume: number): void {
  const a = audio();
  if (!a) return;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const [source, filter, gain] = [a.createBufferSource(), a.createBiquadFilter(), a.createGain()];
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(a.destination);
  source.start();
}

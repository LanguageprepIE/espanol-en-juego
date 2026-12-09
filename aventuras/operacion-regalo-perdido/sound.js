const cues = {
  ready: [[440, 0, .14], [659, .13, .22]],
  good: [[523, 0, .13], [659, .12, .18]],
  gift: [[523, 0, .18], [659, .12, .23], [784, .24, .45]],
};
let context;
export function playCue(name) {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Audio) return;
  try {
    context ??= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const start = context.currentTime + .025;
    for (const [frequency, offset, duration] of cues[name]) {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      const time = start + offset;
      tone.type = 'sine';
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(.001, time);
      envelope.gain.exponentialRampToValueAtTime(.11, time + .025);
      envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
      tone.connect(envelope).connect(context.destination);
      tone.start(time);
      tone.stop(time + duration);
    }
  } catch { /* Silent play remains available. */ }
}

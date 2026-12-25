// Short filtered noise bursts imitate the tactile sounds of a switch and paper.
(() => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine || document.querySelector('.sound-switch')) return;

  const key = 'alwin-portfolio-sound';
  let enabled = false;
  try { enabled = localStorage.getItem(key) === 'on'; } catch {}
  let context;
  let lastSound = -Infinity;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sound-switch';
  button.setAttribute('aria-label', 'Interface sounds');
  function render() {
    button.setAttribute('aria-pressed', String(enabled));
    button.textContent = enabled ? 'Sound on' : 'Sound off';
  }
  render();
  document.body.append(button);

  async function play(kind) {
    if (!enabled || performance.now() - lastSound < 55) return;
    lastSound = performance.now();
    try {
      context ||= new AudioEngine();
      if (context.state !== 'running') await context.resume();
      if (!enabled || context.state !== 'running') return;
      const duration = kind === 'drag' ? 0.09 : kind === 'drop' ? 0.065 : 0.025;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const noise = context.createBufferSource();
      noise.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = kind === 'drop' ? 680 : kind === 'drag' ? 1950 : 3200;
      const gain = context.createGain();
      const start = context.currentTime;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.21, start + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      noise.connect(filter).connect(gain).connect(context.destination);
      noise.onended = () => { noise.disconnect(); filter.disconnect(); gain.disconnect(); };
      noise.start();
    } catch { /* The page remains usable when a browser blocks audio. */ }
  }
  button.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
    render();
    if (enabled) play('click');
    else if (context?.state === 'running') context.suspend().catch(() => {});
  });
  function handleControl(event) {
    const control = event.target.closest?.('a[href],button,summary,input[type=submit]');
    if (control && control !== button && !control.disabled) play('click');
  }
  document.addEventListener('pointerdown', event => {
    if (event.button === 0) handleControl(event);
  });
  document.addEventListener('click', event => {
    if (event.detail === 0) handleControl(event);
  });
  window.addEventListener('portfolio:interaction', event => play(event.detail?.kind));
})();

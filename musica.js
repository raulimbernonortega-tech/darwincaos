// ───────────── Música del cielo ─────────────
// Banda sonora ambiental del planetario, distinta de la del modo Objeto: un fondo grave muy suave,
// acordes lentos en La menor que cambian cada ~20 s, destellos agudos como estrellas que titilan y
// ráfagas lejanas de «viento cósmico». Todo se sintetiza con Web Audio: sin archivos ni derechos de autor.
export class SkyMusic {
  constructor() { this.ctx = null; this.on = false; this.timers = []; this.level = 0.22; }
  start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (this.ctx?.state === 'closed') this.ctx = null;
    this.ctx ||= new AC();
    const ctx = this.ctx;
    ctx.resume?.(); // iPhone: solo suena si se reanuda dentro de un toque
    if (this.on) return;
    this.on = true;
    const t0 = ctx.currentTime;
    const master = this.master = ctx.createGain();
    master.gain.setValueAtTime(0, t0); master.gain.linearRampToValueAtTime(this.level, t0 + 6); // entra muy despacio
    // Reverberación larga (~6 s): sensación de espacio
    const rev = ctx.createConvolver(), len = ctx.sampleRate * 6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
    rev.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.7;
    const dry = ctx.createGain(); dry.gain.value = 0.3;
    rev.connect(wet).connect(master); dry.connect(master); master.connect(ctx.destination);
    this.bus = { rev, dry };
    this.nodes = [];
    // Fondo grave: La (55 Hz) y su quinta, con un temblor lentísimo
    for (const [f, v] of [[55, 0.09], [82.41, 0.05]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), trem = ctx.createOscillator(), tg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.value = v;
      trem.frequency.value = 0.07 + Math.random() * 0.04; tg.gain.value = v * 0.4; trem.connect(tg).connect(g.gain);
      o.connect(g); g.connect(dry); g.connect(rev); o.start(); trem.start();
      this.nodes.push(o, trem);
    }
    // Acordes: Lam9 → Fa maj7 → Do maj7 → Sol6, muy lentos, con un filtro que se abre y se cierra
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
    const lfo = ctx.createOscillator(), lfoG = ctx.createGain(); lfo.frequency.value = 0.03; lfoG.gain.value = 500;
    lfo.connect(lfoG).connect(lp.frequency); lfo.start(); this.nodes.push(lfo);
    lp.connect(dry); lp.connect(rev); this.pad = lp;
    const chords = [[220.0, 261.63, 329.63, 493.88], [174.61, 220.0, 261.63, 329.63], [130.81, 196.0, 246.94, 329.63], [196.0, 246.94, 293.66, 329.63]];
    let k = 0;
    const next = () => { if (!this.on) return; this.chord(chords[k++ % chords.length]); this.timers.push(setTimeout(next, 20000)); };
    next();
    // Estrellas que titilan: notas agudas de La menor pentatónica, a veces en pareja
    const sparkle = [880, 987.77, 1046.5, 1318.51, 1567.98, 1760];
    const twinkle = () => {
      if (!this.on) return;
      const f = sparkle[Math.floor(Math.random() * sparkle.length)];
      this.star(f, 0);
      if (Math.random() < 0.35) this.star(sparkle[Math.floor(Math.random() * sparkle.length)], 0.35 + Math.random() * 0.4);
      this.timers.push(setTimeout(twinkle, 3500 + Math.random() * 6500));
    };
    this.timers.push(setTimeout(twinkle, 5000));
    // Viento cósmico: ruido filtrado que crece y se apaga de vez en cuando
    const wind = () => { if (!this.on) return; this.wind(); this.timers.push(setTimeout(wind, 18000 + Math.random() * 16000)); };
    this.timers.push(setTimeout(wind, 9000));
  }
  chord(freqs) {
    const ctx = this.ctx, t = ctx.currentTime;
    for (const f of freqs) for (const det of [-6, 5]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; o.detune.value = det;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 7); g.gain.linearRampToValueAtTime(0.024, t + 15); g.gain.linearRampToValueAtTime(0, t + 24);
      o.connect(g).connect(this.pad); o.start(t); o.stop(t + 24.5);
    }
  }
  star(f, delay) {
    const ctx = this.ctx, t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    const vib = ctx.createOscillator(), vg = ctx.createGain(); // pequeño «titileo»
    o.type = 'sine'; o.frequency.value = f; vib.frequency.value = 6 + Math.random() * 3; vg.gain.value = f * 0.004;
    vib.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.022, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0005, t + 5.5);
    o.connect(g); g.connect(this.bus.rev); o.start(t); vib.start(t); o.stop(t + 5.7); vib.stop(t + 5.7);
  }
  wind() {
    const ctx = this.ctx, t = ctx.currentTime, dur = 10;
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6;
    bp.frequency.setValueAtTime(300, t); bp.frequency.linearRampToValueAtTime(700 + Math.random() * 500, t + dur / 2); bp.frequency.linearRampToValueAtTime(350, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + dur / 2); g.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(bp).connect(g); g.connect(this.bus.rev); g.connect(this.bus.dry); src.start(t); src.stop(t + dur);
  }
  stop(fade = 1.5) {
    if (!this.on) return;
    this.on = false;
    this.timers.forEach(clearTimeout); this.timers = [];
    const ctx = this.ctx, m = this.master, nodes = this.nodes;
    m.gain.cancelScheduledValues(ctx.currentTime); m.gain.setValueAtTime(m.gain.value, ctx.currentTime); m.gain.linearRampToValueAtTime(0, ctx.currentTime + fade);
    setTimeout(() => { try { nodes.forEach(n => n.stop()); m.disconnect(); } catch { } }, fade * 1000 + 200);
  }
}

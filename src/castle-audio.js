/* Sound for the castle. jsfx makes every sound, including the music's instruments; nothing is recorded.
   Loaded only when the player turns sound on. */
const CastleAudio = ctx => {
  jsfx.SetSampleRate(ctx.sampleRate);
  const FX = {
    fire:   { Frequency: { Start: 620, Slide: -0.62, Min: 60 }, Generator: { Func: 'saw' }, Filter: { LP: 0.7, HP: 0.1 }, Volume: { Sustain: 0.02, Decay: 0.2, Punch: 0.8, Master: 1.5 } },
    thunk:  { Frequency: { Start: 260, Slide: -0.4 }, Generator: { Func: 'noise' }, Volume: { Sustain: 0.02, Decay: 0.09, Master: 0.3 } },
    ready:  { Frequency: { Start: 300, ChangeAmount: 6, ChangeSpeed: 0.03 }, Generator: { Func: 'square', A: 0.4 }, Filter: { HP: 0.3 }, Volume: { Sustain: 0.02, Decay: 0.05, Punch: 0, Master: 0.12 } },
    hit:    { Frequency: { Start: 520, Slide: -0.45 }, Vibrato: { Depth: 0.4, Frequency: 34 }, Generator: { Func: 'triangle' }, Volume: { Sustain: 0.05, Decay: 0.2, Master: 0.2 } },
    banish: { Frequency: { Start: 340, Slide: 0.24, Max: 1500 }, Vibrato: { Depth: 0.35, Frequency: 17 }, Generator: { Func: 'sine' }, Phaser: { Offset: 0.2, Sweep: 0.2 }, Volume: { Sustain: 0.15, Decay: 0.75, Punch: 0.3, Master: 0.4 } },
    wake:   { Frequency: { Start: 210, Slide: 0.16, DeltaSlide: -0.5, Max: 480 }, Vibrato: { Depth: 0.12, Frequency: 6 }, Generator: { Func: 'triangle' }, Volume: { Attack: 0.2, Sustain: 0.25, Decay: 0.8, Punch: 0, Master: 0.4 } },
    hurt:   { Frequency: { Start: 190, Slide: -0.35, Min: 40 }, Generator: { Func: 'saw' }, Filter: { LP: 0.55 }, Volume: { Sustain: 0.08, Decay: 0.28, Punch: 0.6, Master: 2 } },
    goblet: { Frequency: { Start: 587, ChangeAmount: 6, ChangeSpeed: 0.09 }, Generator: { Func: 'sine' }, Volume: { Sustain: 0.12, Decay: 0.5, Punch: 0.4, Master: 0.35 } },
    step:   { Frequency: { Start: 150, Slide: -0.3 }, Generator: { Func: 'noise' }, Filter: { LP: 0.35 }, Volume: { Sustain: 0.01, Decay: 0.06, Punch: 0.3, Master: 1.6 } },
    lose:   { Frequency: { Start: 220, Slide: -0.2, Min: 40 }, Vibrato: { Depth: 0.1, Frequency: 5 }, Generator: { Func: 'synth' }, Volume: { Sustain: 0.4, Decay: 1.4, Punch: 0, Master: 0.35 } },
    win:    { Frequency: { Start: 294, ChangeAmount: 6, ChangeSpeed: 0.25 }, Generator: { Func: 'synth' }, Volume: { Sustain: 0.5, Decay: 1.5, Punch: 0, Master: 0.35 } },
    bell:   { Frequency: { Start: 98 }, Vibrato: { Depth: 0.003, Frequency: 3 }, Generator: { Func: 'synth' }, Volume: { Attack: 0.002, Sustain: 0.05, Decay: 2.6, Punch: 0.5, Master: 0.5 } },
    thunder:{ Frequency: { Start: 210, Slide: -0.2, Min: 45 }, Generator: { Func: 'noise' }, Filter: { LP: 0.42 }, Volume: { Attack: 0.03, Sustain: 0.4, Decay: 1.9, Punch: 0.6, Master: 1.5 } },
    scrape: { Frequency: { Start: 330 }, Vibrato: { Depth: 0.5, Frequency: 23 }, Generator: { Func: 'noise' }, Filter: { LP: 0.5 }, Volume: { Attack: 0.03, Sustain: 0.16, Decay: 0.14, Punch: 0, Master: 0.9 } },
    rattle: { Frequency: { Start: 900, Slide: -0.3, RepeatSpeed: 0.055 }, Generator: { Func: 'triangle' }, Filter: { HP: 0.4 }, Volume: { Sustain: 0.15, Decay: 0.25, Punch: 0, Master: 0.4 } },
    chip:   { Frequency: { Start: 1300, Slide: -0.6, Min: 200 }, Generator: { Func: 'noise' }, Filter: { HP: 0.4 }, Volume: { Attack: 0.001, Sustain: 0.02, Decay: 0.13, Punch: 0.5, Master: 0.6 } },
    key:    { Frequency: { Start: 880, ChangeAmount: 4, ChangeSpeed: 0.07 }, Generator: { Func: 'triangle' }, Volume: { Sustain: 0.1, Decay: 0.5, Punch: 0.3, Master: 0.3 } },
    door:   { Frequency: { Start: 75, Slide: 0.14, Max: 190 }, Vibrato: { Depth: 0.25, Frequency: 13 }, Generator: { Func: 'saw' }, Filter: { LP: 0.5 }, Volume: { Attack: 0.05, Sustain: 0.5, Decay: 0.4, Punch: 0, Master: 0.9 } },
    orb:    { Frequency: { Start: 240, Slide: 0.3, Max: 900 }, Vibrato: { Depth: 0.3, Frequency: 26 }, Generator: { Func: 'sine' }, Volume: { Sustain: 0.1, Decay: 0.4, Punch: 0.4, Master: 0.35 } },
    drip:   { Frequency: { Start: 900, Slide: 0.35, Max: 1900 }, Generator: { Func: 'sine' }, Volume: { Attack: 0.001, Sustain: 0.01, Decay: 0.09, Punch: 0, Master: 0.4 } },
    whisper:{ Frequency: { Start: 2600 }, Vibrato: { Depth: 0.5, Frequency: 9 }, Generator: { Func: 'noise' }, Filter: { HP: 0.45, LP: 0.8 }, Volume: { Attack: 0.35, Sustain: 0.3, Decay: 0.7, Punch: 0, Master: 0.5 } },
    beat:   { Frequency: { Start: 82, Slide: -0.25, Min: 38 }, Generator: { Func: 'sine' }, Volume: { Attack: 0.004, Sustain: 0.03, Decay: 0.16, Punch: 0.6, Master: 0.8 } },
    // long tones that are looped for the background
    drone:  { Frequency: { Start: 110 }, Vibrato: { Depth: 0.003, Frequency: 0.7 }, Generator: { Func: 'synth' }, Volume: { Attack: 0.3, Sustain: 5.5, Decay: 0.3, Punch: 0, Master: 0.3 } },
    air:    { Frequency: { Start: 3000 }, Generator: { Func: 'noise' }, Volume: { Attack: 0.1, Sustain: 4.5, Decay: 0.1, Punch: 0, Master: 0.4 } },
    box:    { Frequency: { Start: 220 }, Generator: { Func: 'sine' }, Phaser: { Offset: 0.05 }, Volume: { Attack: 0.002, Sustain: 0.02, Decay: 1.5, Punch: 0.6, Master: 0.32 } },
    choir:  { Frequency: { Start: 220 }, Vibrato: { Depth: 0.008, Frequency: 4.7 }, Generator: { Func: 'triangle' }, Volume: { Attack: 0.9, Sustain: 1.2, Decay: 1.6, Punch: 0, Master: 0.26 } },
    // instruments, all tuned to A = 220 Hz and shifted to each note
    organ:  { Frequency: { Start: 220 }, Vibrato: { Depth: 0.004, Frequency: 5.5 }, Generator: { Func: 'synth' }, Volume: { Attack: 0.05, Sustain: 1.1, Decay: 0.5, Punch: 0, Master: 0.3 } },
    lead:   { Frequency: { Start: 220 }, Vibrato: { Depth: 0.006, Frequency: 5 }, Generator: { Func: 'square', A: 0.55 }, Filter: { LP: 0.75 }, Volume: { Attack: 0.01, Sustain: 0.25, Decay: 0.55, Punch: 0.2, Master: 0.2 } },
    pluck:  { Frequency: { Start: 220 }, Generator: { Func: 'string', A: 1, B: 0 }, Volume: { Attack: 0.002, Sustain: 0.05, Decay: 0.6, Punch: 0.3, Master: 0.6 } },
    bass:   { Frequency: { Start: 220 }, Generator: { Func: 'triangle' }, Volume: { Attack: 0.008, Sustain: 0.3, Decay: 0.4, Punch: 0.2, Master: 0.34 } },
    drum:   { Frequency: { Start: 160, Slide: -0.5, Min: 40 }, Generator: { Func: 'triangle' }, Volume: { Attack: 0.002, Sustain: 0.03, Decay: 0.2, Punch: 1, Master: 0.35 } },
    tick:   { Frequency: { Start: 1700 }, Generator: { Func: 'noise' }, Filter: { HP: 0.8 }, Volume: { Attack: 0.001, Sustain: 0.01, Decay: 0.05, Punch: 0.3, Master: 0.25 } },
  };
  const made = {}, buf = n => made[n] ??= jsfx.AudioBuffer(ctx, FX[n]);
  const master = ctx.createDynamicsCompressor(), effects = ctx.createGain(), music = ctx.createGain(), hall = ctx.createConvolver(), wet = ctx.createGain();
  const echo = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate);              // stone-hall echo: fading noise
  for (let c = 0; c < 2; c++) { const d = echo.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  hall.buffer = echo; wet.gain.value = 0.3; effects.gain.value = 0;
  music.gain.value = 0; for (const g of [effects, music]) { g.connect(master); g.connect(hall); } hall.connect(wet).connect(master); master.connect(ctx.destination);
  function play(name, out, t, vol, rate = 1, pan = 0) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf(name); s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p).connect(out); } else g.connect(out); s.start(t); }

  /* ---------------- the score ----------------
     bed      drones and weather that breathe in and out, with long gaps
     phrases  now and then, a few bars of the waltz on a music box
     tension  heartbeat and a sour note that grow before a hostile has seen you
     fight    the whole waltz, with drums; bosses add bells and speed
     moments  short motifs for people, puzzles, choices and endings */
  const CH = { Dm: [38, 57, 62, 65], Bb: [34, 58, 62, 65], Gm: [43, 58, 62, 67], A: [45, 57, 61, 64], F: [41, 57, 60, 65], Ed: [40, 58, 61, 67], C: [36, 55, 60, 64] };
  const SONG = `Dm|74 - 77 76 74 73;Bb|74 - - 70 72 74;Gm|70 - 74 72 70 69;A|73 - - 69 - -;Dm|77 - 81 79 77 76;F|77 - 72 69 72 77;Ed|79 - 77 76 73 70;A|69 - 73 76 - -;`
    .concat(`Gm|79 - - 74 70 74;C|76 - 79 - 72 76;F|81 - - 77 72 77;Bb|74 - 77 82 81 77;Ed|79 76 70 - 76 79;A|77 76 73 69 73 76;Dm|74 - - 69 65 69;A|76 - 73 - 69 -`).split(';').map(b => { const [c, m] = b.split('|'); return { c: CH[c], m: m.split(' ') }; });
  const STEP = 60 / 132 / 4, bus = v => { const b = ctx.createGain(); b.gain.value = v; return b; }, rnd = (a, b) => a + Math.random() * (b - a), any = l => l[Math.random() * l.length | 0];
  const colour = ctx.createBiquadFilter(), bed = bus(0), fightBus = bus(0), soft = bus(1), tense = bus(0), wind = bus(0), rain = bus(0), sour = bus(0), low = ctx.createBiquadFilter();
  colour.type = low.type = 'lowpass'; colour.frequency.value = 9000; low.frequency.value = 260; for (const b of [fightBus, soft, tense, wind, rain]) b.connect(colour); bed.connect(low).connect(colour); sour.connect(tense); colour.connect(music);
  let mood = 0, home = 0; const hz = n => 2 ** ((n + mood - 57) / 12), major = n => [0, 5, 10].includes(n % 12) ? n + 1 : n;   // D minor to D major: B flat, C and F go up a step
  /* S is what the game tells the score */
  const S = { tension: 0, fight: false, boss: false, rage: false, hp: 1, grace: 0, chapter: 0, room: -1, window: 0, talk: false, dead: false };
  const smooth = (p, v, secs) => p.setTargetAtTime(v, ctx.currentTime, secs / 3);

  function note(step, t, boss) {
    const bar = Math.floor(step / 12) % 16, s = step % 12, { c, m } = SONG[bar], out = fightBus;
    if (s === 0) { play('bass', out, t, 0.75, hz(c[0])); for (let i = 1; i < 4; i++) play('organ', out, t, 0.2, hz(c[i] - 12), i - 2); }
    if (s === 4 || s === 8) for (let i = 1; i < 4; i++) play('pluck', out, t + i * 0.012, 0.3, hz(c[i]), 0.3);
    if (s % 2 === 0 && m[s / 2] !== '-') play('lead', out, t, 0.4, hz(+m[s / 2]), -0.2);
    if (boss) { if (s % 4 === 0) play('drum', out, t, 0.9); if (s === 0) play('bell', out, t, 0.35, bar % 2 ? 1.5 : 1); if (s % 2 === 0 && m[s / 2] !== '-') play('organ', out, t, 0.3, hz(+m[s / 2] - 12), 0.2); }
    play('pluck', out, t, 0.2, hz(c[1 + (s + bar) % 3] + 12), s % 2 ? 0.6 : -0.6); if (s % 6 === 0) play('drum', out, t, 0.75); if (s % 2 === 0) play('tick', out, t, s % 4 ? 0.22 : 0.45);
  }
  /* a few bars alone in the dark. Grace warms the harmony or bends notes flat; lost candles drop notes */
  function phrase(t, first, bars, o = {}) {
    const beat = STEP * 2 * (o.slow || 1.5), v = o.vol ?? 0.5, warm = o.major || S.grace >= 5, bent = !o.major && S.grace < 0; soft.gain.cancelScheduledValues(t); soft.gain.setValueAtTime(1, t);
    for (let b = 0; b < bars; b++) { const { c, m } = SONG[(first + b) % 16], at = t + b * 6 * beat, f = o.major ? major : n => n;
      play('box', soft, at, v * 0.6, hz(f(c[0]) + 12), -0.3); if (o.full) for (let i = 1; i < 4; i++) { play('choir', soft, at, 0.3, hz(f(c[i])), i * 0.4 - 0.8); play('box', soft, at + beat * (i < 3 ? 2 : 4), 0.2, hz(f(c[i])), 0.4); }
      m.forEach((n, i) => { if (n === '-' || !o.full && Math.random() < (1 - S.hp) * 0.45) return; let p = f(+n) + (o.drop || 0); if (bent && Math.random() < 0.18) p -= 1; play(o.with || 'box', soft, at + i * beat, v, hz(p), 0.25); if (warm && i % 2 === 0) play('box', soft, at + i * beat, v * 0.4, hz(p - (o.major ? 5 : 12)), -0.25); }); }
    return t + bars * 6 * beat;
  }
  /* loops: the tail is blended into the head so there is no click */
  function loop(name, out, rate) { const src = buf(name).getChannelData(0), sr = ctx.sampleRate, skip = sr * 0.35 | 0, n = src.length - skip * 2, f = n >> 2, b = ctx.createBuffer(1, n - f, sr), d = b.getChannelData(0);
    for (let i = 0; i < n - f; i++) d[i] = i < f ? src[skip + i] * Math.sqrt(i / f) + src[skip + n - f + i] * Math.sqrt(1 - i / f) : src[skip + i];
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(out); s.start(ctx.currentTime, Math.random() * 2); return s; }
  const wave = (param, depth, speed) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = speed; g.gain.value = depth; o.connect(g).connect(param); o.start(); };
  let voices = null;
  function startBed() { if (voices) return; const w = ctx.createBiquadFilter(), hiss = ctx.createBiquadFilter(), fifth = bus(0.45), far = bus(0.5); w.type = 'bandpass'; w.frequency.value = 420; w.Q.value = 1.6; hiss.type = 'highpass'; hiss.frequency.value = 2600; w.connect(wind); hiss.connect(rain); fifth.connect(bed); far.connect(bed); wave(w.frequency, 190, 0.07); wave(w.frequency, 90, 0.19); wave(low.frequency, 110, 0.045); wave(far.gain, 0.3, 0.031);
    voices = { root: loop('drone', bed, 0.66), twin: loop('drone', far, 0.664), fifth: loop('drone', fifth, 1), sour: loop('drone', sour, 1.4), wind: loop('air', w, 0.6), rain: loop('air', hiss, 1) }; }

  /* what each chapter sounds like between the notes: [sound, volume, lowest and highest pitch] */
  const PLACES = [
    [['bell', 0.16, 0.5, 0.75], ['door', 0.12, 0.5, 0.8], ['drip', 0.2, 0.7, 1.2]],                                        // Otranto: a far bell, old hinges
    [['drip', 0.3, 0.5, 1.1], ['rattle', 0.14, 0.4, 0.7], ['chip', 0.12, 0.4, 0.6], ['choir', 0.2, 0.25, 0.3]],           // dry bones: drips and things that shift
    [['goblet', 0.13, 0.9, 1.5], ['ready', 0.2, 1.2, 1.8], ['choir', 0.16, 0.5, 0.6]],                                    // the feast: cups, two rooms away
    [['whisper', 0.3, 0.7, 1.2], ['whisper', 0.22, 0.5, 0.8], ['choir', 0.26, 0.6, 0.9], ['bell', 0.1, 1, 1.2]],          // Legion: voices
    [['bell', 0.13, 0.9, 1], ['goblet', 0.1, 0.7, 1.1], ['choir', 0.16, 0.7, 1]] ];                                       // the masque: and under it all, a clock
  const ROOMS = [0, 2, 4, 5, 7, 9, -6];                               // Poe's seven rooms, blue to black: each lifts the drone, the last one drops it
  const MOTIF = { friar: ['organ', 62, 65, 69, 67], bones: ['pluck', 62, 62, 60, 57], wheel: ['bell', 74, 80, 86], captive: ['pluck', 57, 62, 64, 69], beatrice: ['box', 77, 76, 74, 69, 74], wander: ['choir', 50, 56, 55], prince: ['lead', 74, 77, 76, 74, 73], page: ['box', 69, 74] };

  let on = false, timer = 0, step = 0, next = 0, fighting = false, calmAt = 0, nextPhrase = 8, phraseEnd = 0, nextSound = 5, nextBeat = 0, nextTick = 0, quiet = 0, lastWho = '', lastWhoAt = -99, ending = '';
  function tick() {
    const now = ctx.currentTime; if (!on) return; const b = S.boss ? 2 : 1, talking = S.talk && !ending;
    /* the bed breathes: about 45 seconds in, 25 out. Danger, thrones and bosses hold it in */
    const breath = Math.max(0, Math.min(1, 0.75 + Math.sin(now * 0.09 + 0.6) * 1.15)), hold = Math.max(S.tension * 0.8, S.fight ? 0.35 : 0);
    smooth(bed.gain, S.dead ? 0.12 : (Math.max(breath, hold) * 0.1 + S.tension * 0.07 + (S.grace < 0 ? 0.015 : 0)) * (talking ? 0.5 : 1), 4); smooth(wind.gain, (0.1 + S.window * 0.55) * (S.fight ? 0.5 : 1) * (S.chapter === 1 ? 0.5 : 1), 2.5); smooth(rain.gain, S.window * 0.1, 2);
    smooth(colour.frequency, S.dead ? 300 : S.hp < 0.35 ? 1100 : talking ? 2600 : 9000, 1.2); smooth(tense.gain, S.fight ? 0 : S.tension, 1.2); smooth(sour.gain, 0.14 * S.tension, 2);
    const root = 0.6674 * 2 ** ((home + (S.room >= 0 ? ROOMS[S.room] : 0)) / 12); if (voices) { smooth(voices.root.playbackRate, root, 5); smooth(voices.twin.playbackRate, root * 1.006, 5); smooth(voices.fifth.playbackRate, root * (S.grace < 0 ? 1.414 : S.grace >= 5 ? 1.26 : 1.498), 6); smooth(voices.sour.playbackRate, root * 2.119, 3); }
    /* fights start at once and end on a chord, not a cut */
    if (S.fight && !S.dead) { calmAt = now + 2.2; if (!fighting) { fighting = true; step = S.boss ? 96 : any([0, 48, 96]); next = now + 0.06; mood = home; fightBus.gain.cancelScheduledValues(now); fightBus.gain.setTargetAtTime(S.boss ? 0.4 : 0.36, now, 0.25); soft.gain.setTargetAtTime(0, now, 0.2); play('drum', fightBus, now, 1); } }
    if (fighting) { if (next < now) next = now + 0.05; while (next < now + 0.35) { note(step++, next, S.boss); next += STEP * (S.boss ? S.rage ? 0.74 : 0.84 : 1); }
      if (now > calmAt || S.dead) { fighting = false; fightBus.gain.cancelScheduledValues(now); fightBus.gain.setTargetAtTime(0, now, 0.5); if (!S.dead) for (const n of [38, 57, 62, S.grace >= 5 ? 66 : 65]) play('choir', tenseFree, now + 0.3, 0.4, hz(n)); nextPhrase = now + rnd(14, 24); } }
    else if (!S.dead && !ending) {
      if (S.tension > 0.12 || S.hp < 0.35) { if (now > nextBeat) { const v = Math.max(S.tension, S.hp < 0.35 ? 0.35 : 0); play('beat', tenseFree, now + 0.02, v * 0.9); play('beat', tenseFree, now + 0.24, v * 0.6, 0.9); nextBeat = now + 1.5 - v * 0.8; } nextPhrase = Math.max(nextPhrase, now + 6); }
      if (now > nextPhrase && !talking && now > quiet) { mood = home + (S.room >= 0 ? ROOMS[S.room] : 0); phraseEnd = phrase(now + 0.1, any([0, 4, 8, 12]), any([2, 2, 4]), { vol: 0.34, slow: rnd(1.4, 1.9), with: S.chapter === 1 ? 'pluck' : S.chapter === 3 ? 'choir' : 'box' }); nextPhrase = phraseEnd + rnd(24, 50); }
      if (now > nextSound && !talking) { const [n, v, a, z] = any(PLACES[S.chapter % 5]); play(n, soft, now + 0.05, v, rnd(a, z), rnd(-0.9, 0.9)); if (now > phraseEnd) soft.gain.setTargetAtTime(1, now, 0.1); nextSound = now + rnd(6, 17); }
      if (S.chapter % 5 === 4 && now > nextTick && breath > 0.1) { play('ready', soft, now + 0.02, 0.1, nextTick & 1 ? 0.8 : 0.66, 0.5); nextTick = Math.floor(now) + 1; } }
  }
  const tenseFree = bus(0.8); tenseFree.connect(colour);
  const chord = (notes, gap, inst, vol) => { const t = ctx.currentTime + 0.05; notes.forEach((n, i) => play(inst, tenseFree, t + i * gap, vol, hz(n), i * 0.3 - 0.5)); nextPhrase = Math.max(nextPhrase, t + 14); };
  /* single moments in the story */
  const MOMENTS = {
    solve: () => chord([62, 66, 69, 74, 78], 0.11, 'box', 0.6), kind: () => { chord([50, 57, 62, 66, 69], 0.16, 'choir', 0.55); chord([74, 78, 81], 0.2, 'box', 0.4); }, cruel: () => chord([50, 56, 62, 61], 0.28, 'choir', 0.55),
    level: () => chord([62, 65, 69, 74], 0.09, 'pluck', 0.5), wake: () => chord([50, 49, 45, 44], 0.45, 'organ', 0.4), chapter: () => chord([38, 50, 57, 62, 65], 0.35, 'choir', 0.5), gate: () => chord([57, 62, 66, 69, 74], 0.22, 'choir', 0.5),
    chime: () => { quiet = ctx.currentTime + 9; soft.gain.setTargetAtTime(0, ctx.currentTime, 0.15); },   // when the clock strikes, the musicians stop
    dawn: () => { ending = 'dawn'; mood = 0; phrase(ctx.currentTime + 0.3, 0, 16, { major: true, full: true, slow: 1.35, vol: 0.45 }); }, ash: () => { ending = 'ash'; mood = 0; phrase(ctx.currentTime + 0.3, 0, 8, { slow: 2, vol: 0.4 }); }, master: () => { ending = 'master'; mood = -5; phrase(ctx.currentTime + 0.3, 8, 8, { slow: 2.1, drop: -12, with: 'organ', vol: 0.35, full: true }); } };
  return { note, STEP, buf, FX, S, music, effects, tick, startBed,
    fx: (name, vol = 1, pan = 0, rate = 1) => effects.gain.value && play(name, effects, ctx.currentTime, vol, rate, pan),
    update: s => Object.assign(S, s), setHome: m => { home = m; if (!fighting) mood = m; ending = ''; soft.gain.cancelScheduledValues(ctx.currentTime); soft.gain.setTargetAtTime(1, ctx.currentTime, 0.3); },
    moment: n => { if (on) MOMENTS[n]?.(); },
    talk: who => { S.talk = who !== null; const now = ctx.currentTime, m = MOTIF[who]; if (!on || !m || fighting || who === lastWho && now - lastWhoAt < 20) { if (m) lastWhoAt = now; return; } lastWho = who; lastWhoAt = now; m.slice(1).forEach((n, i) => play(m[0], tenseFree, now + 0.1 + i * 0.34, m[0] === 'bell' ? 0.12 : 0.3, m[0] === 'bell' ? hz(n) / hz(74) * 2 : hz(n), 0.2)); },
    setEffects: v => { effects.gain.value = v ? 0.9 : 0; },
    setMusic: v => { on = v; clearInterval(timer); timer = 0; music.gain.cancelScheduledValues(ctx.currentTime); music.gain.setTargetAtTime(v ? 0.6 : 0, ctx.currentTime, 0.4); if (v) { startBed(); nextPhrase = ctx.currentTime + 6; nextSound = ctx.currentTime + 4; if (ctx.constructor.name !== 'OfflineAudioContext') timer = setInterval(tick, 100); } } };
};

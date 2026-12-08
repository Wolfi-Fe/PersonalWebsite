// Winterszene für die Weihnachtszeit: Schneefall, Tannengirlande mit Lichtern und Schneehauben.
// Wird nur in der Saison von season.js nachgeladen. Alles entsteht im Browser; es wird nichts gespeichert oder übertragen.
(function () {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  const quiet = doc.body.classList.contains('memorial-page');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const seeded = seed => () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const isActive = () => root.dataset.motion === 'active';

  // ---------- Schneefall ----------
  function sprite(size, draw) {
    const c = doc.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  const softFlake = sprite(48, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(.35, 'rgba(240,247,255,.75)');
    g.addColorStop(1, 'rgba(225,238,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  const crystal = sprite(64, (ctx, s) => {
    ctx.translate(s / 2, s / 2);
    ctx.strokeStyle = 'rgba(240,248,255,.95)';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(150,215,255,.9)';
    ctx.shadowBlur = 5;
    for (let arm = 0; arm < 6; arm++) {
      ctx.rotate(Math.PI / 3);
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
      ctx.lineWidth = 1.7;
      for (const [at, len] of [[-10, 7], [-17, 6], [-22, 3.5]]) {
        ctx.beginPath(); ctx.moveTo(0, at); ctx.lineTo(-len, at - len * .8); ctx.moveTo(0, at); ctx.lineTo(len, at - len * .8); ctx.stroke();
      }
    }
  });

  function startSnow() {
    const canvas = doc.createElement('canvas');
    canvas.className = 'season-snow';
    canvas.setAttribute('aria-hidden', 'true');
    doc.body.append(canvas);
    const ctx = canvas.getContext('2d');
    const random = seeded(1224);
    let width = 0, height = 0, flakes = [], frame = 0, last = 0, clock = 0;

    const makeFlake = anywhere => {
      const depth = random();
      const near = depth > .965;
      return {
        x: random() * (width + 80) - 40,
        y: anywhere ? random() * height : -20,
        depth,
        radius: near ? 5 + random() * 5 : .7 + depth * depth * 2.6,
        fall: near ? 70 + random() * 30 : 16 + depth * 44,
        phase: random() * 6.28,
        sway: .5 + random() * 1.1,
        spin: (random() - .5) * .8,
        angle: random() * 6.28,
        crystal: !near && depth > .8 && random() < .45,
        alpha: near ? .16 + random() * .12 : .3 + depth * .6,
      };
    };
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(240, Math.round(width * height / 7500 * (quiet ? .4 : 1)));
      flakes = Array.from({length: count}, () => makeFlake(true));
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          const size = f.radius * 4.2;
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.angle);
          ctx.drawImage(crystal, -size / 2, -size / 2, size, size);
          ctx.restore();
        } else {
          const size = f.radius * 2.6;
          ctx.drawImage(softFlake, f.x - size / 2, f.y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0);
      last = now; clock += dt;
      const wind = 9 * Math.sin(clock * .13) + 6 * Math.sin(clock * .41 + 1.3) + 5;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.fall * dt;
        f.x += (wind * (.35 + f.depth) + Math.sin(f.phase + clock * f.sway) * 9 * (.3 + f.depth)) * dt;
        f.angle += f.spin * dt;
        if (f.y > height + 20) flakes[i] = makeFlake(false);
        else if (f.x > width + 40) f.x = -40;
        else if (f.x < -40) f.x = width + 40;
      }
      draw();
      frame = isActive() ? requestAnimationFrame(tick) : 0;
    };
    const sync = () => {
      if (isActive() && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['data-motion']});
    let pending = 0;
    window.addEventListener('resize', () => { clearTimeout(pending); pending = setTimeout(resize, 150); });
    resize();
    sync();
  }

  // ---------- Tannengirlande mit Lichtern ----------
  const SWAG = 280, TOP = 8, SAG = 18;
  const spineY = x => { const u = (x % SWAG) / SWAG * 2 - 1; return TOP + SAG * (1 - u * u); };

  function drawSprig(ctx, random, x, y, angle, length, greens) {
    const steps = Math.max(4, Math.floor(length / 2));
    const bend = (random() - .5) * .7;
    let px = x, py = y, a = angle;
    for (let i = 0; i < steps; i++) {
      a += bend / steps;
      const nx = px + Math.cos(a) * 2, ny = py + Math.sin(a) * 2;
      const needle = (1 - i / steps * .5) * (6.5 + random() * 4.5);
      ctx.lineWidth = .95;
      for (const side of [-1, 1]) {
        const na = a + side * (.5 + random() * .4);
        ctx.strokeStyle = greens[Math.floor(random() * greens.length)];
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(na) * needle, py + Math.sin(na) * needle); ctx.stroke();
      }
      ctx.strokeStyle = '#2b2a22'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      px = nx; py = ny;
    }
    return [px, py];
  }

  function buildGarland() {
    const toolbar = doc.querySelector('.hud-toolbar');
    if (!toolbar) return;
    const holder = doc.createElement('div');
    holder.className = 'season-garland';
    holder.setAttribute('aria-hidden', 'true');
    const canvas = doc.createElement('canvas');
    const lights = doc.createElement('div');
    holder.append(canvas, lights);
    toolbar.append(holder);
    const colors = ['#8edfff', '#ffd58a', '#b89afa', '#f3f8ff'];

    const render = () => {
      const width = holder.clientWidth, height = holder.clientHeight;
      if (!width) return;
      canvas.width = width * dpr; canvas.height = height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      const random = seeded(2412);
      const layers = [
        {step: 5, length: [26, 44], greens: ['#071b19', '#0b2723', '#0e302a']},
        {step: 5, length: [21, 38], greens: ['#0f3a31', '#14483c', '#1a5646', '#0c2e28']},
        {step: 7, length: [15, 29], greens: ['#1e6350', '#2a7a62', '#3b9079', '#17503f', '#67ad98']},
      ];
      const tips = [];
      for (const [index, layer] of layers.entries()) {
        for (let x = -20; x < width + 20; x += layer.step) {
          const sx = x + (random() - .5) * 6, sy = spineY(Math.abs(sx)) + (random() - .5) * 5;
          const up = random() < .2;
          const angle = up ? -Math.PI / 2 + (random() - .5) * 1.8 : Math.PI / 2 + (random() - .5) * 2.5;
          const length = (layer.length[0] + random() * (layer.length[1] - layer.length[0])) * (up ? .5 : 1);
          const tip = drawSprig(ctx, random, sx, sy, angle, length, layer.greens);
          if (index === 2 && !up) tips.push(tip);
        }
      }
      // Schnee, der auf der Girlande liegen geblieben ist.
      const dab = (x, y, rx, ry, alpha) => {
        const g = ctx.createRadialGradient(x, y - ry * .3, 0, x, y, rx);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(.6, `rgba(226,239,255,${alpha * .75})`);
        g.addColorStop(1, 'rgba(200,222,250,0)');
        ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rx, 0, 6.3); ctx.fill(); ctx.restore();
      };
      for (let x = 0; x < width; x += 5) {
        if (random() < .6) dab(x + random() * 4, spineY(x) - 3 + random() * 5, 4 + random() * 6, 2 + random() * 2.2, .55 + random() * .4);
      }
      for (const [x, y] of tips) if (random() < .3) dab(x, y - 1, 2 + random() * 2.5, 1.2 + random() * 1.2, .5 + random() * .3);

      lights.replaceChildren();
      const spacing = width < 700 ? 56 : 70;
      for (let x = spacing / 2, i = 0; x < width; x += spacing, i++) {
        const bulb = doc.createElement('span');
        bulb.className = 'season-bulb';
        const bx = x + (random() - .5) * 14;
        bulb.style.left = `${bx}px`;
        bulb.style.top = `${spineY(bx) + 9 + random() * 13}px`;
        bulb.style.setProperty('--c', colors[i % colors.length]);
        bulb.style.setProperty('--r', `${(random() - .5) * 50}deg`);
        bulb.style.setProperty('--t', `${3.5 + random() * 4}s`);
        bulb.style.setProperty('--d', `${-random() * 7}s`);
        lights.append(bulb);
      }
    };
    let lastWidth = 0, pending = 0;
    new ResizeObserver(() => {
      if (holder.clientWidth === lastWidth) return;
      lastWidth = holder.clientWidth;
      clearTimeout(pending); pending = setTimeout(render, 120);
    }).observe(holder);
    lastWidth = holder.clientWidth;
    render();
  }

  // ---------- Schneehauben auf Rahmen und Karten ----------
  function buildSnowcaps() {
    const targets = doc.querySelectorAll('.hero-art.logo-art,.work-card,.portfolio-card,.profile-card,.featured-project');
    const PAD = 7, HEIGHT = 34, EDGE = 22;
    const render = (canvas, width, seed) => {
      const full = width + PAD * 2;
      canvas.width = full * dpr; canvas.height = HEIGHT * dpr;
      canvas.style.width = `${full}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const random = seeded(seed);
      const p = Array.from({length: 6}, () => random() * 6.28);
      const taper = x => Math.pow(Math.min(1, x / 26, (full - x) / 26), .55);
      const topAt = x => EDGE - taper(x) * (8.5 + 4 * Math.sin(x * .017 + p[0]) + 2.4 * Math.sin(x * .049 + p[1]) + 1.1 * Math.sin(x * .12 + p[2]));
      const bottomAt = x => EDGE + taper(x) * (2.2 + 1.5 * Math.sin(x * .07 + p[3]) + Math.max(0, 3.5 * Math.sin(x * .023 + p[4]) - 1.6));
      ctx.beginPath(); ctx.moveTo(0, EDGE);
      for (let x = 0; x <= full; x += 2) ctx.lineTo(x, topAt(x));
      for (let x = full; x >= 0; x -= 2) ctx.lineTo(x, bottomAt(x));
      ctx.closePath();
      const body = ctx.createLinearGradient(0, EDGE - 13, 0, EDGE + 6);
      body.addColorStop(0, '#ffffff'); body.addColorStop(.45, '#eef5ff'); body.addColorStop(.8, '#c3d8f3'); body.addColorStop(1, '#9db9e0');
      ctx.fillStyle = body; ctx.fill();
      ctx.save(); ctx.clip();
      // Kaltes Streulicht von unten und ein paar Glitzerpunkte.
      ctx.globalAlpha = .5; ctx.strokeStyle = '#8ecbff'; ctx.lineWidth = 2;
      ctx.beginPath(); for (let x = 0; x <= full; x += 2) ctx.lineTo(x, bottomAt(x)); ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = 0; i < full / 9; i++) {
        const x = random() * full, y = topAt(x) + 1.5 + random() * 5;
        ctx.fillStyle = `rgba(255,255,255,${.5 + random() * .5})`;
        ctx.fillRect(x, y, .9, .9);
      }
      ctx.restore();
    };
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const el = entry.target, width = Math.round(el.offsetWidth);
        if (el.seasonWidth === width) continue;
        el.seasonWidth = width;
        render(el.seasonCap, width, el.seasonSeed);
      }
    });
    targets.forEach((el, index) => {
      const canvas = doc.createElement('canvas');
      canvas.className = 'season-snowcap';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = `left:${-PAD - 1}px;top:${-EDGE - 1}px;height:${HEIGHT}px`;
      el.classList.add('season-capped');
      el.seasonCap = canvas; el.seasonSeed = 31 + index * 17;
      el.append(canvas);
      observer.observe(el);
    });
  }

  startSnow();
  if (!quiet) { buildGarland(); buildSnowcaps(); }
})();

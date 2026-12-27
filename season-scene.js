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
  // Kleine, unregelmäßige Eiskörnchen im Fokus, weiche Flocken im Vordergrund.
  const grains = Array.from({length: 6}, (_, i) => sprite(32, ctx => {
    const random = seeded(32 + i);
    ctx.fillStyle = '#eef8ff';
    for (let j = 0; j < 13; j++) {
      ctx.beginPath();
      ctx.arc(7 + random() * 18, 9 + random() * 14, 2 + random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }));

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
        radius: near ? 4 + random() * 5 : .48 + depth ** 2 * (1 + random() * 1.4),
        fall: (13 + depth ** 2 * 73) * (.8 + random() * .4),
        phase: random() * 6.28,
        sway: .5 + random() * 1.1,
        spin: (random() - .5) * 2,
        angle: random() * 6.28,
        grain: near || depth < .35 ? softFlake : grains[Math.floor(random() * grains.length)],
        alpha: near ? .15 + random() * .14 : .24 + depth * .46,
      };
    };
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(460, Math.round(width * height / 3600 * (quiet ? .4 : 1)));
      flakes = Array.from({length: count}, () => makeFlake(true));
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        const size = f.radius * 2.6;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.scale(1, .77 + .23 * Math.cos(f.angle * 2));
        ctx.drawImage(f.grain, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000 || 0);
      last = now; clock += dt;
      const wind = 9 * Math.sin(clock * .13) + 6 * Math.sin(clock * .41 + 1.3) + 5;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const gust = Math.sin(clock * .83 + f.y * .006 + f.x * .002);
        f.y += f.fall * (1 + .11 * Math.sin(clock * f.sway + f.phase)) * dt;
        f.x += ((wind + 14 * gust) * (.35 + f.depth) + Math.sin(f.phase + clock * f.sway) * 9 * (.3 + f.depth)) * dt;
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
      // Überlagerte Verwehungen und eine körnige Abbruchkante.
      const noise = step => {
        const points = Array.from({length: Math.ceil(full / step) + 2}, () => random() - .5);
        return x => {
          const i = Math.floor(x / step), t = x / step - i;
          return points[i] + (points[i + 1] - points[i]) * t * t * (3 - 2 * t);
        };
      };
      const drift = noise(61), ridge = noise(17), powder = noise(3), lip = noise(9);
      ctx.save();
      for (let x = 0; x < full; x += .5) {
        const taper = Math.sqrt(Math.min(1, x / 15, (full - x) / 15));
        const top = EDGE - taper * (10 + 11 * drift(x) + 4 * ridge(x) + 1.6 * powder(x) + random());
        const bottom = EDGE + taper * (2 + 3 * lip(x) + 13 * Math.max(0, lip(x) - .26) + random());
        const body = ctx.createLinearGradient(0, top, 0, bottom + .1);
        body.addColorStop(0, '#fff');
        body.addColorStop(.33, '#eff7ff');
        body.addColorStop(.72, '#c6d9ef');
        body.addColorStop(1, '#7895b6');
        ctx.fillStyle = body;
        ctx.fillRect(x, top, .85, bottom - top);
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = random() < .5 ? '#527ead30' : '#ffffffaa';
          ctx.fillRect(x, top + random() * (bottom - top), random() * 1.5, .8);
        }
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

  // Die Flugbahn wird aus der Zeit berechnet, auch für das ruhende Bild.
  function buildFireworks() {
    const art = doc.querySelector('.hero-art');
    if (!art) return;
    const random = seeded(1231);
    const canvas = doc.createElement('canvas');
    canvas.className = 'season-burst';
    canvas.setAttribute('aria-hidden', 'true');
    art.append(canvas);
    const ctx = canvas.getContext('2d');
    const shells = [
      {x: -.15, y: .16, radius: .21, delay: 0, color: '#81dbff'},
      {x: 1.04, y: .34, radius: .28, delay: 2.2, color: '#c19aff'},
      {x: -.09, y: .76, radius: .14, delay: 4.5, color: '#ffe2ac'}
    ];
    for (const shell of shells) {
      shell.sparks = Array.from({length: 105}, (_, i) => {
        const angle = i * 2.4 + random() * .12;
        const speed = Math.sqrt(1 - random() ** 2) * (.65 + random() * .45);
        return {vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1.1 + random() * 1.45, size: .45 + random(), phase: random() * 8};
      });
    }
    let width, mobile, frame = 0, last = 0, elapsed = 1.65;
    function draw(still) {
      ctx.clearRect(0, 0, width * 2, width * 1.8);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const [i, shell] of shells.entries()) {
        if (mobile && i === 2) continue;
        const t = still ? .65 + i * .23 : (elapsed + 7 - shell.delay) % 7 - 1;
        if (t > 2.55) continue;
        const x = width * (.5 + (mobile ? (i ? .91 : .1) : shell.x));
        const y = width * (.4 + (mobile ? -.025 : shell.y));
        const r = width * (mobile ? .17 : shell.radius);
        ctx.strokeStyle = ctx.fillStyle = shell.color;
        if (t < 0) {
          const rocket = u => [x + r * .16 * u, y + r * (-1.6 * u + .8 * u * u)];
          for (let j = 0; j < 20; j++) {
            ctx.globalAlpha = (1 - j / 20) * Math.min(1, (t + 1) * 5);
            const [px, py] = rocket(t - j * .008);
            ctx.drawImage(softFlake, px - 2, py - 2, 4, 4);
          }
          continue;
        }
        const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
        glow.addColorStop(0, shell.color);
        glow.addColorStop(1, shell.color + '00');
        ctx.globalAlpha = .14 * Math.max(0, 1 - t / 2) + .36 * Math.exp(-9 * t);
        ctx.fillStyle = glow;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
        ctx.fillStyle = shell.color;
        for (const spark of shell.sparks) {
          if (t >= spark.life) continue;
          const fade = Math.min(1, (spark.life - t) * 1.4);
          ctx.lineWidth = spark.size;
          // Luftwiderstand bremst die Ausbreitung, die Schwerkraft krümmt die Spuren.
          let px = x, py = y;
          for (let j = 5; j >= 0; j--) {
            const u = Math.max(0, t - j * .066);
            const distance = r * (1 - Math.exp(-2.2 * u));
            const nx = x + spark.vx * distance + r * .035 * u;
            const ny = y + spark.vy * distance + r * .17 * u * u;
            if (j < 5) {
              ctx.globalAlpha = fade * (.62 - .12 * j);
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
            }
            px = nx; py = ny;
          }
          ctx.globalAlpha = fade * (.72 + .28 * Math.sin(spark.phase + 13 * t));
          ctx.fillRect(px - .8, py - .8, 1.6, 1.6);
          ctx.drawImage(softFlake, px - 3, py - 3, 6, 6);
        }
      }
    }
    const tick = now => {
      elapsed += Math.min(.06, (now - last) / 1000);
      last = now;
      draw(false);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (!width) return;
      cancelAnimationFrame(frame);
      if (!isActive()) return draw(true);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['data-motion']});
    new ResizeObserver(() => {
      width = art.clientWidth;
      mobile = window.innerWidth <= 900;
      canvas.width = width * 2 * dpr;
      canvas.height = width * 1.8 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sync();
    }).observe(art);
  }

  startSnow();
  if (!quiet) {
    if (root.dataset.season === 'weihnachten') buildGarland();
    if (root.dataset.season === 'silvester') buildFireworks();
    buildSnowcaps();
  }
})();

// Agua dorada del enlace de cotización. Todo se dibuja detrás del texto.
(() => {
  const canvas = document.querySelector('.quote canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const tau = 2 * Math.PI;
  const period = 36;
  const impacts = 20;
  const n = 144;
  const surface = new Float64Array(n + 1);
  const swell = new Float64Array(n + 1);
  const light = new Float64Array(n + 1);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, water, reflection;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const pixelsX = Math.round(w*dpr), pixelsY = Math.round(h*dpr);
    if (!w || !h || (width === w && height === h &&
        canvas.width === pixelsX && canvas.height === pixelsY)) return;
    width = w;
    height = h;
    canvas.width = pixelsX;
    canvas.height = pixelsY;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    water = ctx.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, '#ffedb3');
    water.addColorStop(.43, '#efb746');
    water.addColorStop(.78, '#d9942c');
    water.addColorStop(1, '#f4c75e');
    reflection = ctx.createLinearGradient(0, 0, 0, height);
    reflection.addColorStop(.25, '#fffbdaaa');
    reflection.addColorStop(.83, '#ffde7d33');
    reflection.addColorStop(1, '#fff1ad88');
    draw(elapsed);
  }

  // Una onda que avanza en un canal de dos anchos. Sumamos su imagen
  // reflejada: las dos coinciden al chocar y se separan al volver.
  function packet(d, spread) {
    d -= 2 * Math.round(d / 2);
    const z = d / spread;
    const wake = (d + .19) / .118;
    return Math.exp(-z*z) - .30 * Math.exp(-wake*wake);
  }

  // Al subir por la pared, el agua se extiende y la altura se satura suavemente.
  function crest(y) {
    return y < .20 ? .20 - .135*Math.tanh((.20 - y)/.135) : y;
  }

  function profile(phase, travel) {
    const strength = .179 + .023*Math.sin(7*phase) + .018*Math.cos(3*phase);
    const spread = .133 + .022*Math.sin(5*phase + .6);
    const tilt = .045*Math.cos(Math.PI*travel - .65);
    const cross = .031*Math.cos(17*phase + .9);
    const chop = .019*Math.sin(29*phase);
    const echo = 26*phase / tau + .48;
    const hit = Math.round(travel);
    const impactTime = (travel - hit - .012)/.058;
    const runup = .092*Math.exp(-impactTime*impactTime);
    const lastHit = Math.floor(travel);
    const age = travel - lastHit;
    const returnEnergy = .16*Math.sin(Math.PI*age)**2 * Math.exp(-3*age);
    let sum = 0;
    for (let i = 0; i <= n; i++) {
      const x = i/n, u = Math.PI*x;
      const primary = packet(x - travel, spread) + packet(-x - travel, spread);
      const reflected = packet(x - echo, .085) + packet(-x - echo, .085);
      const long = tilt*Math.cos(u) + cross*Math.cos(2*u);
      const short = chop*Math.cos(5*u) + .011*Math.cos(9*u)*Math.cos(48*phase);
      const ripple = .009*Math.sin(14*u - 67*phase + Math.sin(4*u + 11*phase));
      // Un chorro breve sube por la pared; el remolino de retorno va más lento.
      const wall = hit % 2 ? 1-x : x;
      const lag = (lastHit % 2 ? 1-x : x) - .58*age;
      const backwash = returnEnergy * Math.cos(56*lag + 5*age) * Math.exp(-lag*lag/.012);
      const level = strength*primary + .054*reflected + long + short + ripple
        + runup*Math.exp(-wall/.036) + backwash;
      surface[i] = level;
      sum += (i === 0 || i === n) ? level/2 : level;
      swell[i] = crest(.49 - .56*long - .061*Math.sin(4*u - 16*phase)
        - .023*Math.cos(7*u + 27*phase) - .17*primary);
      light[i] = .76 - .08*Math.sin(4*u + 15*phase) - .037*Math.cos(8*u - 31*phase);
    }
    // Restar la media mantiene el volumen al levantar la cresta.
    const mean = sum/n;
    for (let i = 0; i <= n; i++) {
      const y = .555 + mean - surface[i];
      surface[i] = crest(y);
      light[i] += .5*(surface[i] - .555);
    }
  }

  // Una sola curva de pared a pared, cerrada por debajo del botón.
  function layer(points, fill, edge, thickness) {
    ctx.beginPath();
    ctx.moveTo(-2, points[0]*height);
    for (let i = 0; i <= n; i++) ctx.lineTo(i*width/n, points[i]*height);
    ctx.lineTo(width+2, points[n]*height);
    ctx.lineTo(width+2, height+2);
    ctx.lineTo(-2, height+2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }

  // Gotas balísticas. Cada impacto tiene su propio alcance, altura y retraso.
  function splash(travel) {
    const hit = Math.round(travel);
    const age = travel - hit + .025;
    if (age < 0 || age > .42) return;
    const angle = hit*tau/impacts;
    const count = 5 + Math.round(1.4*Math.cos(7*angle));
    const fromRight = hit % 2;
    for (let j = 0; j < count; j++) {
      const seed = 3*angle + j*2.4;
      const t = (age - j*.010) * (3.65 + .64*Math.sin(seed));
      if (t <= 0 || t >= 1) continue;
      const reach = .164 + .078*Math.cos(seed + 1.4);
      const lift = .335 + .068*Math.sin(5*angle + j*1.9);
      const x = (.012 + t*reach)*width;
      const y = (.295 + .37*t - 4*lift*t*(1-t))*height;
      const r = (.82 + .89*(.5 + .5*Math.cos(seed))) * Math.min(1, 12*t, 8*(1-t));
      ctx.beginPath();
      ctx.ellipse(fromRight ? width-x : x, y, r, r*1.27, (fromRight ? 1 : -1)*(t-.37)*2.3, 0, tau);
      ctx.fillStyle = '#fff9d7';
      ctx.fill();
      ctx.strokeStyle = '#c4892aab';
      ctx.lineWidth = .55;
      ctx.stroke();
    }
  }

  function draw(seconds) {
    if (!width || !height) return;
    // Frecuencias enteras: posición y velocidad coinciden al cerrar el ciclo.
    const phase = tau * ((seconds % period) / period);
    const travel = .31 + (impacts*phase + .48*Math.sin(3*phase) + .25*Math.sin(7*phase)
      + .21*Math.sin(5*phase))/tau;
    profile(phase, travel);
    ctx.clearRect(0, 0, width, height);
    layer(swell, '#ffecb2bc', '#fff6d2cd', 1);
    if (!reduced.matches) splash(travel);
    layer(surface, water, '#fff8d6', 1.55);
    layer(light, reflection, '#fff1b557', .8);
  }

  let elapsed = 0, previous = null, frame = 0, visible = true;
  function tick(now) {
    if (previous !== null) elapsed += Math.min(now - previous, 80) * (reduced.matches ? .00022 : .001);
    previous = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }
  function syncPlayback() {
    cancelAnimationFrame(frame);
    previous = null;
    if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  resize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', syncPlayback);
  syncPlayback();
})();

import * as T from 'three';
import { landscape } from './landscape';
import { flightEffects } from './flight';

function eagle() {
  const ship = new T.Group();
  function part(geometry: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const obj = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, flatShading: true, metalness: 0.34, roughness: 0.58 }),
    );
    obj.position.set(x, y, z);
    ship.add(obj);
    return obj;
  }
  const gold = 0xd89a38,
    silver = 0xc3c5c6,
    black = 0x20232a;
  function rod(x: number, y: number, u: number, v: number, z: number, r = 0.045) {
    const bar = part(
      new T.CylinderGeometry(r, r, Math.hypot(u - x, v - y), 8),
      silver,
      (x + u) / 2,
      (y + v) / 2,
      z,
    );
    bar.rotation.z = Math.atan2(x - u, v - y);
  }
  const foil = new T.CylinderGeometry(2, 2, 1.36, 128, 28);
  const points = foil.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const a = Math.atan2(points.getX(i), points.getZ(i));
    const r =
      1.84 / Math.cos(a - (Math.round(a / (Math.PI / 4)) * Math.PI) / 4) +
      0.018 * Math.sin(49 * a + points.getY(i) * 21) +
      0.022 * (T.MathUtils.seededRandom() - 0.5);
    if (Math.hypot(points.getX(i), points.getZ(i)) > 1)
      points.setXYZ(i, r * Math.sin(a), points.getY(i), r * Math.cos(a));
  }
  foil.computeVertexNormals();
  part(foil, gold, 0, -0.48, 0);
  for (const y of [0.2, -1.16])
    part(new T.CylinderGeometry(2.02, 2.02, 0.075, 8), black, 0, y, 0).rotation.y = Math.PI / 8;
  part(new T.CylinderGeometry(0.32, 0.68, 0.86, 12), black, 0, -1.55, 0);
  part(new T.CylinderGeometry(1.06, 1.55, 1.96, 8), silver, 0, 1.2, 0);
  part(new T.CylinderGeometry(1, 1, 1.5, 8), 0x83888b, 0, 1.25, 0.94).rotation.x = Math.PI / 2;
  part(new T.BoxGeometry(0.82, 0.72, 0.14), black, 0, 0.85, 1.73);
  part(new T.BoxGeometry(0.69, 0.57, 0.05), silver, 0, 0.85, 1.83);
  part(new T.BoxGeometry(0.22, 0.08, 0.04), black, 0.15, 0.87, 1.88);
  for (const s of [-1, 1]) {
    part(new T.BoxGeometry(0.65, 0.51, 0.08), silver, s * 0.48, 1.62, 1.68).rotation.z = s * 0.32;
    rod(s * 0.83, 1.94, s * 0.98, 2.47, 0, 0.025);
    part(new T.CylinderGeometry(0.14, 0.22, 0.26, 8), black, s * 1.88, 0.4, 0);
    rod(s * 1.51, -0.4, s * 2.54, -1.9, 1.04, 0.052);
    const glass = part(new T.BoxGeometry(0.56, 0.42, 0.12), 0x101a25, s * 0.48, 1.62, 1.73);
    glass.rotation.z = s * 0.32;
    glass.material.roughness = 0.19;
    glass.material.emissive.setHex(0x091625);
    for (const h of [0.68, 1.02]) part(new T.BoxGeometry(0.085, 0.045, 0.04), black, s * 0.35, h, 1.88);
    rod(s * 0.46, 0.38, s * 0.46, 1.16, 1.85, 0.022);
    rod(s * 0.78, 0.22, s * 1.32, -1.12, 1.64, 0.025);
    part(new T.SphereGeometry(0.63, 10, 8), black, s * 1.35, 1, 0);
    part(new T.BoxGeometry(0.52, 0.38, 0.5), gold, s * 1.88, 0.66, 0);
    for (const d of [-1, 1]) {
      rod(s * 1.5, 0, s * 3, -2.6, d, 0.09);
      rod(s * 1.32, -1, s * 2.66, -2, d);
      part(new T.CylinderGeometry(0.18, 0.39, 0.14, 10), gold, s * 3, -2.63, d);
    }
    rod(s * 0.43, 0.24, s * 0.43, -2.48, 2);
    rod(s * 1.15, 0.18, s * 1.15, -1.16, 1.74);
  }
  for (let i = 0; i < 9; i++) rod(-0.43, -0.1 - i * 0.28, 0.43, -0.1 - i * 0.28, 2, 0.025);
  rod(0.53, 2, 0.53, 3, 0);
  part(new T.CylinderGeometry(0.44, 0.09, 0.26, 16), silver, 0.53, 2.93, 0).rotation.z = -0.78;
  // La pluma se ensancha en el vacío y pierde intensidad hacia abajo.
  const flame = new T.Mesh(
    new T.CylinderGeometry(0.48, 1.15, 2.6, 24, 1, true),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      uniforms: { power: { value: 0 } },
      fragmentShader: `uniform float power; varying vec2 v; void main(){
      float core=abs(cos(v.x*6.283185));
      gl_FragColor=vec4(mix(vec3(1.,.28,.06),vec3(1.,.9,.68),core*v.y),pow(v.y,1.4)*core*power);
    }`,
    }),
  );
  flame.position.y = -3.24;
  ship.add(flame);
  return { ship, flame };
}

export function simulate() {
  const en = document.documentElement.lang === 'en';
  const panel = document.querySelector('section')!;
  const options = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-level]'));
  let selected = 0;
  const phase = panel.querySelector<HTMLElement>('#phase')!;
  const initialPhase = phase.textContent;
  const tip = panel.querySelector<HTMLElement>('#tip')!;
  const margin = panel.querySelector<HTMLElement>('#margin')!;
  const burn = panel.querySelector<HTMLElement>('#burn')!;
  const descriptions = en
    ? [
        'You start over the center. Use short bursts to control your descent.',
        'You drift right toward the target. Tilt left and fire to slow down before you pass it.',
        'You drift left. Fire briefly to the right and save fuel for the final descent.',
      ]
    : [
        'Empiezas sobre el centro. Practica el descenso con impulsos cortos.',
        'La nave avanza hacia la derecha. Impúlsate a la izquierda antes de pasar el centro.',
        'Derivas a la izquierda. Da un impulso a la derecha y reserva combustible para frenar.',
      ];
  const format = new Intl.NumberFormat(en ? 'en' : 'es', { maximumFractionDigits: 2 });
  const thrustPower = 4;
  const introLayout = matchMedia('(max-width:850px) and (orientation:portrait),(max-width:600px)');
  const record = panel.querySelector('b')!;
  const message = panel.querySelector('p')!;
  const instructions = message.textContent;
  const status = document.querySelector('strong')!;
  const levels = [
    { offset: 0, drift: 0, margin: 4, burn: 1 },
    { offset: -4, drift: 0.85, margin: 2.5, burn: 2.6 },
    { offset: 6, drift: -1.1, margin: 1.25, burn: 4.4 },
  ];
  let level = levels[0];
  let elapsed = 0;
  const bests = new Map<string, number>();
  function best(points = 0) {
    const key = `apollo-eagle-v1-${options[selected].dataset.level}`;
    let previous = bests.get(key) ?? 0;
    try {
      const saved = Number(localStorage.getItem(key));
      if (Number.isInteger(saved) && saved <= 1000) previous = Math.max(previous, saved);
      if (points > previous) localStorage.setItem(key, String(points));
    } catch {
      // El récord se conserva en memoria si el navegador bloquea el almacenamiento.
    }
    const high = Math.max(previous, points);
    bests.set(key, high);
    record.textContent = high ? String(high) : '—';
    return points > previous;
  }
  const title = document.querySelector('h1')!;
  const start = document.querySelector<HTMLButtonElement>('#start')!;
  const action = start.querySelector('span')!;
  const stats = document.querySelectorAll('dd');
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('footer button'));
  const canvas = document.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2');
  if (!gl) {
    document.body.dataset.phase = 'error';
    phase.textContent = 'Eagle / LM-5';
    title.textContent = en ? 'WebGL 2 required' : 'Se necesita WebGL 2';
    message.textContent = en
      ? 'Enable hardware acceleration or try another browser.'
      : 'Activa la aceleración gráfica o prueba con otro navegador.';
    panel.querySelector<HTMLElement>('.settings')!.hidden = true;
    panel.querySelector<HTMLElement>('#limits')!.hidden = true;
    return;
  }
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new T.Scene();
  scene.background = new T.Color(0x04060a);
  const camera = new T.OrthographicCamera(-20, 20, 20, -20, 0.1, 200);
  camera.position.z = 60;
  const sun = new T.DirectionalLight(0xfff3df, 3.4);
  sun.position.set(-9, 4, 5);
  const { ship, flame } = eagle();
  const effects = flightEffects(ship, flame);
  const rim = new T.DirectionalLight(0xc6dcff, 2.8);
  rim.position.set(5, 3, -6);
  scene.add(ship, sun, rim, new T.HemisphereLight(0xe1ecff, 0x756351, 0.92));
  const stars = new T.BufferGeometry();
  stars.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 1600 }, () => [(Math.random() - 0.5) * 180, Math.random() * 90, -45]).flat(),
      3,
    ),
  );
  const sky = new T.Points(stars, new T.PointsMaterial({ size: 1.4, color: 0x8594a7 }));
  scene.add(sky);
  const updateLandscape = landscape(scene, canvas.dataset.earth!, () => renderer.render(scene, camera));
  const markers = new T.Group();
  scene.add(markers);
  for (const x of [-7, 7]) {
    const marker = new T.Mesh(
      new T.BoxGeometry(0.22, 1.4, 0.2),
      new T.MeshBasicMaterial({ color: 0xff642c }),
    );
    marker.position.set(x, 0.7, 3);
    markers.add(marker);
  }
  const strip = new T.Mesh(
    new T.BoxGeometry(14, 0.14, 0.1),
    new T.MeshBasicMaterial({ color: 0xff642c }),
  );
  strip.position.z = 3;
  markers.add(strip);
  const held = new Set<string>();
  const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight'];
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    angle = 0,
    fuel = 100,
    running = false,
    last = 0,
    frame = 0;
  let contact = -1,
    impact = 0,
    tilt = 0,
    firing = false;
  function render(dt = 0) {
    const height = innerHeight,
      width = innerWidth;
    const intro = !running && contact < 0;
    const portrait = introLayout.matches;
    const ready = document.body.dataset.phase === 'ready';
    const top = Math.min(0.36, (height <= 610 ? 116 : 174) / height);
    const bottom = height <= 550 ? 0.19 : 0.04 + 80 / height;
    const visual = effects.update(
      dt,
      elapsed + Math.max(0, contact),
      x,
      y,
      vy,
      angle,
      tilt,
      firing,
      top,
      bottom,
      width / height,
      contact,
      impact,
    );
    const span = intro
      ? portrait
        ? Math.max(ready ? 26 : 36, (10 * height) / width)
        : Math.max(ready ? 12 : 14, (17 * height) / width)
      : visual.span;
    camera.left = (-span * width) / height / 2;
    camera.right = -camera.left;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.position.y = intro
      ? y + 2.7 - span * (portrait ? (ready ? 0.26 : 0.2) : ready ? 0.025 : -0.06)
      : span * (0.5 - bottom) + visual.offset;
    camera.position.x = intro ? x + (portrait ? 0 : camera.left * 0.46) : visual.pan;
    markers.visible = !intro;
    sky.scale.setScalar(span / 85);
    sky.position.set(camera.position.x * 0.96, camera.position.y - span * 0.46, -45 + 45 * sky.scale.z);
    camera.updateProjectionMatrix();
    if (intro) ship.rotation.set(0.08, 0.34, -angle, 'ZXY');
    updateLandscape(
      camera,
      intro,
      x,
      y,
      visual.power,
      last,
      portrait,
      document.body.dataset.phase === 'landed',
      intro && !ready,
      contact,
      impact,
    );
    renderer.render(scene, camera);
    [
      `${y.toFixed(1)} m`,
      `${vy.toFixed(1)} m/s`,
      `${vx.toFixed(1)} m/s`,
      `${Math.round((angle * 180) / Math.PI)}°`,
      `${Math.ceil(fuel)}%`,
    ].forEach((value, i) => (stats[i].textContent = value));
    const fast = Math.abs(vy) > 2;
    const sideways = Math.abs(vx) > 1;
    const tilted = Math.abs(angle) > (8 * Math.PI) / 180;
    const outside = Math.abs(x) > level.margin;
    const fills = [y / 65, Math.abs(vy) / 6, Math.abs(vx) / 3, Math.abs(angle) / 0.48, fuel / 100];
    [false, fast, sideways, tilted, fuel < 20].forEach((danger, i) => {
      stats[i].classList.toggle('danger', danger);
      stats[i].parentElement!.style.setProperty('--fill', String(Math.min(1, fills[i])));
    });
    const brake =
      vy < -2 && y < (vy * vy - 4) / (2 * (thrustPower * Math.cos(angle) - 1.62)) + Math.abs(vy) * 0.85;
    const warning =
      fuel === 0
        ? ['SIN COMBUSTIBLE', 'NO FUEL']
        : brake
          ? ['FRENA ↑', 'BRAKE ↑']
          : y < 12 && tilted
            ? ['NIVELA', 'LEVEL OUT']
            : y < 12 && sideways
              ? ['DERIVA', 'DRIFT']
              : outside
                ? ['FUERA DE ZONA', 'OFF TARGET']
                : fuel < 20
                  ? ['RESERVA', 'LOW FUEL']
                  : null;
    const label = running && warning ? warning[Number(en)] : 'EAGLE / LM-5';
    status.classList.toggle('warning', !!warning && running);
    if (status.textContent !== label) status.textContent = label;
  }
  function clear() {
    held.clear();
    buttons.forEach((b) => b.classList.remove('active'));
    firing = false;
    tilt = 0;
  }
  function reset(play: boolean) {
    cancelAnimationFrame(frame);
    contact = -1;
    impact = 0;
    effects.reset();
    clear();
    level = levels[selected];
    document.body.dataset.phase = play ? 'flight' : 'ready';
    phase.textContent = initialPhase;
    tip.textContent = descriptions[selected];
    margin.textContent = `±${format.format(level.margin)} m`;
    burn.textContent = `${format.format(Math.round(1000 / (thrustPower * level.burn)) / 10)} s`;
    markers.scale.x = (3 + level.margin) / 7;
    elapsed = 0;
    best();
    message.textContent = instructions;
    x = play ? level.offset : 0;
    y = 38;
    vx = play ? level.drift : 0;
    vy = -1;
    angle = 0;
    fuel = 100;
    running = play;
    panel.hidden = play;
    if (play) window.scrollTo(0, 0);
    title.textContent = en ? 'Land the Eagle' : 'Aterriza el Eagle';
    last = performance.now();
    render();
    if (play) frame = requestAnimationFrame(step);
  }
  function step(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;
    tilt = Number(held.has(keys[2])) - Number(held.has(keys[0]));
    angle += (tilt * 0.48 - angle) * (1 - Math.exp(-5 * dt));
    firing = held.has(keys[1]) && fuel > 0;
    const thrust = firing && dt > 0 ? Math.min(thrustPower, fuel / (level.burn * dt)) : 0;
    fuel = Math.max(0, fuel - thrust * dt * level.burn);
    vx += Math.sin(angle) * thrust * dt;
    vy += (Math.cos(angle) * thrust - 1.62) * dt;
    x += vx * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0 || Math.abs(x) > 20 || y > 65) {
      running = false;
      clear();
      const reason =
        y > 0
          ? ['Fuera de trayectoria', 'Off course']
          : Math.abs(x) > level.margin
            ? ['Fuera de la zona', 'Outside landing zone']
            : Math.abs(vy) > 2
              ? ['Descenso demasiado rápido', 'Descent too fast']
              : Math.abs(vx) > 1
                ? ['Exceso de velocidad lateral', 'Too much lateral speed']
                : Math.abs(angle) > (8 * Math.PI) / 180
                  ? ['Inclinación excesiva', 'Too much tilt']
                  : null;
      title.textContent = reason
        ? reason[Number(en)]
        : en
          ? 'The Eagle has landed'
          : 'El Eagle ha aterrizado';
      const result = reason ? 'failed' : 'landed';
      phase.textContent = reason
        ? en
          ? 'Flight report · Retry'
          : 'Informe de vuelo · Reintento'
        : en
          ? 'Touchdown confirmed'
          : 'Contacto confirmado';
      if (reason) {
        const tips =
          y > 0
            ? [
                'Usa impulsos cortos para mantener la trayectoria.',
                'Use short bursts to stay on course.',
              ]
            : Math.abs(x) > level.margin
              ? [
                  'Apunta al centro y corrige la deriva antes de llegar al suelo.',
                  'Aim for the middle and cancel your drift before touchdown.',
                ]
              : Math.abs(vy) > 2
                ? [
                    'Enciende el motor antes. Sigue frenando hasta bajar a 2 m/s o menos.',
                    'Fire the engine earlier. Slow your descent to 2 m/s or less.',
                  ]
                : Math.abs(vx) > 1
                  ? [
                      'Inclínate contra la deriva y aplica impulsos cortos.',
                      'Tilt against your drift and fire in short bursts.',
                    ]
                  : [
                      'Suelta las flechas laterales antes de tocar tierra para nivelar la nave.',
                      'Release the side arrows before touchdown to level the lander.',
                    ];
        message.textContent = tips[Number(en)];
      } else {
        const precision = 1 - Math.abs(x) / level.margin;
        const softness = 1 - (Math.abs(vy) / 2 + Math.abs(vx)) / 2;
        const points = Math.round(
          350 * precision + 350 * softness + 2 * fuel + 100 * Math.max(0, 1 - elapsed / 60),
        );
        const improved = best(points);
        message.textContent = `${points} / 1000 · ${elapsed.toFixed(1)} s${improved ? (en ? ' · New best!' : ' · ¡Nuevo récord!') : ''}`;
      }
      action.textContent = reason
        ? en
          ? 'Try again'
          : 'Reintentar'
        : en
          ? 'Fly again'
          : 'Volver a volar';
      function finish() {
        contact = -1;
        effects.reset();
        document.body.dataset.phase = result;
        panel.hidden = false;
        start.focus({ preventScroll: true });
        render();
      }
      if (y > 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
      impact = reason ? Math.min(1, Math.hypot(vy, vx) / 10 + 0.18) : 0;
      contact = 0;
      function touchdown(stamp: number) {
        const delta = Math.min(0.08, (stamp - last) / 1000);
        last = stamp;
        contact += delta;
        if (contact >= 0.85) return finish();
        render(delta);
        frame = requestAnimationFrame(touchdown);
      }
      frame = requestAnimationFrame(touchdown);
    } else frame = requestAnimationFrame(step);
    render(dt);
  }
  function press(i: number, on: boolean) {
    if (!running || i < 0) return;
    if (on) held.add(keys[i]);
    else held.delete(keys[i]);
    buttons[i].classList.toggle('active', on);
  }
  buttons.forEach((button, i) => {
    button.onkeydown = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        press(i, true);
      }
    };
    button.onkeyup = (e) => {
      if (e.key === ' ' || e.key === 'Enter') press(i, false);
    };
    button.onblur = () => press(i, false);
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      press(i, true);
    };
    button.onlostpointercapture = () => press(i, false);
  });
  window.onkeydown = (e) => {
    if (!running && keys.includes(e.key)) return;
    if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) reset(true);
    if (keys.includes(e.key)) {
      e.preventDefault();
      press(keys.indexOf(e.key), true);
    }
  };
  window.onkeyup = (e) => press(keys.indexOf(e.key), false);
  window.onblur = clear;
  window.onresize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    render();
  };
  start.disabled = false;
  options.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (selected === i) return;
        selected = i;
        options.forEach((option, index) => option.setAttribute('aria-pressed', String(index === i)));
        reset(false);
        action.textContent = en ? 'Start descent' : 'Iniciar descenso';
      }),
  );
  start.onclick = () => reset(true);
  document.querySelector<HTMLButtonElement>('#reset')!.onclick = () => reset(true);
  renderer.setSize(innerWidth, innerHeight, false);
  reset(false);
}

import * as T from 'three';

// Solo modifica la presentación. El empuje, las colisiones y el récord usan el estado físico.
export function flightEffects(ship: T.Group, flame: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glow = new T.PointLight(0xffad62, 0, 10, 1.5);
  glow.position.set(0, -2.48, 1.24);
  ship.add(glow);
  const jets = [-1, 1].map((side) => {
    const jet = new T.Mesh(
      new T.ConeGeometry(0.13, 0.95, 10),
      new T.MeshBasicMaterial({
        color: 0xb4dcff,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    jet.position.set(side * 2.6, 0.65, 0);
    jet.rotation.z = (-side * Math.PI) / 2;
    ship.add(jet);
    return jet;
  });
  let power = 0,
    span = 0,
    pan = 0,
    roll = 0;
  function reset() {
    power = span = pan = roll = 0;
    glow.intensity = 0;
    flame.visible = false;
    jets.forEach((j) => (j.visible = false));
    ship.scale.y = 1;
  }
  function update(
    dt: number,
    time: number,
    x: number,
    y: number,
    vy: number,
    angle: number,
    direction: number,
    firing: boolean,
    top: number,
    bottom: number,
    aspect: number,
    contact: number,
    impact: number,
  ) {
    const still = reduced.matches;
    const follow = (a: number, b: number, rate: number) =>
      still ? b : T.MathUtils.lerp(a, b, 1 - Math.exp(-rate * dt));
    power = follow(power, firing ? 1 : 0, firing ? 16 : 10);
    const pulse = still ? 1 : 1 + 0.055 * Math.sin(time * 37) + 0.04 * Math.sin(time * 61);
    const length = Math.min(y + 0.78, (0.16 + power * 3.65) * pulse);
    flame.scale.y = length / 2.6;
    flame.position.y = -1.96 - length * 0.5;
    flame.visible = power > 0.01;
    flame.material.uniforms.power.value = power * pulse;
    glow.intensity = power * pulse * 7;
    jets.forEach((jet, i) => {
      jet.visible = direction === (i === 0 ? 1 : -1);
      jet.material.opacity = 0.62 * pulse;
    });
    const available = Math.max(0.28, 1 - top - bottom);
    const clearance = (y + 6.5) / available;
    const floor = Math.max(15, 16 / aspect);
    // La reserva vertical permite que el módulo avance en pantalla al cambiar de sentido.
    const lead = still ? 0 : T.MathUtils.clamp(-vy * 0.58, -3, 4) * T.MathUtils.smoothstep(y, 0, 12);
    const target = Math.hypot(floor, (y * 1.05 + 9 + lead) / available);
    pan = follow(pan, x * 0.32, 4);
    const fit = (Math.max(8 + Math.abs(pan), 4 + Math.abs(x - pan)) * 2) / aspect;
    span = Math.max(clearance, fit, follow(span || target, target, 4.2));
    const settle = contact >= 0 && !still ? Math.exp(-contact * 5) : 0;
    const shake = still ? 0 : (power * 0.013 + impact * 0.15 * settle) * Math.sin(time * 54);
    const squeeze = settle * Math.sin(Math.min(contact * 13, Math.PI)) * 0.047;
    ship.scale.y = 1 - squeeze;
    roll = follow(roll, direction * 0.013, 6);
    ship.rotation.set(
      0.08,
      0.14 + (still ? 0 : Math.sin(time * 1.8) * 0.023 + power * 0.05),
      -angle +
        (still
          ? 0
          : roll + power * 0.006 * Math.sin(time * 9) + impact * 0.07 * settle * Math.sin(time * 22)),
      'ZXY',
    );
    ship.position.set(x, y + 2.7 * ship.scale.y, 0);
    return { span, pan: pan + shake, offset: shake * 0.5, power };
  }
  return { reset, update };
}

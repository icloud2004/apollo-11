import * as T from 'three';
import { createEarth } from './earth';

// Perspectiva comprimida: el plano de contacto se mantiene en y=0, z=0.
function terrain() {
  const geometry = new T.PlaneGeometry(156, 60, 420, 128);
  const vertices = geometry.attributes.position;
  const craters = [
    [-12, -5, 3.5],
    [8, -7, 4],
    [-3, -11, 2],
    [4, 5, 2.6],
    [-7, 3, 1.8],
    [16, 4, 4],
    [-24, -9, 6],
    [23, -12, 5],
  ];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = -vertices.getY(i);
    const ridge = T.MathUtils.smoothstep(-z, 12, 28);
    const noise = T.MathUtils.seededRandom() - 0.5;
    let h = -0.19 * z + 0.14 * noise - Math.max(0, z - 6) ** 2 * 0.022;
    h += ridge * (1.3 * Math.sin(x * 0.41 + z * 0.27) + 0.75 * Math.sin(x * 0.9) + noise * 0.66);
    for (const [cx, cz, r] of craters) {
      const d = Math.hypot(x - cx, z - cz) / r;
      if (d < 1.45) h += r * (0.13 * Math.exp(-32 * (d - 1) ** 2) - 0.22 * Math.max(0, 1 - d * d));
    }
    vertices.setXYZ(i, x, h, z);
  }
  geometry.computeVertexNormals();
  const grain = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < grain.length; i += 4) {
    const value = 150 + T.MathUtils.seededRandom() * 105;
    grain.set([value, value, value, 255], i);
  }
  const map = new T.DataTexture(grain, 256, 256);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(14, 6);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color: 0x77777d,
      map,
      bumpMap: map,
      bumpScale: 0.16,
      side: T.DoubleSide,
    }),
  );
}

export function landscape(scene: T.Scene, earthUrl: string, redraw: () => void) {
  const surface = terrain();
  const ground = surface.geometry.attributes.position;
  const original = ground.array.slice();
  const colors = new T.BufferAttribute(new Float32Array(ground.count * 3).fill(1), 3);
  surface.geometry.setAttribute('color', colors);
  surface.material.vertexColors = true;
  let marked = false;
  function imprint(center: number, force: number) {
    const radius = 1.72 + force * 2.62;
    const depth = 0.18 + force * 0.48;
    for (let i = 0; i < ground.count; i++) {
      const dx = ground.getX(i) - center;
      const z = ground.getZ(i);
      if (Math.abs(dx) > 6 || Math.abs(z) > 6) continue;
      const d = Math.hypot(dx, z * 0.84) / radius;
      const bowl = Math.max(0, 1 - d * d);
      const lip = Math.exp(-38 * (d - 1) ** 2);
      const foot = Math.exp(-7 * ((Math.abs(dx) - 3) ** 2 + (Math.abs(z) - 1) ** 2));
      const tone = 1 - 0.72 * bowl + 0.63 * lip - 0.52 * foot;
      colors.setXYZ(i, tone, tone, tone);
      ground.setY(i, original[i * 3 + 1] + depth * (0.29 * lip - bowl) - 0.14 * foot);
    }
    marked = true;
  }
  function updateGround(touched: boolean, center: number, force: number) {
    if (touched === marked) return;
    if (touched) imprint(center, force);
    else {
      ground.array.set(original);
      colors.array.fill(1);
      marked = false;
    }
    colors.needsUpdate = ground.needsUpdate = true;
    surface.geometry.computeVertexNormals();
  }
  const rocks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({ color: 0x77777e, flatShading: true }),
    180,
  );
  const stone = new T.Object3D();
  for (let i = 0; i < rocks.count; i++) {
    const z = 2 + T.MathUtils.seededRandom() * 7;
    const x = (T.MathUtils.seededRandom() - 0.5) * 60;
    const size = 0.04 + T.MathUtils.seededRandom() ** 3 * 0.38;
    stone.position.set(x, -z * 0.19 - 0.022 * Math.max(0, z - 6) ** 2, z);
    stone.rotation.set(0, i * 0.3, i * 0.71);
    stone.scale.set(size * 1.5, size * 0.65, size);
    stone.updateMatrix();
    rocks.setMatrixAt(i, stone.matrix);
  }
  const fragments = new T.InstancedMesh(new T.IcosahedronGeometry(1), rocks.material, 24);
  fragments.frustumCulled = false;
  const mountains = new T.Mesh(
    new T.PlaneGeometry(180, 8, 360, 30),
    new T.MeshStandardMaterial({ color: 0x464b54, side: T.DoubleSide }),
  );
  const ridge = mountains.geometry.attributes.position;
  for (let i = 0; i < ridge.count; i++) {
    const x = ridge.getX(i);
    const d = (ridge.getY(i) + 4) / 8;
    const crest =
      6 +
      1.1 * Math.sin(x * 0.21) +
      0.76 * Math.sin(x * 0.48 + d * 3) +
      0.44 * Math.sin(x * 1.12 - d * 6);
    ridge.setY(i, crest * Math.sin(Math.PI * d * 0.78) + 0.65 * T.MathUtils.seededRandom());
    ridge.setZ(i, 4 - d * 12);
  }
  mountains.geometry.computeVertexNormals();
  const { globe: earth, flight } = createEarth(earthUrl, redraw);
  const dustGeometry = new T.BufferGeometry();
  const grains = new T.BufferAttribute(new Float32Array(420 * 3), 3);
  const paths = Array.from({ length: grains.count }, () => ({
    phase: T.MathUtils.seededRandom(),
    speed: 0.001 + T.MathUtils.seededRandom() * 0.0014,
    range: 2 + T.MathUtils.seededRandom() * 7,
    rise: 0.35 + T.MathUtils.seededRandom() ** 2 * 4.6,
    depth: T.MathUtils.seededRandom(),
  }));
  dustGeometry.setAttribute('position', grains);
  const dust = new T.Points(
    dustGeometry,
    new T.PointsMaterial({ color: 0xf5ecdc, size: 2, transparent: true, depthWrite: false }),
  );
  dust.frustumCulled = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { density: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float density;void main(){gl_FragColor=vec4(.01,.013,.02,density*(1.-smoothstep(.08,.5,length(v-.5))));}`,
    }),
  );
  scene.add(surface, earth, dust, shadow, rocks, fragments, mountains);
  return (
    camera: T.OrthographicCamera,
    intro: boolean,
    x: number,
    y: number,
    power: number,
    time: number,
    portrait: boolean,
    report: boolean,
    contact: number,
    impact: number,
  ) => {
    const span = camera.top * 2;
    const touched = contact >= 0 || (report && y === 0);
    updateGround(touched, x, impact);
    rocks.visible = mountains.visible = !intro;
    const distance = Math.max(0.76, span / 55);
    mountains.scale.set(Math.max(1, camera.right / 80), distance, 1);
    mountains.position.set(camera.position.x * 0.72, 1.8 * distance, -35);
    rocks.scale.y = Math.max(0.68, span / 52);
    fragments.visible = contact >= 0 && impact > 0 && !reduced.matches;
    if (fragments.visible) {
      for (let i = 0; i < fragments.count; i++) {
        const side = i % 2 ? 1 : -1;
        const t = Math.min(1, contact / (0.4 + 0.06 * (i % 8)));
        stone.position.set(
          x + side * (1 + t * (2 + (i % 5)) * impact),
          -0.55 + 4 * t * (1 - t) * impact * (0.35 + (i % 4) * 0.4),
          3.2,
        );
        stone.scale.setScalar((0.045 + 0.02 * (i % 4)) * (1 - t * t));
        stone.rotation.set(t * 8, i, t * 10);
        stone.updateMatrix();
        fragments.setMatrixAt(i, stone.matrix);
      }
      fragments.instanceMatrix.needsUpdate = true;
    }
    flight(!intro);
    const radius = Math.min(
      camera.right * (portrait && intro ? 0.139 : 0.169),
      span * (report ? 0.066 : 0.086),
    );
    earth.scale.setScalar(radius);
    earth.position.set(
      camera.position.x +
        camera.right *
          (intro && !portrait ? (report ? 0.84 : 0.775) : portrait && intro ? -0.78 : -0.68),
      camera.position.y +
        span * (report ? (portrait ? 0.235 : 0.1) : intro ? (innerHeight < 550 ? 0.215 : 0.27) : 0.065),
      -35,
    );
    surface.position.y = intro && !touched ? camera.position.y - span * (portrait ? 0.26 : 0.445) : 0;
    shadow.visible = (!intro || touched) && y < 16;
    shadow.position.set(x + y * 0.28, -0.36, 2.9);
    shadow.scale.set(7 + y * 0.35, 0.78 + y * 0.1, 1);
    shadow.material.uniforms.density.value = (touched ? 0.36 : 0.84) * (1 - y / 16);
    surface.scale.set(
      Math.max(1, camera.right / 75),
      intro ? span / (touched && portrait ? 72 : 32) : Math.max(0.68, span / 52),
      1,
    );
    const wash =
      contact >= 0 ? (1 - contact / 0.85) ** 2 : power * (1 - T.MathUtils.smoothstep(y, 0, 6));
    dust.visible = wash > 0.01 && !reduced.matches;
    if (!dust.visible) return;
    dust.material.opacity = 0.52 * wash;
    dust.material.size = Math.min(3, 1.1 + 23 / span);
    for (let i = 0; i < grains.count; i++) {
      const path = paths[i];
      const t = (time * path.speed + path.phase) % 1;
      const side = i % 2 ? 1 : -1;
      grains.setXYZ(
        i,
        x + side * (t + Math.max(0, contact)) * path.range,
        t * (1 - t) * path.rise - path.depth * 0.5,
        2.5 + path.depth,
      );
    }
    grains.needsUpdate = true;
  };
}

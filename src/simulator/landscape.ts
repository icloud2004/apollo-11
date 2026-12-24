import * as T from 'three';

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
  const earth = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial());
  earth.visible = false;
  new T.TextureLoader().load(earthUrl, (map) => {
    map.colorSpace = T.SRGBColorSpace;
    earth.material.map = map;
    earth.material.color.setHex(0xbecce2);
    earth.material.needsUpdate = true;
    earth.visible = true;
    redraw();
  });
  const dustGeometry = new T.BufferGeometry();
  const grains = new T.BufferAttribute(new Float32Array(180 * 3), 3);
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
  scene.add(surface, earth, dust, shadow);
  return (
    camera: T.OrthographicCamera,
    intro: boolean,
    x: number,
    y: number,
    thrust: boolean,
    time: number,
    portrait: boolean,
    landed: boolean,
    report: boolean,
  ) => {
    const span = camera.top * 2;
    const radius = Math.min(camera.right * 0.13, span * 0.066);
    earth.scale.setScalar(radius);
    earth.position.set(
      camera.position.x + camera.right * (intro && !portrait ? (report ? 0.86 : 0.78) : -0.68),
      camera.position.y + span * (report ? (portrait ? 0.235 : 0.135) : intro ? 0.27 : 0.065),
      -35,
    );
    surface.position.y = intro && !landed ? camera.position.y - span * (portrait ? 0.26 : 0.445) : 0;
    shadow.visible = (!intro || landed) && y < 16;
    shadow.position.set(x + y * 0.28, -0.36, 2.9);
    shadow.scale.set(7 + y * 0.35, 0.78 + y * 0.1, 1);
    shadow.material.uniforms.density.value = 0.84 * (1 - y / 16);
    surface.scale.set(
      Math.max(1, camera.right / 75),
      intro ? span / (landed && portrait ? 72 : 32) : Math.max(1, span / 52),
      1,
    );
    dust.visible = thrust && y < 6 && !reduced.matches;
    if (!dust.visible) return;
    dust.material.opacity = 0.65 * (1 - y / 6);
    for (let i = 0; i < grains.count; i++) {
      const t = (time * 0.0015 + i * 0.618) % 1;
      const side = i % 2 ? 1 : -1;
      grains.setXYZ(i, x + side * t * (4 + (i % 6)), t * (1 - t) * (1 + (i % 7)) - 0.22, 2.5);
    }
    grains.needsUpdate = true;
  };
}

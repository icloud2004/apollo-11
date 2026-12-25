import { moonRotation } from './moonRotation';
import { loadEarthModel } from '../simulator/earth';
import {
  Group,
  type Object3D,
  RepeatWrapping,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';

export async function createLunarScene(
  moon: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const maxTexture = context.getParameter(context.MAX_TEXTURE_SIZE);
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  const compact =
    connection?.saveData ||
    connection?.effectiveType?.includes('2g') ||
    moon.clientWidth < 760 ||
    navigator.hardwareConcurrency <= 4 ||
    maxTexture < 3072;
  const pixelRatio = Math.min(2, devicePixelRatio);
  const size = compact ? 2048 : moon.clientWidth * pixelRatio <= 1200 || maxTexture < 4608 ? 3072 : 4608;
  const map = await new TextureLoader().loadAsync(`/lunar/globe-${size}.webp`);
  map.wrapS = RepeatWrapping;
  const light = new Vector3();
  const material = new ShaderMaterial({
    uniforms: { surface: { value: map }, sun: { value: light } },
    vertexShader: `
      varying vec3 local;
      varying vec2 coords;
      void main() {
        coords = uv;
        local = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D surface;
      uniform mat3 normalMatrix;
      uniform vec3 sun;
      varying vec3 local;
      varying vec2 coords;
      void main() {
        vec3 n = normalize(local);
        vec3 data = texture2D(surface, coords).rgb;
        vec3 east = normalize(vec3(n.z,0.,-n.x));
        vec3 north = cross(n,east);
        vec2 slope = (data.rb - vec2(128./255.)) * 1.85;
        vec3 relief = normalize(normalMatrix * (n - slope.x*east + slope.y*north));
        vec3 globe = normalize(normalMatrix*n);
        float incidence = dot(globe,sun);
        float day = smoothstep(-.18,.34,incidence);
        float diffuse = max(dot(relief,sun),0.);
        float value = pow(data.g,1.65) * (.042 + day * (.22 + 1.68*diffuse));
        value += .10 * day * pow(1.-max(globe.z,0.),4.);
        if (value > .60) value = .60 + .37 * (1.-exp(-2.3*(value-.60)));
        vec3 shadow = vec3(.012,.027,.047) * (1.-smoothstep(.0,.18,value));
        gl_FragColor = vec4(vec3(.98,.99,1.) * value + shadow,1.);
      }`,
  });
  const globe = new Mesh(new SphereGeometry(1, compact ? 96 : 160, 96, -Math.PI / 2), material);
  return mountGlobe(
    moon,
    canvas,
    context,
    globe,
    {
      maxSide: size === 2048 ? 800 : size === 3072 ? 1200 : 1536,
      interval: compact ? 55 : 40,
      interactive: true,
    },
    (portrait) => {
      if (portrait) light.set(-0.32, 0.95, 0.09);
      else light.set(-0.95, 0.32, 0.06);
      light.normalize();
    },
  );
}

export async function createEarthScene(
  earth: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const globe = new Group();
  // Reservar el margen exterior del lienzo para la atmósfera sin reducir el disco.
  globe.scale.setScalar(0.94 / 1.2);
  const animate = await loadEarthModel(globe, true);
  return mountGlobe(
    earth,
    canvas,
    context,
    globe,
    { maxSide: 384, interval: 80, interactive: false, pixelRatio: 2 },
    (_, seconds) => animate(seconds),
  );
}

function mountGlobe(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  globe: Object3D,
  {
    maxSide,
    interval,
    interactive,
    pixelRatio,
  }: { maxSide: number; interval: number; interactive: boolean; pixelRatio?: number },
  prepare: (portrait: boolean, seconds: number) => void,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 5);
  camera.position.z = 2;
  scene.add(globe);
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const portrait = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px)');
  let active = false,
    rotating = false,
    lost = false,
    frame = 0,
    timer = 0,
    last = 0;
  let elapsed = 0;
  const spin = interactive ? moonRotation(host, globe.rotation, redraw) : null;
  function resize() {
    const side = Math.min(
      maxSide,
      Math.round(canvas.clientWidth * (pixelRatio ?? Math.min(2, devicePixelRatio))),
    );
    if (canvas.width !== side) renderer.setSize(side, side, false);
  }
  function draw(now: number) {
    frame = 0;
    if (!active || lost) return;
    const delta = Math.max(0, Math.min(100, now - last));
    last = now;
    const delay = spin ? spin.update(delta / 1000, rotating) : rotating ? interval : Infinity;
    if (delay === 0) redraw();
    else if (delay !== Infinity) timer = window.setTimeout(redraw, delay ?? interval);
    if (delay !== Infinity) elapsed += delta / 1000;
    prepare(portrait.matches, elapsed);
    renderer.render(scene, camera);
    if (!context.isContextLost() && !host.hasAttribute('data-rendered'))
      host.setAttribute('data-rendered', '');
  }
  function redraw() {
    clearTimeout(timer);
    if (active && !lost && !frame) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    if (active && !lost) {
      resize();
      frame = requestAnimationFrame(draw);
    }
  }
  function setActive(value: boolean, motion: boolean) {
    if (active === value && rotating === motion) return;
    active = value;
    if (!active) spin?.stop();
    rotating = motion;
    last = performance.now();
    refresh();
  }
  new ResizeObserver(refresh).observe(host);
  portrait.addEventListener('change', refresh);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    spin?.stop();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    host.removeAttribute('data-rendered');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    refresh();
  });
  return { setActive };
}

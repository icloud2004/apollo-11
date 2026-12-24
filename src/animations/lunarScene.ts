import {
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
    maxTexture < 2304;
  const pixelRatio = Math.min(2, devicePixelRatio);
  const size = compact ? 1728 : moon.clientWidth * pixelRatio <= 1200 || maxTexture < 3456 ? 2304 : 3456;
  const map = await new TextureLoader().loadAsync(`/lunar/surface-${size}.webp`);
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 5);
  camera.position.z = 2;
  const light = new Vector3();
  const material = new ShaderMaterial({
    uniforms: { surface: { value: map }, sun: { value: light } },
    vertexShader: `
      varying vec3 local;
      void main() {
        local = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D surface;
      uniform mat3 normalMatrix;
      uniform vec3 sun;
      varying vec3 local;
      void main() {
        vec3 n = normalize(local);
        vec2 uv = vec2(atan(n.x,n.z)/3.7699112, asin(clamp(n.y,-1.,1.))/3.14159265) + .5;
        vec3 data = texture2D(surface, uv).rgb;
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
  const globe = new Mesh(new SphereGeometry(1, compact ? 96 : 160, 96), material);
  scene.add(globe);
  canvas.setAttribute('aria-hidden', 'true');
  moon.append(canvas);
  const portrait = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px)');
  let active = false,
    rotating = false,
    lost = false,
    frame = 0,
    timer = 0,
    last = 0,
    elapsed = 0;
  function resize() {
    const side = Math.min(
      size === 1728 ? 800 : size === 2304 ? 1200 : 1536,
      Math.round(moon.clientWidth * Math.min(2, devicePixelRatio)),
    );
    if (canvas.width !== side) renderer.setSize(side, side, false);
  }
  function draw(now: number) {
    if (!active || lost) return;
    // No despertar en cada refresco de pantallas de 90/120 Hz para un giro de 90 s.
    if (rotating)
      timer = window.setTimeout(
        () => {
          frame = requestAnimationFrame(draw);
        },
        compact ? 55 : 40,
      );
    const delta = Math.min(100, now - last);
    last = now;
    if (rotating) elapsed += delta / 1000;
    // Centrar el giro para mantener el limbo dentro del mapa de ±108°.
    const turn = (Math.PI / 12) * Math.sin((2 * Math.PI * elapsed) / 90);
    globe.rotation.set(0.035, turn, -0.09);
    if (portrait.matches) light.set(-0.32, 0.95, 0.09);
    else light.set(-0.95, 0.32, 0.06);
    light.normalize();
    renderer.render(scene, camera);
    if (!context.isContextLost() && !moon.hasAttribute('data-rendered'))
      moon.setAttribute('data-rendered', '');
  }
  function refresh() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (active && !lost) {
      resize();
      frame = requestAnimationFrame(draw);
    }
  }
  function setActive(value: boolean, motion: boolean) {
    if (active === value && rotating === motion) return;
    active = value;
    rotating = motion;
    last = performance.now();
    refresh();
  }
  new ResizeObserver(refresh).observe(moon);
  portrait.addEventListener('change', refresh);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    moon.removeAttribute('data-rendered');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    refresh();
  });
  return { setActive };
}

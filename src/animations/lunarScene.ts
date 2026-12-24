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
  const compact =
    moon.clientWidth < 760 ||
    navigator.hardwareConcurrency <= 4 ||
    context.getParameter(context.MAX_TEXTURE_SIZE) < 3456;
  const size = compact ? 1728 : 3456;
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
    lost = false,
    frame = 0,
    last = 0,
    elapsed = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  function resize() {
    const side = Math.min(
      compact ? 800 : 1536,
      Math.round(moon.clientWidth * Math.min(2, devicePixelRatio)),
    );
    if (canvas.width !== side) renderer.setSize(side, side, false);
  }
  function draw(now: number) {
    if (!active || lost) return;
    frame = requestAnimationFrame(draw);
    const delta = Math.min(100, now - last);
    if (delta < 1000 / (compact ? 16 : 24)) return;
    last = now;
    elapsed += delta / 1000;
    const ease = 1 - Math.exp(-delta / 380);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    // Centrar el giro para mantener el limbo dentro del mapa de ±108°.
    const turn = (Math.PI / 12) * Math.sin((2 * Math.PI * elapsed) / 90);
    globe.rotation.set(0.035 + y * 0.025, turn + x * 0.04, -0.09);
    if (portrait.matches) light.set(-0.32 + x * 0.1, 0.95 - y * 0.08, 0.09);
    else light.set(-0.95 + x * 0.07, 0.32 - y * 0.12, 0.06 + x * 0.11);
    light.normalize();
    renderer.render(scene, camera);
    if (!context.isContextLost() && !moon.hasAttribute('data-rendered'))
      moon.setAttribute('data-rendered', '');
  }
  function pointer(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    targetX = (2 * event.clientX) / innerWidth - 1;
    targetY = (2 * event.clientY) / innerHeight - 1;
  }
  function reset() {
    targetX = targetY = 0;
  }
  function setActive(value: boolean) {
    if (active === value) return;
    active = value;
    cancelAnimationFrame(frame);
    if (active) {
      resize();
      window.addEventListener('pointermove', pointer);
      document.addEventListener('pointerleave', reset);
      frame = requestAnimationFrame(draw);
    } else {
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('pointerleave', reset);
      if (document.querySelector('#space[data-static]')) moon.removeAttribute('data-rendered');
      reset();
    }
  }
  new ResizeObserver(() => {
    if (active) resize();
  }).observe(moon);
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    cancelAnimationFrame(frame);
    moon.removeAttribute('data-rendered');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    if (active) frame = requestAnimationFrame(draw);
  });
  return { setActive };
}

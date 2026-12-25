import * as T from 'three';
import { reduced } from '../scripts/motion';

const vertexShader = `
  varying vec2 coords;
  varying vec3 direction;
  void main(){
    coords = uv;
    direction = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

const lighting = `
  varying vec2 coords;
  varying vec3 direction;
  uniform vec3 sun;
  uniform sampler2D clouds;
  float daylight(float incidence){
    #ifdef COVER_EARTH
      return smoothstep(-.21,.22,incidence)*(.21+.79*sqrt(max(0.,incidence)));
    #else
    return smoothstep(-.13,.16,incidence)*(.26+.74*sqrt(max(0.,incidence)));
    #endif
  }`;

// Los mapas aportan color y brillo aparente. La luz y el relieve son ilustrativos.
const surface =
  lighting +
  `
  uniform sampler2D atlas;
  uniform float cloudOffset;
  void main(){
    vec3 n=normalize(direction);
    vec3 base=texture2D(atlas,coords).rgb;
    float ocean=smoothstep(.01,.09,base.b-base.r);
    float height=dot(base,vec3(.3,.6,.1))*(1.-ocean);
    vec3 relief=normalize(n+vec3(-dFdx(height),-dFdy(height),0.)*.23);
    float incidence=dot(relief,sun);
    float day=daylight(incidence);
    vec2 shadowUV=coords+vec2(cloudOffset-.004,.002);
    float shade=texture2D(clouds,shadowUV).r;
    #ifdef COVER_EARTH
    // La penumbra de las nubes se ensancha cerca del terminador.
    vec2 penumbra=vec2(.0015,-.003)*(1.5-day);
    shade=.5*shade+.25*(texture2D(clouds,shadowUV+penumbra).r+texture2D(clouds,shadowUV-penumbra).r);
    vec3 sea=vec3(.025,.115,.24)+base*vec3(.6,.93,1.04);
    vec3 albedo=mix(base*1.12,sea,ocean);
    float glint=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),54.);
    vec3 color=(albedo*(1.-.42*shade)+glint*ocean*vec3(.34,.39,.42)*(1.-shade))*day;
    #else
    vec3 sea=vec3(.012,.13,.32)+base*vec3(.43,.98,1.18);
    vec3 albedo=mix(base*1.22,sea,ocean);
    float glint=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),32.);
    vec3 color=(albedo*(1.-.34*shade)+glint*ocean*vec3(.52,.58,.62))*day;
    #endif
    float rim=pow(1.-max(n.z,0.),2.6);
    color+=vec3(.19,.56,1.)*rim*smoothstep(-.36,.52,incidence);
    gl_FragColor=vec4(color+vec3(.006,.014,.028),1.);
  }`;

const weather =
  lighting +
  `
  void main(){
    float day=daylight(dot(normalize(direction),sun));
    float coverage=texture2D(clouds,coords).r;
    #ifdef COVER_EARTH
    coverage=mix(coverage,smoothstep(.07,.83,coverage),.5);
    #endif
    gl_FragColor=vec4(vec3(.92,.96,1.)*day,coverage*.92*smoothstep(.0,.24,day));
  }`;

const air =
  lighting +
  `
  void main(){
    vec3 n=normalize(direction);
    float edge=smoothstep(.01,.32,abs(n.z));
    float lit=smoothstep(-.48,.64,dot(n,sun));
    gl_FragColor=vec4(.19,.56,1.,edge*(.035+.72*lit));
  }`;

const coverAir =
  lighting +
  `
  void main(){
    vec3 n = normalize(direction);
    float distanceFromSurface = max(0., length(n.xy) * 1.24 - 1.);
    float light = smoothstep(-.82,.76,dot(normalize(n.xy),sun.xy));
    float haze = exp(-distanceFromSurface * 19.) * (1.-smoothstep(.13,.24,distanceFromSurface));
    vec3 tint = mix(vec3(.12,.42,1.),vec3(.52,.84,1.),exp(-distanceFromSurface * 52.));
    gl_FragColor = vec4(tint, haze * (.15 + .74 * light));
  }`;

export function createEarth(fallbackUrl: string, redraw: () => void) {
  const globe = new T.Group();
  let paused = false;
  try {
    paused = localStorage.getItem('apollo-sky') === 'paused';
  } catch {
    /* El almacenamiento es opcional. */
  }
  let animate: ((seconds: number) => void) | undefined;
  let timer = 0;
  let inFlight = false;
  let elapsed = 0;
  let last = performance.now();
  function advance() {
    const now = performance.now();
    if (!paused && !reduced.matches && !document.hidden) elapsed += Math.min(now - last, 200) / 1000;
    last = now;
    animate?.(elapsed);
  }
  // En vuelo reutilizamos el bucle de física; en reposo basta con 12 imágenes/s.
  function schedule() {
    clearInterval(timer);
    if (inFlight || document.hidden || paused || reduced.matches) return;
    last = performance.now();
    timer = window.setInterval(() => {
      advance();
      redraw();
    }, 1000 / 12);
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  void loadEarthModel(globe)
    .then((update) => {
      animate = update;
      advance();
      schedule();
      redraw();
    })
    .catch(() => {
      new T.TextureLoader().load(fallbackUrl, (map) => {
        map.colorSpace = T.SRGBColorSpace;
        globe.add(new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial({ map })));
        redraw();
      });
    });
  return {
    globe,
    flight(active: boolean) {
      if (inFlight !== active) {
        inFlight = active;
        schedule();
      }
      if (active) advance();
    },
  };
}

export async function loadEarthModel(globe: T.Group, cover = false) {
  const loader = new T.TextureLoader();
  const suffix = cover ? '-cover' : '';
  const [atlas, clouds] = await Promise.all([
    loader.loadAsync(`/lunar/blue-marble${suffix}.webp`),
    loader.loadAsync(`/lunar/clouds${suffix}.webp`),
  ]);
  atlas.wrapS = clouds.wrapS = T.RepeatWrapping;
  const sun = new T.Vector3();
  const uniforms = {
    atlas: { value: atlas },
    clouds: { value: clouds },
    sun: { value: sun },
    cloudOffset: { value: 0 },
  };
  const sphere = new T.SphereGeometry(1, 64, 40);
  const defines = cover ? { COVER_EARTH: 1 } : {};
  const land = new T.Mesh(
    sphere,
    new T.ShaderMaterial({ defines, uniforms, vertexShader, fragmentShader: surface }),
  );
  const layer = new T.Mesh(
    sphere,
    new T.ShaderMaterial({
      defines,
      uniforms,
      vertexShader,
      fragmentShader: weather,
      transparent: true,
      depthWrite: false,
    }),
  );
  layer.scale.setScalar(1.009);
  const halo = new T.Mesh(
    sphere,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: cover ? coverAir : air,
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  halo.scale.setScalar(cover ? 1.24 : 1.045);
  globe.rotation.z = 0.32;
  globe.add(land, layer, halo);
  return (seconds: number) => {
    const angle = -1.87 + seconds * 0.026;
    land.rotation.y = angle;
    layer.rotation.y = angle + seconds * 0.006;
    uniforms.cloudOffset.value = (land.rotation.y - layer.rotation.y) / (Math.PI * 2);
    sun.set(-0.86, 0.44, 0.42 + 0.08 * Math.sin(seconds * 0.09)).normalize();
  };
}

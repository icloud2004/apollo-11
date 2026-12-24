import * as T from 'three';

// Se dibuja en el mismo pase que el resto del paisaje, detrás de la Tierra.
export function starfield(scene: T.Scene, camera: T.OrthographicCamera) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  try {
    paused = localStorage.getItem('apollo-sky') === 'paused';
  } catch {
    /* Preferencia opcional. */
  }
  const uniforms = {
    seconds: { value: 0 },
    movement: { value: 1 },
    offset: { value: new T.Vector2() },
    ratio: { value: 1 },
    pixel: { value: 1 },
  };
  const geometry = new T.BufferGeometry();
  const seeds = new Float32Array(1600 * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3));
  const stars = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float seconds, movement, pixel;
      uniform vec2 offset;
      varying float light;
      void main(){
        float depth=position.z;
        float phase=position.x*218.+position.y*82.;
        float wave=sin(phase+seconds*(.65+depth*1.8));
        light=(.28+.69*depth)*(.76+.24*wave*movement);
        vec2 p=fract(position.xy+(offset+seconds*vec2(.0009,.00027))*depth*movement);
        gl_Position=vec4(p*2.-1.,.68,1.);
        gl_PointSize=pixel*(1.1+depth*depth*1.55+wave*.3*movement);
      }`,
      fragmentShader: `
      varying float light;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.79,.87,1.,light*(1.-smoothstep(.04,.5,r)));
      }`,
    }),
  );
  stars.frustumCulled = false;
  stars.renderOrder = -10;
  let last = performance.now();
  stars.onBeforeRender = (renderer) => {
    const now = performance.now();
    const active = !reduced.matches && !paused;
    if (active) uniforms.seconds.value += Math.min(now - last, 200) / 1000;
    last = now;
    uniforms.movement.value = Number(active);
    uniforms.offset.value.set(-camera.position.x * 0.0015, -camera.position.y * 0.001);
    uniforms.ratio.value = camera.right / camera.top;
    uniforms.pixel.value = renderer.getPixelRatio();
  };
  scene.add(stars);
  for (const comet of [false, true]) {
    const streak = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        defines: { COMET: comet ? 1 : 0 },
        vertexShader: `
        uniform float seconds,ratio,movement;
        varying vec2 p;
        varying float strength;
        void main(){
          float period=COMET==1?36.:12.;
          float duration=COMET==1?13.:1.25;
          float t=seconds+(COMET==1?26.:8.5);
          float progress=mod(t,period)/duration;
          float pass=floor(t/period);
          float slope=COMET==1?.12:-.34;
          vec2 head=vec2(mix(-.76,.9,progress),.43+.13*sin(pass*9.)+slope*progress);
          vec2 axis=normalize(vec2(1.66*ratio,slope));
          p=vec2(1.-uv.x*1.12,position.y);
          vec2 delta=-axis*p.x*(COMET==1?.17:.19)+vec2(-axis.y,axis.x)*p.y*(COMET==1?.024:.012);
          gl_Position=vec4(head+delta/vec2(ratio,1.),.65,1.);
          strength=movement*smoothstep(0.,.12,progress)*(1.-smoothstep(.78,1.,progress));
        }`,
        fragmentShader: `
        varying vec2 p;
        varying float strength;
        void main(){
          float head=exp(-length(p*vec2(COMET==1?7.:16.,1.))*(COMET==1?3.2:2.2));
          float w=COMET==1?.16+.76*abs(p.x):.12;
          float tail=smoothstep(-.01,.02,p.x)*pow(1.-clamp(p.x,0.,1.),2.)*exp(-abs(p.y)*3./w);
          gl_FragColor=vec4(.68,.84,1.,strength*(head+tail*.72));
        }`,
      }),
    );
    streak.frustumCulled = false;
    streak.renderOrder = -9;
    scene.add(streak);
  }
}

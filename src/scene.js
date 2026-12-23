import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const HEAT = { running: 0, slow: .42, failing: .82, off: 0 };
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

// A dark studio with long lights. The chrome has no colour of its own; it shows this room.
export function studio(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 48, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v; void main(){ float y=v.y; vec3 c=mix(vec3(1.5,1.6,1.72),vec3(.05,.06,.075),smoothstep(.02,.62,y)); c=mix(c,vec3(.75,.8,.88),smoothstep(.7,1.,y));
      c=mix(mix(vec3(.012),vec3(.30,.32,.35),smoothstep(-.1,-.95,y)),c,smoothstep(-.10,.10,y)); c+=vec3(1.5,.42,.10)*smoothstep(.17,.0,abs(y+.32))*smoothstep(-.2,.9,v.x)*.9; c*=.72+.38*smoothstep(-.4,1.,-v.x*.6+v.z*.5); gl_FragColor=vec4(c,1.); }` })));
  const light = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  light(9, .8, -3, 7, 6, '#ffffff', 5); light(.7, 9, -9, 1, 5, '#ffffff', 3.4); light(.5, 7, 10, 2, 3, '#dbe6f2', 3);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0, .1, 60).texture; p.dispose(); return t;
}

const LIQUID = `
uniform float uTime,uMorph,uSize,uSeed,uHeat,uHit; uniform vec3 uMouse; attribute vec3 aDir; varying vec3 vP;
vec3 wave(vec3 p,float t,out float h){ // height and slope of a slow liquid swell
  vec3 a=vec3(1.7,1.1,.6),b=vec3(-.9,2.1,1.3),c=vec3(2.6,-1.4,1.9);
  float x=dot(a,p)+t*.9,y=dot(b,p)-t*.7,z=dot(c,p)+t*1.1; h=sin(x)*.5+sin(y)*.32+sin(z)*.18; return a*cos(x)*.5+b*cos(y)*.32+c*cos(z)*.18; }`;

export const metal = u => { const mat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, metalness: 1, roughness: .045, side: THREE.DoubleSide });
      mat.onBeforeCompile = s => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + LIQUID)
          .replace('#include <beginnormal_vertex>', `
            float m=smoothstep(0.,1.,clamp(uMorph*1.25-.25*(aDir.x*.5+.5),0.,1.)); vec3 lp=mix(position,aDir*uSize,m); float h; vec3 q=lp*2.2+uSeed; vec3 gr=wave(q,uTime,h);
            float amp=.012+.022*m+.16*sin(3.14159*m)*uSize*1.6+uHeat*.018; float md=distance(lp,uMouse); float pull=exp(-md*md*5.)*(1.-m*.6);
            vec3 objectNormal=normalize(mix(normal,aDir,m)); vec3 slope=gr*2.2*amp; slope+=normalize(lp-uMouse+1e-4)*pull*.75*cos(md*13.-uTime*5.);
            float rip=uHit*sin(md*20.-uTime*9.)*.03; vec3 move=objectNormal*(h*amp+pull*.07+rip); objectNormal=normalize(objectNormal-(slope-dot(slope,objectNormal)*objectNormal)); vP=lp;`)
          .replace('#include <begin_vertex>', 'vec3 transformed=lp+move;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime,uHeat,uDead,uSeed; varying vec3 vP;\nfloat h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.6,max(uDead*.8,smoothstep(.1,.6,uHeat))); diffuseColor.rgb*=mix(1.,.045,uDead)*mix(1.,.022,smoothstep(.03,.35,uHeat));')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            // Lava: bright cracks between slabs of dark crust. More heat opens the cracks.
            vec3 hp=vP*5.2+uSeed*3.; hp+=.55*vec3(vn(hp+uTime*.12),vn(hp.zxy-uTime*.1),vn(hp.yzx+4.))*1.4; float ridge=1.-abs(vn(hp)*2.-1.); ridge=mix(ridge,1.-abs(vn(hp*2.3+9.)*2.-1.),.33);
            float open=mix(.97,.70,clamp(uHeat,0.,1.)); float crack=smoothstep(open,open+.24,ridge); float deep=smoothstep(open-.22,open+.1,ridge)*uHeat; float beat=.85+.15*sin(uTime*2.4+uSeed);
            vec3 glow=vec3(.85,.055,.004)*deep+vec3(2.7,.42,.03)*crack+vec3(1.5,1.1,.35)*smoothstep(.45,1.,crack)*uHeat; float skin=smoothstep(.02,.3,uHeat);
            diffuseColor.rgb*=1.; totalEmissiveRadiance+=glow*skin*beat;`); }; return mat; };

// Average each normal with its neighbours, so reflections flow instead of showing the triangles.
function soften(g, rounds = 24) {
  const n = g.attributes.normal.array, ix = g.index.array;
  for (let k = 0; k < rounds; k++) {
    const sum = n.slice();
    for (let i = 0; i < ix.length; i += 3) for (let j = 0; j < 3; j++) { const a = ix[i + j] * 3, b = ix[i + (j + 1) % 3] * 3; for (let c = 0; c < 3; c++) { sum[a + c] += n[b + c]; sum[b + c] += n[a + c]; } }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(sum[i], sum[i + 1], sum[i + 2]) || 1; n[i] = sum[i] / l; n[i + 1] = sum[i + 1] / l; n[i + 2] = sum[i + 2] / l; }
  }
}

export function shapes(meta, bin) {
  const geo = {};
  for (const m of meta) {
    const q = new Int16Array(bin, m.at, m.v * 3), p = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p[i] = q[i] / 8000 * 1.0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, m.ti, m.t * 3), 1));
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.userData = { c, w: m.w }; g.computeVertexNormals(); soften(g);
    const d = p.slice(), v = new THREE.Vector3(); for (let i = 0; i < d.length; i += 3) { v.set(p[i], p[i + 1], p[i + 2] * 1.6).normalize(); d[i] = v.x; d[i + 1] = v.y; d[i + 2] = v.z; }
    g.setAttribute('aDir', new THREE.BufferAttribute(d, 3)); geo[m.ch] = g;
  }
  return geo;
}

export async function createScene(canvas, { ids, links, spot, weight = () => 1, room = () => [0, 0], base = '', still = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000); scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100), root = new THREE.Group(); scene.add(root);

  const [meta, bin] = await Promise.all([fetch(base + 'letters.json').then(r => r.json()), fetch(base + 'letters.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]);
  const geo = shapes(meta, bin);
  const mouse = new THREE.Vector3(99, 99, 0), shared = { uTime: { value: 0 } }, nodes = [];
  const ball = new THREE.IcosahedronGeometry(1, 28); ball.setAttribute('aDir', ball.attributes.position.clone()); ball.setAttribute('normal', ball.attributes.position.clone());
  const word = ['THIRTH', 'PATEL.'];
  let k = 0;
  word.forEach((line, row) => {
    const gap = .035, wide = [...line].reduce((s, ch) => s + geo[ch].userData.w + gap, -gap); let x = -wide / 2;
    for (const ch of line) {
      const g = geo[ch], u = { uTime: shared.uTime, uMorph: { value: 0 }, uSize: { value: .34 }, uSeed: { value: k * 1.7 }, uHeat: { value: 0 }, uHit: { value: 0 }, uDead: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) } };
            const mat = metal(u), cu = { ...u, uMorph: { value: 1 }, uSize: { value: .001 } };
      const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; root.add(mesh);
      const core = new THREE.Mesh(ball, metal(cu)); core.frustumCulled = false; mesh.add(core);
      const from = new THREE.Vector3(x + g.userData.w / 2, (row ? -1.17 : .13) + g.userData.c.y - (row ? 0 : 0), 0); x += g.userData.w + gap;
      nodes.push({ id: ids[k], mesh, core, cu, u, from, to: new THREE.Vector3(), heat: 0, dead: 0, state: 'running', delay: k / 12 }); k++;
    }
  });
  const by = Object.fromEntries(nodes.map(n => [n.id, n]));

  // Links: thin glass lines with light running through them.
  const lineMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uShow: { value: 0 }, uHeat: { value: 0 }, uDead: { value: 0 }, uLen: { value: 1 }, uSeed: { value: Math.random() } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv; uniform float uTime,uShow,uHeat,uDead,uLen,uSeed; void main(){ if(vUv.x>uShow) discard; float s=fract(vUv.x*uLen*.55-uTime*(.32+uHeat*.9)-uSeed); float pulse=pow(s,14.);
      vec3 cold=vec3(.15,.165,.18)+vec3(1.3,1.45,1.6)*pulse; vec3 hot=vec3(.95,.13,.012)+vec3(3.2,1.2,.25)*pulse; vec3 c=mix(cold,hot,uHeat)*mix(1.,.12,uDead); gl_FragColor=vec4(c*(uShow>.999?1.:1.+2.*smoothstep(uShow-.08,uShow,vUv.x)),1.);}` });
  const wires = links.map(([a, b]) => { const mesh = new THREE.Mesh(new THREE.BufferGeometry(), lineMat()); mesh.frustumCulled = false; root.add(mesh); return { a: by[a], b: by[b], mesh, u: mesh.material.uniforms }; });

  // A ring of heat that runs outwards from a hit.
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uAge: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v; uniform float uAge; void main(){float d=length(v),r=.12+.86*uAge,w=mix(.02,.10,uAge),a=smoothstep(w,0.,abs(d-r))*pow(1.-uAge,1.8); gl_FragColor=vec4(mix(vec3(1.4,.16,.02),vec3(3.,1.5,.5),a)*a,a);}' }));
  ring.scale.setScalar(3.4); ring.visible = false; root.add(ring);

  // Sparks thrown when something fails.
  const MAX = 700, sp = new Float32Array(MAX * 3), sl = new Float32Array(MAX), sv = new Float32Array(MAX * 3); let si = 0;
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('life', new THREE.BufferAttribute(sl, 1));
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 } },
    vertexShader: 'attribute float life; varying float l; uniform float uPx; void main(){l=life; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=uPx*life*72./-p.z;}',
    fragmentShader: 'varying float l; void main(){float d=length(gl_PointCoord-.5); if(d>.5||l<=0.) discard; gl_FragColor=vec4(mix(vec3(2.,.3,.04),vec3(4.,2.6,1.4),l)*(1.-d*2.),l);}' }));
  sparks.frustumCulled = false; root.add(sparks);
  const burst = (p, n, power) => { if (still) return; while (n--) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z), v = power * (.35 + Math.random()), i = si++ % MAX; sp.set([p.x + Math.cos(a) * r * .3, p.y + Math.sin(a) * r * .3, p.z + z * .3], i * 3); sv.set([Math.cos(a) * r * v, Math.sin(a) * r * v + .6, z * v], i * 3); sl[i] = .6 + Math.random() * .4; } };

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .2, .5, 1.6); composer.addPass(bloom); composer.addPass(new OutputPass());

  let above = 0, below = 0, W = 1, H = 1, tall = false, want = 0, morph = 0, dpr = Math.min(devicePixelRatio || 1, 1.75);
  let was = '';
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; tall = W / H < .85;
    if (was !== (was = [W, H, dpr].join())) { renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer.setPixelRatio(dpr); composer.setSize(W, H); } sparks.material.uniforms.uPx.value = dpr * H / 900;
    camera.aspect = W / H; [above, below] = room(tall); camera.updateProjectionMatrix();
    for (const n of nodes) { const [x, y, z] = spot(n.id, tall); n.to.set(x, y, z); }
    for (const w of wires) {
      const p = w.a.to, q = w.b.to, mid = p.clone().lerp(q, .5); mid.z -= .55; mid.y += (p.y === q.y ? .18 : 0);
      const c = new THREE.QuadraticBezierCurve3(p.clone(), mid, q.clone()); w.u.uLen.value = c.getLength(); w.mesh.geometry.dispose(); w.mesh.geometry = new THREE.TubeGeometry(c, 40, .013, 6);
    }
  }
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(9, 9), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.2), inv = new THREE.Matrix4();
  let tx = 0, ty = 0;
  const touch = matchMedia('(pointer: coarse)').matches;
  const pointer = (x, y) => { ptr.set(x / W * 2 - 1, 1 - y / H * 2); tx = ptr.x; ty = ptr.y; };
  const project = n => { const v = n.mesh.position.clone(); root.localToWorld(v); const far = v.distanceTo(camera.position); v.project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, n.u.uSize.value * 2 / far / (2 * Math.tan(15 * Math.PI / 180)) * H]; };

  let last = performance.now(), slow = 0, seen = 0, glow = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!still) shared.uTime.value += dt;
    morph += (want - morph) * (still ? 1 : Math.min(1, dt * 6));
    const halfH = Math.tan(15 * Math.PI / 180), fit = (w, h) => Math.max(h / 2 / halfH, w / 2 / halfH / camera.aspect);
    const e = smooth(morph); camera.position.z = THREE.MathUtils.lerp(fit(tall ? 7.5 : 8.6, 4.4), fit(tall ? 5 : 8.9, (tall ? 7.3 : 5.1) * H / Math.max(120, H - above - below)), e);
    camera.setViewOffset(W, H, 0, (below - above) / 2 * e, W, H); // keeps the network clear of the status line
    if (touch) { tx = Math.sin(shared.uTime.value * .55) * .7; ty = Math.cos(shared.uTime.value * .4) * .6; } // no cursor on a phone, so it drifts by itself
    root.rotation.y += ((still ? 0 : tx * .16) - root.rotation.y) * .06; root.rotation.x += ((still ? 0 : -ty * .1) - root.rotation.x) * .06; root.updateMatrixWorld();
    ray.setFromCamera(ptr, camera); const hit = ray.ray.intersectPlane(plane, mouse) || mouse.set(99, 99, 0); root.worldToLocal(hit);
    let hot = 0; // while they spell the name, all twelve share one heat, so it never looks half finished
    glow += ((nodes.some(n => n.state !== 'running') ? .72 : 0) - glow) * (still ? 1 : Math.min(1, dt * 2.6));
    for (const n of nodes) {
      const m = smooth((morph * 1.5 - n.delay * .5)); n.m = m; n.u.uMorph.value = m;
      n.mesh.position.lerpVectors(n.from, n.to, m); n.mesh.position.z += Math.sin(m * Math.PI) * (1.1 + n.delay * .8);
      if (!still) { n.mesh.position.y += Math.sin(shared.uTime.value * .8 + n.delay * 20) * .035 * m; n.mesh.rotation.y = Math.sin(m * Math.PI) * 1.2; }
      const target = HEAT[n.state]; n.heat += (target - n.heat) * (still ? 1 : Math.min(1, dt * (target > n.heat ? 3.2 : 2.4))); n.dead += ((n.state === 'off' ? 1 : 0) - n.dead) * (still ? 1 : Math.min(1, dt * 4)); if (n.flash > .01) n.flash *= Math.exp(-dt * 2.4); else n.flash = 0;
      const heat = glow + (n.heat - glow) * m, flash = (n.flash || 0) * m; n.u.uHeat.value = Math.min(1.3, heat + flash * .7); n.u.uDead.value = n.dead * m * (1 - Math.min(1, flash * 2)); n.u.uHit.value = flash; hot += heat;
      n.u.uMouse.value.copy(still ? mouse.set(99, 99, 0) : hit).sub(n.mesh.position); const near = n.over ? 1 : 0; n.grow = (n.grow || 0) + (near - (n.grow || 0)) * .15; n.u.uSize.value = (.27 + .17 * weight(n.id)) * (tall ? 1 : .92) * (1 + n.grow * .14); n.cu.uSize.value = n.u.uSize.value * (m > .985 ? 1 : .985 * smooth((m - .72) / .25)); n.core.visible = m > .73; n.mesh.material.visible = m <= .985;
      if (n.state === 'failing' && m > .5 && !still && Math.random() < dt * 5) burst(n.mesh.position, 1, 1);
    }
    for (const w of wires) { w.u.uShow.value = smooth((Math.min(w.a.m, w.b.m) - .86) / .14); w.mesh.visible = w.u.uShow.value > .002; const s = w.a.state; w.u.uHeat.value += ((s === 'failing' ? 1 : s === 'slow' ? .25 : 0) - w.u.uHeat.value) * .08; w.u.uDead.value += ((s === 'off' ? 1 : 0) - w.u.uDead.value) * .1; }
    for (let i = 0; i < MAX; i++) if (sl[i] > 0) { sl[i] = Math.max(0, sl[i] - dt * .75); sv[i * 3 + 1] -= dt * 3.4; for (let j = 0; j < 3; j++) sp[i * 3 + j] += sv[i * 3 + j] * dt; }
    if (ring.visible) { const a = ring.material.uniforms.uAge; a.value += dt / 1.1; ring.visible = a.value < 1; ring.quaternion.copy(root.quaternion).invert(); }
    sg.attributes.position.needsUpdate = sg.attributes.life.needsUpdate = true; bloom.strength = .15 + hot * .012;
    composer.render();
    if (++seen > 20) { slow = slow * .95 + (dt > .03 ? .05 : 0); if (slow > .6 && dpr > .8) { dpr = Math.max(.8, dpr * .75); slow = 0; seen = 0; resize(); } } // weaker computers get fewer pixels, not fewer frames
  }
  resize();
  return { frame, resize, pointer, nodes, project, set morph(v) { want = v; }, get morph() { return morph; },
    state(id, s) { const n = by[id]; if (n.state === s) return; const worse = s === 'off' || s === 'failing'; n.state = s; if (s === 'off' && !still) { ring.position.copy(n.mesh.position); ring.material.uniforms.uAge.value = 0; ring.visible = true; }
      if (worse) { n.flash = still ? 0 : s === 'off' ? 1 : .5; burst(n.mesh.position, s === 'off' ? 130 : 34, s === 'off' ? 2.6 : 1.5); } } };
}

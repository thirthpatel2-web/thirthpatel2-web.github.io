import * as THREE from 'three'; import { metal, shapes, studio } from './scene.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'; import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'; import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'; import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export async function go() {
  const [m, b] = await Promise.all([fetch('icons.json').then(r => r.json()), fetch('icons.bin').then(r => r.arrayBuffer())]), geo = shapes(m, b), px = 560;
  const canvas = document.createElement('canvas'), re = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); re.setSize(px, px, false); re.toneMapping = THREE.ACESFilmicToneMapping; re.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x000000); sc.environment = studio(re); const cam = new THREE.PerspectiveCamera(24, 1, .1, 50); cam.position.z = 6.3;
  const co = new EffectComposer(re, new THREE.WebGLRenderTarget(px, px, { type: THREE.HalfFloatType, samples: 4 })); co.addPass(new RenderPass(sc, cam)); const bl = new UnrealBloomPass(new THREE.Vector2(px, px), .15, .5, 1.6); co.addPass(bl); co.addPass(new OutputPass()); const out = {};
  let k = 0;
  for (const name in geo) for (const hot of [0, 1]) {
    const v = x => ({ value: x }), u = { uTime: v(2 + k), uMorph: v(0), uSize: v(.4), uSeed: v(k * 1.3), uHeat: v(hot * .8), uHit: v(0), uDead: v(0), uMouse: { value: new THREE.Vector3(99, 99, 0) } };
    const mesh = new THREE.Mesh(geo[name], metal(u)); mesh.rotation.set(.16, -.5, .04); sc.add(mesh); bl.strength = hot ? .16 : .02; co.render(); out[name + (hot ? '-hot' : '')] = canvas.toDataURL('image/png'); sc.remove(mesh); if (hot) k++;
  } return out; }

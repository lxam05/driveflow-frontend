// Renderer, lights and camera.
import { clamp, wrapAngle, lerp } from './math.js';
import { createSeeThrough } from './seethrough.js';

const MODES = ['angled', 'chase', 'top'];

export function createView(THREE, mount) {
  const renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 2.5, powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'gl';
  mount.prepend(renderer.domElement);

  // Pale blue sky melting into warm haze; fog and ground fade to the same haze so there is no horizon line.
  const HAZE = 0xe2e0d3;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(HAZE);
  scene.fog = new THREE.Fog(HAZE, 46, 125);
  const dome = (() => {
    const geo = new THREE.SphereGeometry(220, 20, 12);
    const top = new THREE.Color(0x86b0da), mid = new THREE.Color(0xb7d2e8), low = new THREE.Color(HAZE), c = new THREE.Color();
    const pos = geo.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 220); // 0 at horizon, 1 overhead
      if (t < 0.25) c.copy(low).lerp(mid, Math.pow(t / 0.25, 0.7));
      else c.copy(mid).lerp(top, Math.min(1, (t - 0.25) / 0.75));
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -10;
    m.frustumCulled = false;
    return m;
  })();
  scene.add(dome);
  // sky tint from above (cool shadows), warm bounce from below
  scene.add(new THREE.HemisphereLight(0xcfe2f8, 0xa89f86, 1.75));
  const sun = new THREE.DirectionalLight(0xffe2b4, 2.3);
  const SUN_OFF = new THREE.Vector3(-17, 16, -11);
  const SHADOW_HALF = 22;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -SHADOW_HALF, right: SHADOW_HALF, top: SHADOW_HALF, bottom: -SHADOW_HALF, near: 1, far: 70 });
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);
  // light-space axes, used to snap the shadow window to whole texels (stops shadow shimmer while driving)
  const sunF = SUN_OFF.clone().negate().normalize();
  const sunR = new THREE.Vector3().crossVectors(sunF, new THREE.Vector3(0, 1, 0)).normalize();
  const sunU = new THREE.Vector3().crossVectors(sunR, sunF).normalize();
  const texel = (SHADOW_HALF * 2) / 1024;
  const snapped = new THREE.Vector3();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 260);
  const cfg = { mode: 'angled', yaw: Math.PI, pitch: 0.9, dist: 20, ahead: 2 };
  const orbit = { yaw: 0, pitch: 0, zoom: 1 };
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  const through = createSeeThrough(THREE);
  let snap = true, yawNow = cfg.yaw;

  const resize = () => {
    const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(mount);
  resize();

  // drag the ground to look around, pinch or scroll to zoom
  const pointers = new Map();
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); });
  el.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    if (pointers.size === 1) {
      orbit.yaw -= (e.clientX - prev[0]) * 0.008;
      orbit.pitch = clamp(orbit.pitch + (e.clientY - prev[1]) * 0.005, -0.5, 0.6);
    } else {
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const was = Math.hypot(prev[0] - other[0], prev[1] - other[1]), is = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (is > 10) zoom(was / is);
    }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, (e) => pointers.delete(e.pointerId));
  el.addEventListener('wheel', (e) => { e.preventDefault(); zoom(1 + e.deltaY * 0.001); }, { passive: false });
  el.addEventListener('dblclick', () => Object.assign(orbit, { yaw: 0, pitch: 0, zoom: 1 }));

  // a spectator may pull further out than a driver (cfg.maxZoom)
  function zoom(by) { orbit.zoom = clamp(orbit.zoom * by, 0.55, cfg.maxZoom ?? 1.8); }

  function update(car, dt, target) {
    const aspect = camera.aspect;
    const portrait = clamp(0.95 / aspect, 1, 1.75); // pull back on tall screens
    let yaw = cfg.yaw, pitch = cfg.pitch, dist = cfg.dist;
    if (cfg.mode === 'chase') { yaw = car.h; pitch = 0.5; dist = 13; }
    if (cfg.mode === 'top') { pitch = 1.53; dist = 27; }
    yawNow += wrapAngle(yaw - yawNow) * (snap ? 1 : Math.min(1, dt * 3));
    const y = yawNow + orbit.yaw;
    const p = clamp(pitch + orbit.pitch, 0.18, 1.55);
    const d = dist * portrait * orbit.zoom;
    const fx = target?.x ?? car.x + Math.sin(car.h) * 1.3;
    const fz = target?.z ?? car.z + Math.cos(car.h) * 1.3;
    // The car sits near the middle of the screen: only a little of each level's `ahead` is used, so you can still see what is coming.
    // Phones nudge it up, out from under the thumb controls.
    const ahead = cfg.ahead * 0.35 - (aspect < 0.8 ? 1.5 : 0);
    const want = new THREE.Vector3(fx + Math.sin(yawNow) * ahead, 0, fz + Math.cos(yawNow) * ahead);
    look.lerp(want, snap ? 1 : Math.min(1, dt * 12)); // follows tightly, so the car does not slide off centre at speed
    pos.set(look.x - Math.sin(y) * Math.cos(p) * d, Math.sin(p) * d, look.z - Math.cos(y) * Math.cos(p) * d);
    camera.position.copy(pos);
    camera.lookAt(look);
    snapped.copy(look);
    const sa = snapped.dot(sunR), sb = snapped.dot(sunU);
    snapped.addScaledVector(sunR, Math.round(sa / texel) * texel - sa).addScaledVector(sunU, Math.round(sb / texel) * texel - sb);
    sun.target.position.copy(snapped);
    sun.position.copy(snapped).add(SUN_OFF);
    dome.position.copy(camera.position);
    snap = false;
  }

  // If frames are consistently slow, drop resolution, then shadows
  let slow = 0, frames = 0, total = 0;
  function adapt(frameMs) {
    total += frameMs;
    if (++frames < 90) return;
    const avg = total / frames;
    frames = total = 0;
    slow = avg > 24 ? slow + 1 : 0;
    if (slow < 2) return;
    slow = 0;
    if (ratio > 1) { ratio = lerp(ratio, 1, 0.6); renderer.setPixelRatio(ratio); resize(); }
    else if (sun.castShadow) sun.castShadow = false;
  }

  return {
    renderer, scene, camera, update, adapt, zoom,
    turn(by) { orbit.yaw += by; },
    heading() { return yawNow + orbit.yaw; }, // which way the camera faces along the ground
    // fade whatever in `world` stands between the camera and these cars
    seeThrough(world, cars) { through.update(world, camera, cars); },
    seeAll() { through.reset(); },
    setCamera(options = {}) { Object.assign(cfg, options); yawNow = cfg.yaw; snap = true; Object.assign(orbit, { yaw: 0, pitch: 0, zoom: 1 }); },
    cycle() { cfg.mode = MODES[(MODES.indexOf(cfg.mode) + 1) % MODES.length]; Object.assign(orbit, { yaw: 0, pitch: 0 }); return cfg.mode; },
    render() { renderer.render(scene, camera); },
    dispose() {
      through.reset();
      observer.disconnect();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      sun.shadow.map?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      el.remove();
    },
  };
}

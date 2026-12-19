// Anything standing between the camera and the car goes see-through while it is in the way, and comes back after.
// Works on whatever a level built: it casts a few lines from the camera to the car and swaps the material of what they hit.
const OPACITY = 0.07;
const TALL = 0.9;     // roads, paths and kerbs can never hide a car
const SPREAD = 40;    // wider than this both ways is the whole street baked into one piece: fading it would take the road too
const NEAR = 1.5;     // windows, trim and balconies this close to a hit building go with it
const EVERY = 80;     // ms between looks
const HOLD = 150;     // ms a thing stays faded after it stops being in the way, so edges do not flicker
// points on the car, as [right, up, forward] from the rear axle
const POINTS = [[0, 0.7, 1.35], [0, 1.4, 1.35], [0.9, 0.7, 0], [-0.9, 0.7, 0], [0.9, 0.7, 2.7], [-0.9, 0.7, 2.7], [0, 0.6, -0.7], [0, 0.6, 3.4]];

export function createSeeThrough(THREE) {
  const ghosts = new Map(); // solid material -> its see-through copy
  const faded = new Map();  // mesh -> { solid, until }
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(), at = new THREE.Vector3();
  let last = -Infinity;

  const ghostOf = (material) => {
    let ghost = ghosts.get(material);
    if (!ghost) {
      ghost = material.clone();
      Object.assign(ghost, { transparent: true, opacity: OPACITY, depthWrite: false });
      ghosts.set(material, ghost);
    }
    return ghost;
  };
  const restore = (mesh, entry) => { mesh.material = entry.solid; faded.delete(mesh); };

  // cars: [{ x, z, h }] to keep in sight. An empty list brings everything back.
  function update(world, camera, cars, now = performance.now()) {
    if (now - last < EVERY) return;
    last = now;
    const solid = [];
    if (cars.length) {
      world.updateMatrixWorld();
      world.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
        if (!faded.has(o) && o.material.transparent) return; // markings and glows the level drew itself
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const box = (o.userData.box ??= new THREE.Box3()).copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        if (box.max.y > TALL && Math.min(box.max.x - box.min.x, box.max.z - box.min.z) < SPREAD) solid.push(o);
      });
    }
    const hit = new Set();
    for (const car of cars) {
      const sin = Math.sin(car.h), cos = Math.cos(car.h);
      for (const [right, up, forward] of POINTS) {
        at.set(car.x + sin * forward - cos * right, up, car.z + cos * forward + sin * right);
        dir.subVectors(at, camera.position);
        const far = dir.length() - 0.3;
        ray.set(camera.position, dir.normalize());
        ray.far = far;
        for (const mesh of solid) {
          if (hit.has(mesh) || !ray.ray.intersectsBox(mesh.userData.box)) continue;
          const found = [];
          // the faded copy has the same shape and sides, so what is faded is still found
          mesh.raycast(ray, found);
          if (found.length) hit.add(mesh);
        }
      }
    }
    // take the rest of each building with it
    const around = new THREE.Box3();
    for (const mesh of [...hit]) {
      around.copy(mesh.userData.box).expandByScalar(NEAR);
      for (const other of solid) if (around.containsBox(other.userData.box)) hit.add(other);
    }
    for (const mesh of hit) {
      const entry = faded.get(mesh);
      if (entry) entry.until = now + HOLD;
      else {
        faded.set(mesh, { solid: mesh.material, until: now + HOLD });
        mesh.material = ghostOf(mesh.material);
      }
    }
    for (const [mesh, entry] of faded) if (!hit.has(mesh) && (now > entry.until || !cars.length)) restore(mesh, entry);
  }

  function reset() {
    for (const [mesh, entry] of faded) restore(mesh, entry);
    for (const ghost of ghosts.values()) ghost.dispose();
    ghosts.clear();
    last = -Infinity;
  }

  return { update, reset };
}

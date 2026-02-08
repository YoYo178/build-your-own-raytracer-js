function lerp(a, b, t) {
    return (1 - t) * a + t * b;
}

function lerp3D(v1, v2, t) {
    return new Vec3(
        lerp(v1.x, v2.x, t),
        lerp(v1.y, v2.y, t),
        lerp(v1.z, v2.z, t)
    );
}

function smooth(current, target, lambda, dt) {
  // lambda = responsiveness (not FPS)
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function updateCamera(dt) {
  const lambda = 12; // responsiveness

  CAMERA.x = smooth(CAMERA.x, CAMERA_TARGET.x, lambda, dt);
  CAMERA.y = smooth(CAMERA.y, CAMERA_TARGET.y, lambda, dt);
  CAMERA.z = smooth(CAMERA.z, CAMERA_TARGET.z, lambda, dt);
}
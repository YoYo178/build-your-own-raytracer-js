const canvas = document.getElementById('raytracer');

const image = new Image(WIDTH, HEIGHT, canvas);
document.image = image;

// archived
// for (let y = 0; y < HEIGHT; y++) {
//   for (let x = 0; x < WIDTH; x++) {

//     // our initial color values are black
//     // these will dynamically be calculated and the pixel will be painted accordingly
//     let RED = 0, GREEN = 0, BLUE = 0;

//     // now we need to check if the ray we constructed above intersects with any of our spheres
//     for (const sphere of SPHERES) {

//       // both t1 and t2 are negative, intersection is behind the camera
//       if (t < 0)
//         continue;
//       if (t < closestT) {
//         closestT = t;
//         hitObject = sphere;
//       }

//       // now here are two possibilities:
//       // 1. the ray did not intersect with any sphere, in which case we paint this pixel black
//       // 2. the ray DID intersect with a sphere, in which case we paint this pixel the color of the sphere

//       // we comment this out for project 3, as we need to calculate lighting now
//       // RED = sphere.color.r;
//       // GREEN = sphere.color.g;
//       // BLUE = sphere.color.b;
//     }

//     // now if any of our rays did intersect with a sphere, we need to calculate lighting
//     // for the closest intersected sphere only???
//     // don't know why
//     if (hitObject) {

//       // here we need to add the ambient term ONCE to the final color,
//       // the rest (diffusion term and specular term) are calculated per light source
//       RED += ambient_term.r;
//       GREEN += ambient_term.g;
//       BLUE += ambient_term.b;

//       // now we iterate over our lights to calculate their contribution

//     }


//     // we comment the below part for project 2, as we only need color where a ray intersects a sphere, black otherwise

//     // here, as per our defined image plane corners (x1, x2, x3, x4),
//     // the x axis is in a range of [1, -1] (left to right)
//     // while the y axis is in a range of [0.75, -0.75] (top to bottom)
//     // and we need to use these values to build a gradient
//     // but to do that we need to convert them into a [0, 255] range first
//     //r = (point.x + 1) / 2 * 255;
//     //g = (point.y + 0.75) / 1.5 * 255;
//     //b = 128; // since we're not working with z yet, our coords won't work, so we just throw in a little splash of blue

//     // debug
//     //console.log(`Ray: Origin(${ray.origin.x}, ${ray.origin.y}, ${ray.origin.z}) Direction(${ray.direction.x}, ${ray.direction.y}, ${ray.direction.z})`)

//     // clamp color values
//     RED = Math.min(1, RED);
//     GREEN = Math.min(1, GREEN);
//     BLUE = Math.min(1, BLUE);

//     // convert to [0, 255] range and put the pixel in the image
//     image.putPixel(x, y, {
//       r: RED * 255,
//       g: GREEN * 255,
//       b: BLUE * 255,
//     });
//   }
// }

function renderScene() {

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const ray = generateRayForPixel(x, y);
      const color = traceRay(ray);

      const r = Math.min(1, Math.max(0, color.r));
      const g = Math.min(1, Math.max(0, color.g));
      const b = Math.min(1, Math.max(0, color.b));

      image.putPixel(x, y, {
        r: r * 255,
        g: g * 255,
        b: b * 255,
      });
    }
  }


  image.renderInto(document.querySelector('body'));
}

let isInForward = false;
let isInBackward = false;
let isInLeft = false;
let isInRight = false;

let isInJump = false;
let canJump = true;
let appliedImpulse = false;

const step = 0.25;

const FIXED_DT = 1 / 60;
let accumulator = 0;
let lastTime = performance.now();

let verticalVelocity = 0;
const JUMP_SPEED = 20;   // initial impulse
const GRAVITY = (JUMP_SPEED * -1) * 4;      // units / s²
const GROUND_Y = 0;

function frame(time) {
  let dt = (time - lastTime) / 1000;
  lastTime = time;

  // clamp dt so smoothing doesn't explode
  dt = Math.min(dt, 1 / 60);

  accumulator += dt;

  const { forward, right } = getCameraBasis();

  const moveSpeed = step;

  const flatForward = new Vec3(forward.x, 0, forward.z).normalize();
  const flatRight = new Vec3(right.x, 0, right.z).normalize();

  if (isInForward)
    CAMERA_TARGET = CAMERA_TARGET.add(flatForward.scale(moveSpeed));

  if (isInBackward)
    CAMERA_TARGET = CAMERA_TARGET.sub(flatForward.scale(moveSpeed));

  if (isInRight)
    CAMERA_TARGET = CAMERA_TARGET.add(flatRight.scale(moveSpeed));

  if (isInLeft)
    CAMERA_TARGET = CAMERA_TARGET.sub(flatRight.scale(moveSpeed));

  if (isInJump) {
    if (!appliedImpulse) {
      verticalVelocity = JUMP_SPEED;
      canJump = false;
      appliedImpulse = true;
    }
  }

  // simulate camera at 60 Hz
  while (accumulator >= FIXED_DT) {
    updateCamera(FIXED_DT);
    accumulator -= FIXED_DT;

    // gravity
    verticalVelocity += GRAVITY * FIXED_DT;

    // integrate position
    CAMERA.y += verticalVelocity * FIXED_DT;

    // ground collision
    if (CAMERA.y <= GROUND_Y) {
      CAMERA.y = GROUND_Y;
      verticalVelocity = 0;
      canJump = true;
      appliedImpulse = false;
    }

    if (isInForward || isInBackward || isInLeft || isInRight)
      FOOTSTEP_SOUND.play();
    else
      FOOTSTEP_SOUND.pause();
  }

  // expensive ray tracing render
  renderScene();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// bonus: keyboard interactivity
document.addEventListener('keydown', (event) => {
  switch (event.key) {
    case 'w': isInForward = true; break;
    case 's': isInBackward = true; break;
    case 'a': isInLeft = true; break;
    case 'd': isInRight = true; break;
    case ' ':
      if (!canJump) return;
      isInJump = true;
      break;
  }
});

// bonus: keyboard interactivity
document.addEventListener('keyup', (event) => {
  switch (event.key) {
    case 'w': isInForward = false; break;
    case 's': isInBackward = false; break;
    case 'a': isInLeft = false; break;
    case 'd': isInRight = false; break;
    case ' ': isInJump = false; break;
  }
});

function isPointerLocked() {
  return document.pointerLockElement === canvas;
}

document.addEventListener('mousemove', (e) => {
  if (!isPointerLocked()) return;

  const sensitivity = 0.002;

  yaw -= e.movementX * sensitivity;
  pitch -= (e.movementY * -1) * sensitivity;

  // clamp pitch to avoid flipping
  pitch = Math.max(
    -Math.PI / 2 + 0.01,
    Math.PI / 2 - 0.01,
    pitch
  );
});

canvas.addEventListener('click', () => {
  canvas.requestPointerLock();
});
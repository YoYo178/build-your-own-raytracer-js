const WIDTH = 320;
const HEIGHT = 180;

// const x1 = new Vec3(1, 0.5625, 0);
// const x2 = new Vec3(-1, 0.5625, 0);
// const x3 = new Vec3(1, -0.5625, 0);
// const x4 = new Vec3(-1, -0.5625, 0);

// bonus: keyboard interactivity
let CAMERA_TARGET = new Vec3(0, 0, -1);
const FOCAL_LENGTH = 1.0;

// WARNING: THIS WILL NO LONGER BE A CONSTANT IF KEYBOARD INTERACTIVITY IS PRESENT
const CAMERA = new Vec3(0, 0, -1);
const center = CAMERA.add(new Vec3(0, 0, FOCAL_LENGTH));

let yaw = 0;    // horizontal rotation
let pitch = 0;  // vertical rotation

const SPHERES = [

    new Sphere(
        new Vec3(2, 2, 1),
        1,
        new Color(255, 0, 0),
        new Material(
            new RGBComponent(50, 50, 50),  // ambient constant
            new RGBComponent(200, 0, 0),   // diffuse constant
            new RGBComponent(255, 255, 255), // specular constant
            50,                             // shininess,
            new RGBComponent(255, 255, 255) // reflectivity
        )
    ),

    new Sphere(
        new Vec3(-2, -2, 1),
        1,
        new Color(0, 255, 0),
        new Material(
            new RGBComponent(50, 50, 50),  // ambient constant
            new RGBComponent(0, 200, 0),   // diffuse constant
            new RGBComponent(255, 255, 255), // specular constant
            50,                             // shininess,
            new RGBComponent(255, 255, 255) // reflectivity
        )
    ),

    new Sphere(
        new Vec3(2, -2, 1),
        1,
        new Color(0, 0, 255),
        new Material(
            new RGBComponent(50, 50, 50),  // ambient constant
            new RGBComponent(0, 0, 200),   // diffuse constant
            new RGBComponent(255, 255, 255), // specular constant
            50,                             // shininess,
            new RGBComponent(255, 255, 255) // reflectivity
        )
    ),

    new Sphere(
        new Vec3(-2, 2, 1),
        1,
        new Color(255, 255, 0),
        new Material(
            new RGBComponent(50, 50, 50),  // ambient constant
            new RGBComponent(200, 200, 0),   // diffuse constant
            new RGBComponent(255, 255, 255), // specular constant
            50,                             // shininess,
            new RGBComponent(255, 255, 255) // reflectivity
        )
    ),

]

const LIGHTS = [
    new Light(
        new Vec3(-5, -4, -1),
        new RGBComponent(255, 255, 255), // diffuse intensity
        new RGBComponent(255, 255, 255)  // specular intensity
    ),
    new Light(
        new Vec3(10, 5, -1),
        new RGBComponent(255, 255, 255), // diffuse intensity
        new RGBComponent(255, 255, 255)  // specular intensity
    ),
]

const AMBIENT_LIGHT_INTENSITY = new RGBComponent(30, 30, 30);
const EPSILON = 0.0001;

function getCameraBasis() {
    const forward = new Vec3(
        Math.cos(pitch) * Math.sin(yaw),
        Math.sin(pitch),
        Math.cos(pitch) * Math.cos(yaw)
    ).normalize();

    const worldUp = new Vec3(0, 1, 0);

    const right = worldUp.cross(forward).normalize();
    const up    = forward.cross(right).normalize();

    return { forward, right, up };
}

function getImagePlaneCorners() {
  const aspect = WIDTH / HEIGHT;
  const halfHeight = 0.5625;
  const halfWidth = halfHeight * aspect;

  const { forward, right, up } = getCameraBasis();

  // image plane center moves with camera orientation
  const center = CAMERA.add(forward.scale(FOCAL_LENGTH));

  return {
    x1: center.add(right.scale( halfWidth)).add(up.scale( halfHeight)),
    x2: center.sub(right.scale( halfWidth)).add(up.scale( halfHeight)),
    x3: center.add(right.scale( halfWidth)).sub(up.scale( halfHeight)),
    x4: center.sub(right.scale( halfWidth)).sub(up.scale( halfHeight)),
  };
}

const FOOTSTEP_SOUND = new Audio('https://myinstants.com/media/sounds/valorant-footstep.mp3')
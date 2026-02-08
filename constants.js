const WIDTH = 640;
const HEIGHT = 360;

// const x1 = new Vec3(1, 0.5625, 0);
// const x2 = new Vec3(-1, 0.5625, 0);
// const x3 = new Vec3(1, -0.5625, 0);
// const x4 = new Vec3(-1, -0.5625, 0);

// WARNING: THIS WILL NO LONGER BE A CONSTANT IF KEYBOARD INTERACTIVITY IS PRESENT
const CAMERA = new Vec3(0, 0, -1);

// bonus: keyboard interactivity
const CAMERA_TARGET = new Vec3(0, 0, -1);
const FOCAL_LENGTH = 1.0;

const SPHERES = [

    new Sphere(
        new Vec3(0.6, 0.6, 1),
        0.23125,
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
        new Vec3(-0.6, -0.6, 1),
        0.23125,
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
        new Vec3(0.6, -0.6, 1),
        0.23125,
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
        new Vec3(-0.6, 0.6, 1),
        0.23125,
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

function getImagePlaneCorners() {
  const aspect = WIDTH / HEIGHT;
  const halfHeight = 0.5625;
  const halfWidth = halfHeight * aspect;

  const center = CAMERA.add(new Vec3(0, 0, FOCAL_LENGTH));

  return {
    x1: center.add(new Vec3( halfWidth,  halfHeight, 0)),
    x2: center.add(new Vec3(-halfWidth,  halfHeight, 0)),
    x3: center.add(new Vec3( halfWidth, -halfHeight, 0)),
    x4: center.add(new Vec3(-halfWidth, -halfHeight, 0)),
  };
}
const WIDTH = 1280;
const HEIGHT = 720;

const x1 = new Vec3(1, 0.5625, 0);
const x2 = new Vec3(-1, 0.5625, 0);
const x3 = new Vec3(1, -0.5625, 0);
const x4 = new Vec3(-1, -0.5625, 0);

const CAMERA = new Vec3(0, 0, -1);

const SPHERES = [

  new Sphere(
    new Vec3(0.6, 0.6, 1),
    0.23125,
    new Color(255, 0, 0),
    new Material(
      new RGBComponent(50, 50, 50),  // ambient constant
      new RGBComponent(200, 0, 0),   // diffuse constant
      new RGBComponent(255, 255, 255), // specular constant
      50                             // shininess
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
      50                             // shininess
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
      50                             // shininess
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
      50                             // shininess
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

const image = new Image(WIDTH, HEIGHT, document.getElementById('raytracer'));
document.image = image;

for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {

    let closestT = Infinity;
    let hitObject = null;

    // first we calculate the alpha and beta values, which is basically a value between
    // 0 and 1 that tells us how far we are across the screen in each axis
    // in simplified terms, if you multiply it by 100, it turns into a percentage
    const alpha = x / (WIDTH - 1);
    const beta = y / (HEIGHT - 1);

    // then we calculate the top and bottom points by interpolating
    // between the left and right points using alpha
    // finally we interpolate between the top and bottom points using beta
    // to get the final point on the screen
    // this is apparently called "Bilinear Interpolation"
    // i.e: interpolate horizontally twice, and vertically once
    const top = lerp3D(x1, x2, alpha);
    const bottom = lerp3D(x3, x4, alpha);

    // this is the exact pixel that is being rendered on the screen right now
    const point = lerp3D(top, bottom, beta);

    // lerp3D pretty much does this in the background:
    // const top = x1.scale(1 - alpha).add(x2.scale(alpha));
    // const bottom = x3.scale(1 - alpha).add(x4.scale(alpha));
    // const point = top.scale(1 - beta).add(bottom.scale(beta));

    // now we build a ray, which is basically a container with an origin and a direction
    const ray = new Ray(
      point, // the origin
      point.sub(CAMERA).normalize() // the direction, here it's TOWARDS the camera
    )

    // our initial color values are black
    // these will dynamically be calculated and the pixel will be painted accordingly
    let RED = 0, GREEN = 0, BLUE = 0;

    // now we need to check if the ray we constructed above intersects with any of our spheres
    for (const sphere of SPHERES) {
      const c_dash = ray.origin.sub(sphere.center);

      const a = ray.direction.length() ** 2;
      const b = 2 * c_dash.dot(ray.direction);
      const c = c_dash.length() ** 2 - sphere.radius ** 2;

      const discriminant = b ** 2 - 4 * a * c;

      // apparently if this is a negative number, then the ray did NOT in fact intersect with our sphere
      // tutorial explanation:
      // "The discriminant is negative. In that case, t cannot be a real number, so the ray does not intersect with the sphere"
      if (discriminant < 0)
        continue;

      // even if we reach here, the ray still may or may not have intersected with the sphere
      // to find that out, we will calculate the two possible intersection distances (t1 and t2)
      const t1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const t2 = (-b - Math.sqrt(discriminant)) / (2 * a);

      // here, we must pick the smallest positive t value
      // if both of the t values are negative, that means the intersection point is behind the camera,
      // but we only care about points in front of the camera so in case of negative t values,
      // we can just say the ray did not intersect with the sphere
      const t = Math.min(t1, t2);

      // both t1 and t2 are negative, intersection is behind the camera
      if (t < 0)
        continue;

      // apparently tracking the closest t value is important for rendering
      // don't know why
      if (t < closestT) {
        closestT = t;
        hitObject = sphere;
      }

      // now here are two possibilities:
      // 1. the ray did not intersect with any sphere, in which case we paint this pixel black
      // 2. the ray DID intersect with a sphere, in which case we paint this pixel the color of the sphere

      // we comment this out for project 3, as we need to calculate lighting now
      // RED = sphere.color.r;
      // GREEN = sphere.color.g;
      // BLUE = sphere.color.b;
    }

    // now if any of our rays did intersect with a sphere, we need to calculate lighting
    // for the closest intersected sphere only???
    // don't know why
    if (hitObject) {
      // we calculate the intersection point and the surface normal at that point
      const intersection_point = ray.origin.add(ray.direction.scale(closestT));
      const surface_normal = intersection_point.sub(hitObject.center).normalize();

      // this is the ambient term, not really sure what it means or how it contributes
      const ambient_term = new Color(
        hitObject.material.ambient_constant.r * AMBIENT_LIGHT_INTENSITY.r,
        hitObject.material.ambient_constant.g * AMBIENT_LIGHT_INTENSITY.g,
        hitObject.material.ambient_constant.b * AMBIENT_LIGHT_INTENSITY.b
      )

      // here we need to add the ambient term ONCE to the final color,
      // the rest (diffusion term and specular term) are calculated per light source
      RED += ambient_term.r;
      GREEN += ambient_term.g;
      BLUE += ambient_term.b;

      // now we iterate over our lights to calculate their contribution
      for (const light of LIGHTS) {
        // we calculate the light vector, which is basically a vector that points from the intersection point to the light source
        const light_vector = light.location.sub(intersection_point).normalize();

        const normal_dot_light = surface_normal.dot(light_vector);

        // apparently if this happens then that means the light is not illuminating what the camera sees
        if (normal_dot_light <= 0)
          continue;

        // now we calculate the diffuse term, again not sure what it means
        const diffuse_term = new Color(
          hitObject.material.diffuse_constant.r * light.diffuse_intensity.r * normal_dot_light,
          hitObject.material.diffuse_constant.g * light.diffuse_intensity.g * normal_dot_light,
          hitObject.material.diffuse_constant.b * light.diffuse_intensity.b * normal_dot_light
        )

        // now we calculate the specular term, once again, not sure what it means
        // first the reflectance vector and the view vector
        const reflectance_vector = surface_normal.scale(2 * normal_dot_light).sub(light_vector).normalize();
        const view_vector = CAMERA.sub(intersection_point).normalize();

        const specAngle = Math.max(view_vector.dot(reflectance_vector), 0);

        const specular_component = new Color(
          hitObject.material.specular_constant.r * light.specular_intensity.r * Math.pow(specAngle, hitObject.material.shininess),
          hitObject.material.specular_constant.g * light.specular_intensity.g * Math.pow(specAngle, hitObject.material.shininess),
          hitObject.material.specular_constant.b * light.specular_intensity.b * Math.pow(specAngle, hitObject.material.shininess)
        )

        // my brain stopped collaborating from this point on (project 4, project 3 in fact, kind of) but yeah
        // this is for shadows
        let inShadow = false;

        const shadow_origin = intersection_point.add(surface_normal.scale(EPSILON));
        const light_direction = light.location.sub(shadow_origin);
        const light_distance = light_direction.length();
        const shadow_ray = new Ray(
          shadow_origin,
          light_direction.normalize()
        );

        for (const sphere of SPHERES) {
          if (sphere === hitObject)
            continue;

          const c_dash = shadow_ray.origin.sub(sphere.center);

          const a = shadow_ray.direction.dot(shadow_ray.direction);
          const b = 2 * c_dash.dot(shadow_ray.direction);
          const c = c_dash.dot(c_dash) - sphere.radius ** 2;

          const discriminant = b ** 2 - 4 * a * c;

          if (discriminant < 0)
            continue;

          const t1 = (-b + Math.sqrt(discriminant)) / (2 * a);
          const t2 = (-b - Math.sqrt(discriminant)) / (2 * a);

          if ((t1 > 0 && t1 < light_distance) || (t2 > 0 && t2 < light_distance)) {
            inShadow = true;
            break;
          }
        }

        if (inShadow)
          continue;

        // here we add the diffuse and specular components to the final color
        RED += diffuse_term.r + specular_component.r;
        GREEN += diffuse_term.g + specular_component.g;
        BLUE += diffuse_term.b + specular_component.b;
      }
    }


    // we comment the below part for project 2, as we only need color where a ray intersects a sphere, black otherwise

    // here, as per our defined image plane corners (x1, x2, x3, x4),
    // the x axis is in a range of [1, -1] (left to right)
    // while the y axis is in a range of [0.75, -0.75] (top to bottom)
    // and we need to use these values to build a gradient
    // but to do that we need to convert them into a [0, 255] range first
    //r = (point.x + 1) / 2 * 255;
    //g = (point.y + 0.75) / 1.5 * 255;
    //b = 128; // since we're not working with z yet, our coords won't work, so we just throw in a little splash of blue

    // debug
    //console.log(`Ray: Origin(${ray.origin.x}, ${ray.origin.y}, ${ray.origin.z}) Direction(${ray.direction.x}, ${ray.direction.y}, ${ray.direction.z})`)

    // clamp color values
    RED = Math.min(1, RED);
    GREEN = Math.min(1, GREEN);
    BLUE = Math.min(1, BLUE);

    // convert to [0, 255] range and put the pixel in the image
    image.putPixel(x, y, {
      r: RED * 255,
      g: GREEN * 255,
      b: BLUE * 255,
    });
  }
}

image.renderInto(document.querySelector('body'));
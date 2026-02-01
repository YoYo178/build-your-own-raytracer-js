const WIDTH = 256;
const HEIGHT = 192;

const x1 = new Vec3(1, 0.75, 0);
const x2 = new Vec3(-1, 0.75, 0);
const x3 = new Vec3(1, -0.75, 0);
const x4 = new Vec3(-1, -0.75, 0);

const CAMERA = new Vec3(0, 0, -1);

const SPHERES = [

  new Sphere(
    new Vec3(0.6, 0.6, 1),
    0.5,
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
    0.5,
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
    0.5,
    new Color(0, 0, 255),
    new Material(
      new RGBComponent(50, 50, 50),  // ambient constant
      new RGBComponent(0, 0, 200),   // diffuse constant
      new RGBComponent(255, 255, 255), // specular constant
      50                             // shininess
    )
  ),

]

const slider_x = document.createElement('input');
slider_x.type = 'range';
slider_x.min = -5;
slider_x.max = 5;
slider_x.step = 0.1;
slider_x.value = 0;
document.body.appendChild(slider_x);

const slider_y = document.createElement('input');
slider_y.type = 'range';
slider_y.min = -5;
slider_y.max = 5;
slider_y.step = 0.1;
slider_y.value = 0;
document.body.appendChild(slider_y);

const slider_z = document.createElement('input');
slider_z.type = 'range';
slider_z.min = -5;
slider_z.max = 5;
slider_z.step = 0.1;
slider_z.value = 0;
document.body.appendChild(slider_z);

const slider_radius = document.createElement('input');
slider_radius.type = 'range';
slider_radius.min = -5;
slider_radius.max = 5;
slider_radius.step = 0.1;
slider_radius.value = 0;
document.body.appendChild(slider_radius);

const slider_shiny = document.createElement('input');
slider_shiny.type = 'range';
slider_shiny.min = 1;
slider_shiny.max = 1000;
slider_shiny.step = 1;
slider_shiny.value = 1;
document.body.appendChild(slider_shiny);

const LIGHTS = [
  new Light(new Vec3(0, 0, -1), 1.0, 1.0),
]

const AMBIENT_LIGHT_INTENSITY = new RGBComponent(30, 30, 30);

const image = new Image(WIDTH, HEIGHT);
document.image = image;

const renderScene = () => {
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
        CAMERA, // the origin
        point.sub(CAMERA).normalize() // the direction, here it's TOWARDS the camera
      )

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
            hitObject.material.diffuse_constant.r * light.diffuse_intensity * normal_dot_light,
            hitObject.material.diffuse_constant.g * light.diffuse_intensity * normal_dot_light,
            hitObject.material.diffuse_constant.b * light.diffuse_intensity * normal_dot_light
          )

          // now we calculate the specular term, once again, not sure what it means
          // first the reflectance vector and the view vector
          const reflectance_vector = surface_normal.scale(2 * normal_dot_light)
            .sub(light_vector)
            .normalize();
          const view_vector = CAMERA.sub(intersection_point).normalize();

          const specAngle = Math.max(view_vector.dot(reflectance_vector), 0);

          const specular_component = new Color(
            hitObject.material.specular_constant.r * light.specular_intensity * Math.pow(specAngle, hitObject.material.shininess),
            hitObject.material.specular_constant.g * light.specular_intensity * Math.pow(specAngle, hitObject.material.shininess),
            hitObject.material.specular_constant.b * light.specular_intensity * Math.pow(specAngle, hitObject.material.shininess)
          )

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

      RED = Math.min(1, RED);
      GREEN = Math.min(1, GREEN);
      BLUE = Math.min(1, BLUE);

      image.putPixel(x, y, {
        r: RED * 255,
        g: GREEN * 255,
        b: BLUE * 255,
      });
    }
  }

  image.renderInto(document.querySelector('body'));
}

renderScene();

slider_x.addEventListener('input', () => {
  SPHERES[0].center.x = parseFloat(slider_x.value) * -1;
  renderScene();
});

slider_y.addEventListener('input', () => {
  SPHERES[0].center.y = parseFloat(slider_y.value) * -1;
  renderScene();
});

slider_z.addEventListener('input', () => {
  SPHERES[0].center.z = parseFloat(slider_z.value) * -1;
  renderScene();
});

slider_radius.addEventListener('input', () => {
  SPHERES[0].radius = parseFloat(slider_radius.value);
  renderScene();
});

slider_shiny.addEventListener('input', () => {
  const shinyValue = parseInt(slider_shiny.value);
  for (const sphere of SPHERES) {
    sphere.material.shininess = shinyValue;
  }
  renderScene();
});
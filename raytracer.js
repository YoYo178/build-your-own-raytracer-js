const WIDTH = 256;
const HEIGHT = 192;

const x1 = new Vec3(1, 0.75, 0);
const x2 = new Vec3(-1, 0.75, 0);
const x3 = new Vec3(1, -0.75, 0);
const x4 = new Vec3(-1, -0.75, 0);

const CAMERA = new Vec3(0, 0, -1);

const image = new Image(WIDTH, HEIGHT);
document.image = image;

for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {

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
      point.sub(CAMERA) // the direction, here it's TOWARDS the camera
    )

    // here, as per our defined image plane corners (x1, x2, x3, x4),
    // the x axis is in a range of [1, -1] (left to right)
    // while the y axis is in a range of [0.75, -0.75] (top to bottom)
    // and we need to use these values to build a gradient
    // but to do that we need to convert them into a [0, 255] range first
    const r = (point.x + 1) / 2 * 255;
    const g = (point.y + 0.75) / 1.5 * 255;
    const b = 128; // since we're not working with z yet, our coords won't work, so we just throw in a little splash of blue

    // debug
    //console.log(`Ray: Origin(${ray.origin.x}, ${ray.origin.y}, ${ray.origin.z}) Direction(${ray.direction.x}, ${ray.direction.y}, ${ray.direction.z})`)

    image.putPixel(x, y, {
      r,
      g,
      b
    });
  }
}

image.renderInto(document.querySelector('body'));

function generateRayForPixel(x, y) {
    // first we calculate the alpha and beta values, which is basically a value between
    // 0 and 1 that tells us how far we are across the screen in each axis
    // in simplified terms, if you multiply it by 100, it turns into a percentage
    const alpha = x / (WIDTH - 1);
    const beta = y / (HEIGHT - 1);

    // bonus: keyboard interactivity
    const { x1, x2, x3, x4 } = getImagePlaneCorners();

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
    return new Ray(
        CAMERA, // the origin
        point.sub(CAMERA).normalize() // the direction, here it's TOWARDS the camera
    )
}

function checkIntersection(ray, object) {
    const c_dash = ray.origin.sub(object.center);

    const a = ray.direction.length() ** 2;
    const b = 2 * c_dash.dot(ray.direction);
    const c = c_dash.length() ** 2 - object.radius ** 2;

    const discriminant = b ** 2 - 4 * a * c;

    // apparently if this is a negative number, then the ray did NOT in fact intersect with our sphere
    // tutorial explanation:
    // "The discriminant is negative. In that case, t cannot be a real number, so the ray does not intersect with the sphere"
    if (discriminant < 0)
        return null;

    const discriminantRoot = Math.sqrt(discriminant);

    // even if we reach here, the ray still may or may not have intersected with the sphere
    // to find that out, we will calculate the two possible intersection distances (t1 and t2)
    const t1 = (-b + discriminantRoot) / (2 * a);
    const t2 = (-b - discriminantRoot) / (2 * a);

    // here, we must pick the smallest positive t value
    // if both of the t values are negative, that means the intersection point is behind the camera,
    // but we only care about points in front of the camera so in case of negative t values,
    // we can just say the ray did not intersect with the sphere
    const t = Math.min(t1, t2);

    // both t1 and t2 are negative, intersection is behind the camera
    if (t < 0)
        return null;

    return t;
}

const findClosestIntersection = (ray, objects) => {
    // apparently tracking the closest t value is important for rendering
    // don't know why
    let closestT = Infinity;
    let hitObject = null;

    for (const obj of objects) {
        const t = checkIntersection(ray, obj);
        if (t !== null && t < closestT) {
            closestT = t;
            hitObject = obj;
        }
    }

    if (!hitObject)
        return null;

    // we calculate the intersection point and the surface normal at this point
    const point = ray.origin.add(ray.direction.scale(closestT));
    const normal = point.sub(hitObject.center).normalize();

    return {
        object: hitObject,
        t: closestT,
        point,
        normal
    }
}

function isInShadow(point, normal, light, objects, hitObject) {
    const origin = point.add(normal.scale(EPSILON));
    const direction = light.location.sub(origin);
    const distance = direction.length();

    const ray = new Ray(origin, direction.normalize());

    for (const obj of objects) {
        if (obj === hitObject)
            continue;

        const t = checkIntersection(ray, obj);

        if (t !== null && t < distance)
            return true;
    }

    return false;
}

function computeLighting(hit) {
    let color = new Color(0, 0, 0);

    // this is the ambient term, not really sure what it means or how it contributes
    color.r += hit.object.material.ambient_constant.r * AMBIENT_LIGHT_INTENSITY.r;
    color.g += hit.object.material.ambient_constant.g * AMBIENT_LIGHT_INTENSITY.g;
    color.b += hit.object.material.ambient_constant.b * AMBIENT_LIGHT_INTENSITY.b;

    // now we iterate over our lights to calculate their contribution
    for (const light of LIGHTS) {
        // my brain stopped collaborating from this point on (project 4, project 3 in fact, kind of) but yeah
        // this is for shadows
        if (isInShadow(hit.point, hit.normal, light, SPHERES, hit.object))
            continue;

        // we calculate the light vector, which is basically a vector that points from the intersection point to the light source
        const light_vector = light.location.sub(hit.point).normalize();
        const normal_dot_light = hit.normal.dot(light_vector);

        // apparently if this happens then that means the light is not illuminating what the camera sees
        if (normal_dot_light <= 0)
            continue;

        // now we calculate the diffuse term, again not sure what it means
        color.r += hit.object.material.diffuse_constant.r * light.diffuse_intensity.r * normal_dot_light;
        color.g += hit.object.material.diffuse_constant.g * light.diffuse_intensity.g * normal_dot_light;
        color.b += hit.object.material.diffuse_constant.b * light.diffuse_intensity.b * normal_dot_light;

        // now we calculate the specular term, once again, not sure what it means
        // first the reflectance vector and the view vector
        const reflectance_vector = hit.normal.scale(2 * normal_dot_light).sub(light_vector).normalize();
        const view_vector = CAMERA.sub(hit.point).normalize();

        const specAngle = Math.max(view_vector.dot(reflectance_vector), 0);

        color.r += hit.object.material.specular_constant.r * light.specular_intensity.r * Math.pow(specAngle, hit.object.material.shininess);
        color.g += hit.object.material.specular_constant.g * light.specular_intensity.g * Math.pow(specAngle, hit.object.material.shininess);
        color.b += hit.object.material.specular_constant.b * light.specular_intensity.b * Math.pow(specAngle, hit.object.material.shininess);
    }

    return color;
}

function traceRay(ray, depth = 0) {
    if (depth > 3)
        return new Color(0, 0, 0);

    const hit = findClosestIntersection(ray, SPHERES);
    if (!hit)
        return new Color(0, 0, 0);

    let color = computeLighting(hit);

    const objectReflectivity = hit.object.material.reflectivity;
    if (objectReflectivity.r > 0 || objectReflectivity.g > 0 || objectReflectivity.b > 0) {
        const reversedRay = ray.direction.scale(-1).normalize();
        const reflectance_vector = hit.normal.scale(2 * hit.normal.dot(reversedRay)).sub(reversedRay).normalize();

        const reflected_ray = new Ray(
            hit.point.add(hit.normal.scale(EPSILON)), // avoid self-hit
            reflectance_vector
        )

        const reflection_color = traceRay(reflected_ray, depth + 1);

        color.r += reflection_color.r * objectReflectivity.r;
        color.g += reflection_color.g * objectReflectivity.g;
        color.b += reflection_color.b * objectReflectivity.b;
    }

    return color;
}
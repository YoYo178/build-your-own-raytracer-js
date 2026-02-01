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
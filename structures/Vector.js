class Vec3 {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    add(v) {
        return new Vec3(
            this.x + v.x,
            this.y + v.y,
            this.z + v.z
        );
    }

    sub(v) {
        return new Vec3(
            this.x - v.x,
            this.y - v.y,
            this.z - v.z
        );
    }

    scale(s) {
        return new Vec3(
            this.x * s,
            this.y * s,
            this.z * s
        );
    }

    divide(s) {
        return new Vec3(
            this.x / s,
            this.y / s,
            this.z / s
        );
    }

    length() {
        return Math.sqrt(
            this.x ** 2 + this.y ** 2 + this.z ** 2
        )
    }

    normalize() {
        return this.divide(this.length());
    }

    dot(v) {
        return (this.x * v.x) + (this.y * v.y) + (this.z * v.z);
    }

    cross(v) {
        return new Vec3(
            this.y * v.z - this.z * v.y,
            this.z * v.x - this.x * v.z,
            this.x * v.y - this.y * v.x
        );
    }
}
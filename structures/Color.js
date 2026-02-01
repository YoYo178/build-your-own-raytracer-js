class Color {
    constructor(r, g, b) {
        this.r = r;
        this.g = g;
        this.b = b;
    }
}

// actually the same thing as Color, except we remap the given rgb values to [0, 1]
class RGBComponent {
    constructor(r, g, b) {
        this.r = r / 255;
        this.g = g / 255;
        this.b = b / 255;
    }
}
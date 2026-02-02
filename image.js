class Image {
  constructor(w, h, canvas = null) {
    this.w = w;
    this.h = h;

    this.canvas = this._createCanvas(canvas);
    this.hasExistingCanvas = !!canvas;
  }

  _createCanvas(existingCanvas) {
    const canvas = existingCanvas || document.createElement('canvas');
    canvas.setAttribute('width', this.w);
    canvas.setAttribute('height', this.h);

    const context = canvas.getContext('2d');
    const imageData = context.getImageData(0, 0, this.w, this.h);
    const pixels = imageData.data;

    return {
      canvas,
      context,
      imageData,
      pixels
    };
  }

  putPixel(x, y, color) {
    const offset = (y * this.w + x) * 4;
    this.canvas.pixels[offset    ] = color.r | 0;
    this.canvas.pixels[offset + 1] = color.g | 0;
    this.canvas.pixels[offset + 2] = color.b | 0;
    this.canvas.pixels[offset + 3] = 255;
  }

  renderInto(elem) {
    this
      .canvas
      .context
      .putImageData(
        this.canvas.imageData,
        0,
        0
      );

    if (!this.hasExistingCanvas) {
      elem.appendChild(this.canvas.canvas);
    }
  }
}

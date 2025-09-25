if (typeof globalThis.File === 'undefined') {
  class File extends Blob {
    constructor(fileBits, fileName, options = {}) {
      super(fileBits, options);
      this.name = String(fileName);
      this.lastModified =
        typeof options.lastModified === 'number' ? options.lastModified : Date.now();
    }
  }

  globalThis.File = File;
}

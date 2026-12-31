// core/download.js: hands a finished file to the person's device.

window.Download = {
  // Names typed into the form end up in file names, so drop what file systems refuse
  safeName(name) {
    return name.replace(/[\\/:*?"<>|\s]+/g, '_').replace(/_+/g, '_');
  },

  async save(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },
};

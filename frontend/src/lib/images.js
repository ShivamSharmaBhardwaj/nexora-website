export async function openImage(file) {
  try { return await createImageBitmap(file); } catch { throw new Error(`${file.name} could not be opened as an image.${/heic|heif/i.test(file.name + file.type) ? ' iPhone HEIC photos need to be saved as JPG first.' : ''}`); }
}
export function drawImage(bitmap, w, h, white = true) {
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const g = c.getContext('2d');
  if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
  g.imageSmoothingQuality = 'high';
  let src = bitmap; let sw = bitmap.width; let sh = bitmap.height;
  while (sw > c.width * 2 && sh > c.height * 2) { // halving in steps keeps small photos sharp
    const t = Object.assign(document.createElement('canvas'), { width: Math.ceil(sw / 2), height: Math.ceil(sh / 2) });
    t.getContext('2d').drawImage(src, 0, 0, sw, sh, 0, 0, t.width, t.height); src = t; sw = t.width; sh = t.height;
  }
  g.drawImage(src, 0, 0, sw, sh, 0, 0, c.width, c.height);
  return c;
}

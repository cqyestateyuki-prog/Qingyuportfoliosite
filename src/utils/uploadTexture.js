/**
 * 把一张大图分条传进显卡,每帧一条,页面不会顿一下。
 * 一次传 4096×4096 要两百多毫秒,正好会卡到同一屏的动画。
 * 传完返回 true;中途 isDead() 为真就停下返回 false。
 */
const frame = () => new Promise((done) => {
  const timer = setTimeout(done, 100); // 标签页在后台时没有 rAF,也要能传完
  requestAnimationFrame(() => { clearTimeout(timer); done(); });
});

export async function uploadTexture(gl, texture, src, isDead, rows = 256) {
  const file = await fetch(src);
  if (!file.ok) throw new Error(`${file.status} ${src}`);
  const image = await createImageBitmap(await file.blob());
  const { width, height } = image;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (let y = 0; y < height; y += rows) {
    const strip = await createImageBitmap(image, 0, y, width, Math.min(rows, height - y));
    await frame();
    if (isDead()) { strip.close(); image.close(); return false; }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, strip);
    strip.close();
  }
  image.close();
  await frame();
  if (isDead()) return false;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return true;
}

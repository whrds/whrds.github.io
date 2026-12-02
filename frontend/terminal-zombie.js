// Render the profile artwork on a small pixel grid using the colors of the original.
const palette = [
  [35, 24, 22], [49, 43, 48], [70, 65, 68], [100, 98, 104],
  [74, 45, 35], [106, 67, 49], [145, 100, 74], [202, 158, 112],
  [66, 89, 76], [87, 124, 94], [115, 161, 114], [157, 194, 132],
  [196, 228, 159], [226, 227, 192], [193, 118, 100], [247, 219, 170]
];

let cachedFrame;

export function terminalZombie(lang) {
  const figure = document.createElement('figure');
  figure.className = 'terminal-zombie';
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  canvas.setAttribute('role', 'img');
  const label = lang === 'ko' ? '노트북 뒤에서 손을 흔드는 ZZoMb1E의 도트 초상' : 'Pixel portrait of ZZoMb1E waving behind a laptop';
  canvas.setAttribute('aria-label', label);
  const caption = document.createElement('figcaption');
  caption.textContent = 'ZZoMb1E';
  figure.append(canvas, caption);
  if (cachedFrame) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.putImageData(cachedFrame, 0, 0);
      return figure;
    }
  }

  const sprite = new Image();
  sprite.alt = label;
  sprite.onload = () => {
    if (!figure.isConnected) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.replaceWith(sprite);
      return;
    }
    if (cachedFrame) {
      ctx.putImageData(cachedFrame, 0, 0);
      return;
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = frame.data;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 100) {
        pixels[i + 3] = 0;
        continue;
      }
      let nearest = palette[0], distance = Infinity;
      for (const color of palette) {
        const diff = (pixels[i] - color[0]) ** 2 + (pixels[i + 1] - color[1]) ** 2 + (pixels[i + 2] - color[2]) ** 2;
        if (diff < distance) { nearest = color; distance = diff; }
      }
      pixels.set(nearest, i);
      pixels[i + 3] = 255;
    }
    ctx.putImageData(frame, 0, 0);
    cachedFrame = frame;
  };
  sprite.onerror = () => {
    canvas.remove();
    caption.textContent = lang === 'ko' ? '좀비 아이콘을 불러올 수 없습니다.' : 'Could not load the zombie icon.';
  };
  sprite.src = '/assets/zzombie-mascot-v1.webp';
  return figure;
}

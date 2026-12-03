// A known-image lens: only the aligned backdrop is displaced; the content is a separate layer.
const NS = 'http://www.w3.org/2000/svg';
const PAD = 26;
let nextId = 0;
const maps = new Map();

export function lensVector(x, y, width, height, radius, band = 24) {
  const dx = x - width / 2, dy = y - height / 2;
  const qx = Math.abs(dx) - (width / 2 - radius);
  const qy = Math.abs(dy) - (height / 2 - radius);
  const outsideX = Math.max(qx, 0), outsideY = Math.max(qy, 0);
  const distance = Math.hypot(outsideX, outsideY) + Math.min(Math.max(qx, qy), 0) - radius;
  const depth = -distance;
  if (depth < 0 || depth >= band) return [0, 0];
  let nx, ny;
  if (outsideX || outsideY) {
    const length = Math.hypot(outsideX, outsideY) || 1;
    nx = outsideX / length * Math.sign(dx);
    ny = outsideY / length * Math.sign(dy);
  } else {
    nx = qx > qy ? Math.sign(dx) : 0;
    ny = qx > qy ? 0 : Math.sign(dy);
  }
  const strength = Math.pow(Math.cos(depth / band * Math.PI / 2), 2) * 0.94;
  return [nx * strength, ny * strength];
}

function displacementMap(width, height, radius) {
  const key = [width, height, radius].join(':');
  if (maps.has(key)) return maps.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width + PAD * 2;
  canvas.height = height + PAD * 2;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  const pixels = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const [vx, vy] = lensVector(x - PAD, y - PAD, width, height, radius);
      const i = (y * canvas.width + x) * 4;
      pixels.data[i] = Math.round(127.5 + vx * 127.5);
      pixels.data[i + 1] = Math.round(127.5 + vy * 127.5);
      pixels.data[i + 2] = 128;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const result = canvas.toDataURL('image/png');
  if (maps.size > 8) maps.delete(maps.keys().next().value);
  maps.set(key, result);
  return result;
}

export class OpticalGlass {
  constructor(surface, hero, source) {
    this.surface = surface; this.hero = hero; this.source = source;
    this.layer = surface.querySelector('.optical-backdrop');
    this.image = surface.querySelector('.optical-image');
    this.scrim = surface.querySelector('.optical-scrim');
    this.frame = 0;
    this.signature = '';
    if (!window.SVGFEDisplacementMapElement) {
      this.fallback(); return;
    }
    try {
      const svg = document.createElementNS(NS, 'svg');
      svg.classList.add('optical-definitions');
      svg.setAttribute('aria-hidden', 'true');
      const defs = document.createElementNS(NS, 'defs');
      this.filter = document.createElementNS(NS, 'filter');
      this.filter.id = 'realnet-lens-' + (++nextId);
      this.filter.setAttribute('filterUnits', 'userSpaceOnUse');
      this.filter.setAttribute('color-interpolation-filters', 'sRGB');
      this.map = document.createElementNS(NS, 'feImage');
      this.map.setAttribute('result', 'lensMap');
      this.map.setAttribute('preserveAspectRatio', 'none');
      this.displace = document.createElementNS(NS, 'feDisplacementMap');
      this.displace.setAttribute('in', 'SourceGraphic');
      this.displace.setAttribute('in2', 'lensMap');
      this.displace.setAttribute('scale', '28');
      this.displace.setAttribute('xChannelSelector', 'R');
      this.displace.setAttribute('yChannelSelector', 'G');
      this.filter.append(this.map, this.displace);
      defs.append(this.filter); svg.append(defs); surface.append(svg);
      this.svg = svg;
      this.layer.style.filter = 'url(#' + this.filter.id + ')';
      this.queue = () => { if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.update(); }); };
      this.observer = new ResizeObserver(this.queue);
      this.observer.observe(hero); this.observer.observe(surface);
      source.addEventListener('load', this.queue);
      this.queue();
      source.decode().then(() => this.animateAlignment(1700)).catch(() => this.fallback());
      surface.dataset.glassMode = 'displacement';
    } catch { this.fallback(); }
  }
  update() {
    if (!this.source.naturalWidth || !this.layer || !this.filter || this.surface.classList.contains('optical-fallback')) return;
    const heroBox = this.hero.getBoundingClientRect();
    const card = this.surface.getBoundingClientRect();
    const imageBox = this.source.getBoundingClientRect();
    const style = getComputedStyle(this.source);
    const position = style.objectPosition.split(' ');
    const px = parseFloat(position[0]) / 100 || 0.5;
    const py = parseFloat(position[1] || '50%') / 100 || 0.5;
    const scale = Math.max(imageBox.width / this.source.naturalWidth, imageBox.height / this.source.naturalHeight);
    const width = this.source.naturalWidth * scale;
    const height = this.source.naturalHeight * scale;
    const originX = imageBox.left + (imageBox.width - width) * px;
    const originY = imageBox.top + (imageBox.height - height) * py;
    const src = this.source.currentSrc || this.source.src;
    if (this.image.src !== src) {
      this.image.style.visibility = 'hidden';
      this.image.src = src;
      this.image.decode().then(() => {
        if (this.image.src !== src) return;
        this.update();
        this.image.style.visibility = 'visible';
      }).catch(() => { if (this.image.src === src) this.fallback(); });
    }
    Object.assign(this.image.style, { width: this.source.naturalWidth + 'px', height: this.source.naturalHeight + 'px', transform: 'translate3d(' + (originX - card.left + PAD) + 'px,' + (originY - card.top + PAD) + 'px,0) scale(' + scale + ')' });
    Object.assign(this.scrim.style, { width: heroBox.width + 'px', height: heroBox.height + 'px', transform: 'translate3d(' + (heroBox.left - card.left + PAD) + 'px,' + (heroBox.top - card.top + PAD) + 'px,0)' });
    const w = Math.round(card.width), h = Math.round(card.height);
    const radius = Math.min(parseFloat(getComputedStyle(this.surface).borderTopLeftRadius), w / 2, h / 2);
    const signature = [w, h, radius].join(':');
    if (this.signature !== signature) {
      this.signature = signature;
      const wholeW = w + PAD * 2, wholeH = h + PAD * 2;
      this.filter.setAttribute('x', '0'); this.filter.setAttribute('y', '0');
      this.filter.setAttribute('width', String(wholeW)); this.filter.setAttribute('height', String(wholeH));
      this.map.setAttribute('x', '0'); this.map.setAttribute('y', '0');
      this.map.setAttribute('width', String(wholeW)); this.map.setAttribute('height', String(wholeH));
      this.map.setAttribute('href', displacementMap(w, h, radius));
    }
  }
  animateAlignment(duration) {
    const start = performance.now();
    const tick = now => {
      this.update();
      if (now - start < duration) this.alignmentFrame = requestAnimationFrame(tick);
    };
    this.alignmentFrame = requestAnimationFrame(tick);
  }
  fallback() {
    this.surface.classList.add('optical-fallback');
    this.surface.dataset.glassMode = 'tinted-fallback';
    if (this.layer) this.layer.style.filter = 'none';
    this.observer?.disconnect();
  }
  destroy() {
    this.observer?.disconnect();
    this.source.removeEventListener('load', this.queue);
    cancelAnimationFrame(this.frame); cancelAnimationFrame(this.alignmentFrame);
    this.svg?.remove();
  }
}


(() => {
  const host = document.getElementById('flex');
  const photos = window.PHOTOS || [];
  if (!host || !photos.length) return;

  const probe = document.createElement('canvas');
  if (probe.getContext('webgl2')) return;

  host.replaceChildren();
  host.classList.add('flex-carousel--fallback');
  host.setAttribute('aria-label', 'Карусель фотографий');

  const image = document.createElement('img');
  image.className = 'flex-carousel__fallback-image';
  image.alt = '';
  image.draggable = false;
  image.style.cssText = 'display:block;width:min(78vw,420px);height:360px;max-height:70%;object-fit:contain;margin:auto;border-radius:12px';

  const controls = document.createElement('div');
  controls.style.cssText = 'position:absolute;inset:auto 0 18px;display:flex;justify-content:center;align-items:center;gap:18px';
  const makeButton = (label, text) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.style.cssText = 'min-width:44px;min-height:44px;border:1px solid #f2709c;border-radius:50%;background:#151015;color:#fff;font-size:22px;cursor:pointer';
    return button;
  };
  const previous = makeButton('Предыдущее фото', '‹');
  const next = makeButton('Следующее фото', '›');
  const count = document.getElementById('num');
  let index = 0;
  const show = () => {
    image.src = new URL(photos[index], document.baseURI).href;
    if (count) count.textContent = `${index + 1} / ${photos.length}`;
  };
  previous.addEventListener('click', () => { index = (index - 1 + photos.length) % photos.length; show(); });
  next.addEventListener('click', () => { index = (index + 1) % photos.length; show(); });
  host.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') previous.click();
    if (event.key === 'ArrowRight') next.click();
  });
  controls.append(previous, next);
  host.append(image, controls);
  show();
})();
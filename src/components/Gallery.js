import { WEDDING_DATA } from '../data/weddingData.js';
import { initHolographicTilt } from './HolographicTilt.js';

export function initGallery() {
  const grid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('gallery-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!grid) return;

  const photos = WEDDING_DATA.galleryPhotos;
  let activeIndex = 0;

  grid.innerHTML = photos
    .map(
      (photo, idx) => `
      <button
        type="button"
        class="gallery-card holo-tilt reveal-up ${photo.aspect === 'portrait' ? 'is-portrait' : ''}"
        data-photo-index="${idx}"
        data-tilt-intensity="7"
        aria-label="Open photograph: ${photo.title}"
      >
        <div class="holo-foil-sheen" aria-hidden="true"></div>
        <div class="gallery-thumb-wrap">
          <img src="${photo.src}" alt="${photo.title} — ${photo.caption}" loading="lazy" />
        </div>
        <div class="gallery-card-caption">
          <h3>${photo.title}</h3>
          <p>${photo.caption}</p>
        </div>
      </button>
    `
    )
    .join('');

  initHolographicTilt();

  function showPhoto(index) {
    activeIndex = (index + photos.length) % photos.length;
    const item = photos[activeIndex];
    if (lbImg) {
      lbImg.src = item.src;
      lbImg.alt = `${item.title} — ${item.caption}`;
    }
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbCaption) lbCaption.textContent = item.caption;
  }

  function openLightbox(index) {
    showPhoto(index);
    if (lightbox) {
      lightbox.hidden = false;
      closeBtn?.focus();
    }
  }

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  grid.querySelectorAll('.gallery-card').forEach((card) => {
    card.addEventListener('click', () => {
      openLightbox(Number(card.dataset.photoIndex));
    });
  });

  closeBtn?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => showPhoto(activeIndex - 1));
  nextBtn?.addEventListener('click', () => showPhoto(activeIndex + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(activeIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(activeIndex + 1);
  });
}

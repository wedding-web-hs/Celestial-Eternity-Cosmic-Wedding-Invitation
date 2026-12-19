import { WEDDING_DATA } from '../data/weddingData.js';

export function renderStoryTimeline() {
  const container = document.getElementById('story-timeline');
  if (!container) return;

  container.innerHTML = WEDDING_DATA.storyMilestones
    .map(
      (item) => `
      <article class="glass-card story-card holo-tilt reveal-up" data-tilt-intensity="6">
        <div class="holo-foil-sheen" aria-hidden="true"></div>
        <span class="story-node-dot" aria-hidden="true"></span>
        <div class="story-meta-row">
          <span class="story-era">${item.era}</span>
          <span class="story-constellation-tag">${item.constellationLabel}</span>
        </div>
        <h3>${item.title}</h3>
        <p class="story-location">${item.location}</p>
        <p class="story-summary">${item.summary}</p>
        <p class="story-detail">${item.detail}</p>
      </article>
    `
    )
    .join('');
}

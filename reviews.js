function renderHistogram(container, items) {
  const counts = [0,0,0,0,0];
  items.forEach(r => counts[r.rating-1]++);
  const total = items.length || 1;
  container.innerHTML = '';
  for (let i = 5; i >= 1; i--) {
    const row = document.createElement('div'); row.className = 'row';
    const label = document.createElement('span'); label.textContent = i;
    const bar = document.createElement('div'); bar.className = 'bar';
    const fill = document.createElement('span'); fill.style.width = `${Math.round((counts[i-1]/total)*100)}%`; bar.appendChild(fill);
    const count = document.createElement('span'); count.textContent = counts[i-1];
    row.append(label, bar, count); container.appendChild(row);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const reviewForm = document.getElementById('reviewForm');
  const reviewList = document.getElementById('reviewList');
  const revDestination = document.getElementById('revDestination');
  const histogram = document.getElementById('histogram');

  window.DESTINATIONS.forEach(d => { const opt = document.createElement('option'); opt.value = d.id; opt.textContent = `${d.title} — ${d.location}`; revDestination.appendChild(opt); });
  const reviews = [];

  function renderReviews() {
    reviewList.innerHTML = '';
    reviews.forEach(r => {
      const div = document.createElement('div'); div.className = 'review';
      const title = window.DESTINATIONS.find(d => d.id === r.destinationId)?.title || 'Trip';
      div.innerHTML = `<strong>${r.name}</strong> rated <strong>${title}</strong> ${r.rating}/5 <span class="meta">• ${r.when || '—'}</span><p class="muted">${r.text}</p>`;
      reviewList.appendChild(div);
    });
    renderHistogram(histogram, reviews);
  }

  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('revName').value.trim();
    const destinationId = revDestination.value;
    const rating = Number(document.getElementById('revRating').value);
    const when = document.getElementById('revWhen').value;
    const text = document.getElementById('revText').value.trim();
    if (!name || !destinationId || !text) return;
    reviews.unshift({ name, destinationId, rating, when, text, at: Date.now() });
    renderReviews();
    reviewForm.reset();
  });

  const starLabel = document.getElementById('starLabel');
  const starRange = document.getElementById('starRange');
  const starBtn = document.getElementById('starBtn');
  starRange.addEventListener('input', () => starLabel.textContent = `Rate: ${starRange.value}`);
  starBtn.addEventListener('click', () => {
    const rating = Number(starRange.value);
    starLabel.textContent = `Preview rating set to ${rating}`;
  });
});



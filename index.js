// ==== 2. Render Cards ====
function renderCards(list) {
  const grid = document.getElementById('cardGrid');
  const countEl = document.getElementById('resultsCount');
  const tpl = document.getElementById('cardTemplate');
  grid.innerHTML = '';
  list.forEach(item => {
    const node = tpl.content.cloneNode(true);
    const article = node.querySelector('.card');
    article.dataset.type = item.type;
    node.querySelector('img').src = item.image;
    node.querySelector('img').alt = item.title;
    node.querySelector('.rating span').textContent = item.rating.toFixed(1);
    node.querySelector('.title').textContent = item.title;
    node.querySelector('.location').textContent = item.location;
    const tags = node.querySelector('.tags');
    item.tags.forEach(t => {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      tags.appendChild(span);
    });
    node.querySelector('.amount').textContent = `$${item.price.toLocaleString()}`;
    grid.appendChild(node);
  });
  countEl.textContent = `Showing ${list.length} result${list.length !== 1 ? 's' : ''}`;
}

// ==== 3. Filter Function ====
function applyFilter(type, maxBudget, query = '', minRating = 0, duration = 'any', sort = 'popularity') {
  let list = destinations.filter(d => (type === 'all' || d.type === type) && d.price <= maxBudget);
  if (query) {
    const q = query.toLowerCase();
    list = list.filter(d =>
      d.title.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q) ||
      d.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  if (minRating > 0) list = list.filter(d => d.rating >= minRating);
  if (duration !== 'any') {
    list = list.filter(d => {
      if (duration === 'short') return d.durationDays <= 3;
      if (duration === 'medium') return d.durationDays >= 4 && d.durationDays <= 7;
      if (duration === 'long') return d.durationDays >= 8;
      return true;
    });
  }
  const collator = new Intl.Collator();
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'alpha') list.sort((a, b) => collator.compare(a.title, b.title));
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  renderCards(list);
}

// ==== 4. Filter Controls ====
let currentType = 'all';
let currentMaxBudget = 5000;
let currentQuery = '';
let currentMinRating = 0;
let currentDuration = 'any';
let currentSort = 'popularity';

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('is-active'));
    btn.classList.add('is-active');
    currentType = btn.dataset.filter;
    applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
  });
});

document.getElementById('qSearch').addEventListener('input', e => {
  currentQuery = e.target.value.trim();
  applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
});

document.getElementById('qSort').addEventListener('change', e => {
  currentSort = e.target.value;
  applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
});

document.getElementById('qRating').addEventListener('change', e => {
  currentMinRating = parseFloat(e.target.value);
  applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
});

document.getElementById('qDuration').addEventListener('change', e => {
  currentDuration = e.target.value;
  applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
});

// ==== 5. Initial Load ====
window.addEventListener('DOMContentLoaded', () => {
  applyFilter(currentType, currentMaxBudget, currentQuery, currentMinRating, currentDuration, currentSort);
});

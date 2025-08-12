function formatCurrency(amount) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
}

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const panels = {
    'by-type': document.getElementById('panel-by-type'),
    'transport': document.getElementById('panel-transport'),
    'stays': document.getElementById('panel-stays'),
    'by-country': document.getElementById('panel-by-country'),
    'by-activity': document.getElementById('panel-by-activity'),
  };
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    Object.values(panels).forEach(p => p.classList.remove('is-active'));
    panels[tab.dataset.tab].classList.add('is-active');
  }));

  const typeChips = document.getElementById('typeChips');
  const types = Array.from(new Set(window.DESTINATIONS.map(d => d.type)));
  ['all', ...types].forEach(t => {
    const b = document.createElement('button');
    b.className = `chip${t === 'all' ? ' is-active' : ''}`;
    b.dataset.filter = t;
    b.textContent = t[0].toUpperCase() + t.slice(1);
    typeChips.appendChild(b);
  });

  const qSearch = document.getElementById('qSearch');
  const qSort = document.getElementById('qSort');
  const qRating = document.getElementById('qRating');
  const qDuration = document.getElementById('qDuration');
  const gridType = document.getElementById('gridType');
  const tpl = document.getElementById('tplCard');
  let activeType = 'all';

  function render(list, grid) {
    grid.innerHTML = '';
    list.forEach(item => {
      const node = tpl.content.cloneNode(true);
      node.querySelector('.card').dataset.id = item.id;
      node.querySelector('img').src = item.image;
      node.querySelector('img').alt = item.title;
      node.querySelector('.rating span').textContent = item.rating.toFixed(1);
      node.querySelector('.title').textContent = item.title;
      node.querySelector('.location').textContent = item.location;
      node.querySelector('.amount').textContent = formatCurrency(item.price);
      const tagWrap = node.querySelector('.tags');
      item.tags.slice(0,3).forEach(t => { const s = document.createElement('span'); s.className = 'tag'; s.textContent = t; tagWrap.appendChild(s); });
      node.querySelector('[data-compare]').addEventListener('click', () => toggleCompare(item));
      grid.appendChild(node);
    });
  }

  function applyFilters() {
    const budget = Infinity;
    let list = window.DESTINATIONS.filter(d => (activeType === 'all' || d.type === activeType) && d.price <= budget);
    const q = qSearch.value.trim().toLowerCase();
    if (q) list = list.filter(d => d.title.toLowerCase().includes(q) || d.location.toLowerCase().includes(q) || d.tags.some(t => t.toLowerCase().includes(q)));
    const minRating = Number(qRating.value);
    if (minRating) list = list.filter(d => d.rating >= minRating);
    const dur = qDuration.value;
    if (dur !== 'any') list = list.filter(d => (dur === 'short' && d.durationDays <= 3) || (dur === 'medium' && d.durationDays >= 4 && d.durationDays <= 7) || (dur === 'long' && d.durationDays >= 8));
    const collator = new Intl.Collator();
    const sort = qSort.value;
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'alpha') list.sort((a, b) => collator.compare(a.title, b.title));
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    render(list, gridType);
  }

  typeChips.addEventListener('click', (e) => {
    if (!(e.target instanceof HTMLElement)) return;
    const chip = e.target.closest('.chip');
    if (!chip) return;
    activeType = chip.dataset.filter;
    typeChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
    applyFilters();
  });
  ;[qSearch, qSort, qRating, qDuration].forEach(el => { el.addEventListener('input', applyFilters); el.addEventListener('change', applyFilters); });

  // Transport panel
  const gridTransport = document.getElementById('gridTransport');
  const transportCards = window.DESTINATIONS.flatMap(d => d.transport.map(t => ({
    id: `${d.id}-${t.mode}`,
    title: `${t.mode} to ${d.title}`,
    location: `${t.from} → ${t.to}`,
    image: d.image,
    rating: d.rating,
    price: t.price,
    tags: [d.region, d.type]
  })));
  render(transportCards, gridTransport);

  // Stays panel
  const gridStays = document.getElementById('gridStays');
  const stayCards = window.DESTINATIONS.flatMap(d => d.stays.map(s => ({
    id: `${d.id}-${s.name}`,
    title: `${s.name} (${s.type})`,
    location: d.location,
    image: d.image,
    rating: s.rating,
    price: d.price,
    tags: s.amenities
  })));
  render(stayCards, gridStays);

  // Country panel
  const gridCountry = document.getElementById('gridCountry');
  const countries = ['North America', 'South America', 'Africa', 'Europe', 'Asia', 'Antarctica', 'Australia'];
  const countryCards = countries.map(region => {
    const first = window.DESTINATIONS.find(d => d.region === region);
    return first ? {
      id: `region-${region}`,
      title: region,
      location: `${window.DESTINATIONS.filter(d => d.region === region).length} destinations`,
      image: first.image,
      rating: 4.5,
      price: first.price,
      tags: ['Region']
    } : {
      id: `region-${region}`,
      title: region,
      location: 'No listings yet',
      image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop',
      rating: 0,
      price: 0,
      tags: ['Region']
    };
  });
  render(countryCards, gridCountry);

  // Activity panel
  const activityChips = document.getElementById('activityChips');
  const activities = Array.from(new Set(window.DESTINATIONS.flatMap(d => d.tags)));
  activities.forEach(a => { const b = document.createElement('button'); b.className = 'chip'; b.dataset.filter = a; b.textContent = a; activityChips.appendChild(b); });
  const gridActivity = document.getElementById('gridActivity');
  function renderActivity(activity) {
    const list = window.DESTINATIONS.filter(d => d.tags.includes(activity));
    render(list, gridActivity);
  }
  activityChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    activityChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
    renderActivity(chip.dataset.filter);
  });

  // Compare up to 3
  const compareBar = document.getElementById('compareBar');
  const compareTags = document.getElementById('compareTags');
  const selected = new Map();
  function toggleCompare(item) {
    if (selected.has(item.id)) selected.delete(item.id);
    else if (selected.size < 3) selected.set(item.id, item);
    compareTags.innerHTML = '';
    selected.forEach(v => { const span = document.createElement('span'); span.className = 'compare-tag'; span.textContent = v.title; compareTags.appendChild(span); });
    compareBar.classList.toggle('is-visible', selected.size > 0);
  }
  document.getElementById('btnClearCompare').addEventListener('click', () => { selected.clear(); compareTags.innerHTML=''; compareBar.classList.remove('is-visible'); });

  // Initial render
  applyFilters();
});



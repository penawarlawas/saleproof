import { deals } from './deals-data.js';
import { initialState, optionValues, saveState, selectDeals } from './filters.js';
import { dealRows, detailPage, listShell, missingPage } from './render.js';

const app = document.querySelector('#app');
let state = initialState();

function updateBoard() {
  const selected = selectDeals(deals, state);
  const rendered = dealRows(selected, deals.length, state);
  document.querySelector('#result-count').innerHTML = rendered.count;
  document.querySelector('#result-note').textContent = rendered.note;
  document.querySelector('#deal-list').innerHTML = rendered.html;
  document.querySelector('[data-reset]')?.addEventListener('click', resetFilters);
  saveState(state);
}

function readControls() {
  state = {
    query: document.querySelector('#query').value,
    category: document.querySelector('#category').value,
    store: document.querySelector('#store').value,
    minimum: Number(document.querySelector('#minimum').value),
    sort: document.querySelector('#sort').value,
  };
  updateBoard();
}

function resetFilters() {
  state = { query: '', category: 'All categories', store: 'All stores', minimum: 0, sort: 'best' };
  render();
}

function bindControls() {
  document.querySelector('#query').addEventListener('input', readControls);
  for (const id of ['category', 'store', 'minimum', 'sort']) document.querySelector(`#${id}`).addEventListener('change', readControls);
  document.querySelector('#reset').addEventListener('click', resetFilters);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const selected = deals.find((deal) => deal.id === decodeURIComponent(match[1]));
    document.title = `${selected ? selected.title : 'Missing deal'} | Saleproof`;
    app.innerHTML = selected
      ? detailPage(selected, deals.filter((deal) => deal.category === selected.category && deal.id !== selected.id).slice(0, 3))
      : missingPage();
  } else {
    document.title = 'Saleproof — 50 checked deals, no hype';
    const categories = optionValues(deals, 'category');
    const stores = optionValues(deals, 'store');
    app.innerHTML = listShell(deals, state, categories, stores);
    bindControls();
    updateBoard();
  }
  scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}

window.addEventListener('hashchange', render);
window.addEventListener('popstate', () => { state = initialState(); render(); });
render();

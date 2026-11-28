const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: value % 1 ? 2 : 0 }).format(value);
const checkedAt = (iso) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' }).format(new Date(iso));
const verdictText = { 'new low': 'Price low', strong: 'Strong cut', routine: 'Routine', inflated: 'Skip it' };

const options = (values, selected) => values.map((value) => `<option${value === selected ? ' selected' : ''}>${escapeHtml(value)}</option>`).join('');

export function listShell(deals, state, categories, stores) {
  return `<section class="hero" aria-labelledby="board-title">
    <div class="hero-copy">
      <p class="eyebrow">BLACK FRIDAY / CYBER MONDAY 2026</p>
      <h1 id="board-title">The sale rack,<br><em>with receipts.</em></h1>
    </div>
    <div class="hero-stats" aria-label="Board summary">
      <strong>${deals.length}</strong><span>price checks</span>
      <strong>${stores.length}</strong><span>stores</span>
      <strong>${categories.length}</strong><span>aisles</span>
    </div>
  </section>
  <section class="control-deck" aria-label="Deal filters">
    <label class="search-field"><span>Search the ledger</span><input id="query" type="search" value="${escapeHtml(state.query)}" placeholder="Product, store, condition…" autocomplete="off"></label>
    <label><span>Category</span><select id="category">${options(['All categories', ...categories], state.category)}</select></label>
    <label><span>Store</span><select id="store">${options(['All stores', ...stores], state.store)}</select></label>
    <label><span>Minimum cut</span><select id="minimum">${options(['0', '20', '30', '40', '50', '60'], String(state.minimum))}</select></label>
    <label><span>Order</span><select id="sort">
      <option value="best"${state.sort === 'best' ? ' selected' : ''}>Best evidence</option>
      <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest cut</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
      <option value="store"${state.sort === 'store' ? ' selected' : ''}>Store A–Z</option>
    </select></label>
    <button id="reset" type="button">Clear filters</button>
  </section>
  <section class="ledger" aria-live="polite">
    <div class="ledger-top"><div><span id="result-count"></span><small id="result-note"></small></div><p><i></i> checked via source page</p></div>
    <div class="column-head" aria-hidden="true"><span>Deal / evidence</span><span>Store</span><span>Price</span><span>Signal</span><span>Checked</span><span></span></div>
    <div id="deal-list"></div>
  </section>`;
}

export function dealRows(deals, total, state) {
  const active = [state.query && `“${state.query}”`, state.category !== 'All categories' && state.category, state.store !== 'All stores' && state.store, state.minimum && `${state.minimum}%+`].filter(Boolean);
  const note = active.length ? `Filtered by ${active.join(' · ')}` : 'Sorted by evidence strength, then discount';
  const rows = deals.map((deal, index) => `<article class="deal-row row-${deal.verdict.replace(' ', '-')}">
    <div class="deal-name"><span class="rank">${String(index + 1).padStart(2, '0')}</span><div><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a><p>${escapeHtml(deal.evidence)}</p><span class="mobile-store">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</span></div></div>
    <div class="store-cell"><strong>${escapeHtml(deal.store)}</strong><span>${escapeHtml(deal.category)}</span></div>
    <div class="price-cell"><strong>${money(deal.price)}</strong><s>${money(deal.was)}</s></div>
    <div class="signal-cell"><b>−${deal.discount}%</b><span class="verdict verdict-${deal.verdict.replace(' ', '-')}">${verdictText[deal.verdict]}</span></div>
    <time datetime="${deal.checked}">${checkedAt(deal.checked)}</time>
    <a class="go" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener" aria-label="Check ${escapeHtml(deal.title)} at ${escapeHtml(deal.store)}">↗</a>
  </article>`).join('');

  return {
    count: `<strong>${deals.length}</strong> of ${total} checks`,
    note,
    html: rows || `<div class="empty"><strong>No proof on this shelf.</strong><p>Lower the minimum discount or clear a filter.</p><button type="button" data-reset>Reset the board</button></div>`,
  };
}

export function detailPage(deal, related) {
  return `<article class="detail">
    <a class="back" href="#/">← Back to the ledger</a>
    <header class="detail-header">
      <div><p class="eyebrow">${escapeHtml(deal.category)} / ${escapeHtml(deal.store)}</p><h1>${escapeHtml(deal.title)}</h1></div>
      <div class="detail-signal"><b>−${deal.discount}%</b><span>${verdictText[deal.verdict]}</span></div>
    </header>
    <section class="price-proof">
      <div><span>Live price</span><strong>${money(deal.price)}</strong></div>
      <div><span>Reference</span><strong><s>${money(deal.was)}</s></strong></div>
      <a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">Check at ${escapeHtml(deal.store)} <b>↗</b></a>
    </section>
    <div class="detail-grid">
      <section><p class="section-label">The receipt</p><blockquote>${escapeHtml(deal.evidence)}</blockquote><p class="condition">${escapeHtml(deal.terms)}</p></section>
      <aside><p class="section-label">Saleproof verdict</p><h2>${verdictText[deal.verdict]}</h2><p>${escapeHtml(deal.why)}</p><dl><dt>Checked</dt><dd>${checkedAt(deal.checked)}</dd><dt>Source</dt><dd><a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(deal.source)} ↗</a></dd></dl></aside>
    </div>
    <section class="related"><p class="section-label">Same aisle</p><div>${related.map((item) => `<a href="#/deal/${encodeURIComponent(item.id)}"><span>${escapeHtml(item.store)}</span><strong>${escapeHtml(item.title)}</strong><b>${money(item.price)} · −${item.discount}%</b></a>`).join('')}</div></section>
  </article>`;
}

export const missingPage = () => `<section class="missing"><p class="eyebrow">404 / BAD RECEIPT</p><h1>That deal left the ledger.</h1><a href="#/">Return to all checks</a></section>`;

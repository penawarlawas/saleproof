const verdictRank = { 'new low': 4, strong: 3, routine: 2, inflated: 1 };

export const initialState = () => {
  const params = new URLSearchParams(location.search);
  return {
    query: params.get('q') || '',
    category: params.get('category') || 'All categories',
    store: params.get('store') || 'All stores',
    minimum: Number(params.get('min') || 0),
    sort: params.get('sort') || 'best',
  };
};

export const optionValues = (deals, key) => [...new Set(deals.map((deal) => deal[key]))].sort();

export function selectDeals(deals, state) {
  const needle = state.query.trim().toLowerCase();
  const selected = deals.filter((deal) => {
    const searchable = `${deal.title} ${deal.store} ${deal.category} ${deal.evidence} ${deal.terms}`.toLowerCase();
    return (!needle || searchable.includes(needle))
      && (state.category === 'All categories' || deal.category === state.category)
      && (state.store === 'All stores' || deal.store === state.store)
      && deal.discount >= state.minimum;
  });

  return selected.sort((a, b) => {
    if (state.sort === 'discount') return b.discount - a.discount || a.price - b.price;
    if (state.sort === 'price') return a.price - b.price || b.discount - a.discount;
    if (state.sort === 'store') return a.store.localeCompare(b.store) || b.discount - a.discount;
    return verdictRank[b.verdict] - verdictRank[a.verdict] || b.discount - a.discount || a.price - b.price;
  });
}

export function saveState(state) {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.category !== 'All categories') params.set('category', state.category);
  if (state.store !== 'All stores') params.set('store', state.store);
  if (state.minimum) params.set('min', state.minimum);
  if (state.sort !== 'best') params.set('sort', state.sort);
  history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}${location.hash || '#/'}`);
}

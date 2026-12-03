// Tiny client-side filtering.
// Markup: <div data-filter-group="type"> with <button data-value="game"> chips, and a
// <div data-filter-list> whose children carry matching data-type="game" attributes.
export function setupFilters() {
  const list = document.querySelector<HTMLElement>('[data-filter-list]');
  if (!list || list.dataset.filterReady) return;
  list.dataset.filterReady = 'true';

  const groups = [...document.querySelectorAll<HTMLElement>('[data-filter-group]')];
  const empty = document.querySelector<HTMLElement>('[data-filter-empty]');
  const active: Record<string, string> = {};

  const apply = () => {
    let shown = 0;
    for (const el of list.children as HTMLCollectionOf<HTMLElement>) {
      const match = Object.entries(active).every(([key, value]) => value === 'all' || el.dataset[key] === value);
      el.hidden = !match;
      if (match) shown++;
    }
    if (empty) empty.hidden = shown > 0;
  };

  for (const group of groups) {
    const key = group.dataset.filterGroup!;
    active[key] = 'all';
    group.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-value]');
      if (!btn) return;
      active[key] = btn.dataset.value!;
      group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    });
  }
}

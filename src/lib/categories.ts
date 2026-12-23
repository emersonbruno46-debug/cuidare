// ─────────────────────────────────────────────
// CUIDARE — Regras das categorias de serviço (ordem e o que aparece no site)
// ─────────────────────────────────────────────

/** Categorias que aparecem no site: ativas e com pelo menos um serviço ativo, na ordem definida no painel. */
export function visibleCategories<C extends { id: string; active?: boolean; sortOrder?: number }>(
  categories: C[],
  services: { category: string; active?: boolean }[]
): C[] {
  const inUse = new Set(services.filter(s => s.active !== false).map(s => s.category));
  return categories
    .filter(c => c.active !== false && inUse.has(c.id))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

/** Move um item uma posição para cima (-1) ou para baixo (1). Nas pontas, nada muda. */
export function swapOrder(ids: string[], id: string, step: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const out = [...ids];
  [out[from], out[to]] = [out[to], out[from]];
  return out;
}

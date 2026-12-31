/** Stable lowest-to-highest catalog ordering by purchase price, then unlock level and name. */
export function sortLowestFirst(items = []) {
  return [...items].sort((a, b) =>
    (Number(a?.price ?? a?.cost ?? a?.fee ?? a?.basePrice) || 0) - (Number(b?.price ?? b?.cost ?? b?.fee ?? b?.basePrice) || 0) ||
    (Number(a?.level ?? a?.unlock) || 0) - (Number(b?.level ?? b?.unlock) || 0) ||
    String(a?.name || a?.title || a?.id || '').localeCompare(String(b?.name || b?.title || b?.id || ''))
  );
}
export function sortOwnedRowsLowestFirst(rows = [], catalog = []) {
  const byId = new Map(catalog.map(item => [item.id, item]));
  return [...rows].sort((a, b) => {
    const aa = byId.get(a.id), bb = byId.get(b.id);
    return (Number(aa?.price ?? aa?.cost ?? aa?.fee ?? aa?.basePrice) || 0) - (Number(bb?.price ?? bb?.cost ?? bb?.fee ?? bb?.basePrice) || 0) ||
      (Number(aa?.level ?? aa?.unlock) || 0) - (Number(bb?.level ?? bb?.unlock) || 0) ||
      String(aa?.name || a.id).localeCompare(String(bb?.name || b.id));
  });
}

export function slugifyId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function makeUniqueId(base: string, existing: Set<string>): string {
  let id = base || 'blocker';
  let n = 2;
  let candidate = id;
  while (existing.has(candidate)) candidate = `${id}-${n++}`;
  return candidate;
}

export function hasTimeOverlap(
  startA: number, endA: number, startB: number, endB: number
): boolean {
  return startA < endB && endA > startB;
}

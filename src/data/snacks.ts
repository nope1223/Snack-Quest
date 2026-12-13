import snacksJson from "./snacks.json";

export type Category = "savory" | "sweet" | "drinks";

export type CategoryFilter = "all" | Category;

export interface SnackItem {
  id: string;
  name: string;
  category: Category;
  description: string;
  tags: readonly string[];
  image: string;
  alt: string;
}

export const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "savory", label: "Savory" },
  { key: "sweet", label: "Sweet" },
  { key: "drinks", label: "Drinks" },
] as const;

export type CategoryCounts = Record<CategoryFilter, number>;

/**
 * Deep-frozen copy of the JSON data. The imported JSON is never mutated:
 * each item and its tags array are copied and frozen before freezing the
 * outer array.
 */
const parsedSnacks: SnackItem[] = (snacksJson as SnackItem[]).map((item) =>
  Object.freeze({
    ...item,
    tags: Object.freeze([...item.tags]),
  }),
);

export const SNACKS: readonly SnackItem[] = Object.freeze(parsedSnacks);

export function countByCategory(
  list: readonly SnackItem[] = SNACKS,
): CategoryCounts {
  const counts: CategoryCounts = {
    all: list.length,
    savory: 0,
    sweet: 0,
    drinks: 0,
  };
  for (const item of list) {
    counts[item.category] += 1;
  }
  return counts;
}

export const CATEGORY_COUNTS: CategoryCounts = Object.freeze(countByCategory());

export function getSnacksByCategory(
  filter: CategoryFilter,
): readonly SnackItem[] {
  if (filter === "all") {
    return SNACKS;
  }
  return Object.freeze(SNACKS.filter((item) => item.category === filter));
}

export function isCategoryFilter(value: unknown): value is CategoryFilter {
  return (
    typeof value === "string" &&
    CATEGORIES.some((category) => category.key === value)
  );
}

export function pickRandomSnack(
  list: readonly SnackItem[],
  opts?: { rng?: () => number; excludeId?: string },
): SnackItem | undefined {
  if (!list || list.length === 0) {
    return undefined;
  }

  let candidates: readonly SnackItem[] = list;
  const excludeId = opts?.excludeId;
  if (excludeId && list.length > 1) {
    const filtered = list.filter((item) => item.id !== excludeId);
    if (filtered.length > 0) {
      candidates = filtered;
    }
  }

  const rng = opts?.rng ?? Math.random;
  const value = rng();
  const safeValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1 - Number.EPSILON)
    : 0;
  const index = Math.floor(safeValue * candidates.length);
  return candidates[Math.min(index, candidates.length - 1)];
}

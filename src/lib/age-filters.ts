export interface AgeBracketOption {
  value: string;
  label: string;
  labelBn: string;
  shortLabel: string;
  minMonths: number;
  maxMonths: number;
}

export const STITCH_AGE_BRACKETS: AgeBracketOption[] = [
  {
    value: "1-2",
    label: "1–2 yrs",
    labelBn: "১–২ বছর",
    shortLabel: "Ages 1–2",
    minMonths: 0,
    maxMonths: 24,
  },
  {
    value: "3-5",
    label: "3–5 yrs",
    labelBn: "৩–৫ বছর",
    shortLabel: "Ages 3–5",
    minMonths: 24,
    maxMonths: 60,
  },
  {
    value: "6-8",
    label: "6–8 yrs",
    labelBn: "৬–৮ বছর",
    shortLabel: "Ages 6–8",
    minMonths: 60,
    maxMonths: 96,
  },
  {
    value: "9-12",
    label: "9–12 yrs",
    labelBn: "৯–১২ বছর",
    shortLabel: "Ages 9–12",
    minMonths: 96,
    maxMonths: 144,
  },
];

const AGE_RANGE_BOUNDS: Record<string, [number, number]> = {
  "0-12m": [0, 12],
  "1-2": [0, 24],
  "1-2y": [12, 24],
  "3-4y": [36, 48],
  "3-5": [24, 60],
  "5-7y": [60, 84],
  "6-8": [60, 96],
  "8-11y": [96, 132],
  "9-12": [96, 144],
  "12+": [144, 240],
};

/**
 * Checks whether a product's [minAgeMonths, maxAgeMonths] overlaps a selected age filter key.
 */
export function matchesAgeBracket(
  minAgeMonths: number | undefined | null,
  maxAgeMonths: number | undefined | null,
  ageKey: string | null | undefined
): boolean {
  if (!ageKey || ageKey === "all") return true;
  const bounds = AGE_RANGE_BOUNDS[ageKey];
  if (!bounds) return true;

  const prodMin = minAgeMonths ?? 36;
  const prodMax = maxAgeMonths ?? 144;
  const [targetMin, targetMax] = bounds;

  return prodMin <= targetMax && prodMax >= targetMin;
}

export function formatProductAgeLabel(minAgeMonths?: number | null, maxAgeMonths?: number | null): string {
  const minY = Math.max(1, Math.floor((minAgeMonths ?? 36) / 12));
  const maxY = Math.max(minY, Math.floor((maxAgeMonths ?? 144) / 12));
  if (minY === maxY || maxY >= 12) {
    return `Ages ${minY}+`;
  }
  return `Ages ${minY}–${maxY}`;
}

/** TCMSP oral bioavailability / drug-likeness screening thresholds. */
export const FILTER_OB_MIN = 20;
export const FILTER_DL_MIN = 0.1;

export function passesFilter(
  ob: number | null | undefined,
  dl: number | null | undefined
): boolean {
  return (ob ?? Number.NEGATIVE_INFINITY) >= FILTER_OB_MIN &&
    (dl ?? Number.NEGATIVE_INFINITY) >= FILTER_DL_MIN;
}

export function describeFilter(): string {
  return `OB ≥ ${FILTER_OB_MIN}%, DL ≥ ${FILTER_DL_MIN}`;
}

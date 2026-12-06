export interface SortStep {
  values: number[];
  /** Indexes being compared in this step (or null once sorted). */
  comparing: [number, number] | null;
  pass: number;
  message: string;
}

/** Every comparison bubble sort makes, for the step-through visualiser. */
export function bubbleSortSteps(input: number[]): SortStep[] {
  const values = [...input];
  const n = values.length;
  const steps: SortStep[] = [];
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      const a = values[j];
      const b = values[j + 1];
      const swap = a > b;
      steps.push({
        values: [...values],
        comparing: [j, j + 1],
        pass: i + 1,
        message: swap
          ? `Comparing ${a} and ${b} — ${b} is smaller, so they swap`
          : `Comparing ${a} and ${b} — already in order, no swap`,
      });
      if (swap) {
        values[j] = b;
        values[j + 1] = a;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  steps.push({ values: [...values], comparing: null, pass: steps.at(-1)?.pass ?? 1, message: 'Sorted! No more swaps needed' });
  return steps;
}

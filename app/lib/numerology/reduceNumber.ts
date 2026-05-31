const masterNumbers = new Set([11, 22, 33]);

export function reduceNumber(value: number): number {
  if (value <= 0) return 0;
  if (masterNumbers.has(value)) return value;

  let current = value;
  while (current > 9 && !masterNumbers.has(current)) {
    current = String(current)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return current;
}

export function digitSum(value: string | number): number {
  return String(value)
    .replace(/\D/g, '')
    .split('')
    .reduce((sum, digit) => sum + Number(digit), 0);
}

import { cleanName, pythagoreanMap } from './nameMap';
import { reduceNumber } from './reduceNumber';

export function calculateExpressionNumber(fullName: string): number {
  const total = cleanName(fullName)
    .split('')
    .reduce((sum, letter) => sum + (pythagoreanMap[letter] || 0), 0);
  return reduceNumber(total);
}

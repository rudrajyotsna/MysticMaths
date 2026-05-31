import { cleanName, pythagoreanMap, vowels } from './nameMap';
import { reduceNumber } from './reduceNumber';

export function calculatePersonalityNumber(fullName: string): number {
  const total = cleanName(fullName)
    .split('')
    .filter((letter) => !vowels.has(letter))
    .reduce((sum, letter) => sum + (pythagoreanMap[letter] || 0), 0);
  return reduceNumber(total);
}

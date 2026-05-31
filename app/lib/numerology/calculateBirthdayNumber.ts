import { reduceNumber } from './reduceNumber';

export function calculateBirthdayNumber(dateOfBirth: string): number {
  const date = new Date(dateOfBirth);
  if (Number.isNaN(date.getTime())) return 0;
  return reduceNumber(date.getUTCDate());
}

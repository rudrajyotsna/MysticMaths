import { digitSum, reduceNumber } from './reduceNumber';

export function calculatePersonalYear(dateOfBirth: string, year = new Date().getFullYear()): number {
  const date = new Date(dateOfBirth);
  if (Number.isNaN(date.getTime())) return 0;
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  return reduceNumber(digitSum(`${month}${day}${year}`));
}

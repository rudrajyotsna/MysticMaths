import { digitSum, reduceNumber } from './reduceNumber';

export function calculateLifePath(dateOfBirth: string): number {
  return reduceNumber(digitSum(dateOfBirth));
}

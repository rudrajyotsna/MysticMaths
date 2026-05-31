import { reduceNumber } from './reduceNumber';

export function calculatePersonalMonth(personalYear: number, month = new Date().getMonth() + 1): number {
  return reduceNumber(personalYear + month);
}

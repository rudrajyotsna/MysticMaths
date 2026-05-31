import { NumerologyProfile } from '@/app/types/numerology';
import { calculateBirthdayNumber } from './calculateBirthdayNumber';
import { calculateExpressionNumber } from './calculateExpressionNumber';
import { calculateLifePath } from './calculateLifePath';
import { calculatePersonalMonth } from './calculatePersonalMonth';
import { calculatePersonalYear } from './calculatePersonalYear';
import { calculatePersonalityNumber } from './calculatePersonalityNumber';
import { calculateSoulUrgeNumber } from './calculateSoulUrgeNumber';

export function buildNumerologyProfile(fullName: string, dateOfBirth: string): NumerologyProfile {
  const personalYear = calculatePersonalYear(dateOfBirth);
  return {
    lifePath: calculateLifePath(dateOfBirth),
    birthday: calculateBirthdayNumber(dateOfBirth),
    expression: calculateExpressionNumber(fullName),
    soulUrge: calculateSoulUrgeNumber(fullName),
    personality: calculatePersonalityNumber(fullName),
    personalYear,
    personalMonth: calculatePersonalMonth(personalYear)
  };
}

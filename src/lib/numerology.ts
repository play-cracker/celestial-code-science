export type CalendarDate = { year: number; month: number; day: number };

type SingleDigit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type NumberReduction = {
  value: SingleDigit;
  steps: number[];
};

export const maxNumerologyNameLength = 96;

const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const digitSum = (number: number) => Array.from(String(number), Number).reduce((sum, digit) => sum + digit, 0);

export function localCalendarDate(date: Date): CalendarDate {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

export function dateInputValue({ year, month, day }: CalendarDate): string {
  return [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
}

export function parseNumerologyBirthday(input: string, today: CalendarDate): CalendarDate | null {
  if (input.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(input) || input > dateInputValue(today)) return null;
  const [year, month, day] = input.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const limit = month === 2 && leapYear ? 29 : daysInMonth[month - 1];
  return day <= limit ? { year, month, day } : null;
}

function reduceDigits(total: number): NumberReduction {
  const steps = [total];
  while (total > 9) {
    total = digitSum(total);
    steps.push(total);
  }
  return { value: total as SingleDigit, steps };
}

export function calculateDateNumbers(birthday: CalendarDate, today: CalendarDate) {
  const birthdayDigits = digitSum(birthday.month) + digitSum(birthday.day);
  const personalYear = reduceDigits(birthdayDigits + digitSum(today.year));
  return {
    lifePath: reduceDigits(birthdayDigits + digitSum(birthday.year)),
    birthday: reduceDigits(birthday.day),
    personalYear,
    personalDay: reduceDigits(personalYear.value + today.month + today.day),
  };
}

export const letterGroups = [
  'AJS', 'BKT', 'CLU', 'DMV', 'ENW', 'FOX', 'GPY', 'HQZ', 'IR',
] as const;

export function calculateNameNumber(input: string) {
  if (input.length > maxNumerologyNameLength) return null;
  const normalized = input.normalize('NFD').replace(/\p{M}/gu, '').replace(/\p{Zs}/gu, ' ').trim();
  if (!/^[A-Za-z .’'\p{Pd}]+$/u.test(normalized)) return null;
  const letters = normalized.toUpperCase().match(/[A-Z]/g);
  if (!letters) return null;

  const entries = letters.map((letter) => ({ letter, value: (letter.charCodeAt(0) - 65) % 9 + 1 }));
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  return { entries, expression: reduceDigits(total) };
}

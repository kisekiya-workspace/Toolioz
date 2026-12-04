const millisecondsPerDay = 86_400_000;
const kilometersPerMile = 1.609344;

function calendarDate(input: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input) || input.startsWith('0000')) return null;
  const date = new Date(`${input}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === input ? date : null;
}

export function dateDifference(start: string, end: string, includeEnd: boolean) {
  const first = calendarDate(start);
  const last = calendarDate(end);
  if (!first || !last || first > last) return null;

  const elapsed = (last.getTime() - first.getTime()) / millisecondsPerDay;
  const days = elapsed + Number(includeEnd);
  let weekdays = Math.floor(days / 7) * 5;
  for (let offset = 0; offset < days % 7; offset++) {
    const day = (first.getUTCDay() + offset) % 7;
    if (day >= 1 && day <= 5) weekdays++;
  }
  return { days, weekdays, weekendDays: days - weekdays };
}

export function runningPace(distance: number, unit: 'km' | 'mi', hours: number, minutes: number, seconds: number) {
  if (!Number.isFinite(distance) || distance <= 0 || distance > 100_000) return null;
  if (!Number.isInteger(hours) || hours < 0 || hours > 999) return null;
  if ([minutes, seconds].some((part) => !Number.isInteger(part) || part < 0 || part > 59)) return null;
  const elapsed = hours * 3600 + minutes * 60 + seconds;
  if (elapsed === 0) return null;

  const kilometers = unit === 'mi' ? distance * kilometersPerMile : distance;
  const secondsPerKm = elapsed / kilometers;
  const kmPerHour = kilometers / (elapsed / 3600);
  if (!Number.isFinite(secondsPerKm) || secondsPerKm * 10 > Number.MAX_SAFE_INTEGER) return null;
  return {
    secondsPerKm,
    secondsPerMile: secondsPerKm * kilometersPerMile,
    kmPerHour,
    milesPerHour: kmPerHour / kilometersPerMile,
  };
}

export type FuelUnits = 'metric' | 'us';

export function tripFuelCost(distance: number, efficiency: number, price: number, riders: number, units: FuelUnits, roundTrip: boolean) {
  if (![distance, efficiency, price].every((value) => Number.isFinite(value) && value > 0)) return null;
  if (!Number.isSafeInteger(riders) || riders < 1) return null;
  const totalDistance = roundTrip ? distance * 2 : distance;
  const fuel = units === 'metric' ? totalDistance * (efficiency / 100) : totalDistance / efficiency;
  const total = fuel * price;
  if (fuel <= 0 || total <= 0 || !Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER) return null;
  return { totalDistance, fuel, total, perPerson: total / riders };
}

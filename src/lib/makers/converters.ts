export const fileSizeUnits = {
  MB: 1_000_000,
  GB: 1_000_000_000,
  TB: 1_000_000_000_000,
  MiB: 2 ** 20,
  GiB: 2 ** 30,
  TiB: 2 ** 40,
} as const;

export const transferRateUnits = {
  Kbps: 1_000,
  Mbps: 1_000_000,
  Gbps: 1_000_000_000,
  'MB/s': 8_000_000,
  'MiB/s': 8 * 2 ** 20,
} as const;

export function estimateTransferSeconds(
  size: number,
  sizeUnit: keyof typeof fileSizeUnits,
  speed: number,
  rateUnit: keyof typeof transferRateUnits,
): number | null {
  if (!(size > 0 && size <= Number.MAX_SAFE_INTEGER && speed > 0 && speed <= Number.MAX_SAFE_INTEGER)) return null;
  const seconds = (size / speed) * (8 * fileSizeUnits[sizeUnit] / transferRateUnits[rateUnit]);
  return Number.isFinite(seconds) && seconds > 0 && seconds <= Number.MAX_SAFE_INTEGER ? seconds : null;
}

function clockMinutes(time: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function elapsedClockMinutes(start: string, end: string, endsNextDay: boolean): number | null {
  const startMinutes = clockMinutes(start);
  const endMinutes = clockMinutes(end);
  if (startMinutes === null || endMinutes === null) return null;
  const elapsed = endMinutes - startMinutes + (endsNextDay ? 1440 : 0);
  return elapsed >= 0 ? elapsed : null;
}

export const integerBases = [
  { base: 2, name: 'Binary', digits: '[01]', prefix: '0b' },
  { base: 8, name: 'Octal', digits: '[0-7]', prefix: '0o' },
  { base: 10, name: 'Decimal', digits: '[0-9]', prefix: '' },
  { base: 16, name: 'Hexadecimal', digits: '[0-9a-f]', prefix: '0x' },
] as const;

export type IntegerBase = (typeof integerBases)[number]['base'];
export const maxIntegerDigits = 1024;

export function parseIntegerBase(value: string, base: IntegerBase): bigint | null {
  const input = value.trim();
  const format = integerBases.find((candidate) => candidate.base === base);
  if (!format || input.length > maxIntegerDigits + 3) return null;

  const prefix = format.prefix ? `(?:${format.prefix})?` : '';
  const match = new RegExp(`^([+-]?)${prefix}(${format.digits}{1,${maxIntegerDigits}})$`, 'i').exec(input);
  if (!match) return null;

  const magnitude = BigInt(format.prefix + match[2]);
  return match[1] === '-' ? -magnitude : magnitude;
}

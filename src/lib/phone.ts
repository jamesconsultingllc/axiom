const EXTENSION = /\s*(?:ext\.?|x)\s*\d{1,6}$/i;

/**
 * Turn a typed phone number into a link a phone can dial.
 *
 * Numbers without a leading "+" are read as US or Canadian. An extension is accepted but not dialed.
 *
 * @param input - The number as typed, such as "(404) 555-0142 ext. 12"
 * @returns A link such as "tel:+14045550142", or null when the number cannot be dialed
 */
export function phoneHref(input: string): string | null {
  const number = input.trim().replace(EXTENSION, "");
  if (!/^\+?[\d\s().\-\u2010-\u2015]+$/.test(number)) return null;

  const digits = number.replace(/\D/g, "");
  if (number.startsWith("+") && !digits.startsWith("1")) {
    return /^[2-9]\d{7,14}$/.test(digits) ? `tel:+${digits}` : null;
  }
  const local = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(local) ? `tel:+1${local}` : null;
}

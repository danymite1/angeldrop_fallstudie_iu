// German pickup numbers are displayed with a space after the dialling prefix.
// For foreign country codes, retain the entered grouping rather than guessing it.
export function formatPhoneNumber(value) {
  const raw = value.trim();
  const digits = raw.replace(/\D/gu, '');
  let national;
  let international = false;

  if (raw.startsWith('+49') || digits.startsWith('0049')) {
    national = `0${digits.slice(raw.startsWith('+49') ? 2 : 4)}`;
    international = true;
  } else if (digits.startsWith('0') && !digits.startsWith('00')) {
    national = digits;
  } else {
    return raw.replace(/\s+/gu, ' ');
  }

  if (international && national === '0') return '+49';

  const prefixLength = /^01[567]\d/u.test(national)
    ? 4
    : /^0(?:30|40|69|89)/u.test(national) ? 3 : 4;
  const prefix = national.slice(0, prefixLength);
  const subscriber = national.slice(prefixLength);
  const displayPrefix = international ? `+49 ${prefix.slice(1)}` : prefix;
  return subscriber ? `${displayPrefix} ${subscriber}` : displayPrefix;
}

export const REGIONS = ['Ukraine', 'Syrien', 'Sudan'];
export const CLOTHING = ['kinder', 'erwachsene', 'beides'];
export const ADULT_CATEGORIES = ['damen', 'herren', 'gemischt'];
export const ROUTES = ['office', 'pickup', 'parcel'];

export function validateDonation(data) {
  const errors = {};

  if (!REGIONS.includes(data.region)) {
    errors.region = 'Bitte wähle ein Projekt aus.';
  }
  if (!CLOTHING.includes(data.clothing)) {
    errors.clothing = 'Bitte wähle die Art der Kleidung aus.';
  } else if (data.clothing !== 'kinder' && !ADULT_CATEGORIES.includes(data.adultCategory)) {
    errors.adultCategory = 'Bitte ordne die Erwachsenenkleidung ein.';
  }
  if (!ROUTES.includes(data.route)) {
    errors.route = 'Bitte wähle einen Übergabeweg aus.';
  }

  if (data.route === 'pickup') {
    if (!data.pickupStreet.trim() || !/\d/u.test(data.pickupStreet)) {
      errors.pickupStreet = 'Bitte gib Straße und Hausnummer an.';
    }
    if (!/^\d{5}$/u.test(data.pickupPostalCode.trim())) {
      errors.pickupPostalCode = 'Bitte gib eine fünfstellige Postleitzahl an.';
    } else if (!data.pickupPostalCode.trim().startsWith('04')) {
      errors.pickupPostalCode = 'Eine Abholung ist nur bei Postleitzahlen möglich, die mit 04 beginnen.';
    }
    if (data.pickupCity.trim().length < 2) {
      errors.pickupCity = 'Bitte gib deinen Ort an.';
    }
    if (data.pickupName.trim().length < 2) {
      errors.pickupName = 'Bitte gib deinen Namen an.';
    }
    if (data.pickupPhone.replace(/\D/gu, '').length < 6) {
      errors.pickupPhone = 'Bitte gib eine erreichbare Telefonnummer an.';
    }
  }

  return errors;
}

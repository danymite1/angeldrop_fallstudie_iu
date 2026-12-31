import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDonation } from '../src/validation.js';
import { formatPhoneNumber } from '../src/phone.js';

const base = {
  region: 'Ukraine',
  clothing: 'kinder',
  adultCategory: '',
  route: 'office',
  pickupStreet: '',
  pickupPostalCode: '',
  pickupCity: '',
  pickupName: '',
  pickupPhone: '',
};

test('Übergabe in der Geschäftsstelle braucht keine Abholangaben', () => {
  assert.deepEqual(validateDonation(base), {});
});

test('Abholung prüft Adresse, Kontakt und die vorgegebene PLZ-Region', () => {
  const pickup = {
    ...base,
    route: 'pickup',
    pickupStreet: 'Vereinsstraße 10',
    pickupPostalCode: '04229',
    pickupCity: 'Leipzig',
    pickupName: 'Alex Beispiel',
    pickupPhone: '+49 341 1234567',
  };
  assert.deepEqual(validateDonation(pickup), {});
  assert.match(validateDonation({ ...pickup, pickupPostalCode: '10115' }).pickupPostalCode, /04/u);
  assert.ok(validateDonation({ ...pickup, pickupPostalCode: '0422' }).pickupPostalCode);
  assert.ok(validateDonation({ ...pickup, pickupCity: '' }).pickupCity);
  assert.ok(validateDonation({ ...pickup, pickupPhone: '12' }).pickupPhone);
});

test('Erwachsenenkleidung benötigt eine zweite Einordnung', () => {
  assert.ok(validateDonation({ ...base, clothing: 'beides' }).adultCategory);
  assert.deepEqual(validateDonation({ ...base, clothing: 'beides', adultCategory: 'gemischt' }), {});
});

test('Abholangaben werden bei einem anderen Übergabeweg nicht geprüft', () => {
  assert.deepEqual(validateDonation({ ...base, route: 'parcel', pickupPostalCode: '10115' }), {});
});

test('Deutsche Telefonnummern werden ohne Änderung der Ziffern gruppiert', () => {
  assert.equal(formatPhoneNumber('03411234567'), '0341 1234567');
  assert.equal(formatPhoneNumber('+493411234567'), '+49 341 1234567');
  assert.equal(formatPhoneNumber('017612345678'), '0176 12345678');
  assert.equal(formatPhoneNumber('0049301234567'), '+49 30 1234567');
});

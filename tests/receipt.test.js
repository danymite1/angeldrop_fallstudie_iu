import test from 'node:test';
import assert from 'node:assert/strict';
import { createLabelPdf, createReceiptPdf, registrationDetails } from '../src/receipt.js';

const base = {
  id: 'AD-TEST-001',
  createdAt: '2026-12-28T20:00:00.000Z',
  region: 'Syrien',
  clothing: 'erwachsene',
  adultCategory: 'gemischt',
  route: 'office',
  pickup: null,
};

test('Beleg enthält ID, Region, Kleidung, Registrierungszeit und Übergabeort', async () => {
  const details = registrationDetails(base);
  assert.ok(details.some(([label, value]) => label === 'Kleidung' && value.includes('Unisex')));
  assert.ok(details.some(([label, value]) => label === 'Registriert am' && value.includes('21:00')));
  assert.ok(details.some(([label, value]) => label === 'Übergabeort' && value.includes('04229 Leipzig')));
  const pdf = await createReceiptPdf(base).text();
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.match(pdf, /AD-TEST-001/u);
  assert.match(pdf, /Syrien/u);
});

test('Abholbeleg nennt die konkrete Abholadresse', () => {
  const pickup = {
    ...base,
    route: 'pickup',
    pickup: {
      street: 'Musterstraße 4',
      postalCode: '04229',
      city: 'Leipzig',
      name: 'Alex Beispiel',
      phone: '0341 1234567',
    },
  };
  assert.ok(registrationDetails(pickup).some(([label, value]) => label === 'Abholort' && value.includes('Musterstraße 4')));
});

test('Paketetikett enthält dieselbe Spenden-ID und Projektregion', async () => {
  const label = await createLabelPdf({ ...base, route: 'parcel' }).text();
  assert.ok(label.startsWith('%PDF-1.4'));
  assert.match(label, /AD-TEST-001/u);
  assert.match(label, /Projekt: Syrien/u);
  assert.match(label, /frankiertes Versandlabel/u);
});

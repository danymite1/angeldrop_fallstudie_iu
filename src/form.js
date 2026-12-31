import { validateDonation } from './validation.js';
import { formatPhoneNumber } from './phone.js';
import { readRegistration, STORAGE_KEY } from './confirmation-view.js';

const STEP_LABELS = {
  region: 'Projekt',
  clothing: 'Kleidung',
  route: 'Übergabe',
  'pickup-address': 'Adresse',
  'pickup-location': 'Ort',
  'pickup-contact': 'Kontakt',
  review: 'Prüfen',
};

const STEP_PROGRESS = {
  region: 20,
  clothing: 40,
  route: 60,
  'pickup-address': 70,
  'pickup-location': 80,
  'pickup-contact': 90,
  review: 100,
};

const STEP_FIELDS = {
  region: ['region'],
  clothing: ['clothing', 'adultCategory'],
  route: ['route'],
  'pickup-address': ['pickupStreet'],
  'pickup-location': ['pickupPostalCode', 'pickupCity'],
  'pickup-contact': ['pickupName', 'pickupPhone'],
};

const CLOTHING_LABELS = {
  kinder: 'Kinderkleidung',
  erwachsene: 'Erwachsenenkleidung',
  beides: 'Kinder- und Erwachsenenkleidung',
};

const ADULT_LABELS = {
  damen: 'Damen',
  herren: 'Herren',
  gemischt: 'Unisex / gemischt',
};

const ROUTE_LABELS = {
  office: 'Übergabe in der Geschäftsstelle',
  pickup: 'Abholung',
  parcel: 'Paketversand',
};

export function initDonationForm() {
  const form = document.querySelector('#donation-form');
  const fieldsets = [...form.querySelectorAll('.form-step')];
  const progress = form.querySelector('#form-progress');
  const progressLabel = form.querySelector('#form-progress-label');
  const progressCount = form.querySelector('#form-progress-count');
  const progressBar = form.querySelector('#form-progress-bar');
  const stepNavigation = form.querySelector('#form-step-navigation');
  const actions = form.querySelector('#form-actions');
  const backButton = form.querySelector('#form-back');
  const nextButton = form.querySelector('#form-next');
  const submitButton = form.querySelector('#form-submit');
  const errorBox = form.querySelector('#form-error');
  const adultCategory = form.querySelector('#adult-category');
  const phoneInput = form.querySelector('#pickup-phone');
  const selectedRegion = document.querySelector('#selected-region');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const savedRegistration = new URLSearchParams(location.search).has('bearbeiten')
    ? readRegistration()
    : null;

  let currentStep = 'region';
  let furthestStep = 0;
  let previousRoute = '';

  function restoreRegistration(registration) {
    const restored = {
      region: registration.region,
      clothing: registration.clothing,
      adultCategory: registration.adultCategory,
      route: registration.route,
      pickupStreet: registration.pickup?.street,
      pickupPostalCode: registration.pickup?.postalCode,
      pickupCity: registration.pickup?.city,
      pickupName: registration.pickup?.name,
      pickupPhone: registration.pickup?.phone,
    };
    Object.entries(restored).forEach(([name, entry]) => {
      if (!entry || !form.elements[name]) return;
      const field = form.querySelector(`[name="${name}"][value="${entry}"]`);
      if (field) field.checked = true;
      else form.elements[name].value = entry;
    });
    previousRoute = registration.route;
    selectedRegion.textContent = registration.region;
    selectedRegion.classList.remove('text-white-50');
    updateAdultCategory();
    furthestStep = steps().length - 1;
    showStep('review', false);
  }

  function value(name) {
    return form.elements[name].value?.trim() || '';
  }

  function data() {
    return {
      region: value('region'),
      clothing: value('clothing'),
      adultCategory: value('adultCategory'),
      route: value('route'),
      pickupStreet: value('pickupStreet'),
      pickupPostalCode: value('pickupPostalCode'),
      pickupCity: value('pickupCity'),
      pickupName: value('pickupName'),
      pickupPhone: value('pickupPhone'),
    };
  }

  function steps() {
    const path = ['region', 'clothing', 'route'];
    if (value('route') === 'pickup') {
      path.push('pickup-address', 'pickup-location', 'pickup-contact');
    }
    path.push('review');
    return path;
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
    form.querySelectorAll('[aria-invalid="true"]').forEach((input) => {
      input.removeAttribute('aria-invalid');
      input.classList.remove('is-invalid');
    });
  }

  function showError(message, fieldName) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    const field = form.elements[fieldName];
    const target = field instanceof RadioNodeList ? field[0] : field;
    if (target) {
      target.setAttribute('aria-invalid', 'true');
      target.classList.add('is-invalid');
      target.focus();
    }
  }

  function updateAdultCategory() {
    const visible = ['erwachsene', 'beides'].includes(value('clothing'));
    adultCategory.hidden = !visible;
    if (!visible) {
      form.querySelectorAll('[name="adultCategory"]').forEach((input) => { input.checked = false; });
    }
  }

  function appendReviewRow(label, detail, step) {
    const title = document.createElement('dt');
    title.className = 'col-sm-4 text-body-secondary fw-normal';
    title.textContent = label;
    const description = document.createElement('dd');
    description.className = 'col-sm-8 mb-2';
    const text = document.createElement('span');
    text.textContent = detail;
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'btn btn-link review-edit';
    edit.setAttribute('aria-label', `${label} ändern`);
    edit.title = `${label} ändern`;
    edit.innerHTML = '<svg class="bi" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><use href="./bootstrap-icons.svg#bi-pencil"></use></svg>';
    edit.addEventListener('click', () => showStep(step));
    description.append(text, edit);
    form.querySelector('#form-review').append(title, description);
  }

  function renderReview() {
    const values = data();
    form.querySelector('#form-review').replaceChildren();
    appendReviewRow('Projekt', values.region, 'region');
    const clothing = CLOTHING_LABELS[values.clothing];
    appendReviewRow('Kleidung', values.adultCategory
      ? `${clothing} · ${ADULT_LABELS[values.adultCategory]}`
      : clothing, 'clothing');
    appendReviewRow('Übergabeweg', ROUTE_LABELS[values.route], 'route');

    const nextSteps = form.querySelector('#form-next-steps');
    if (values.route === 'pickup') {
      appendReviewRow('Straße und Hausnummer', values.pickupStreet, 'pickup-address');
      appendReviewRow('Postleitzahl und Ort', `${values.pickupPostalCode} ${values.pickupCity}`, 'pickup-location');
      appendReviewRow('Name', values.pickupName, 'pickup-contact');
      appendReviewRow('Telefonnummer', values.pickupPhone, 'pickup-contact');
      nextSteps.textContent = 'Für die Abholung stimmen wir den Termin telefonisch mit dir ab.';
    } else if (values.route === 'parcel') {
      nextSteps.textContent = 'Dein Angel-Drop-Etikett steht nach der Registrierung als PDF bereit. Für den Versand benötigst du zusätzlich ein frankiertes Versandlabel.';
    } else {
      nextSteps.textContent = 'Übergabeort: Vereinsstraße 10, 04229 Leipzig. Halte deine Spenden-ID bereit.';
    }
  }

  function renderNavigation() {
    const path = steps();
    const currentIndex = path.indexOf(currentStep);
    stepNavigation.replaceChildren();
    path.forEach((key, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `step-link ${index === currentIndex ? 'is-current' : ''}`;
      button.textContent = `${index + 1}. ${STEP_LABELS[key]}`;
      button.disabled = index > furthestStep;
      if (index === currentIndex) button.setAttribute('aria-current', 'step');
      button.addEventListener('click', () => showStep(key));
      item.append(button);
      stepNavigation.append(item);
    });
    const percentage = STEP_PROGRESS[currentStep];
    progressLabel.textContent = STEP_LABELS[currentStep];
    progressCount.textContent = `Schritt ${currentIndex + 1} von ${path.length}`;
    progressBar.style.width = `${percentage}%`;
    progress.querySelector('.progress').setAttribute('aria-valuenow', String(percentage));
    backButton.hidden = currentIndex === 0;
    nextButton.hidden = currentStep === 'review';
    submitButton.hidden = currentStep !== 'review';
  }

  function showStep(key, scroll = true) {
    if (!steps().includes(key)) return;
    currentStep = key;
    clearError();
    fieldsets.forEach((fieldset) => { fieldset.hidden = fieldset.dataset.step !== key; });
    if (key === 'review') renderReview();
    renderNavigation();
    if (scroll) {
      document.querySelector('#mitmachen').scrollIntoView({
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
        block: 'start',
      });
    }
  }

  function validateCurrentStep() {
    const errors = validateDonation(data());
    const field = (STEP_FIELDS[currentStep] || []).find((name) => errors[name]);
    if (field) {
      showError(errors[field], field);
      return false;
    }
    return true;
  }

  function nextStep() {
    if (!validateCurrentStep()) return;
    const path = steps();
    const nextIndex = path.indexOf(currentStep) + 1;
    furthestStep = Math.max(furthestStep, nextIndex);
    showStep(path[nextIndex]);
  }

  function resetPickup() {
    ['pickupStreet', 'pickupPostalCode', 'pickupCity', 'pickupName', 'pickupPhone'].forEach((name) => {
      form.elements[name].value = '';
    });
  }

  function setRegion(region) {
    const option = [...form.querySelectorAll('[name="region"]')]
      .find((input) => input.value === region);
    if (!option) return;
    option.checked = true;
    selectedRegion.textContent = region;
    selectedRegion.classList.remove('text-white-50');
    showStep('region', false);
  }

  form.addEventListener('change', (event) => {
    clearError();
    if (event.target.name === 'clothing') updateAdultCategory();
    if (event.target.name === 'region') {
      selectedRegion.textContent = value('region');
      selectedRegion.classList.remove('text-white-50');
    }
    if (event.target.name === 'route') {
      if (previousRoute === 'pickup' && value('route') !== 'pickup') resetPickup();
      previousRoute = value('route');
      furthestStep = Math.min(furthestStep, 2);
      renderNavigation();
    }
  });
  form.addEventListener('input', clearError);

  phoneInput.addEventListener('input', () => {
    const before = phoneInput.value;
    const cursor = phoneInput.selectionStart ?? before.length;
    const digitCount = before.slice(0, cursor).replace(/\D/gu, '').length;
    const formatted = formatPhoneNumber(before);
    if (formatted === before) return;
    phoneInput.value = formatted;
    let position = 0;
    let seenDigits = 0;
    while (position < formatted.length && seenDigits < digitCount) {
      if (/\d/u.test(formatted[position])) seenDigits += 1;
      position += 1;
    }
    phoneInput.setSelectionRange(cursor === before.length ? formatted.length : position,
      cursor === before.length ? formatted.length : position);
  });

  backButton.addEventListener('click', () => {
    const path = steps();
    showStep(path[path.indexOf(currentStep) - 1]);
  });
  nextButton.addEventListener('click', nextStep);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (currentStep !== 'review') {
      nextStep();
      return;
    }

    const values = data();
    const errors = validateDonation(values);
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      const step = Object.keys(STEP_FIELDS)
        .find((key) => STEP_FIELDS[key].includes(firstError));
      showStep(step);
      showError(errors[firstError], firstError);
      return;
    }

    submitButton.disabled = true;
    const registration = {
      id: savedRegistration?.id || `AD-${crypto.randomUUID().toUpperCase()}`,
      createdAt: savedRegistration?.createdAt || new Date().toISOString(),
      region: values.region,
      clothing: values.clothing,
      adultCategory: values.clothing === 'kinder' ? '' : values.adultCategory,
      route: values.route,
      pickup: values.route === 'pickup' ? {
        street: values.pickupStreet,
        postalCode: values.pickupPostalCode,
        city: values.pickupCity,
        name: values.pickupName,
        phone: values.pickupPhone,
      } : null,
    };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(registration));
      location.assign('./bestaetigung.html');
    } catch {
      submitButton.disabled = false;
      showError('Die Registrierung konnte nicht gespeichert werden. Bitte versuche es erneut.');
    }
  });

  progress.hidden = false;
  actions.hidden = false;
  updateAdultCategory();
  if (savedRegistration) restoreRegistration(savedRegistration);
  else showStep('region', false);
  return { setRegion };
}

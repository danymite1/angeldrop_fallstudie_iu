import {
  createLabelPdf,
  createReceiptPdf,
  downloadPdf,
  nextStepText,
  registrationDetails,
  shareOrDownloadPdf,
} from './receipt.js';

export const STORAGE_KEY = 'angel-drop-registration';

export function readRegistration() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (saved?.id && saved?.createdAt && ['office', 'pickup', 'parcel'].includes(saved.route)) return saved;
  } catch {
    // The form still works if browser session storage is unavailable.
  }
  return null;
}

export function renderConfirmation(root, registration) {
  const details = root.querySelector('#receipt-details');
  const labelActions = root.querySelector('#label-actions');
  details.replaceChildren();
  root.querySelector('#receipt-id').textContent = registration.id;
  registrationDetails(registration).forEach(([label, value]) => {
    const term = document.createElement('dt');
    term.className = 'col-5 col-sm-4 text-body-secondary fw-normal';
    term.textContent = label;
    const description = document.createElement('dd');
    description.className = 'col-7 col-sm-8 mb-2';
    description.textContent = value;
    details.append(term, description);
  });
  root.querySelector('#receipt-next-steps').textContent = nextStepText(registration);

  const parcel = registration.route === 'parcel';
  labelActions.hidden = !parcel;
  root.querySelector('#share-label').hidden = !parcel || root.querySelector('#share-receipt').hidden;
}

export function bindDocumentActions(root, getRegistration) {
  const downloadReceipt = root.querySelector('#download-receipt');
  const shareReceipt = root.querySelector('#share-receipt');
  const downloadLabel = root.querySelector('#download-label');
  const shareLabel = root.querySelector('#share-label');
  const actionError = root.querySelector('#receipt-action-error');
  const shareAvailable = Boolean(navigator.share && navigator.canShare?.({
    files: [new File(['pdf'], 'beleg.pdf', { type: 'application/pdf' })],
  }));
  shareReceipt.hidden = !shareAvailable;
  shareLabel.hidden = !shareAvailable;

  async function deliver(kind, action) {
    const registration = getRegistration();
    if (!registration) return;
    actionError.hidden = true;
    const button = kind === 'label'
      ? (action === 'share' ? shareLabel : downloadLabel)
      : (action === 'share' ? shareReceipt : downloadReceipt);
    button.disabled = true;
    try {
      const pdf = kind === 'label'
        ? createLabelPdf(registration)
        : createReceiptPdf(registration);
      const filename = `Angel-Drop-${kind === 'label' ? 'Etikett' : 'Beleg'}-${registration.id}.pdf`;
      if (action === 'share') {
        await shareOrDownloadPdf(pdf, filename, 'Angel Drop');
      } else {
        downloadPdf(pdf, filename);
      }
    } catch {
      actionError.textContent = 'Das PDF konnte nicht bereitgestellt werden. Bitte versuche es erneut.';
      actionError.hidden = false;
    } finally {
      button.disabled = false;
    }
  }

  downloadReceipt.addEventListener('click', () => deliver('receipt', 'download'));
  shareReceipt.addEventListener('click', () => deliver('receipt', 'share'));
  downloadLabel.addEventListener('click', () => deliver('label', 'download'));
  shareLabel.addEventListener('click', () => deliver('label', 'share'));
}

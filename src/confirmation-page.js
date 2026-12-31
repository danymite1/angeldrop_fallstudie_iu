import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import './navigation.js';
import { bindDocumentActions, readRegistration, renderConfirmation } from './confirmation-view.js';

const root = document.querySelector('#confirmation-content');
const registration = readRegistration();
if (registration) {
  bindDocumentActions(root, () => registration);
  renderConfirmation(root, registration);
  const project = registration.region === 'Sudan'
    ? 'im Sudan'
    : `in ${registration.region === 'Ukraine' ? 'der Ukraine' : 'Syrien'}`;
  document.querySelector('#completion-summary').textContent = `Dein Angel Drop wurde für das Projekt ${project} erfasst.`;
  root.hidden = false;
} else {
  document.querySelector('#confirmation-empty').hidden = false;
  document.querySelector('#completion-title').textContent = 'Registriere deinen Angel Drop.';
  document.querySelector('#completion-summary').textContent = 'Wähle ein Projekt und gib an, wie deine Kleiderspende zu uns kommt.';
}

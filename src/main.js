import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';
import './navigation.js';
import { initDonationForm } from './form.js';

const donationForm = initDonationForm();
const projectCards = [...document.querySelectorAll('.project-card')];

function showProject(id) {
  const selected = projectCards.find((card) => card.id === id);
  if (!selected) return;
  projectCards.forEach((card) => { card.open = card === selected; });
}

document.querySelectorAll('[data-project]').forEach((link) => {
  link.addEventListener('click', () => showProject(link.dataset.project));
});

projectCards.forEach((card) => {
  card.addEventListener('toggle', () => {
    if (card.open) projectCards.filter((other) => other !== card).forEach((other) => { other.open = false; });
  });
});

window.addEventListener('hashchange', () => showProject(location.hash.slice(1)));
showProject(location.hash.slice(1));

document.querySelectorAll('[data-region]').forEach((link) => {
  link.addEventListener('click', () => {
    donationForm.setRegion(link.dataset.region);
  });
});

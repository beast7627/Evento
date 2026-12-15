const planner = document.querySelector('#planner');
const form = document.querySelector('#planner-form');
const steps = [...document.querySelectorAll('.form-step')];
const progressFill = document.querySelector('.progress-bar i');
const progressStep = document.querySelector('.progress span b');
const nextButton = document.querySelector('.next-button');
const backButton = document.querySelector('.back-button');
let currentStep = 1;

function setStep(step) {
  currentStep = step;
  steps.forEach(item => item.classList.toggle('active', Number(item.dataset.step) === step));
  progressFill.style.width = `${step * 25}%`;
  progressStep.textContent = step;
  backButton.disabled = step === 1;
  nextButton.textContent = step === 4 ? 'Send enquiry' : 'Continue';
}

function openPlanner(eventType = '') {
  document.querySelector('.form-success').classList.remove('active');
  document.querySelector('.form-nav').style.display = '';
  document.querySelector('.progress').style.visibility = '';
  setStep(1);
  if (eventType) {
    const exact = form.querySelector(`input[name="event"][value="${eventType}"]`);
    const fallback = form.querySelector('input[name="event"][value="Custom"]');
    (exact || fallback).checked = true;
    const destination = eventType.match(/in (.+)$/);
    if (destination) form.elements.location.value = destination[1];
  }
  planner.showModal();
  document.body.style.overflow = 'hidden';
}

document.querySelectorAll('[data-open-planner]').forEach(button => button.addEventListener('click', () => openPlanner()));
document.querySelectorAll('.event-card').forEach(card => card.addEventListener('click', () => openPlanner(card.dataset.type)));
document.querySelectorAll('.destination-card').forEach(card => card.addEventListener('click', () => openPlanner(card.dataset.type)));
document.querySelector('.close-planner').addEventListener('click', () => planner.close());
document.querySelector('.close-success').addEventListener('click', () => planner.close());
planner.addEventListener('close', () => { document.body.style.overflow = ''; });
planner.addEventListener('click', event => { if (event.target === planner) planner.close(); });

nextButton.addEventListener('click', () => {
  const activeStep = steps[currentStep - 1];
  const required = [...activeStep.querySelectorAll('[required]')];
  const valid = required.every(input => {
    if (input.type === 'radio') return activeStep.querySelector(`input[name="${input.name}"]:checked`);
    return input.reportValidity();
  });
  if (!valid) {
    const first = required.find(input => input.type !== 'radio' && !input.checkValidity());
    if (first) first.reportValidity();
    else activeStep.querySelector('.choice-grid')?.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
    return;
  }
  if (currentStep < 4) setStep(currentStep + 1);
  else {
    const name = form.elements.name.value.trim() || 'there';
    const eventName = form.elements.event.value || 'Custom event';
    const location = form.elements.location.value.trim() || 'Rajasthan';
    const guests = form.elements.guests.value || 'To be decided';
    const budget = form.elements.budget.value || 'To be decided';
    const services = [...form.querySelectorAll('input[name="services"]:checked')].map(item => item.value);
    document.querySelector('.success-name').textContent = name;
    const summary = document.querySelector('.brief-summary');
    summary.replaceChildren();
    [['Occasion', eventName], ['Location', location], ['Guests', guests], ['Budget', budget]].forEach(([label, value]) => {
      const item = document.createElement('span');
      const detail = document.createElement('strong');
      item.append(document.createTextNode(label));
      detail.textContent = value;
      item.append(detail);
      summary.append(item);
    });
    const message = `Hello EVENTO, I'm ${name}. I'd like to plan a ${eventName} in ${location}. Guest count: ${guests}. Budget: ${budget}. Services: ${services.join(', ') || 'To be discussed'}.`;
    document.querySelector('[data-whatsapp-brief]').href = `https://wa.me/911234567890?text=${encodeURIComponent(message)}`;
    steps.forEach(step => step.classList.remove('active'));
    document.querySelector('.form-success').classList.add('active');
    document.querySelector('.form-nav').style.display = 'none';
    document.querySelector('.progress').style.visibility = 'hidden';
  }
});

backButton.addEventListener('click', () => currentStep > 1 && setStep(currentStep - 1));

const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
menuButton.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  mobileNav.hidden = false;
  menuButton.setAttribute('aria-expanded', String(open));
});
mobileNav.querySelectorAll('a,button').forEach(item => item.addEventListener('click', () => {
  mobileNav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.filters button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  document.querySelectorAll('.portfolio-card').forEach(card => {
    card.classList.toggle('hidden', button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter);
  });
}));

document.querySelectorAll('details').forEach(detail => detail.addEventListener('toggle', () => {
  if (detail.open) document.querySelectorAll('details').forEach(other => { if (other !== detail) other.open = false; });
}));

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), {threshold: .12});
document.querySelectorAll('.reveal').forEach(item => observer.observe(item));

setStep(1);

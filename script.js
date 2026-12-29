const planner = document.querySelector('#planner');
const form = document.querySelector('#planner-form');
const steps = [...document.querySelectorAll('.form-step')];
const progressFill = document.querySelector('.progress-bar i');
const progressStep = document.querySelector('.progress span b');
const nextButton = document.querySelector('.next-button');
const backButton = document.querySelector('.back-button');
let currentStep = 1;
let currentEnquiryId = '';
const GOOGLE_SHEETS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwjIkqtGKdYPSdUTQRqeP94Ulcwkp-znxkvKtxsxCv3uL7jVGi3_Bwo7Vid1yU0-G7y/exec';

function logEnquiryToGoogleSheets(channel) {
  if (!GOOGLE_SHEETS_WEB_APP_URL) return;
  const whatsappLink = document.querySelector('[data-whatsapp-brief]');
  const emailLink = document.querySelector('[data-email-brief]');
  if (whatsappLink.dataset.logged === 'true' || emailLink.dataset.logged === 'true') return;

  const payload = new URLSearchParams({
    enquiryId: currentEnquiryId,
    name: form.elements.name.value.trim(),
    phone: form.elements.phone.value.trim(),
    email: form.elements.email.value.trim(),
    occasion: form.elements.event.value,
    eventDate: form.elements.date.value,
    location: form.elements.location.value.trim(),
    guests: form.elements.guests.value === 'Custom' ? form.elements.customGuests.value : form.elements.guests.value,
    budget: form.elements.budget.value === 'Custom' ? form.elements.customBudget.value.trim() : form.elements.budget.value,
    services: [...form.querySelectorAll('input[name="services"]:checked')].map(item => item.value).join(', '),
    notes: form.elements.message.value.trim(),
    channel,
    pageUrl: window.location.href
  });
  navigator.sendBeacon(GOOGLE_SHEETS_WEB_APP_URL, payload);
  whatsappLink.dataset.logged = 'true';
  emailLink.dataset.logged = 'true';
}

document.querySelector('[data-whatsapp-brief]').addEventListener('click', () => logEnquiryToGoogleSheets('WhatsApp'));
document.querySelector('[data-email-brief]').addEventListener('click', () => logEnquiryToGoogleSheets('Email'));

const budgetRanges = {
  Wedding: ['Under ₹5 lakh', '₹5–15 lakh', '₹15–30 lakh', '₹30–60 lakh', '₹60 lakh+'],
  Corporate: ['Under ₹1 lakh', '₹1–5 lakh', '₹5–15 lakh', '₹15–30 lakh', '₹30 lakh+'],
  Birthday: ['Under ₹25,000', '₹25,000–50,000', '₹50,000–1 lakh', '₹1–3 lakh', '₹3 lakh+'],
  Festival: ['Under ₹5 lakh', '₹5–15 lakh', '₹15–30 lakh', '₹30–60 lakh', '₹60 lakh+'],
  Cultural: ['Under ₹1 lakh', '₹1–5 lakh', '₹5–15 lakh', '₹15–30 lakh', '₹30 lakh+'],
  Custom: ['Under ₹50,000', '₹50,000–2 lakh', '₹2–5 lakh', '₹5–15 lakh', '₹15 lakh+']
};

function updateBudgetOptions(eventType) {
  const budget = form.elements.budget;
  const selected = budget.value;
  budget.replaceChildren(new Option('Select a range', ''));
  (budgetRanges[eventType] || budgetRanges.Custom).forEach(range => budget.add(new Option(range, range)));
  budget.add(new Option('Not decided yet', 'Not decided yet'));
  budget.add(new Option('Custom budget', 'Custom'));
  if ([...budget.options].some(option => option.value === selected)) budget.value = selected;
  toggleCustomField(budget, form.elements.customBudget);
}

function toggleCustomField(select, input) {
  const isCustom = select.value === 'Custom';
  input.classList.toggle('visible', isCustom);
  input.required = isCustom;
  if (!isCustom) input.value = '';
}

function setStep(step) {
  currentStep = step;
  steps.forEach(item => item.classList.toggle('active', Number(item.dataset.step) === step));
  progressFill.style.width = `${step * 25}%`;
  progressStep.textContent = step;
  backButton.disabled = step === 1;
  nextButton.textContent = step === 4 ? 'Review your plan' : 'Continue';
}

function openPlanner(eventType = '') {
  currentEnquiryId = globalThis.crypto?.randomUUID?.() || `evt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  document.querySelector('.form-success').classList.remove('active');
  document.querySelector('.form-nav').style.display = '';
  document.querySelector('.progress').style.visibility = '';
  setStep(1);
  if (eventType) {
    const exact = form.querySelector(`input[name="event"][value="${eventType}"]`);
    const fallback = form.querySelector('input[name="event"][value="Custom"]');
    (exact || fallback).checked = true;
    updateBudgetOptions((exact || fallback).value);
    const destination = eventType.match(/in (.+)$/);
    if (destination) form.elements.location.value = destination[1];
  }
  planner.showModal();
  document.body.style.overflow = 'hidden';
}

form.querySelectorAll('input[name="event"]').forEach(input => input.addEventListener('change', () => {
  updateBudgetOptions(input.value);
  document.querySelector('[data-error="event"]').textContent = '';
}));
form.elements.guests.addEventListener('change', () => toggleCustomField(form.elements.guests, form.elements.customGuests));
form.elements.budget.addEventListener('change', () => toggleCustomField(form.elements.budget, form.elements.customBudget));
form.querySelectorAll('input[name="services"]').forEach(input => input.addEventListener('change', () => {
  if (form.querySelector('input[name="services"]:checked')) document.querySelector('[data-error="services"]').textContent = '';
}));

document.querySelectorAll('[data-open-planner]').forEach(button => button.addEventListener('click', () => openPlanner()));
document.querySelectorAll('.event-card').forEach(card => card.addEventListener('click', () => openPlanner(card.dataset.type)));
document.querySelectorAll('.destination-card').forEach(card => card.addEventListener('click', () => openPlanner(card.dataset.type)));
document.querySelector('.close-planner').addEventListener('click', () => planner.close());
document.querySelector('.close-success')?.addEventListener('click', () => planner.close());
document.querySelector('.edit-plan').addEventListener('click', () => {
  document.querySelector('[data-whatsapp-brief]').dataset.logged = 'false';
  document.querySelector('[data-email-brief]').dataset.logged = 'false';
  document.querySelector('.form-success').classList.remove('active');
  document.querySelector('.form-nav').style.display = '';
  document.querySelector('.progress').style.visibility = '';
  setStep(4);
});
planner.addEventListener('close', () => { document.body.style.overflow = ''; });
planner.addEventListener('click', event => { if (event.target === planner) planner.close(); });

nextButton.addEventListener('click', () => {
  const activeStep = steps[currentStep - 1];
  if (currentStep === 1 && !form.querySelector('input[name="event"]:checked')) {
    document.querySelector('[data-error="event"]').textContent = 'Please select an event type to continue.';
    activeStep.querySelector('.choice-grid').animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
    return;
  }
  if (currentStep === 3 && !form.querySelector('input[name="services"]:checked')) {
    document.querySelector('[data-error="services"]').textContent = 'Please select at least one service to continue.';
    activeStep.querySelector('.choice-grid').animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
    return;
  }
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
    const guests = form.elements.guests.value === 'Custom' ? `${form.elements.customGuests.value} guests` : form.elements.guests.value;
    const budget = form.elements.budget.value === 'Custom' ? form.elements.customBudget.value.trim() : form.elements.budget.value;
    const services = [...form.querySelectorAll('input[name="services"]:checked')].map(item => item.value);
    document.querySelector('.success-name').textContent = name;
    const summary = document.querySelector('.brief-summary');
    summary.replaceChildren();
    const eventDate = form.elements.date.value || 'To be confirmed';
    const serviceText = services.join(', ') || 'To be discussed';
    const phone = form.elements.phone.value.trim();
    const email = form.elements.email.value.trim() || 'Not provided';
    const notes = form.elements.message.value.trim() || 'No additional note';
    [['Occasion', eventName], ['Location', location], ['Event date', eventDate], ['Guests', guests], ['Budget', budget], ['Services', serviceText], ['Phone', phone], ['Email', email], ['Notes', notes]].forEach(([label, value]) => {
      const item = document.createElement('span');
      const detail = document.createElement('strong');
      item.append(document.createTextNode(label));
      detail.textContent = value;
      item.append(detail);
      summary.append(item);
    });
    const message = `Hello EVENTO BY ROYALS, I'm ${name}. Here is my event plan for review:\n\nOccasion: ${eventName}\nLocation: ${location}\nPreferred date: ${eventDate}\nGuest count: ${guests}\nBudget: ${budget}\nServices: ${serviceText}\nPhone: ${phone}\nEmail: ${email}\nAdditional notes: ${notes}`;
    document.querySelector('[data-whatsapp-brief]').href = `https://wa.me/918769888100?text=${encodeURIComponent(message)}`;
    document.querySelector('[data-email-brief]').href = `mailto:EventoByRoyals@gmail.com?subject=${encodeURIComponent(`EVENTO BY ROYALS plan — ${eventName} — ${name}`)}&body=${encodeURIComponent(message)}`;
    logEnquiryToGoogleSheets('Enquiry form');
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

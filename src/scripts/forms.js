const PAGE_FIELD = 'Q8mqK6YWLAExkUX84K1R';

function show(el) {
  if (el) el.hidden = false;
}
function hide(el) {
  if (el) el.hidden = true;
}

async function postSubmit(payload) {
  const response = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response.json();
}

function track(goal, logPath, gtagEvent) {
  try {
    if (typeof clicky !== 'undefined') {
      if (typeof clicky.goal === 'function') clicky.goal(goal);
      if (typeof clicky.log === 'function') clicky.log(logPath, goal);
    }
  } catch (e) {}
  try {
    if (typeof gtag === 'function' && gtagEvent) gtag('event', gtagEvent.name, gtagEvent.params);
  } catch (e) {}
}

export function bindNewsletter(root = document) {
  root.querySelectorAll('[data-newsletter-form]').forEach((form) => {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const errorEl = form.querySelector('[data-error]');
      const successEl = form.parentElement.querySelector('[data-success]');
      const button = form.querySelector('button[type="submit"]');
      hide(errorEl);
      const firstName = form.first_name.value.trim();
      const email = form.email.value.trim();
      if (!firstName || !email) {
        errorEl.textContent = 'Please fill in your name and email.';
        show(errorEl);
        return;
      }
      button.disabled = true;
      button.textContent = 'Joining...';
      try {
        const result = await postSubmit({
          first_name: firstName,
          email,
          source: 'WeAddBots Website - Newsletter',
          tags: ['WAB-Website-Lead', 'WAB-Newsletter'],
          customFields: [{ id: PAGE_FIELD, field_value: window.location.href }],
        });
        if (result.success) {
          hide(form);
          show(successEl);
          track('Newsletter Signup', '#newsletter/signup', {
            name: 'sign_up',
            params: { form_id: 'newsletter-form', method: 'newsletter' },
          });
        } else {
          errorEl.textContent = 'Something went wrong. Please try again.';
          show(errorEl);
          button.disabled = false;
          button.textContent = 'Join the List';
        }
      } catch (err) {
        errorEl.textContent = 'Connection error. Please try again in a moment.';
        show(errorEl);
        button.disabled = false;
        button.textContent = 'Join the List';
      }
    });
  });
}

export function bindContact(root = document) {
  const form = root.querySelector('#contact-form');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorEl = form.querySelector('[data-error]');
    const successEl = document.getElementById('contact-success');
    const button = form.querySelector('button[type="submit"]');
    hide(errorEl);
    const firstName = form.first_name.value.trim();
    const email = form.email.value.trim();
    if (!firstName || !email) {
      errorEl.textContent = 'Please fill in your first name and email.';
      show(errorEl);
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending...';
    const inquiryType = form.inquiry_type.value;
    const payload = {
      first_name: firstName,
      last_name: form.last_name.value.trim(),
      email,
      phone: form.phone.value.trim(),
      source: 'WeAddBots Website - Contact',
      tags: ['WAB-Website-Lead', 'WAB-Contact', inquiryType],
      customFields: [
        { id: 'eITRQJpf0jUlGI8aOm6o', field_value: inquiryType },
        { id: PAGE_FIELD, field_value: window.location.href },
      ],
    };
    const companyName = form.company_name.value.trim();
    if (companyName) payload.companyName = companyName;
    const message = form.message.value.trim();
    if (message) payload.customFields.push({ id: 'KgJnGSZT2gnK4LvWbTnZ', field_value: message });
    try {
      const result = await postSubmit(payload);
      if (result.success) {
        hide(form);
        show(successEl);
        track('Contact Form Submitted', '#contact/form-submit', {
          name: 'generate_lead',
          params: { form_id: 'contact-form', lead_type: 'contact_form' },
        });
      } else {
        errorEl.textContent = 'Something went wrong. Please try again or reach out via LinkedIn.';
        show(errorEl);
        button.disabled = false;
        button.textContent = 'Send Message';
      }
    } catch (err) {
      errorEl.textContent = 'Connection error. Please try again in a moment.';
      show(errorEl);
      button.disabled = false;
      button.textContent = 'Send Message';
    }
  });
}

export function bindRsvp(root = document) {
  const form = root.querySelector('#rsvp-form');
  if (!form || form.dataset.bound) return;
  form.dataset.bound = '1';
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorEl = form.querySelector('[data-error]');
    const successEl = document.getElementById('rsvp-success');
    const button = form.querySelector('button[type="submit"]');
    hide(errorEl);
    const firstName = form.first_name.value.trim();
    const email = form.email.value.trim();
    if (!firstName || !email) {
      errorEl.textContent = 'Please fill in your first name and email.';
      show(errorEl);
      return;
    }
    button.disabled = true;
    button.textContent = 'Submitting...';
    const selectedDates = [];
    const eventNames = [];
    document.querySelectorAll('input[name="event_dates"]:checked').forEach((box) => {
      selectedDates.push(box.value);
      eventNames.push(box.dataset.name);
    });
    const notifyFuture = document.getElementById('notify_future')?.checked;
    const tags = ['WAB-Website-Lead', 'WAB-Meetup-Attendee', 'WAB-Newsletter', ...selectedDates];
    if (notifyFuture) tags.push('WAB-Notify-Future-Meetups');
    const prefArea = form.preferred_area.value.trim();
    const prefTime = form.preferred_time.value.trim();
    const prefVenue = form.venue_suggestion.value.trim();
    const prefs = [
      prefArea ? `Areas: ${prefArea}` : '',
      prefTime ? `Times: ${prefTime}` : '',
      prefVenue ? `Venues: ${prefVenue}` : '',
    ].filter(Boolean).join(' | ');
    try {
      const result = await postSubmit({
        first_name: firstName,
        last_name: form.last_name.value.trim(),
        email,
        phone: form.phone.value.trim(),
        source: 'WeAddBots Website - Event RSVP',
        tags,
        customFields: [
          { id: 'eITRQJpf0jUlGI8aOm6o', field_value: 'Event RSVP' },
          { id: 'nWoiZK1FlDAvd4qKSVMI', field_value: form.ai_question.value.trim() },
          { id: 'pGVZpiJGCT9XgPJalNSC', field_value: prefs },
          { id: 'vo9iUqMmSpGpCEFM5C66', field_value: eventNames.join(', ') || 'Future meetups' },
          { id: PAGE_FIELD, field_value: window.location.href },
        ],
      });
      if (result.success) {
        hide(form);
        show(successEl);
        document.querySelectorAll('.date-card, .notify-checkbox').forEach((el) => {
          el.style.opacity = '0.5';
          el.style.pointerEvents = 'none';
        });
        track('Event RSVP Submitted', '#event/rsvp-submit', {
          name: 'event_rsvp',
          params: { form_id: 'rsvp-form', lead_type: 'meetup_rsvp' },
        });
      } else {
        errorEl.textContent = 'Something went wrong. Please try again or email us directly.';
        show(errorEl);
        button.disabled = false;
        button.textContent = 'RSVP for the meetup';
      }
    } catch (err) {
      errorEl.textContent = 'Connection error. Please try again in a moment.';
      show(errorEl);
      button.disabled = false;
      button.textContent = 'RSVP for the meetup';
    }
  });
}

export function bindUnsubscribe(root = document) {
  const button = root.querySelector('#unsub-btn');
  if (!button || button.dataset.bound) return;
  button.dataset.bound = '1';
  button.addEventListener('click', async () => {
    const email = new URLSearchParams(window.location.search).get('email') || '';
    const confirmEl = document.getElementById('unsub-confirm');
    const successEl = document.getElementById('unsub-success');
    const errorEl = document.getElementById('unsub-error');
    if (!email) {
      hide(confirmEl);
      show(errorEl);
      return;
    }
    button.disabled = true;
    button.textContent = 'Processing...';
    try {
      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      hide(confirmEl);
      if (result.success) show(successEl);
      else show(errorEl);
    } catch (e) {
      hide(confirmEl);
      show(errorEl);
    }
  });
}

/* MY DIGITAL FOOTPRINT — secure Supabase-backed public contact form.
   Load this file AFTER auth.js so window.mdfSupabase is initialized. */
(() => {
  'use strict';

  const form = document.getElementById('cf');
  if (!form) return;

  const note = document.getElementById('cfNote');
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.innerHTML : '';
  let sending = false;

  function showMessage(text, kind) {
    if (!note) return;
    note.textContent = text;
    note.classList.toggle('ok', kind === 'success');
    note.classList.toggle('error', kind === 'error');
  }

  // Capture phase prevents the legacy app.js demo handler from falsely
  // showing a success message and clearing the form before Supabase saves it.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (sending) return;

    const client = window.mdfSupabase;
    if (!client) {
      showMessage('Contact form is not connected. Please refresh and try again.', 'error');
      return;
    }

    const name = String(form.elements.name?.value || '').trim();
    const email = String(form.elements.email?.value || '').trim();
    const subject = String(form.elements.subject?.value || '').trim();
    const message = String(form.elements.msg?.value || '').trim();

    if (name.length < 1 || name.length > 100) {
      showMessage('Please enter a name (maximum 100 characters).', 'error');
      return;
    }
    if (email.length < 5 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }
    if (subject.length > 150) {
      showMessage('Subject must be 150 characters or fewer.', 'error');
      return;
    }
    if (message.length < 5 || message.length > 5000) {
      showMessage('Message must be between 5 and 5000 characters.', 'error');
      return;
    }

    sending = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
    }
    showMessage('Sending your message…', '');

    try {
      const { error } = await client.from('contact_messages').insert({
        name,
        email,
        subject,
        message
      });
      if (error) throw error;

      form.reset();
      showMessage('Thank you. Your message has been saved successfully.', 'success');
    } catch (error) {
      console.error('Contact message submission failed:', error);
      showMessage('Your message could not be saved. Please try again later.', 'error');
    } finally {
      sending = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonText;
      }
    }
  }, true);
})();

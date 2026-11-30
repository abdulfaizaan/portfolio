'use client';

import { useState } from 'react';
import { submitInquiry } from './actions';

export default function ContactForm() {
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const res = await submitInquiry(new FormData(form));
    if (res.ok) {
      form.reset();
      showToast('Enquiry sent — talk soon!');
    } else {
      showToast(res.error || 'Something went wrong, please try again.');
    }
  }

  return (
    <form className="contact-form reveal" id="contactForm" onSubmit={onSubmit}>
      <input className="field" name="name" placeholder="Your name" required />
      <input className="field" type="email" name="email" placeholder="Email address" required />
      <select className="field" name="type" defaultValue="">
        <option value="">What are you looking for?</option>
        <option>Website / landing page</option>
        <option>Web application</option>
        <option>Freelance collaboration</option>
        <option>Internship / opportunity</option>
        <option>Something else</option>
      </select>
      <textarea
        className="field"
        name="message"
        placeholder="Tell me a little about it..."
        required
      />
      <button className="btn primary" type="submit">
        Send enquiry ↗
      </button>
      <div className="form-note" style={toast ? { color: 'var(--green)' } : undefined}>
        {toast || 'Project requests land straight in my inbox.'}
      </div>
    </form>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInquiry(data) {
  const name = String(data.name ?? '').trim();
  const email = String(data.email ?? '').trim();
  const type = String(data.type ?? '').trim();
  const message = String(data.message ?? '').trim();

  if (!name || name.length > 200) {
    return { ok: false, error: 'Please enter your name (max 200 characters).' };
  }
  if (!email || email.length > 320 || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (type.length > 100) {
    return { ok: false, error: 'Please choose a shorter project type.' };
  }
  if (!message || message.length > 5000) {
    return {
      ok: false,
      error: 'Please include a message (max 5000 characters).',
    };
  }
  return { ok: true, value: { name, email, type, message } };
}

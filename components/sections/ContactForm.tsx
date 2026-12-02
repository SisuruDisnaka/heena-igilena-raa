'use client';

import { useState, type FormEvent } from 'react';

/** Works without a backend: opens the visitor's mail client addressed to the organisers. Rendered only when an email is configured. */
export function ContactForm({ email }: { email: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const n = String(f.get('n') ?? '').trim();
    const mail = String(f.get('e') ?? '').trim();
    const m = String(f.get('m') ?? '').trim();
    const next: Record<string, string> = {};
    if (!n) next.n = 'Please fill in this field.';
    if (!mail) next.e = 'Please fill in this field.';
    else if (!/^\S+@\S+\.\S+$/.test(mail)) next.e = 'Enter a valid email address.';
    if (!m) next.m = 'Please fill in this field.';
    setErrors(next);
    if (Object.keys(next).length) return;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent('Heena Igilena Raa 2026 message from ' + n)}&body=${encodeURIComponent(m + '\n\n' + mail)}`;
  }

  return (
    <form id="f" noValidate onSubmit={onSubmit}>
      <label>Name<input name="n" autoComplete="name" required /><span className="err" aria-live="polite">{errors.n}</span></label>
      <label>Email<input name="e" type="email" autoComplete="email" required /><span className="err" aria-live="polite">{errors.e}</span></label>
      <label>Message<textarea name="m" rows={4} required /><span className="err" aria-live="polite">{errors.m}</span></label>
      <button className="btn pri" type="submit">Send by email</button>
    </form>
  );
}

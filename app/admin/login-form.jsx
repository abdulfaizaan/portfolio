'use client';

import { useActionState } from 'react';
import { login } from '../actions';

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} style={{ display: 'grid', gap: 12 }}>
      <input
        className="field"
        name="username"
        placeholder="Username"
        required
        autoComplete="username"
      />
      <input
        className="field"
        type="password"
        name="password"
        placeholder="Password"
        required
        autoComplete="current-password"
      />
      {state?.error && (
        <p style={{ color: '#ff9b9b', fontSize: 12, margin: 0 }}>{state.error}</p>
      )}
      <button
        className="btn primary"
        type="submit"
        disabled={pending}
        style={{ justifyContent: 'center' }}
      >
        {pending ? 'Signing in…' : 'Sign in ↗'}
      </button>
    </form>
  );
}

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifySession, SESSION_COOKIE } from '../../lib/auth';
import LoginForm from './login-form';

export default async function AdminPage() {
  const store = await cookies();
  if (verifySession(store.get(SESSION_COOKIE)?.value)) redirect('/admin/dashboard');

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'var(--bg)',
      }}
    >
      <div
        style={{
          width: 'min(380px, calc(100% - 48px))',
          background: 'var(--panel)',
          border: '1px solid var(--line)',
          padding: '34px',
        }}
      >
        <div className="logo" style={{ marginBottom: 30 }}>
          faizaan<span>.</span>
        </div>
        <div className="eyebrow">Control centre</div>
        <h1 style={{ fontSize: 26, letterSpacing: '-0.05em', margin: '12px 0 6px' }}>
          Admin access
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 12, margin: '0 0 22px' }}>
          Authorised access only. Sessions last 30 days.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}

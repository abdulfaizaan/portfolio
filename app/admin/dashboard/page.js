import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifySession, SESSION_COOKIE } from '../../../lib/auth';
import { getProjects, getInquiries, getProfile } from '../../../lib/db';
import Shell from './shell';

export default async function DashboardPage() {
  const store = await cookies();
  if (!verifySession(store.get(SESSION_COOKIE)?.value)) redirect('/admin');

  return (
    <Shell projects={getProjects()} inquiries={getInquiries()} profile={getProfile()} />
  );
}

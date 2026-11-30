'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  addInquiry,
  addProject,
  deleteProject,
  deleteInquiry,
  markInquiryRead,
  updateProfile,
} from '../lib/db';
import { validateInquiry } from '../lib/validate';
import { sendNewInquiryEmail } from '../lib/mail';
import {
  signSession,
  verifySession,
  checkCredentials,
  SESSION_COOKIE,
} from '../lib/auth';

async function requireAdmin() {
  const store = await cookies();
  if (!verifySession(store.get(SESSION_COOKIE)?.value)) {
    throw new Error('Not authenticated');
  }
}

export async function submitInquiry(formData) {
  const check = validateInquiry(Object.fromEntries(formData));
  if (!check.ok) return { ok: false, error: check.error };
  const id = addInquiry(check.value);
  try {
    await sendNewInquiryEmail({ id, ...check.value });
  } catch (err) {
    // The inquiry is already stored and visible in the admin panel — never fail the request
    console.error('[mail] failed to send inquiry email:', err?.message ?? err);
  }
  return { ok: true };
}

export async function login(prevState, formData) {
  const username = String(formData.get('username') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!checkCredentials(username, password)) {
    return { error: 'Invalid username or password.' };
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, signSession(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect('/admin/dashboard');
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/');
}

export async function addProjectAction(formData) {
  await requireAdmin();
  const name = String(formData.get('name') ?? '').trim();
  const category = String(formData.get('category') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const tags = String(formData.get('tags') ?? '').trim();
  const year = String(formData.get('year') ?? '').trim();
  if (!name || !category || !description) {
    return { ok: false, error: 'Name, category and description are required.' };
  }
  addProject({ name, category, description, tags, year });
  revalidatePath('/');
  return { ok: true };
}

export async function deleteProjectAction(formData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return { ok: false, error: 'Invalid project.' };
  deleteProject(id);
  revalidatePath('/');
  return { ok: true };
}

export async function deleteInquiryAction(formData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return { ok: false, error: 'Invalid inquiry.' };
  deleteInquiry(id);
  return { ok: true };
}

export async function markInquiryReadAction(formData) {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) return { ok: false, error: 'Invalid inquiry.' };
  markInquiryRead(id);
  return { ok: true };
}

export async function saveProfileAction(formData) {
  await requireAdmin();
  const fields = {
    display_name: String(formData.get('display_name') ?? '').trim(),
    title: String(formData.get('title') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
    location: String(formData.get('location') ?? '').trim(),
    bio: String(formData.get('bio') ?? '').trim(),
    github: String(formData.get('github') ?? '').trim(),
    linkedin: String(formData.get('linkedin') ?? '').trim(),
  };
  if (!fields.display_name || !fields.email) {
    return { ok: false, error: 'Display name and email are required.' };
  }
  updateProfile(fields);
  revalidatePath('/');
  return { ok: true };
}

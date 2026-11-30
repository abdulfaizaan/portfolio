import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate the DB and auth config from the real .env values
const tmpDb = path.join(os.tmpdir(), `portfolio-test-${process.pid}-${Date.now()}.db`);
process.env.DB_PATH = tmpDb;
process.env.ADMIN_USERNAME = 'testadmin';
process.env.ADMIN_PASSWORD = 'testpass';
process.env.SESSION_SECRET = 'test-secret';
delete process.env.GMAIL_APP_PASSWORD;

const db = await import('../lib/db.js');

after(() => {
  db.closeDb();
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(tmpDb + suffix);
    } catch {}
  }
});

test('seeds 4 sample projects on first init', () => {
  const projects = db.getProjects();
  assert.equal(projects.length, 4);
  assert.equal(projects[0].name, 'Career Compass');
  assert.equal(projects[3].name, 'PhishGuard AI');
});

test('seed runs only once across reopen', () => {
  db.closeDb();
  assert.equal(db.getProjects().length, 4);
});

test('add and delete project', () => {
  const id = db.addProject({
    name: 'Test Project',
    category: 'TEST',
    description: 'A test project.',
    tags: 'Node.js',
    year: '2026',
  });
  assert.ok(id > 0);
  assert.equal(db.getProjects().length, 5);
  assert.equal(db.deleteProject(id), 1);
  assert.equal(db.getProjects().length, 4);
});

test('inquiry lifecycle: add, list, mark read, delete', () => {
  const id = db.addInquiry({
    name: 'Jane',
    email: 'jane@example.com',
    type: 'Web application',
    message: 'Hello there, I need a site.',
  });
  let items = db.getInquiries();
  assert.equal(items.length, 1);
  assert.equal(items[0].is_read, 0);
  assert.equal(db.markInquiryRead(id), 1);
  items = db.getInquiries();
  assert.equal(items[0].is_read, 1);
  assert.equal(db.deleteInquiry(id), 1);
  assert.equal(db.getInquiries().length, 0);
});

test('profile seeded and updatable', () => {
  const p = db.getProfile();
  assert.equal(p.display_name, 'Abdul Faizaan');
  assert.equal(db.updateProfile({ bio: 'Updated bio.' }), 1);
  assert.equal(db.getProfile().bio, 'Updated bio.');
  // Unknown fields are ignored
  assert.equal(db.updateProfile({ evil: 'x' }), 0);
});

test('valid session verifies', async () => {
  const { signSession, verifySession } = await import('../lib/auth.js');
  const token = signSession();
  assert.equal(verifySession(token), true);
});

test('tampered, malformed and foreign tokens rejected', async () => {
  const { signSession, verifySession } = await import('../lib/auth.js');
  const token = signSession();
  const payload = token.slice(0, token.lastIndexOf('.'));
  const sig = token.slice(token.lastIndexOf('.') + 1);

  // Same signature, different payload
  const forgedPayload = Buffer.from(
    JSON.stringify({ admin: true, exp: Date.now() + 100000 })
  ).toString('base64url');
  assert.equal(verifySession(`${forgedPayload}.${sig}`), false);
  // Appended garbage
  assert.equal(verifySession(`${payload}.${sig}x`), false);
  // Malformed inputs
  assert.equal(verifySession(''), false);
  assert.equal(verifySession(undefined), false);
  assert.equal(verifySession('no-dot-here'), false);
  // Signed with a different secret
  const foreignSig = crypto
    .createHmac('sha256', 'other-secret')
    .update(payload)
    .digest('hex');
  assert.equal(verifySession(`${payload}.${foreignSig}`), false);
});

test('expired session rejected', async () => {
  const { verifySession } = await import('../lib/auth.js');
  const payload = Buffer.from(
    JSON.stringify({ admin: true, exp: Date.now() - 1000 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', process.env.SESSION_SECRET)
    .update(payload)
    .digest('hex');
  assert.equal(verifySession(`${payload}.${sig}`), false);
});

test('credentials check accepts correct and rejects wrong values', async () => {
  const { checkCredentials } = await import('../lib/auth.js');
  assert.equal(checkCredentials('testadmin', 'testpass'), true);
  assert.equal(checkCredentials('testadmin', 'wrong'), false);
  assert.equal(checkCredentials('wrong', 'testpass'), false);
  assert.equal(checkCredentials('', ''), false);
});

test('inquiry validation edge cases', async () => {
  const { validateInquiry } = await import('../lib/validate.js');
  const valid = validateInquiry({
    name: '  Jane  ',
    email: 'jane@example.com',
    type: 'Web application',
    message: 'I need a web app please.',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.value.name, 'Jane');

  assert.equal(validateInquiry({ name: '', email: 'a@b.com', message: 'x'.repeat(20) }).ok, false);
  assert.equal(validateInquiry({ name: 'A', email: 'not-an-email', message: 'x'.repeat(20) }).ok, false);
  assert.equal(validateInquiry({ name: 'A', email: 'a@b.com', message: '' }).ok, false);
  assert.equal(
    validateInquiry({ name: 'A', email: 'a@b.com', message: 'x'.repeat(5001) }).ok,
    false
  );
});

test('placeholder gmail password disables sending, real one enables it', async () => {
  const { emailConfigured } = await import('../lib/mail.js');
  delete process.env.GMAIL_APP_PASSWORD;
  assert.equal(emailConfigured(), false);
  process.env.GMAIL_APP_PASSWORD = 'placeholder-app-password';
  assert.equal(emailConfigured(), false);
  process.env.GMAIL_APP_PASSWORD = 'realpassword123';
  assert.equal(emailConfigured(), true);
});

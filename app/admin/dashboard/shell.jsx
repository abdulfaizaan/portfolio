'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  addProjectAction,
  deleteProjectAction,
  deleteInquiryAction,
  markInquiryReadAction,
  saveProfileAction,
  logout,
} from '../../actions';

const PANELS = [
  ['overview', '◫', 'Overview'],
  ['projects', '▤', 'Projects'],
  ['inquiries', '✉', 'Inquiries'],
  ['profile', '◎', 'Profile settings'],
];

export default function Shell({ projects, inquiries, profile }) {
  const router = useRouter();
  const [panel, setPanel] = useState('overview');
  const [title, setTitle] = useState('Overview');
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  }

  async function run(action, formData, successMsg) {
    try {
      const res = await action(formData);
      if (res.ok) {
        showToast(successMsg);
        router.refresh();
        return true;
      }
      showToast(res.error || 'Something went wrong.');
      return false;
    } catch {
      showToast('Session expired — please log in again.');
      return false;
    }
  }

  function exportData() {
    const data = { projects, inquiries, profile };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    );
    a.download = 'portfolio-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Export prepared');
  }

  async function onAddProject(e) {
    e.preventDefault();
    if (await run(addProjectAction, new FormData(e.target), 'Project added')) {
      e.target.reset();
    }
  }

  const onDeleteProject = (id) =>
    run(deleteProjectAction, formDataWith('id', id), 'Project deleted');
  const onDeleteInquiry = (id) =>
    run(deleteInquiryAction, formDataWith('id', id), 'Enquiry deleted');
  const onMarkRead = (id) =>
    run(markInquiryReadAction, formDataWith('id', id), 'Marked as read');

  async function onSaveProfile(e) {
    e.preventDefault();
    await run(saveProfileAction, new FormData(e.target), 'Profile saved');
  }

  const unread = inquiries.filter((i) => !i.is_read).length;

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="side-brand">
          faizaan<span>.</span>
        </div>
        <div className="side-label">WORKSPACE</div>
        {PANELS.map(([key, icon, label]) => (
          <button
            key={key}
            className={`side-btn${panel === key ? ' active' : ''}`}
            onClick={() => {
              setPanel(key);
              setTitle(label);
            }}
          >
            {icon} &nbsp; {label}
          </button>
        ))}
        <div className="side-label">SITE</div>
        <a className="side-btn" href="/" style={{ display: 'block', textDecoration: 'none' }}>
          ↗ &nbsp; View website
        </a>
        <form action={logout}>
          <button className="side-btn" type="submit">
            ⎋ &nbsp; Exit admin
          </button>
        </form>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div>
            <h1>{title}</h1>
            <p>Portfolio control centre · {profile.display_name}</p>
          </div>
          <div className="admin-actions">
            <button className="admin-btn secondary" onClick={exportData}>
              Export data ↓
            </button>
            <form action={logout}>
              <button className="admin-btn" type="submit">
                Exit admin ↗
              </button>
            </form>
          </div>
        </div>

        {/* OVERVIEW */}
        <div className={`admin-panel${panel === 'overview' ? ' active' : ''}`}>
          <div className="stat-grid">
            <div className="stat">
              <small>PROJECTS</small>
              <strong>{String(projects.length).padStart(2, '0')}</strong>
            </div>
            <div className="stat">
              <small>NEW ENQUIRIES</small>
              <strong>{String(unread).padStart(2, '0')}</strong>
            </div>
            <div className="stat">
              <small>PROFILE STATUS</small>
              <strong style={{ fontSize: 17, color: 'var(--green)' }}>Published</strong>
            </div>
            <div className="stat">
              <small>WEBSITE</small>
              <strong style={{ fontSize: 17 }}>Live</strong>
            </div>
          </div>
          <div className="admin-card">
            <h3>Quick overview</h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', maxWidth: 700 }}>
              Everything here is stored in the site database. Projects you add appear on the public
              Work section immediately, profile changes update the public contact block, and new
              project requests from the contact form arrive in Inquiries (and in your inbox by
              email).
            </p>
          </div>
          <div className="admin-card">
            <h3>Recent enquiries</h3>
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>EMAIL</th>
                    <th>TYPE</th>
                    <th>DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.slice(0, 5).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="empty">
                        No enquiries yet.
                      </td>
                    </tr>
                  ) : (
                    inquiries.slice(0, 5).map((x) => (
                      <tr key={x.id}>
                        <td>{x.name}</td>
                        <td>{x.email}</td>
                        <td>{x.type || '—'}</td>
                        <td>{x.created_at}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* PROJECTS */}
        <div className={`admin-panel${panel === 'projects' ? ' active' : ''}`}>
          <div className="admin-card">
            <h3>Add a project</h3>
            <form id="projectForm" className="admin-form" onSubmit={onAddProject}>
              <label>
                Project name
                <input
                  className="admin-input"
                  name="name"
                  required
                  placeholder="e.g. Atlas Dashboard"
                />
              </label>
              <label>
                Category
                <input
                  className="admin-input"
                  name="category"
                  required
                  placeholder="WEB APPLICATION"
                />
              </label>
              <label className="wide">
                Short description
                <textarea
                  className="admin-input"
                  name="description"
                  required
                  rows="3"
                  placeholder="What does it do?"
                />
              </label>
              <label>
                Technology tags
                <input className="admin-input" name="tags" placeholder="React, Node.js, PostgreSQL" />
              </label>
              <label>
                Year
                <input className="admin-input" name="year" placeholder="2026" />
              </label>
              <button className="admin-btn" type="submit" style={{ justifySelf: 'start' }}>
                Add project +
              </button>
            </form>
          </div>
          <div className="admin-card">
            <h3>Project list</h3>
            <div>
              {projects.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 15,
                    padding: '13px 0',
                    borderBottom: '1px solid var(--line)',
                    fontSize: 12,
                  }}
                >
                  <span>
                    <b>{p.name}</b>
                    <br />
                    <small style={{ color: 'var(--muted)' }}>{p.category}</small>
                  </span>
                  <button
                    className="admin-btn secondary"
                    onClick={() => onDeleteProject(p.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* INQUIRIES */}
        <div className={`admin-panel${panel === 'inquiries' ? ' active' : ''}`}>
          <div className="admin-card">
            <h3>All enquiries</h3>
            <div>
              {inquiries.length === 0 ? (
                <div className="empty">
                  No enquiries yet. Submissions from the public contact form will appear here.
                </div>
              ) : (
                inquiries.map((x) => (
                  <div key={x.id} style={{ borderBottom: '1px solid var(--line)', padding: '15px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 15 }}>
                      <b style={{ fontSize: 13 }}>
                        {x.name}
                        {!x.is_read && (
                          <span
                            style={{
                              color: 'var(--green)',
                              fontSize: 10,
                              marginLeft: 8,
                              letterSpacing: '.1em',
                            }}
                          >
                            NEW
                          </span>
                        )}
                      </b>
                      <small style={{ color: 'var(--muted)' }}>{x.created_at}</small>
                    </div>
                    <p style={{ fontSize: 11, color: 'var(--green)' }}>
                      {x.email} · {x.type || '—'}
                    </p>
                    <p style={{ fontSize: 12, color: '#bdc7c7' }}>{x.message}</p>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!x.is_read && (
                        <button className="admin-btn secondary" onClick={() => onMarkRead(x.id)}>
                          Mark read
                        </button>
                      )}
                      <button className="admin-btn secondary" onClick={() => onDeleteInquiry(x.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* PROFILE */}
        <div className={`admin-panel${panel === 'profile' ? ' active' : ''}`}>
          <div className="admin-card">
            <h3>Profile details</h3>
            <form id="profileForm" className="admin-form" onSubmit={onSaveProfile}>
              <label>
                Display name
                <input className="admin-input" name="display_name" defaultValue={profile.display_name} />
              </label>
              <label>
                Professional title
                <input className="admin-input" name="title" defaultValue={profile.title} />
              </label>
              <label>
                Email address
                <input className="admin-input" name="email" defaultValue={profile.email} />
              </label>
              <label>
                Location
                <input className="admin-input" name="location" defaultValue={profile.location} />
              </label>
              <label className="wide">
                Short introduction
                <textarea className="admin-input" name="bio" rows="4" defaultValue={profile.bio} />
              </label>
              <label>
                GitHub
                <input className="admin-input" name="github" defaultValue={profile.github} />
              </label>
              <label>
                LinkedIn
                <input className="admin-input" name="linkedin" defaultValue={profile.linkedin} />
              </label>
              <button className="admin-btn" type="submit" style={{ justifySelf: 'start' }}>
                Save profile ↗
              </button>
            </form>
            <p style={{ fontSize: 10, color: 'var(--muted)', marginTop: 18 }}>
              Profile fields update the public page immediately — contact block, hero location, and
              about intro.
            </p>
          </div>
        </div>
      </main>

      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>
    </div>
  );
}

function formDataWith(key, value) {
  const fd = new FormData();
  fd.set(key, String(value));
  return fd;
}

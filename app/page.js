import { getProjects, getProfile } from '../lib/db';
import ContactForm from './contact-form';

export const dynamic = 'force-dynamic';

const pad = (i) => String(i + 1).padStart(2, '0');

export default function Home() {
  const projects = getProjects();
  const profile = getProfile();

  return (
    <>
      <header>
        <div className="wrap nav">
          <a className="logo" href="#home">
            faizaan<span>.</span>
          </a>
          <nav className="navlinks">
            <a href="#about">About</a>
            <a href="#work">Work</a>
            <a href="#skills">Capabilities</a>
            <a href="#freelance">Freelance</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="navright">
            <span className="availability">
              <i className="dot"></i>Available for work
            </span>
            <a className="admin-link" href="/admin">
              Admin ↗
            </a>
          </div>
        </div>
      </header>
      <main>
        <div className="wrap">
          <section className="hero" id="home" style={{ border: 0 }}>
            <div>
              <div className="eyebrow reveal">Web developer · CSE undergraduate</div>
              <h1 className="reveal">
                Building digital
                <br />
                things with <em>intent.</em>
              </h1>
              <p className="hero-copy reveal">
                I’m Abdul Faizaan — a developer and product-minded engineer focused on creating
                thoughtful web experiences, useful software, and products that solve real problems.
              </p>
              <div className="hero-actions reveal">
                <a className="btn primary" href="#work">
                  Explore my work <span>↗</span>
                </a>
                <a className="btn" href="#contact">
                  Let’s talk <span>↗</span>
                </a>
              </div>
              <div className="hero-meta reveal">
                <div>
                  Based in<strong>{profile.location}</strong>
                </div>
                <div>
                  Currently<strong>Undergraduate, CSE</strong>
                </div>
                <div>
                  Focus<strong>Web &amp; product engineering</strong>
                </div>
              </div>
            </div>
            <div className="hero-art reveal">
              <div className="orb">
                <div className="orb-core"></div>
              </div>
              <span className="orbit-label one">Design × Engineering</span>
              <span className="orbit-label two">Curiosity in motion</span>
              <span className="orbit-label three">01 — 26</span>
            </div>
          </section>
        </div>

        <section id="about">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <div className="section-no">01 / ABOUT</div>
                <h2 className="section-title">
                  A little about
                  <br />
                  how I work.
                </h2>
              </div>
              <p className="section-desc">
                Curious by default. Practical by design. Always learning how to build better things.
              </p>
            </div>
            <div className="about-grid">
              <div className="about-big reveal">
                I enjoy the space where <em>engineering, design,</em> and real-world problems meet.
              </div>
              <div className="reveal">
                <p className="about-text">{profile.bio}</p>
                <p className="about-text">
                  I’m a Computer Science undergraduate building my foundation in software
                  engineering through hands-on projects. I care about clean interfaces, reliable
                  systems, and understanding why something should exist before deciding how to
                  build it.
                </p>
                <div className="facts">
                  <div className="fact">
                    <small>Education</small>
                    <b>B.Tech / B.E. Computer Science</b>
                  </div>
                  <div className="fact">
                    <small>University</small>
                    <b>Chandigarh University</b>
                  </div>
                  <div className="fact">
                    <small>Expected graduation</small>
                    <b>2028</b>
                  </div>
                  <div className="fact">
                    <small>Working style</small>
                    <b>Build · Learn · Iterate</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="work">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <div className="section-no">02 / SELECTED WORK</div>
                <h2 className="section-title">
                  Projects with
                  <br />
                  a point of view.
                </h2>
              </div>
              <p className="section-desc">
                A selection of shipped and conceptual projects — managed from the admin panel.
              </p>
            </div>
            <div className="project-grid" id="projectGrid">
              {projects.map((p, i) => (
                <article className="project reveal" key={p.id}>
                  <div>
                    <div className="project-top">
                      <span>
                        {pad(i)} — {p.category || 'PROJECT'}
                      </span>
                      <span>{p.year || '2026'}</span>
                    </div>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                  </div>
                  <div>
                    <div className="tags">
                      {p.tags
                        .split(',')
                        .filter((t) => t.trim())
                        .map((t, j) => (
                          <span className="tag" key={j}>
                            {t.trim()}
                          </span>
                        ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="skills">
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <div className="section-no">03 / CAPABILITIES</div>
                <h2 className="section-title">
                  Tools are useful.
                  <br />
                  Thinking matters more.
                </h2>
              </div>
              <p className="section-desc">
                A growing toolkit across frontend, backend, databases, and the craft of shipping
                software.
              </p>
            </div>
            <div className="skills-grid">
              <div className="skill reveal">
                <small>01 / FRONTEND</small>
                <h4>Interfaces</h4>
                <p>HTML, CSS, JavaScript, React, responsive UI</p>
              </div>
              <div className="skill reveal">
                <small>02 / BACKEND</small>
                <h4>Application logic</h4>
                <p>Node.js, Express, Java, Spring Boot fundamentals</p>
              </div>
              <div className="skill reveal">
                <small>03 / DATA</small>
                <h4>Persistence</h4>
                <p>PostgreSQL, MongoDB, SQL, data modelling</p>
              </div>
              <div className="skill reveal">
                <small>04 / WORKFLOW</small>
                <h4>Shipping</h4>
                <p>Git, GitHub, REST APIs, deployment basics</p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="wrap">
            <div className="section-head reveal">
              <div>
                <div className="section-no">04 / APPROACH</div>
                <h2 className="section-title">
                  From unclear to
                  <br />
                  useful.
                </h2>
              </div>
              <p className="section-desc">
                A simple process that keeps the work focused and makes trade-offs visible.
              </p>
            </div>
            <div className="process">
              <div className="step reveal">
                <span className="step-num">01 — DISCOVER</span>
                <h4>Understand the problem</h4>
                <p>Clarify the user, constraints, and what success should look like.</p>
              </div>
              <div className="step reveal">
                <span className="step-num">02 — PLAN</span>
                <h4>Shape the solution</h4>
                <p>Define the smallest useful scope, flow, and technical approach.</p>
              </div>
              <div className="step reveal">
                <span className="step-num">03 — BUILD</span>
                <h4>Make it real</h4>
                <p>Develop, test, and refine with attention to details that matter.</p>
              </div>
              <div className="step reveal">
                <span className="step-num">04 — IMPROVE</span>
                <h4>Learn from use</h4>
                <p>Review feedback, fix friction, and iterate instead of overbuilding.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="freelance">
          <div className="wrap">
            <div className="freelance reveal">
              <div>
                <div className="eyebrow">Freelance / Work with me</div>
                <h2>
                  Have a problem
                  <br />
                  worth building for?
                </h2>
                <p>
                  I work with individuals, founders, and small teams to turn clear requirements
                  into useful, well-crafted web experiences. Project scope and timelines are agreed
                  before work begins.
                </p>
                <div className="hero-actions">
                  <a className="btn" href="#contact">
                    Discuss a project ↗
                  </a>
                </div>
              </div>
              <div className="service-list">
                <div className="service">
                  <span>Business &amp; portfolio websites</span>
                  <span>↗</span>
                </div>
                <div className="service">
                  <span>Landing pages &amp; redesigns</span>
                  <span>↗</span>
                </div>
                <div className="service">
                  <span>Frontend development</span>
                  <span>↗</span>
                </div>
                <div className="service">
                  <span>Web app MVPs</span>
                  <span>↗</span>
                </div>
                <div className="service">
                  <span>API integration</span>
                  <span>↗</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap">
            <div className="contact-grid">
              <div className="reveal">
                <div className="section-no">05 / CONTACT</div>
                <h2>
                  Let’s make
                  <br />
                  something useful.
                </h2>
                <p>
                  Have a project, collaboration, internship opportunity, or just want to talk
                  engineering?
                </p>
                <p style={{ marginTop: 30 }}>
                  EMAIL
                  <br />
                  <a href={`mailto:${profile.email}`} style={{ color: 'var(--green)' }}>
                    {profile.email} ↗
                  </a>
                </p>
                <p>
                  LINKEDIN · GITHUB
                  <br />
                  <span style={{ color: 'var(--text)' }}>
                    {profile.linkedin} · {profile.github}
                  </span>
                </p>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-row">
          <span>© 2026 Abdul Faizaan. Built with intent.</span>
          <span>
            Designed &amp; developed with care ·{' '}
            <a href="#home">Back to top ↑</a>
          </span>
        </div>
      </footer>
    </>
  );
}

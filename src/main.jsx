import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const plans = [
  { name: 'Starter', minimum: '$500', return: '1.8%', term: '14 days', tone: 'starter' },
  { name: 'Growth', minimum: '$2,500', return: '3.2%', term: '30 days', tone: 'growth', featured: true },
  { name: 'Capital', minimum: '$10,000', return: '5.5%', term: '45 days', tone: 'capital' },
];

function Icon({ name }) {
  const paths = {
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4',
    chart: 'M3 3v18h18M7 16l4-4 3 2 5-7',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-18c2 2 3 5 3 9s-1 7-3 9m0-18c-2 2-3 5-3 9s1 7 3 9M3 12h18',
    user: 'M20 21v-2a6 6 0 0 0-6-6H10a6 6 0 0 0-6 6v2M12 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <>
      <header className="nav">
        <button className="brand" onClick={() => scrollTo('home')} aria-label="Go to top">
          <span className="brand-mark">V</span>
          <span><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </button>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          <button onClick={() => scrollTo('home')}>Home</button>
          <button onClick={() => scrollTo('plans')}>Investment Plans</button>
          <button onClick={() => scrollTo('about')}>About</button>
          <button onClick={() => scrollTo('contact')}>Contact</button>
        </nav>
        <div className="nav-actions">
          <button className="text-button" onClick={() => openAuth('login')}>Sign in</button>
          <button className="button small" onClick={() => openAuth('register')}>Create account</button>
        </div>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-glow"></div>
          <div className="hero-content">
            <div className="eyebrow"><span></span> INVEST WITH CONFIDENCE</div>
            <h1>Build wealth with a <em>clearer strategy.</em></h1>
            <p>Explore diversified investment opportunities designed around disciplined planning, transparent reporting, and a long-term view.</p>
            <div className="hero-actions">
              <button className="button" onClick={() => scrollTo('plans')}>Explore plans <span>→</span></button>
              <button className="outline-button" onClick={() => scrollTo('about')}>Why Vance</button>
            </div>
            <div className="trust-row">
              <span><b>24/7</b><small>Secure access</small></span>
              <span><b>4</b><small>Investment sectors</small></span>
              <span><b>Global</b><small>Market outlook</small></span>
            </div>
          </div>
          <div className="hero-card" aria-label="Portfolio performance preview">
            <div className="card-top">
              <div>
                <small>PORTFOLIO VALUE</small>
                <strong>$248,620.40</strong>
              </div>
              <span>+12.8%</span>
            </div>
            <div className="chart">
              <svg viewBox="0 0 520 180" preserveAspectRatio="none" role="img" aria-label="Upward portfolio growth chart">
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6d9c82" stopOpacity=".42" />
                    <stop offset="100%" stopColor="#6d9c82" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path className="grid" d="M0 40H520M0 90H520M0 140H520" />
                <path className="area" d="M0 145 C35 138 55 148 85 128 C120 105 145 120 178 106 C215 90 230 98 260 82 C300 62 315 78 350 64 C385 48 408 58 436 38 C470 20 490 28 520 10 L520 180 L0 180Z" />
                <path className="line" d="M0 145 C35 138 55 148 85 128 C120 105 145 120 178 106 C215 90 230 98 260 82 C300 62 315 78 350 64 C385 48 408 58 436 38 C470 20 490 28 520 10" />
              </svg>
            </div>
            <div className="chart-labels"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>
          </div>
        </section>

        <section className="features" id="about">
          <article>
            <span className="feature-icon"><Icon name="shield" /></span>
            <div><h3>Disciplined risk</h3><p>Clear allocation principles and consistent portfolio oversight.</p></div>
          </article>
          <article>
            <span className="feature-icon"><Icon name="chart" /></span>
            <div><h3>Transparent reporting</h3><p>Simple performance views with no hidden complexity.</p></div>
          </article>
          <article>
            <span className="feature-icon"><Icon name="globe" /></span>
            <div><h3>Global perspective</h3><p>Exposure across carefully selected opportunities and sectors.</p></div>
          </article>
        </section>

        <section className="plans-section" id="plans">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark"><span></span> INVESTMENT OPTIONS</div>
              <h2>Choose a path that matches your goals.</h2>
            </div>
            <p>Review the terms and understand the risks before investing.</p>
          </div>
          <div className="plan-grid">
            {plans.map((plan) => (
              <article className={`plan-card ${plan.featured ? 'featured' : ''}`} key={plan.name}>
                {plan.featured && <div className="popular">MOST POPULAR</div>}
                <p className="plan-name">{plan.name}</p>
                <div className="plan-return"><strong>{plan.return}</strong><span>target return</span></div>
                <div className="plan-details">
                  <div><span>Minimum investment</span><strong>{plan.minimum}</strong></div>
                  <div><span>Investment term</span><strong>{plan.term}</strong></div>
                </div>
                <button className={plan.featured ? 'button' : 'outline-button'} onClick={() => openAuth('register')}>Get started</button>
              </article>
            ))}
          </div>
          <p className="risk-note">All investments involve risk. Returns shown are illustrative targets, not guarantees.</p>
        </section>

        <section className="cta" id="contact">
          <div>
            <div className="eyebrow"><span></span> START YOUR JOURNEY</div>
            <h2>Take the next step with Vance.</h2>
          </div>
          <button className="button light" onClick={() => openAuth('register')}>Create your account <span>→</span></button>
        </section>
      </main>

      <footer>
        <div className="brand footer-brand">
          <span className="brand-mark">V</span>
          <span><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </div>
        <p>© {new Date().getFullYear()} Vance Global Investment</p>
      </footer>

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAuthOpen(false)}>
          <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="close-button" onClick={() => setAuthOpen(false)} aria-label="Close">×</button>
            <span className="auth-icon"><Icon name="user" /></span>
            <h2 id="auth-title">{authMode === 'login' ? 'Welcome back' : 'Create an account'}</h2>
            <p>{authMode === 'login' ? 'Sign in to view your investment dashboard.' : 'Register to start building your portfolio.'}</p>
            <form onSubmit={(event) => { event.preventDefault(); setAuthOpen(false); }}>
              {authMode === 'register' && <label>Full name<input required type="text" placeholder="Enter your full name" /></label>}
              <label>Email address<input required type="email" placeholder="you@example.com" /></label>
              <label>Password<input required type="password" minLength="8" placeholder="At least 8 characters" /></label>
              <button className="button auth-submit" type="submit">{authMode === 'login' ? 'Sign in' : 'Create account'}</button>
            </form>
            <button className="switch-auth" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? 'New to Vance? Create an account' : 'Already registered? Sign in'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

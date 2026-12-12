import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './lib/supabase';
import './styles.css';

const principles = [
  {
    number: '01',
    title: 'Clarity first',
    description: 'Understand the information and terms before making financial decisions.',
  },
  {
    number: '02',
    title: 'Risk matters',
    description: 'Investments involve risk. Values can fall, and losses are possible.',
  },
  {
    number: '03',
    title: 'No invented numbers',
    description: 'This site does not display sample balances, projected returns, or mock activity.',
  },
];

function Icon({ name }) {
  const paths = {
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    close: 'M18 6 6 18M6 6l12 12',
    lock: 'M6 10V7a6 6 0 0 1 12 0v3m-13 0h14v11H5z',
    menu: 'M4 6h16M4 12h16M4 18h16',
    user: 'M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2m8-11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('update-password');
        setAuthMessage('');
        setAuthOpen(true);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      setUser(data.session?.user ?? null);
    }).catch((error) => {
      if (active) setAuthMessage(error.message);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openAuth = (mode = 'login') => {
    setAuthMode(user ? 'account' : mode);
    setAuthEmail(user?.email ?? '');
    setAuthPassword('');
    setAuthMessage('');
    setAuthOpen(true);
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setAuthMessage('Account access is not connected yet. The site owner must configure Supabase before anyone can sign in or register.');
      return;
    }

    setAuthBusy(true);
    setAuthMessage('');
    try {
      if (authMode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
          options: {
            data: { full_name: authName },
            emailRedirectTo: window.location.origin + window.location.pathname,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setAuthMessage('Check your email for a confirmation link to finish creating your account.');
        } else {
          setAuthOpen(false);
        }
      } else if (authMode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword,
        });
        if (error) throw error;
        setAuthOpen(false);
      } else if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail, {
          redirectTo: window.location.origin + window.location.pathname,
        });
        if (error) throw error;
        setAuthMessage('If an account exists for that email, a password reset link will arrive shortly.');
      } else if (authMode === 'update-password') {
        const { error } = await supabase.auth.updateUser({ password: authPassword });
        if (error) throw error;
        setAuthMessage('Password updated. You can now use it to sign in.');
        setAuthPassword('');
        setAuthMode('login');
      }
    } catch (error) {
      setAuthMessage(error.message || 'We could not complete that request. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setAuthOpen(false);
    } catch (error) {
      setAuthMessage(error.message || 'We could not sign you out. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const closeMenuAndOpenAuth = (mode) => {
    setMenuOpen(false);
    openAuth(mode);
  };

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Vance Global Investment home">
          <span className="brand-mark">V</span>
          <span className="brand-name"><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </a>
        <nav className={menuOpen ? 'site-nav open' : 'site-nav'} aria-label="Main navigation">
          <a href="#approach" onClick={() => setMenuOpen(false)}>Our approach</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          {user
            ? <button className="mobile-auth-link" onClick={() => closeMenuAndOpenAuth('account')}>Account</button>
            : <button className="mobile-auth-link" onClick={() => closeMenuAndOpenAuth('login')}>Sign in</button>}
        </nav>
        <div className="header-actions">
          {user
            ? <button className="text-button" onClick={() => openAuth('account')}>Account</button>
            : <button className="text-button" onClick={() => openAuth('login')}>Sign in</button>}
          {!user && <button className="button button-small" onClick={() => openAuth('register')}>Create account <Icon name="arrow" /></button>}
        </div>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>
          <Icon name="menu" />
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow"><span></span> VANCE GLOBAL INVESTMENT</p>
            <h1>Thoughtful investing starts with <em>clear information.</em></h1>
            <p className="hero-copy">
              Learn about our approach and access your account. This site does not offer investment products or handle customer funds.
            </p>
            <div className="hero-actions">
              <button className="button" onClick={() => openAuth('register')}>Create an account <Icon name="arrow" /></button>
              <button className="hero-link" onClick={() => openAuth('login')}>Already registered? Sign in</button>
            </div>
            <div className="account-note"><Icon name="lock" /><span>Account access is for sign-in only.</span></div>
          </div>
          <aside className="hero-panel">
            <p className="panel-label">A CLEARER WAY FORWARD</p>
            <h2>Know what is—and isn’t—available.</h2>
            <p>No sample portfolios, balances, projected returns, or transaction controls.</p>
            <div className="panel-rule"></div>
            <span className="panel-footnote">Information and account access only</span>
          </aside>
        </section>

        <section className="principles" id="approach" aria-labelledby="principles-title">
          <div className="section-intro">
            <p className="eyebrow eyebrow-dark"><span></span> OUR APPROACH</p>
            <h2 id="principles-title">Clarity over claims.</h2>
          </div>
          <div className="principle-list">
            {principles.map((principle) => (
              <article className="principle" key={principle.number}>
                <span className="principle-number">{principle.number}</span>
                <div>
                  <h3>{principle.title}</h3>
                  <p>{principle.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <p className="eyebrow"><span></span> ABOUT VANCE</p>
            <h2>Built on openness, not assumptions.</h2>
          </div>
          <div className="about-copy">
            <p>
              Vance Global Investment provides information about its approach and secure account access. No investment services, financial products, deposits, or withdrawals are available through this website.
            </p>
            <p>
              Creating an account does not open an investment account or require you to send money.
            </p>
            <button className="button button-light" onClick={() => openAuth('register')}>Create an account <Icon name="arrow" /></button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">V</span>
          <span className="brand-name"><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </a>
        <p>© {new Date().getFullYear()} Vance Global Investment</p>
        <p className="footer-note">Investing involves risk, including possible loss.</p>
      </footer>

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAuthOpen(false)}>
          <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="close-button" onClick={() => setAuthOpen(false)} aria-label="Close dialog">
              <Icon name="close" />
            </button>
            <span className="auth-icon"><Icon name="user" /></span>
            <h2 id="auth-title">
              {authMode === 'account' ? 'Your account' : authMode === 'register' ? 'Create an account' : authMode === 'forgot' ? 'Reset password' : authMode === 'update-password' ? 'Choose a new password' : 'Welcome back'}
            </h2>
            <p>
              {authMode === 'account'
                ? 'You are signed in.'
                : authMode === 'forgot'
                  ? 'We’ll email you a secure password reset link.'
                  : authMode === 'update-password'
                    ? 'Choose a new password for your account.'
                    : authMode === 'register'
                      ? 'Create an account for secure sign-in.'
                      : 'Sign in using your registered email and password.'}
            </p>
            {!supabase ? (
              <div className="setup-notice" role="status">
                Account access is not connected yet. The site owner must configure the Supabase project URL and public anon key before sign-in or registration can work.
              </div>
            ) : authMode === 'account' ? (
              <div className="account-panel">
                <span>Signed in as</span>
                <strong>{user?.email}</strong>
                <button className="button auth-submit" onClick={signOut} disabled={authBusy}>{authBusy ? 'Signing out…' : 'Sign out'}</button>
              </div>
            ) : (
              <form onSubmit={submitAuth}>
                {authMode === 'register' && (
                  <label>Full name
                    <input required type="text" autoComplete="name" value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Enter your full name" />
                  </label>
                )}
                {authMode !== 'update-password' && (
                  <label>Email address
                    <input required type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="you@example.com" />
                  </label>
                )}
                {authMode !== 'forgot' && (
                  <label>{authMode === 'update-password' ? 'New password' : 'Password'}
                    <input required type="password" minLength="8" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="At least 8 characters" />
                  </label>
                )}
                {authMessage && <div className="auth-message" role="status">{authMessage}</div>}
                <button className="button auth-submit" type="submit" disabled={authBusy}>
                  {authBusy ? 'Please wait…' : authMode === 'register' ? 'Create account' : authMode === 'forgot' ? 'Send reset link' : authMode === 'update-password' ? 'Update password' : 'Sign in'}
                </button>
              </form>
            )}
            {supabase && authMessage && authMode === 'account' && <div className="auth-message" role="status">{authMessage}</div>}
            {supabase && authMode === 'login' && <button className="switch-auth" onClick={() => { setAuthMode('forgot'); setAuthPassword(''); setAuthMessage(''); }}>Forgot your password?</button>}
            {supabase && authMode !== 'account' && authMode !== 'forgot' && authMode !== 'update-password' && (
              <button className="switch-auth" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthPassword(''); setAuthMessage(''); }}>
                {authMode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
              </button>
            )}
            {supabase && authMode === 'forgot' && <button className="switch-auth" onClick={() => { setAuthMode('login'); setAuthMessage(''); }}>Back to sign in</button>}
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

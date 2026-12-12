import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './lib/supabase';
import './styles.css';

const plans = [
  { name: 'Essentials', range: '$100 – $999', focus: 'A simple starting point', risk: 'Lower starting amount', icon: 'spark' },
  { name: 'Growth', range: '$1,000 – $9,999', focus: 'Build a balanced portfolio', risk: 'Balanced approach', icon: 'chart', featured: true },
  { name: 'Select', range: '$10,000 – $49,999', focus: 'A broader portfolio view', risk: 'Diversified approach', icon: 'layers' },
  { name: 'Private', range: '$50,000 – $100,000', focus: 'For larger investment goals', risk: 'Personal review required', icon: 'crown' },
];

function Icon({ name }) {
  const paths = {
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4',
    chart: 'M3 3v18h18M7 16l4-4 3 2 5-7',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-18c2 2 3 5 3 9s-1 7-3 9m0-18c-2 2-3 5-3 9s1 7 3 9M3 12h18',
    user: 'M20 21v-2a6 6 0 0 0-6-6H10a6 6 0 0 0-6 6v2M12 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    wallet: 'M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6m18 6h-5a2 2 0 0 0 0 4h5v-4Z',
    arrowDown: 'M12 3v12m0 0 5-5m-5 5-5-5M4 20h16',
    arrowUp: 'M12 21V9m0 0 5 5m-5-5-5 5M4 4h16',
    spark: 'm12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z',
    layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5',
    crown: 'm3 8 5 4 4-7 4 7 5-4-2 12H5L3 8Z',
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
  const [walletAction, setWalletAction] = useState('');
  const [amount, setAmount] = useState('');
  const [notice, setNotice] = useState('');
  const [projectionAmount, setProjectionAmount] = useState('1000');
  const [annualRate, setAnnualRate] = useState('');
  const [projectionDays, setProjectionDays] = useState('7');
  const amountValue = Number(projectionAmount);
  const rateValue = Number(annualRate);
  const daysValue = Number(projectionDays);
  const canProject = projectionAmount !== '' && annualRate !== '' &&
    Number.isFinite(amountValue) && amountValue >= 100 && amountValue <= 100000 &&
    Number.isFinite(rateValue) && rateValue >= 0 && rateValue <= 100 &&
    Number.isFinite(daysValue) && daysValue > 0;
  const projectedTotal = canProject
    ? amountValue * Math.pow(1 + rateValue / 100, daysValue / 365)
    : null;
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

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

  const openWalletAction = (action) => {
    setWalletAction(action);
    setAmount('');
    setNotice('');
  };

  const closeWalletAction = () => {
    setWalletAction('');
    setNotice('');
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <header className="nav">
        <a className="brand" href="#home" aria-label="Vance Global Investment home">
          <span className="brand-mark">V</span>
          <span><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          <a href="#plans" onClick={() => setMenuOpen(false)}>Plans</a>
          <a href="#wallet" onClick={() => setMenuOpen(false)}>Wallet</a>
          <a href="#projection" onClick={() => setMenuOpen(false)}>Projection</a>
          <a href="#approach" onClick={() => setMenuOpen(false)}>Our approach</a>
          {user
            ? <button className="mobile-auth-link" onClick={() => { setMenuOpen(false); openAuth('account'); }}>Account</button>
            : <button className="mobile-auth-link" onClick={() => { setMenuOpen(false); openAuth('login'); }}>Sign in</button>}
        </nav>
        <div className="nav-actions">
          {user
            ? <button className="text-button" onClick={() => openAuth('account')}>Account</button>
            : <button className="text-button" onClick={() => openAuth('login')}>Sign in</button>}
          {!user && <button className="button small" onClick={() => openAuth('register')}>Get started <span>↗</span></button>}
        </div>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>☰</button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-orbit orbit-one"></div>
          <div className="hero-orbit orbit-two"></div>
          <div className="hero-content">
            <div className="eyebrow"><span></span> A MORE CONSIDERED APPROACH</div>
            <h1>Make room for <em>what’s next.</em></h1>
            <p>Explore investment options with a clear view of the risks, your choices, and what happens next. No guaranteed-return claims. No guesswork.</p>
            <div className="hero-actions">
              <button className="button" onClick={() => scrollTo('plans')}>Explore investment options <span>→</span></button>
              <a className="hero-link" href="#approach">How it works <span>↗</span></a>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><Icon name="shield" /></span>
              <span><strong>Clarity before commitment</strong><small>Understand the risks before you invest.</small></span>
            </div>
          </div>
          <aside className="preview-card" aria-label="Illustrative dashboard preview">
            <div className="preview-header"><span className="live-dot"></span> DASHBOARD PREVIEW <span className="preview-tag">DEMO</span></div>
            <div className="preview-balance">
              <small>Portfolio overview</small>
              <strong>See your finances<br />in one place.</strong>
              <p>Balances and activity appear here after a secure account is connected.</p>
            </div>
            <div className="preview-visual" aria-hidden="true">
              <div className="visual-line"></div>
              <div className="visual-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            </div>
            <div className="preview-footer"><span>Account activity</span><span>Not connected</span></div>
          </aside>
        </section>

        <section className="trust-strip" id="approach">
          <div className="strip-label">BUILT AROUND</div>
          <article><span className="strip-icon"><Icon name="shield" /></span><div><strong>Risk awareness</strong><small>Investments can lose value.</small></div></article>
          <article><span className="strip-icon"><Icon name="chart" /></span><div><strong>Clear information</strong><small>Review terms before deciding.</small></div></article>
          <article><span className="strip-icon"><Icon name="globe" /></span><div><strong>Long-term thinking</strong><small>Markets move up and down.</small></div></article>
        </section>

        <section className="plans-section" id="plans">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark"><span></span> INVESTMENT OPTIONS</div>
              <h2>Start with a level that feels right.</h2>
            </div>
            <p>Choose an amount range to explore. These tiers are not a promise of performance or a recommendation to invest.</p>
          </div>
          <div className="plan-grid">
            {plans.map((plan) => (
              <article className={`plan-card ${plan.featured ? 'featured' : ''}`} key={plan.name}>
                <div className="plan-card-top">
                  <span className="plan-icon"><Icon name={plan.icon} /></span>
                  {plan.featured && <span className="popular">POPULAR</span>}
                </div>
                <p className="plan-name">{plan.name}</p>
                <strong className="plan-range">{plan.range}</strong>
                <p className="plan-focus">{plan.focus}</p>
                <div className="plan-terms">
                  <div><span>Return estimate</span><strong>Not published</strong></div>
                  <div><span>Payout timing</span><strong>Not set</strong></div>
                </div>
                <div className="plan-risk"><Icon name="shield" /><span>{plan.risk}</span></div>
                <button className={plan.featured ? 'button' : 'outline-button'} onClick={() => openAuth('register')}>View details <span>→</span></button>
              </article>
            ))}
          </div>
          <p className="risk-note">No rate of return or investment outcome is guaranteed. Values may go down as well as up. Only invest after understanding the product and its risks.</p>
        </section>

        <section className="wallet-section" id="wallet">
          <div className="wallet-copy">
            <div className="eyebrow"><span></span> WALLET OVERVIEW</div>
            <h2>Your funds, <em>clearly organized.</em></h2>
            <p>Review the wallet experience and available actions. Funding and withdrawals are disabled in this preview; no real payments are processed.</p>
            <div className="wallet-actions">
              <button className="button light" onClick={() => openWalletAction('deposit')}><Icon name="arrowDown" /> Deposit funds</button>
              <button className="wallet-outline" onClick={() => openWalletAction('withdraw')}><Icon name="arrowUp" /> Withdraw funds</button>
            </div>
          </div>
          <div className="wallet-card">
            <div className="wallet-card-heading"><span className="wallet-symbol"><Icon name="wallet" /></span><span className="wallet-status">PREVIEW ONLY</span></div>
            <small>Available balance</small>
            <strong className="wallet-balance">$0.00</strong>
            <div className="wallet-divider"></div>
            <div className="wallet-row"><span>Deposits</span><strong>Not connected</strong></div>
            <div className="wallet-row"><span>Withdrawals</span><strong>Not connected</strong></div>
            <div className="wallet-footnote">Connect a verified payment provider and secure backend to enable transactions.</div>
          </div>
        </section>

        <section className="projection-section" id="projection">
          <div className="projection-intro">
            <div className="eyebrow dark"><span></span> PROJECTION PREVIEW</div>
            <h2>Understand the math before you decide.</h2>
            <p>Explore a hypothetical outcome using an annual rate from documented plan terms. Vance Global Investment has not published plan rates, so this is not a forecast or offer.</p>
            <div className="projection-note"><Icon name="shield" /><span>Returns are uncertain. You could receive less than you invest, including a total loss.</span></div>
          </div>
          <div className="projection-card">
            <div className="projection-title">
              <span className="projection-icon"><Icon name="chart" /></span>
              <div><strong>Illustrative calculator</strong><small>Change the assumptions below</small></div>
            </div>
            <div className="projection-fields">
              <label>Investment amount
                <span className="input-prefix"><span>$</span><input type="number" min="100" max="100000" step="100" value={projectionAmount} onChange={(event) => setProjectionAmount(event.target.value)} aria-label="Investment amount in US dollars" /></span>
              </label>
              <label>Annual rate assumption
                <span className="input-suffix"><input type="number" min="0" max="100" step="0.1" value={annualRate} onChange={(event) => setAnnualRate(event.target.value)} placeholder="Enter documented rate" aria-label="Annual rate assumption percentage" /><span>%</span></span>
              </label>
              <label>Illustration period
                <select value={projectionDays} onChange={(event) => setProjectionDays(event.target.value)}>
                  <option value="5">5 days</option>
                  <option value="7">1 week</option>
                  <option value="30">1 month</option>
                  <option value="180">6 months</option>
                  <option value="365">1 year</option>
                </select>
              </label>
            </div>
            <div className="projection-result" aria-live="polite">
              <div>
                <small>Hypothetical value after {projectionDays === '7' ? '1 week' : `${projectionDays} days`}</small>
                <strong>{projectedTotal === null ? '$ —' : money.format(projectedTotal)}</strong>
              </div>
              {projectedTotal === null
                ? <p>Enter an annual rate assumption from verified plan documents to calculate a scenario.</p>
                : <p>Illustrative change: {money.format(projectedTotal - amountValue)}. This assumes a constant annual rate, excludes fees and taxes, and is not guaranteed.</p>}
            </div>
            <p className="projection-disclaimer">For education only. Uses annual compounding prorated over the selected period. Actual investment terms, fees, taxes, and results may differ materially.</p>
          </div>
        </section>

        <section className="closing-cta">
          <div>
            <div className="eyebrow"><span></span> YOUR NEXT STEP</div>
            <h2>Take time to make an informed choice.</h2>
          </div>
          <button className="button light" onClick={() => openAuth('register')}>Create an account <span>→</span></button>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">V</span>
          <span><strong>VANCE</strong><small>GLOBAL INVESTMENT</small></span>
        </a>
        <p>© {new Date().getFullYear()} Vance Global Investment</p>
        <p className="creator-credit">Created by <strong>Vance Trump</strong></p>
      </footer>

      {authOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAuthOpen(false)}>
          <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="close-button" onClick={() => setAuthOpen(false)} aria-label="Close">×</button>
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
                      ? 'Register using secure Supabase authentication.'
                      : 'Sign in using your registered email and password.'}
            </p>
            {!supabase ? (
              <div className="demo-notice" role="status">
                Account access is not configured. The site owner must add the Supabase project URL and public anon key to the site’s GitHub Actions variables before sign-in or registration can work. No passwords are sent or stored by this page yet.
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

      {walletAction && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeWalletAction()}>
          <div className="auth-modal wallet-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-modal-title">
            <button className="close-button" onClick={closeWalletAction} aria-label="Close">×</button>
            <span className="auth-icon"><Icon name={walletAction === 'deposit' ? 'arrowDown' : 'arrowUp'} /></span>
            <h2 id="wallet-modal-title">{walletAction === 'deposit' ? 'Deposit funds' : 'Withdraw funds'}</h2>
            <p>Demo preview only. No payment or withdrawal will be made.</p>
            {!notice ? (
              <form onSubmit={(event) => { event.preventDefault(); setNotice('This is a demo. No transaction was processed. Connect a verified payment provider and secure backend before accepting funds.'); }}>
                <label>Amount (USD)<input required type="number" min="1" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" /></label>
                <button className="button auth-submit" type="submit">Continue to demo notice</button>
              </form>
            ) : <div className="demo-notice" role="status">{notice}</div>}
            <button className="switch-auth" onClick={closeWalletAction}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

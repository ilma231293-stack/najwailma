import { useState } from 'react';
import heroLogin from './assets/hero-login.svg';

const demoCredentials = {
  username: 'sky001',
  password: 'najwa14',
};

const LOCAL_USERS_KEY = 'najwa-local-users';

function loadLocalUsers() {
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_USERS_KEY) || '{}');
  } catch (error) {
    return {};
  }
}

function saveLocalUsers(users) {
  window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function authenticateLocalUser(username, password) {
  const users = loadLocalUsers();
  return users[username] === password || (username === demoCredentials.username && password === demoCredentials.password);
}

function registerLocalUser(username, password) {
  const users = loadLocalUsers();
  if (users[username]) {
    return { success: false, error: 'Username sudah terdaftar. Silakan login atau gunakan username lain.' };
  }
  users[username] = password;
  saveLocalUsers(users);
  return { success: true };
}

function LoginPage({ onLogin, isLoggedIn = false, username = '', onStartGame, onLogout }) {
  const [inputUsername, setInputUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);

    const trimmedUsername = inputUsername.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setError('Silakan isi semua field.');
      setIsLoading(false);
      return;
    }

    if (trimmedPassword.length < 6) {
      setError('Password minimal 6 karakter.');
      setIsLoading(false);
      return;
    }

    if (isRegister) {
      const result = registerLocalUser(trimmedUsername, trimmedPassword);
      if (result.success) {
        setInputUsername('');
        setPassword('');
        setIsRegister(false);
        setError('');
        if (typeof onLogin === 'function') {
          onLogin(trimmedUsername);
        }
      } else {
        setError(result.error);
      }
    } else {
      const authenticated = authenticateLocalUser(trimmedUsername, trimmedPassword);
      if (authenticated) {
        setInputUsername('');
        setPassword('');
        setError('');
        if (typeof onLogin === 'function') {
          onLogin(trimmedUsername);
        }
      } else {
        setError('Username atau password salah.');
      }
    }

    setIsLoading(false);
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
    setInputUsername('');
    setPassword('');
  };

  const handleQuickLogin = () => {
    setError('');
    setIsLoading(true);

    const authenticated = authenticateLocalUser(demoCredentials.username, demoCredentials.password);
    if (!authenticated) {
      const registerResult = registerLocalUser(demoCredentials.username, demoCredentials.password);
      if (!registerResult.success) {
        setError(registerResult.error);
        setIsLoading(false);
        return;
      }
    }

    setInputUsername('');
    setPassword('');
    setIsLoading(false);
    if (typeof onLogin === 'function') {
      onLogin(demoCredentials.username);
    }
  };

  return (
    <div className="login-card">
      {isLoggedIn ? (
        <div className="login-success-panel">
          <h1>Selamat datang, {username}!</h1>
          <p>Login berhasil. Saatnya bermain!</p>
          <button className="start-game" type="button" onClick={onStartGame}>
            Mulai Game
          </button>
          <button className="login-button" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      ) : (
        <div className="login-shell">
          <div className="login-row">
            <div className="login-media">
              <div className="login-brand-mark">
                <span className="brand-star" aria-hidden="true" />
                <div>
                  <strong>Najwa Sky</strong>
                  <span>Arcade Mission</span>
                </div>
              </div>
              <div className="login-media-copy">
                <p className="login-kicker">Sky Dash</p>
                <h2>Masuk ke arena bintang.</h2>
                <p>Kumpulkan kristal, hindari meteor, dan kejar skor terbaikmu hari ini.</p>
              </div>
              <div className="login-visual-stage" aria-hidden="true">
                <span className="login-orbit orbit-one" />
                <span className="login-orbit orbit-two" />
                <img src={heroLogin} alt="" className="login-illustration" />
                <span className="login-comet" />
                <span className="login-cloud cloud-a" />
                <span className="login-cloud cloud-b" />
              </div>
            </div>

            <div className="login-body">
              <div className="login-heading">
                <span className="login-badge">Level 5 Access</span>
                <h1>{isRegister ? 'Daftar Akun' : 'Login Game'}</h1>
                <p>
                  {isRegister
                    ? 'Buat akun baru untuk mulai bermain.'
                    : 'Masukkan username dan password untuk masuk ke Najwa Sky Dash.'}
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="login-field">
                  <label htmlFor="username">Username</label>
                  <div className="login-input-wrap">
                    <span className="input-icon user-icon" aria-hidden="true" />
                    <input
                      id="username"
                      type="text"
                      value={inputUsername}
                      onChange={e => {
                        setInputUsername(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Masukkan username"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="password">Password</label>
                  <div className="login-input-wrap">
                    <span className="input-icon lock-icon" aria-hidden="true" />
                    <input
                      id="password"
                      type="password"
                      value={password}
                      onChange={e => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Minimal 6 karakter"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="login-actions">
                  <button className="login-button" type="submit" disabled={isLoading}>
                    <span>{isLoading ? 'Memproses...' : (isRegister ? 'Daftar' : 'Masuk')}</span>
                    <span className="login-button-arrow" aria-hidden="true">&gt;</span>
                  </button>
                  <button
                    className="login-button secondary-button"
                    type="button"
                    onClick={handleQuickLogin}
                    disabled={isLoading}
                  >
                    <span>{isLoading ? 'Memproses...' : 'Login Cepat'}</span>
                  </button>
                </div>
              </form>

              <div className="login-help">
                <span className="tip-bulb" aria-hidden="true" />
                <p>
                  {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
                  <button type="button" className="mode-toggle-btn" onClick={toggleMode}>
                    {isRegister ? 'Login di sini' : 'Daftar di sini'}
                  </button>
                </p>
                {!isRegister && (
                  <p>
                    Login cepat: username <strong>{demoCredentials.username}</strong> dan password <strong>{demoCredentials.password}</strong>.
                  </p>
                )}
              </div>

              {error && (
                <div className="login-message" role="alert" aria-live="assertive">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoginPage;

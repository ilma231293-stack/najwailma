import { useState } from 'react';
import heroLogin from './assets/hero-login.svg';

function LoginPage({ onLogin, isLoggedIn = false, username = '', onStartGame, onLogout }) {
  const [inputUsername, setInputUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = event => {
    event.preventDefault();
    setError('');

    const trimmedUsername = inputUsername.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setError('Silakan isi username dan password.');
      return;
    }

    if (trimmedUsername === 'najwa1' && trimmedPassword === '1410') {
      setInputUsername('');
      setPassword('');
      if (typeof onLogin === 'function') onLogin(trimmedUsername);
      return;
    }

    setError('Username atau password salah. Coba lagi.');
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
                <h1>Login Game</h1>
                <p>Masukkan akun pemain untuk masuk ke Najwa Sky Dash.</p>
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
                      placeholder="najwa1"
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
                      placeholder="1410"
                    />
                  </div>
                </div>

                <button className="login-button" type="submit">
                  <span>Masuk</span>
                  <span className="login-button-arrow" aria-hidden="true">›</span>
                </button>
              </form>

              <div className="login-help">
                <span className="tip-bulb" aria-hidden="true" />
                <p>Gunakan username <strong>najwa1</strong> dan password <strong>1410</strong> untuk login.</p>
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

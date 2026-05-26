import { useState } from 'react';

function LoginPage({ onLogin, isLoggedIn = false, username = '', onStartGame, onLogout }) {
  const [inputUsername, setInputUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = event => {
    event.preventDefault();
    setError('');

    if (!inputUsername.trim() || !password.trim()) {
      setError('Silakan isi username dan password.');
      return;
    }

    if (inputUsername === 'najwa1' && password === '1410') {
      onLogin?.(inputUsername);
      return;
    }

    setError('Username atau password salah. Coba lagi.');
  };

  return (
    <div className="login-card">
      {isLoggedIn ? (
        <>
          <h1>Selamat datang, {username}!</h1>
          <p>Login berhasil. Saatnya bermain!</p>
          <button className="start-game" type="button" onClick={onStartGame}>
            Mulai Game
          </button>
          <button className="login-button" type="button" onClick={onLogout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <h1>Login Game</h1>
          <p>Masukkan username dan password untuk masuk ke permainan.</p>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={inputUsername}
                onChange={e => setInputUsername(e.target.value)}
                placeholder="najwa1"
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="1410"
              />
            </div>

            <button className="login-button" type="submit">
              Masuk
            </button>
          </form>

          <div className="login-help">
            Gunakan username <strong>najwa1</strong> dan password <strong>1410</strong> untuk login.
          </div>

          {error && <div className="login-message">{error}</div>}
        </>
      )}
    </div>
  );
}

export default LoginPage;

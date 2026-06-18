import { useState } from 'react';
import './App.css';
import LoginPage from './LoginPage';
import GamePage from './GamePage';
import heroRocket from './assets/hero-rocket.svg';

function Navbar({ username, onLogout }) {
  return (
    <header className="app-navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">NG</span>
        <div>
          <div className="navbar-title-row">
            <h1>Game Najwa</h1>
            <span className="level-pill">Level 5</span>
          </div>
          <p>Hai, {username}! Selamat datang.</p>
        </div>
      </div>

      <button className="login-button navbar-logout" type="button" onClick={onLogout}>
        Logout
      </button>
    </header>
  );
}

function Leaderboard() {
  const topPlayers = [
    { rank: 1, name: 'Najwa1', wins: 45, losses: 12 },
    { rank: 2, name: 'Player2', wins: 38, losses: 18 },
    { rank: 3, name: 'Player3', wins: 32, losses: 22 },
    { rank: 4, name: 'Player4', wins: 28, losses: 25 },
    { rank: 5, name: 'Player5', wins: 24, losses: 31 },
  ];

  return (
    <div className="page-card">
      <h1>Leaderboard</h1>
      <p>Peringkat pemain terbaik berdasarkan jumlah kemenangan.</p>
      <div className="leaderboard-table">
        <div className="leaderboard-header">
          <div className="leaderboard-rank">Peringkat</div>
          <div className="leaderboard-name">Nama Pemain</div>
          <div className="leaderboard-stats">Menang</div>
          <div className="leaderboard-stats">Kalah</div>
        </div>
        {topPlayers.map(player => (
          <div key={player.rank} className="leaderboard-row">
            <div className="leaderboard-rank">{player.rank}</div>
            <div className="leaderboard-name">{player.name}</div>
            <div className="leaderboard-stats">{player.wins}</div>
            <div className="leaderboard-stats">{player.losses}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Settings() {
  const [settings, setSettings] = useState({
    sound: true,
    notifications: true,
    difficulty: 'normal',
  });

  const handleToggle = key => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDifficultyChange = event => {
    setSettings(prev => ({ ...prev, difficulty: event.target.value }));
  };

  return (
    <div className="page-card">
      <h1>Pengaturan</h1>
      <p>Kelola preferensi dan pengaturan akun Anda.</p>
      <div className="settings-group">
        <h3>Audio & Notifikasi</h3>
        <div className="settings-item">
          <label htmlFor="sound">Suara Game</label>
          <input
            id="sound"
            type="checkbox"
            checked={settings.sound}
            onChange={() => handleToggle('sound')}
          />
        </div>
        <div className="settings-item">
          <label htmlFor="notifications">Notifikasi</label>
          <input
            id="notifications"
            type="checkbox"
            checked={settings.notifications}
            onChange={() => handleToggle('notifications')}
          />
        </div>
      </div>
      <div className="settings-group">
        <h3>Gameplay</h3>
        <div className="settings-item">
          <label htmlFor="difficulty">Tingkat Kesulitan</label>
          <select id="difficulty" value={settings.difficulty} onChange={handleDifficultyChange}>
            <option value="easy">Mudah</option>
            <option value="normal">Normal</option>
            <option value="hard">Sulit</option>
          </select>
        </div>
      </div>
      <div className="settings-info">
        <p>Pengaturan Anda disimpan secara otomatis.</p>
      </div>
    </div>
  );
}

function Sidebar({ currentPage, onPageChange, username }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
    { id: 'game', label: 'Game', icon: 'gamepad' },
    { id: 'games-list', label: 'Daftar Game', icon: 'clipboard' },
    { id: 'leaderboard', label: 'Leaderboard', icon: 'trophy' },
    { id: 'settings', label: 'Pengaturan', icon: 'gear' },
  ];

  return (
    <aside className="app-sidebar">
      <div>
        <div className="sidebar-brand">
          <span className="brand-star" aria-hidden="true" />
          <div>
            <h2>NAJWA SKY</h2>
            <p>Sky Dash</p>
          </div>
          <span className="sidebar-collapse" aria-hidden="true">‹</span>
        </div>

        <p className="sidebar-section-label">Menu</p>
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
            type="button"
            onClick={() => onPageChange(item.id)}
          >
            <span className={`menu-icon ${item.icon}`} aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      <div>
        <div className="sidebar-card tips-card">
          <h3><span className="tip-bulb" aria-hidden="true" />Tips</h3>
          <p>Gunakan tombol kiri dan kanan untuk bergerak. Tekan pause jika perlu berhenti sebentar.</p>
          <div className="tips-illustration" aria-hidden="true">
            <span className="tips-planet" />
            <span className="tips-rocket" />
            <span className="tips-cloud tips-cloud-one" />
            <span className="tips-cloud tips-cloud-two" />
          </div>
        </div>
      </div>
    </aside>
  );
}

function Dashboard({ username, onStartGame, onOpenGames }) {
  const stats = [
    { label: 'Total Game', value: '12', note: 'Games dimainkan', icon: 'gamepad', accent: 'blue' },
    { label: 'Skor Tertinggi', value: '2.450', note: 'Poin terbaikmu', icon: 'trophy', accent: 'gold' },
    { label: 'Level Saat Ini', value: '5', note: 'Semangat naik level!', icon: 'star', accent: 'purple' },
    { label: 'Waktu Bermain', value: '3j 24m', note: 'Total waktu bermain', icon: 'clock', accent: 'green' },
  ];

  return (
    <div className="dashboard-page">
      <section className="hero-panel">
        <div className="space-stars" aria-hidden="true" />
        <span className="asteroid asteroid-one" aria-hidden="true" />
        <span className="asteroid asteroid-two" aria-hidden="true" />
        <div className="hero-copy">
          <h1>Selamat datang,<br /><span>{username}!</span> <small>Halo</small></h1>
          <p>Mainkan Najwa Sky Dash dan kumpulkan skor tertinggi sebelum waktu habis.</p>

          <div className="hero-actions">
            <button className="primary-action" type="button" onClick={onStartGame}>
              <span className="menu-icon gamepad" aria-hidden="true" />
              Mulai Game
              <span className="action-arrow" aria-hidden="true">›</span>
            </button>
            <button className="secondary-action" type="button" onClick={onOpenGames}>
              <span className="menu-icon list" aria-hidden="true" />
              Daftar Game
              <span className="action-arrow" aria-hidden="true">›</span>
            </button>
          </div>
        </div>

        <div className="hero-rocket-scene" aria-hidden="true">
          <span className="rocket-beam beam-one" />
          <span className="rocket-beam beam-two" />
          <img src={heroRocket} alt="Hero rocket" className="hero-rocket-illustration" />
          <span className="hero-cloud cloud-one" />
          <span className="hero-cloud cloud-two" />
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map(stat => (
          <div key={stat.label} className={`dashboard-stat-card ${stat.accent}`}>
            <div className="stat-icon-wrap">
              <span className={`menu-icon ${stat.icon}`} aria-hidden="true" />
            </div>
            <div>
              <p>{stat.label}</p>
              <strong>{stat.value}</strong>
              <span>{stat.note}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="motivation-panel">
        <div>
          <h2><span aria-hidden="true">★</span> Terus tingkatkan skor dan jadilah legenda!</h2>
          <p>"The sky is not the limit, it's just the beginning."</p>
        </div>
        <div className="flag-mountain" aria-hidden="true">
          <span />
        </div>
      </section>
    </div>
  );
}

function GamesList() {
  return (
    <div className="page-card">
      <h1>Daftar Game</h1>
      <p>Game yang tersedia di aplikasi ini:</p>
      <div className="games-list">
        <div className="game-list-item">
          <h3>Najwa Sky Dash</h3>
          <p>
            Game arcade cepat: tangkap kristal, hindari meteor, kumpulkan combo,
            dan kejar rekor tertinggi.
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = user => {
    setUsername(user);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUsername('');
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'game':
        return <GamePage username={username} onExitGame={() => setCurrentPage('dashboard')} onLogout={handleLogout} />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'settings':
        return <Settings />;
      case 'games-list':
        return <GamesList />;
      case 'dashboard':
      default:
        return <Dashboard username={username} onStartGame={() => setCurrentPage('game')} onOpenGames={() => setCurrentPage('games-list')} />;
    }
  };

  return (
    <div className="App">
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <div className="app-layout">
          <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} username={username} />

          <div className="app-main">
            <Navbar username={username} onLogout={handleLogout} />

            <main className="app-content">{renderContent()}</main>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

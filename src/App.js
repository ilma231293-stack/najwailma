import { useState } from 'react';
import './App.css';
import LoginPage from './LoginPage';
import GamePage from './GamePage';
import { logoutUser } from './firebase/firestoreService';

function Navbar({ username, onLogout }) {
  return (
    <header className="app-navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">GN</span>
        <div>
          <h1>Game Najwa</h1>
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
    { rank: 1, name: 'wawa1', wins: 45, losses: 12 },
    { rank: 2, name: 'nopita2', wins: 38, losses: 18 },
    { rank: 3, name: 'aliya3', wins: 32, losses: 22 },
    { rank: 4, name: 'kaela4', wins: 28, losses: 25 },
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

function Sidebar({ currentPage, onPageChange }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'game', label: 'Akademi Game' },
    { id: 'games-list', label: 'Daftar Misi' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'settings', label: 'Pengaturan' },
  ];

  return (
    <aside className="app-sidebar">
      <div>
        <h2>Menu</h2>
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
            type="button"
            onClick={() => onPageChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="sidebar-card">
        <h3>Tips</h3>
        <p>Mainkan semua misi di Akademi Game untuk menaikkan rank dan menyimpan rekor.</p>
      </div>
    </aside>
  );
}

function GamesList() {
  const games = [
    {
      title: 'Najwa Sky Dash',
      text: 'Tangkap kristal, hindari meteor, dan kejar skor tinggi untuk menaikkan level.',
    },
    {
      title: 'Memory Match',
      text: 'Temukan semua pasangan kartu dengan langkah sesedikit mungkin.',
    },
    {
      title: 'Math Sprint',
      text: 'Jawab soal hitung cepat untuk mengumpulkan streak dan bonus skor.',
    },
    {
      title: 'Color Match',
      text: 'Pilih warna tinta, bukan kata yang tertulis, untuk melatih fokus.',
    },
    {
      title: 'Star Catcher',
      text: 'Tangkap bintang yang berpindah cepat sebelum waktu habis.',
    },
  ];

  return (
    <div className="page-card">
      <h1>Daftar Misi Akademi</h1>
      <p>Semua game sekarang menjadi bagian dari satu progres Akademi Bintang Najwa.</p>
      <div className="games-list">
        {games.map(game => (
          <div className="game-list-item" key={game.title}>
            <h3>{game.title}</h3>
            <p>{game.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [, setAuthUser] = useState(null);

  const handleLogin = user => {
    if (!user) {
      return;
    }

    const displayName = typeof user === 'string'
      ? user
      : user.displayName && user.displayName.trim()
        ? user.displayName
        : (user.email ? user.email.split('@')[0] : 'Pemain');

    setAuthUser(typeof user === 'string' ? null : user);
    setUsername(displayName);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.warn('Firebase logout skipped:', error);
    }

    setAuthUser(null);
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
        return (
          <LoginPage
            isLoggedIn={isLoggedIn}
            username={username}
            onStartGame={() => setCurrentPage('game')}
            onLogout={handleLogout}
          />
        );
    }
  };

  return (
    <div className="App">
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <div className="app-layout">
          <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />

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

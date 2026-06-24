// Import stylesheet dan komponen halaman login/game
import { useState, useEffect } from 'react';
import './App.css';
import LoginPage from './LoginPage';
import GamePage from './GamePage';
import { onAuthChange, logoutUser } from './firebase/firestoreService';

function Navbar({ username, onLogout }) {
  return (
    <header className="app-navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">🎮</span>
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
      <h1>🏆 Leaderboard</h1>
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
      <h1>⚙️ Pengaturan</h1>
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
    { id: 'dashboard', label: '📊 Dashboard', icon: null },
    { id: 'game', label: '🎮 Game', icon: null },
    { id: 'games-list', label: '📋 Daftar Game', icon: null },
    { id: 'leaderboard', label: '🏆 Leaderboard', icon: null },
    { id: 'settings', label: '⚙️ Pengaturan', icon: null },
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
        <p>Gunakan sidebar untuk berpindah antar panel saat sudah login.</p>
      </div>
    </aside>
  );
}

function App() {
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [authUser, setAuthUser] = useState(null);

  // Monitor Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      console.log('Auth state changed:', user ? user.email : 'No user');
      if (user) {
        const displayName = user.displayName && user.displayName.trim() 
          ? user.displayName 
          : (user.email ? user.email.split('@')[0] : 'Pemain');
        console.log('Setting user:', displayName);
        setAuthUser(user);
        setUsername(displayName);
        setIsLoggedIn(true);
        setCurrentPage('dashboard');
      } else {
        console.log('User logged out');
        setAuthUser(null);
        setUsername('');
        setIsLoggedIn(false);
        setCurrentPage('dashboard');
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = (user) => {
    console.log('Handle login called with user:', user?.email);
    if (!user) {
      console.error('No user provided to handleLogin');
      return;
    }
    
    const displayName = user.displayName && user.displayName.trim() 
      ? user.displayName 
      : (user.email ? user.email.split('@')[0] : 'Pemain');
    
    console.log('Setting username to:', displayName);
    setAuthUser(user);
    setUsername(displayName);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    console.log('Logging out...');
    const result = await logoutUser();
    if (result.success) {
      console.log('Logout successful');
      setAuthUser(null);
      setUsername('');
      setIsLoggedIn(false);
      setCurrentPage('dashboard');
    } else {
      console.error('Logout failed:', result.error);
      alert('Logout gagal: ' + result.error);
    }
  };

  const handlePageChange = pageId => {
    setCurrentPage(pageId);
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
        return (
          <div className="page-card">
            <h1>📋 Daftar Game</h1>
            <p>Game yang tersedia di aplikasi ini:</p>
            <div className="games-list">
              <div className="game-list-item">
                <h3>🪨 Batu Gunting Kertas</h3>
                <p>Mainkan permainan klasik melawan komputer. Siapa yang akan menang?</p>
              </div>
              <div className="game-list-item">
                <h3>🔢 Tebak Angka</h3>
                <p>Tebak angka rahasia antara 1 hingga 10. Gunakan logika Anda!</p>
              </div>
              <div className="game-list-item">
                <h3>🪙 Koin Beruntung</h3>
                <p>Tebak hasil lemparan koin. Apakah keberuntungan ada di pihak Anda?</p>
              </div>
            </div>
          </div>
        );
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
          <Sidebar currentPage={currentPage} onPageChange={handlePageChange} />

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

import { useState } from 'react';

const gameOptions = [
  {
    id: 'rps',
    title: 'Batu Gunting Kertas',
    description: 'Lawan komputer dengan pilihan batu, gunting, atau kertas.',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    button: 'Mulai RPS',
  },
  {
    id: 'guess',
    title: 'Tebak Angka',
    description: 'Tebak angka 1 sampai 10 dan buktikan instingmu.',
    image: 'https://images.unsplash.com/photo-1534367618998-74b94d06f6c1?auto=format&fit=crop&w=800&q=80',
    button: 'Mulai Tebak',
  },
  {
    id: 'flip',
    title: 'Koin Beruntung',
    description: 'Tebak sisi koin, kepala atau ekor.',
    image: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=800&q=80',
    button: 'Mulai Koin',
  },
];

const choices = ['Batu', 'Gunting', 'Kertas'];
const winningRules = {
  Batu: 'Gunting',
  Gunting: 'Kertas',
  Kertas: 'Batu',
};

function getComputerChoice() {
  return choices[Math.floor(Math.random() * choices.length)];
}

function getRoundResult(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return 'Seri';
  }

  return winningRules[playerChoice] === computerChoice ? 'Menang' : 'Kalah';
}

function getRandomNumber() {
  return Math.floor(Math.random() * 10) + 1;
}

function GamePage({ username, onExitGame, onLogout }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [playerChoice, setPlayerChoice] = useState('');
  const [computerChoice, setComputerChoice] = useState('');
  const [roundResult, setRoundResult] = useState('');
  const [score, setScore] = useState({ menang: 0, kalah: 0, seri: 0 });
  const [secretNumber, setSecretNumber] = useState(getRandomNumber());
  const [guess, setGuess] = useState('');
  const [guessMessage, setGuessMessage] = useState('');
  const [flipChoice, setFlipChoice] = useState('');
  const [flipResult, setFlipResult] = useState('');

  const resetGame = () => {
    setPlayerChoice('');
    setComputerChoice('');
    setRoundResult('');
    setScore({ menang: 0, kalah: 0, seri: 0 });
    setGuess('');
    setGuessMessage('');
    setFlipChoice('');
    setFlipResult('');
    setSecretNumber(getRandomNumber());
  };

  const startGame = gameId => {
    setSelectedGame(gameId);
    resetGame();
  };

  const playRound = choice => {
    const computer = getComputerChoice();
    const result = getRoundResult(choice, computer);

    setPlayerChoice(choice);
    setComputerChoice(computer);
    setRoundResult(result);

    setScore(current => ({
      menang: current.menang + (result === 'Menang' ? 1 : 0),
      kalah: current.kalah + (result === 'Kalah' ? 1 : 0),
      seri: current.seri + (result === 'Seri' ? 1 : 0),
    }));
  };

  const handleGuessSubmit = event => {
    event.preventDefault();

    const number = Number(guess);
    if (!number || number < 1 || number > 10) {
      setGuessMessage('Tebak angka antara 1 sampai 10.');
      return;
    }

    if (number === secretNumber) {
      setGuessMessage(`Tepat! Angka yang benar adalah ${secretNumber}.`);
      setScore(current => ({ ...current, menang: current.menang + 1 }));
      setSecretNumber(getRandomNumber());
      setGuess('');
    } else {
      setGuessMessage(number < secretNumber ? 'Terlalu rendah. Coba lagi.' : 'Terlalu tinggi. Coba lagi.');
      setScore(current => ({ ...current, kalah: current.kalah + 1 }));
    }
  };

  const playFlip = choice => {
    const result = Math.random() < 0.5 ? 'Kepala' : 'Ekor';
    setFlipChoice(choice);
    setFlipResult(result);
    setScore(current => ({
      ...current,
      menang: current.menang + (choice === result ? 1 : 0),
      kalah: current.kalah + (choice !== result ? 1 : 0),
    }));
  };

  const renderSelection = () => (
    <>
      <h1>Pilih Game</h1>
      <p>Halo {username}, pilih game seru yang ingin kamu mainkan.</p>
      <div className="game-gallery">
        {gameOptions.map(option => (
          <div key={option.id} className="game-card-select">
            <img className="game-card-image" src={option.image} alt={option.title} />
            <div className="game-card-content">
              <h3>{option.title}</h3>
              <p>{option.description}</p>
              <button className="start-game" type="button" onClick={() => startGame(option.id)}>
                {option.button}
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderRPS = () => (
    <>
      <div className="game-header">
        <div>
          <h1>Batu Gunting Kertas</h1>
          <p>Pilih satu untuk melawan komputer.</p>
        </div>
        <button className="sidebar-item" type="button" onClick={() => setSelectedGame(null)}>
          Pilih Game Lain
        </button>
      </div>

      <div className="game-options">
        {choices.map(choice => (
          <button
            key={choice}
            className={`game-option ${playerChoice === choice ? 'active' : ''}`}
            type="button"
            onClick={() => playRound(choice)}
          >
            {choice}
          </button>
        ))}
      </div>

      {roundResult && (
        <div className="game-result">
          <p>
            Kamu memilih <strong>{playerChoice}</strong>, komputer memilih <strong>{computerChoice}</strong>.
          </p>
          <p>Hasil: <strong>{roundResult}</strong></p>
        </div>
      )}
    </>
  );

  const renderGuess = () => (
    <>
      <div className="game-header">
        <div>
          <h1>Tebak Angka</h1>
          <p>Tebak angka antara 1 dan 10. Setiap tebakan akan langsung dinilai.</p>
        </div>
        <button className="sidebar-item" type="button" onClick={() => setSelectedGame(null)}>
          Pilih Game Lain
        </button>
      </div>

      <form className="login-field" onSubmit={handleGuessSubmit}>
        <label htmlFor="guess">Masukkan tebakanmu</label>
        <input
          id="guess"
          type="number"
          min="1"
          max="10"
          value={guess}
          onChange={e => setGuess(e.target.value)}
          placeholder="1"
        />
        <button className="game-button" type="submit">
          Tebak
        </button>
      </form>

      {guessMessage && <div className="game-result"><p>{guessMessage}</p></div>}
    </>
  );

  const renderFlip = () => (
    <>
      <div className="game-header">
        <div>
          <h1>Koin Beruntung</h1>
          <p>Tebak kepala atau ekor dan lihat apakah keberuntunganmu menang.</p>
        </div>
        <button className="sidebar-item" type="button" onClick={() => setSelectedGame(null)}>
          Pilih Game Lain
        </button>
      </div>

      <div className="game-options">
        {['Kepala', 'Ekor'].map(choice => (
          <button
            key={choice}
            className={`game-option ${flipChoice === choice ? 'active' : ''}`}
            type="button"
            onClick={() => playFlip(choice)}
          >
            {choice}
          </button>
        ))}
      </div>

      {flipResult && (
        <div className="game-result">
          <p>
            Kamu memilih <strong>{flipChoice}</strong>, hasil koin adalah <strong>{flipResult}</strong>.
          </p>
          <p>{flipChoice === flipResult ? 'Kamu menang!' : 'Coba lagi.'}</p>
        </div>
      )}
    </>
  );

  return (
    <div className="game-card">
      {selectedGame === null ? (
        renderSelection()
      ) : selectedGame === 'rps' ? (
        renderRPS()
      ) : selectedGame === 'guess' ? (
        renderGuess()
      ) : (
        renderFlip()
      )}

      <div className="game-board">
        <div className="game-score">
          <div className="game-score-item">
            <strong>{score.menang}</strong>
            <div>Menang</div>
          </div>
          <div className="game-score-item">
            <strong>{score.seri}</strong>
            <div>Seri</div>
          </div>
          <div className="game-score-item">
            <strong>{score.kalah}</strong>
            <div>Kalah</div>
          </div>
        </div>
      </div>

      <div className="game-actions">
        <button className="game-button" type="button" onClick={resetGame}>
          Reset Skor
        </button>
        <button className="start-game" type="button" onClick={onExitGame}>
          Kembali ke Dashboard
        </button>
        <button className="login-button" type="button" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default GamePage;

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dashboardImg from './assets/dashboard-illus.svg';
import imgSky from './assets/game-sky.svg';
import imgMemory from './assets/game-memory.svg';
import imgMath from './assets/game-math.svg';
import imgColor from './assets/game-color.svg';
import imgStars from './assets/game-stars.svg';

const lanes = [0, 1, 2];
const skyDuration = 60;
const skyLives = 3;
const memoryIcons = ['A', 'B', 'C', 'D', 'E', 'F'];
const colorWords = ['Merah', 'Biru', 'Hijau', 'Kuning'];
const colorStyles = {
  Merah: '#fb7185',
  Biru: '#60a5fa',
  Hijau: '#4ade80',
  Kuning: '#facc15',
};

const gameMenu = [
  {
    id: 'sky',
    title: 'Najwa Sky Dash',
    tag: 'Arcade',
    description: 'Tangkap kristal, hindari meteor, kumpulkan combo, dan kejar rekor tertinggi.',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    tag: 'Puzzle',
    description: 'Buka kartu, ingat posisinya, lalu temukan semua pasangan secepat mungkin.',
  },
  {
    id: 'math',
    title: 'Math Sprint',
    tag: 'Cepat',
    description: 'Jawab soal tambah dan kurang sebelum waktu habis untuk menumpuk skor.',
  },
  {
    id: 'color',
    title: 'Color Match',
    tag: 'Fokus',
    description: 'Pilih warna tulisan, bukan kata yang tertulis. Kelihatannya gampang, sampai mulai cepat.',
  },
  {
    id: 'stars',
    title: 'Star Catcher',
    tag: 'Refleks',
    description: 'Tekan bintang yang muncul acak di papan. Makin banyak kena, makin tinggi skor.',
  },
];

const gameImages = {
  sky: imgSky,
  memory: imgMemory,
  math: imgMath,
  color: imgColor,
  stars: imgStars,
};

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function createDrop(level) {
  const roll = Math.random();
  const type = roll > 0.82 ? 'gold' : roll > 0.28 ? 'crystal' : 'meteor';

  return {
    id: `${Date.now()}-${Math.random()}`,
    type,
    lane: randomItem(lanes),
    y: -12,
    speed: type === 'meteor' ? 1.55 + level * 0.2 : 1.2 + level * 0.16,
  };
}

function clampLane(lane) {
  return Math.max(0, Math.min(lanes.length - 1, lane));
}

function createMathQuestion() {
  const left = Math.floor(Math.random() * 18) + 2;
  const right = Math.floor(Math.random() * 12) + 1;
  const operator = Math.random() > 0.45 ? '+' : '-';
  const answer = operator === '+' ? left + right : left - right;

  return {
    text: `${left} ${operator} ${right}`,
    answer,
  };
}

function createColorRound() {
  const word = randomItem(colorWords);
  let ink = randomItem(colorWords);

  if (Math.random() > 0.35) {
    while (ink === word) {
      ink = randomItem(colorWords);
    }
  }

  return { word, ink };
}

function GameShell({ title, eyebrow, description, children, onBack }) {
  return (
    <div className="game-card game-suite">
      <div className="suite-header">
        <div>
          <p className="game-kicker">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <button className="control-button suite-back" type="button" onClick={onBack}>
          Pilih Game
        </button>
      </div>
      {children}
    </div>
  );
}

function GameMenu({ username, onSelectGame, onExitGame, onLogout }) {
  return (
    <div className="game-card game-suite">
      <div className="suite-header">
        <div>
          <img src={dashboardImg} alt="Dashboard illustration" className="dashboard-illustration" />
          <p className="game-kicker">Game Najwa</p>
          <h1>Pilih 5 Game Seru</h1>
          <p>Halo {username}, pilih game yang ingin dimainkan. Setiap game punya tantangan dan skor sendiri.</p>
        </div>
      </div>

      <div className="suite-grid">
        {gameMenu.map(game => (
          <button key={game.id} className={`suite-game-card ${game.id}`} type="button" onClick={() => onSelectGame(game.id)}>
            <img src={gameImages[game.id]} alt={`${game.title} icon`} className="suite-illustration" />
            <span>{game.tag}</span>
            <strong>{game.title}</strong>
            <p>{game.description}</p>
          </button>
        ))}
      </div>

      <div className="game-actions">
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

function SkyDashGame({ username, onBack }) {
  const [status, setStatus] = useState('ready');
  const [playerLane, setPlayerLane] = useState(1);
  const [drops, setDrops] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(skyLives);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(skyDuration);
  const [message, setMessage] = useState('Tangkap kristal, hindari meteor.');
  const [bestScore, setBestScore] = useState(() => Number(window.localStorage.getItem('najwa-sky-dash-best') || 0));

  const lastSpawnRef = useRef(0);
  const lastTimerRef = useRef(Date.now());
  const level = useMemo(() => Math.min(8, Math.floor(score / 120) + 1), [score]);
  const playerLeft = `${playerLane * 33.33 + 16.66}%`;

  const resetRound = () => {
    setPlayerLane(1);
    setDrops([]);
    setScore(0);
    setLives(skyLives);
    setCombo(0);
    setTimeLeft(skyDuration);
    setMessage('Tangkap kristal, hindari meteor.');
    lastSpawnRef.current = 0;
    lastTimerRef.current = Date.now();
  };

  const startRound = () => {
    resetRound();
    setStatus('playing');
  };

  const finishRound = useCallback(finalScore => {
    setStatus('finished');
    setDrops([]);
    setCombo(0);
    setMessage(finalScore >= bestScore ? 'Rekor baru! Mainmu makin rapi.' : 'Ronde selesai. Coba kejar rekor lagi.');

    if (finalScore > bestScore) {
      setBestScore(finalScore);
      window.localStorage.setItem('najwa-sky-dash-best', String(finalScore));
    }
  }, [bestScore]);

  const movePlayer = useCallback(direction => {
    if (status === 'ready' || status === 'finished') {
      setStatus('playing');
      lastTimerRef.current = Date.now();
    }

    if (status !== 'paused') {
      setPlayerLane(currentLane => clampLane(currentLane + direction));
    }
  }, [status]);

  const togglePause = useCallback(() => {
    if (status === 'playing') {
      setStatus('paused');
      setMessage('Game dijeda.');
      return;
    }

    if (status === 'paused') {
      setStatus('playing');
      setMessage('Lanjut! Fokus ke jalur aman.');
      lastTimerRef.current = Date.now();
    }
  }, [status]);

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        event.preventDefault();
        movePlayer(-1);
      }

      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        event.preventDefault();
        movePlayer(1);
      }

      if (event.key === ' ' || event.key.toLowerCase() === 'p') {
        event.preventDefault();
        togglePause();
      }

      if (event.key === 'Enter' && status !== 'playing') {
        event.preventDefault();
        startRound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, status, togglePause]);

  useEffect(() => {
    if (status !== 'playing') {
      return undefined;
    }

    const loop = window.setInterval(() => {
      const now = Date.now();

      if (now - lastTimerRef.current >= 1000) {
        lastTimerRef.current = now;
        setTimeLeft(currentTime => {
          if (currentTime <= 1) {
            finishRound(score);
            return 0;
          }
          return currentTime - 1;
        });
      }

      setDrops(currentDrops => {
        let scoreDelta = 0;
        let livesDelta = 0;
        let collected = 0;
        let hitMeteor = false;
        const nextDrops = [];

        currentDrops.forEach(drop => {
          const movedDrop = { ...drop, y: drop.y + drop.speed };
          const isOnPlayer = movedDrop.lane === playerLane && movedDrop.y >= 78 && movedDrop.y <= 92;

          if (isOnPlayer) {
            if (movedDrop.type === 'meteor') {
              livesDelta -= 1;
              hitMeteor = true;
            } else {
              collected += 1;
              scoreDelta += movedDrop.type === 'gold' ? 25 : 10;
            }
            return;
          }

          if (movedDrop.y <= 108) {
            nextDrops.push(movedDrop);
          }
        });

        if (collected > 0) {
          setCombo(currentCombo => {
            const nextCombo = currentCombo + collected;
            setScore(currentScore => currentScore + scoreDelta + Math.max(0, nextCombo - 1) * 2);
            return nextCombo;
          });
          setMessage(collected > 1 ? 'Combo bagus!' : 'Kena! Ambil lagi.');
        }

        if (hitMeteor) {
          setCombo(0);
          setMessage('Meteor kena. Pindah jalur cepat!');
          setLives(currentLives => {
            const nextLives = Math.max(0, currentLives + livesDelta);
            if (nextLives === 0) {
              finishRound(score);
            }
            return nextLives;
          });
        }

        const spawnDelay = Math.max(360, 850 - level * 55);
        if (now - lastSpawnRef.current > spawnDelay) {
          nextDrops.push(createDrop(level));
          lastSpawnRef.current = now;
        }

        return nextDrops;
      });
    }, 32);

    return () => window.clearInterval(loop);
  }, [finishRound, level, playerLane, score, status]);

  const progress = (timeLeft / skyDuration) * 100;

  return (
    <GameShell
      title="Kejar Kristal Langit"
      eyebrow="Najwa Sky Dash"
      description={`Halo ${username}, geser ke kiri dan kanan untuk mengambil kristal sambil menghindari meteor.`}
      onBack={onBack}
    >
      <div className="best-score inline-best">
        <span>Rekor</span>
        <strong>{bestScore}</strong>
      </div>

      {/* Level progress / XP bar */}
      <div className="level-progress" aria-hidden={status !== 'playing'}>
        <div className="progress-row">
          <div className="progress-label">Level {level}</div>
          <div className="progress-percent">{Math.round(((score % 120) / 120) * 100)}%</div>
        </div>
        <div className="progress-bar" role="progressbar" aria-valuenow={score % 120} aria-valuemin={0} aria-valuemax={120}>
          <div className="progress-fill" style={{ width: `${(score % 120) / 1.2}%` }} />
        </div>
        <div className="progress-text">XP: {score % 120} / 120</div>
      </div>

      <div className="game-hud" aria-label="Status game">
        <div><span>Skor</span><strong>{score}</strong></div>
        <div><span>Level</span><strong>{level}</strong></div>
        <div><span>Combo</span><strong>{combo}x</strong></div>
        <div><span>Nyawa</span><strong>{lives}</strong></div>
      </div>

      <div className="timer-track" aria-label={`Sisa waktu ${timeLeft} detik`}>
        <div className="timer-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="sky-arena">
        <div className="lane lane-one" />
        <div className="lane lane-two" />

        {drops.map(drop => (
          <div
            key={drop.id}
            className={`falling-item ${drop.type}`}
            style={{ left: `${drop.lane * 33.33 + 16.66}%`, top: `${drop.y}%` }}
            aria-hidden="true"
          />
        ))}

        <div className="player-ship" style={{ left: playerLeft }} aria-hidden="true">
          <div className="ship-core" />
        </div>

        {status !== 'playing' && (
          <div className="arena-overlay">
            <h2>{status === 'paused' ? 'Game Dijeda' : status === 'finished' ? 'Ronde Selesai' : 'Siap Bermain?'}</h2>
            <p>{message}</p>
            <button className="start-game compact-action" type="button" onClick={startRound}>
              {status === 'finished' ? 'Main Lagi' : 'Mulai Game'}
            </button>
          </div>
        )}
      </div>

      <div className="game-message" role="status">{message}</div>

      <div className="touch-controls" aria-label="Kontrol game">
        <button className="control-button" type="button" onClick={() => movePlayer(-1)}>Kiri</button>
        <button className="control-button pause-button" type="button" onClick={togglePause}>
          {status === 'paused' ? 'Lanjut' : 'Pause'}
        </button>
        <button className="control-button" type="button" onClick={() => movePlayer(1)}>Kanan</button>
      </div>
    </GameShell>
  );
}

function MemoryMatchGame({ onBack }) {
  const createDeck = () => shuffle([...memoryIcons, ...memoryIcons].map((value, index) => ({
    id: `${value}-${index}`,
    value,
    matched: false,
  })));

  const [deck, setDeck] = useState(createDeck);
  const [openCards, setOpenCards] = useState([]);
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState('Buka dua kartu yang sama.');

  const matchedCount = deck.filter(card => card.matched).length;

  const reset = () => {
    setDeck(createDeck());
    setOpenCards([]);
    setMoves(0);
    setMessage('Buka dua kartu yang sama.');
  };

  const flipCard = card => {
    if (card.matched || openCards.includes(card.id) || openCards.length === 2) {
      return;
    }

    const nextOpen = [...openCards, card.id];
    setOpenCards(nextOpen);

    if (nextOpen.length === 2) {
      setMoves(currentMoves => currentMoves + 1);
      const [firstCard, secondCard] = nextOpen.map(id => deck.find(item => item.id === id));

      if (firstCard.value === secondCard.value) {
        window.setTimeout(() => {
          setDeck(currentDeck => currentDeck.map(item => (
            item.value === firstCard.value ? { ...item, matched: true } : item
          )));
          setOpenCards([]);
          setMessage('Pasangan ketemu.');
        }, 350);
      } else {
        window.setTimeout(() => {
          setOpenCards([]);
          setMessage('Belum cocok. Ingat posisinya.');
        }, 700);
      }
    }
  };

  useEffect(() => {
    if (matchedCount === deck.length) {
      setMessage(`Selesai dalam ${moves} langkah.`);
    }
  }, [deck.length, matchedCount, moves]);

  return (
    <GameShell
      title="Memory Match"
      eyebrow="Game 2"
      description="Temukan semua pasangan kartu. Semakin sedikit langkah, semakin bagus."
      onBack={onBack}
    >
      <div className="mini-stats">
        <div><span>Langkah</span><strong>{moves}</strong></div>
        <div><span>Pasangan</span><strong>{matchedCount / 2}/6</strong></div>
      </div>

      <div className="memory-board">
        {deck.map(card => {
          const isOpen = openCards.includes(card.id) || card.matched;
          return (
            <button
              key={card.id}
              className={`memory-card ${isOpen ? 'open' : ''}`}
              type="button"
              onClick={() => flipCard(card)}
            >
              {isOpen ? card.value : '?'}
            </button>
          );
        })}
      </div>

      <div className="game-message">{message}</div>
      <button className="game-button" type="button" onClick={reset}>Acak Ulang</button>
    </GameShell>
  );
}

function MathSprintGame({ onBack }) {
  const [question, setQuestion] = useState(createMathQuestion);
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('Tekan mulai, lalu jawab secepat mungkin.');

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft(currentTime => {
        if (currentTime <= 1) {
          setRunning(false);
          setMessage('Waktu habis. Tekan mulai untuk ronde baru.');
          return 0;
        }
        return currentTime - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running]);

  const start = () => {
    setQuestion(createMathQuestion());
    setAnswer('');
    setScore(0);
    setStreak(0);
    setTimeLeft(45);
    setRunning(true);
    setMessage('Gas terus.');
  };

  const submitAnswer = event => {
    event.preventDefault();
    if (!running) {
      return;
    }

    if (Number(answer) === question.answer) {
      const nextStreak = streak + 1;
      setScore(currentScore => currentScore + 10 + nextStreak * 2);
      setStreak(nextStreak);
      setMessage('Benar.');
    } else {
      setStreak(0);
      setMessage(`Kurang tepat. Jawabannya ${question.answer}.`);
    }

    setQuestion(createMathQuestion());
    setAnswer('');
  };

  return (
    <GameShell
      title="Math Sprint"
      eyebrow="Game 3"
      description="Jawab soal hitung sebelum waktu habis. Streak benar memberi bonus skor."
      onBack={onBack}
    >
      <div className="mini-stats">
        <div><span>Skor</span><strong>{score}</strong></div>
        <div><span>Streak</span><strong>{streak}</strong></div>
        <div><span>Waktu</span><strong>{timeLeft}</strong></div>
      </div>

      <form className="math-panel" onSubmit={submitAnswer}>
        <div className="math-question">{question.text}</div>
        <input
          type="number"
          value={answer}
          onChange={event => setAnswer(event.target.value)}
          placeholder="Jawaban"
        />
        <button className="game-button" type="submit" disabled={!running}>Jawab</button>
      </form>

      <div className="game-message">{message}</div>
      <button className="start-game" type="button" onClick={start}>Mulai Ronde</button>
    </GameShell>
  );
}

function ColorMatchGame({ onBack }) {
  const [round, setRound] = useState(createColorRound);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [message, setMessage] = useState('Pilih warna tulisan, bukan kata.');

  const chooseColor = color => {
    if (lives === 0) {
      return;
    }

    if (color === round.ink) {
      setScore(currentScore => currentScore + 10);
      setMessage('Benar. Fokusnya bagus.');
    } else {
      setLives(currentLives => {
        const nextLives = Math.max(0, currentLives - 1);
        setMessage(nextLives === 0 ? 'Game selesai. Reset untuk coba lagi.' : 'Salah warna. Coba lagi.');
        return nextLives;
      });
    }

    setRound(createColorRound());
  };

  const reset = () => {
    setRound(createColorRound());
    setScore(0);
    setLives(3);
    setMessage('Pilih warna tulisan, bukan kata.');
  };

  return (
    <GameShell
      title="Color Match"
      eyebrow="Game 4"
      description="Otak membaca kata, tapi tugasmu memilih warna tinta."
      onBack={onBack}
    >
      <div className="mini-stats">
        <div><span>Skor</span><strong>{score}</strong></div>
        <div><span>Nyawa</span><strong>{lives}</strong></div>
      </div>

      <div className="color-stage">
        <span style={{ color: colorStyles[round.ink] }}>{round.word}</span>
      </div>

      <div className="color-options">
        {colorWords.map(color => (
          <button
            key={color}
            className="control-button"
            type="button"
            onClick={() => chooseColor(color)}
            disabled={lives === 0}
          >
            {color}
          </button>
        ))}
      </div>

      <div className="game-message">{message}</div>
      <button className="game-button" type="button" onClick={reset}>Reset</button>
    </GameShell>
  );
}

function StarCatcherGame({ onBack }) {
  const [activeCell, setActiveCell] = useState(() => Math.floor(Math.random() * 9));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('Tekan mulai, lalu tangkap bintang yang menyala.');

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft(currentTime => {
        if (currentTime <= 1) {
          setRunning(false);
          setMessage('Waktu habis. Berapa bintang yang bisa kamu kalahkan berikutnya?');
          return 0;
        }
        return currentTime - 1;
      });
      setActiveCell(Math.floor(Math.random() * 9));
    }, 850);

    return () => window.clearInterval(timer);
  }, [running]);

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setRunning(true);
    setMessage('Tangkap sekarang.');
    setActiveCell(Math.floor(Math.random() * 9));
  };

  const hitCell = index => {
    if (!running) {
      return;
    }

    if (index === activeCell) {
      setScore(currentScore => currentScore + 1);
      setMessage('Kena.');
      setActiveCell(Math.floor(Math.random() * 9));
    } else {
      setMessage('Meleset.');
    }
  };

  return (
    <GameShell
      title="Star Catcher"
      eyebrow="Game 5"
      description="Bintang pindah tempat cepat. Tekan kotak yang menyala sebelum waktunya habis."
      onBack={onBack}
    >
      <div className="mini-stats">
        <div><span>Skor</span><strong>{score}</strong></div>
        <div><span>Waktu</span><strong>{timeLeft}</strong></div>
      </div>

      <div className="star-board">
        {Array.from({ length: 9 }).map((_, index) => (
          <button
            key={index}
            className={`star-cell ${index === activeCell && running ? 'active' : ''}`}
            type="button"
            onClick={() => hitCell(index)}
          >
            {index === activeCell && running ? 'STAR' : ''}
          </button>
        ))}
      </div>

      <div className="game-message">{message}</div>
      <button className="start-game" type="button" onClick={start}>Mulai Ronde</button>
    </GameShell>
  );
}

function GamePage({ username, onExitGame, onLogout }) {
  const [selectedGame, setSelectedGame] = useState(null);

  if (selectedGame === 'sky') {
    return <SkyDashGame username={username} onBack={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'memory') {
    return <MemoryMatchGame onBack={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'math') {
    return <MathSprintGame onBack={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'color') {
    return <ColorMatchGame onBack={() => setSelectedGame(null)} />;
  }

  if (selectedGame === 'stars') {
    return <StarCatcherGame onBack={() => setSelectedGame(null)} />;
  }

  return (
    <GameMenu
      username={username}
      onSelectGame={setSelectedGame}
      onExitGame={onExitGame}
      onLogout={onLogout}
    />
  );
}

export default GamePage;

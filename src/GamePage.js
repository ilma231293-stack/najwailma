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
const skyCrystalTarget = 25;
const profileStorageKey = 'najwa-game-profile-v2';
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
    goal: 'Misi: 25 kristal',
    description: 'Hindari meteor, buru kristal biru dan ungu, lalu pakai shield untuk bertahan lebih lama.',
  },
  {
    id: 'memory',
    title: 'Memory Match',
    tag: 'Puzzle',
    goal: 'Misi: 6 pasangan',
    description: 'Buka kartu, ingat posisinya, lalu temukan semua pasangan secepat mungkin.',
  },
  {
    id: 'math',
    title: 'Math Sprint',
    tag: 'Cepat',
    goal: 'Misi: 12 jawaban',
    description: 'Jawab soal tambah dan kurang sebelum waktu habis untuk menumpuk skor.',
  },
  {
    id: 'color',
    title: 'Color Match',
    tag: 'Fokus',
    goal: 'Misi: 80 skor',
    description: 'Pilih warna tulisan, bukan kata yang tertulis. Kelihatannya gampang, sampai mulai cepat.',
  },
  {
    id: 'stars',
    title: 'Star Catcher',
    tag: 'Refleks',
    goal: 'Misi: 18 bintang',
    description: 'Tekan bintang yang muncul acak di papan. Makin banyak kena, makin tinggi skor.',
  },
];

const missionSteps = [
  'Pilih satu misi dari kartu game.',
  'Baca target misi sebelum mulai.',
  'Mainkan ronde sampai waktu habis.',
  'Skor terbaik akan tersimpan sebagai progres akademi.',
];

const rewardRules = {
  sky: score => Math.min(180, 40 + Math.floor(score / 5)),
  memory: score => Math.max(45, Math.floor(score)),
  math: score => 35 + Math.floor(score / 3),
  color: score => 35 + Math.floor(score / 2),
  stars: score => 30 + score * 4,
};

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

function createEmptyProfile() {
  return {
    xp: 0,
    completed: [],
    bestScores: {},
    recent: [],
  };
}

function loadGameProfile() {
  try {
    const savedProfile = window.localStorage.getItem(profileStorageKey);
    return savedProfile ? { ...createEmptyProfile(), ...JSON.parse(savedProfile) } : createEmptyProfile();
  } catch (error) {
    return createEmptyProfile();
  }
}

function saveGameProfile(profile) {
  window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
}

function getRankName(xp) {
  if (xp >= 900) return 'Legenda Orbit';
  if (xp >= 520) return 'Pilot Bintang';
  if (xp >= 240) return 'Penjelajah';
  return 'Kadet Langit';
}

function createDrop(level, options = {}) {
  const roll = Math.random();
  const shieldChance = Math.min(0.12, 0.05 + level * 0.006);
  const megaCrystalChance = Math.min(0.18, 0.08 + level * 0.012);
  const meteorChance = Math.min(0.38, 0.22 + level * 0.018);
  let type = 'crystal';

  if (options.forceType) {
    type = options.forceType;
  } else if (roll < meteorChance) {
    type = level >= 4 && Math.random() > 0.72 ? 'fast-meteor' : 'meteor';
  } else if (roll > 1 - shieldChance) {
    type = 'shield';
  } else if (roll > 1 - shieldChance - megaCrystalChance) {
    type = 'mega-crystal';
  } else if (roll > 0.86) {
    type = 'gold';
  }

  return {
    id: `${Date.now()}-${Math.random()}`,
    type,
    lane: randomItem(lanes),
    y: -12,
    speed: type === 'fast-meteor'
      ? 1.95 + level * 0.22
      : type === 'meteor'
        ? 1.5 + level * 0.18
        : type === 'shield'
          ? 1.08 + level * 0.1
          : 1.18 + level * 0.14,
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

function GameMenu({ username, profile, onSelectGame, onExitGame, onLogout }) {
  const level = Math.floor(profile.xp / 120) + 1;
  const levelProgress = profile.xp % 120;
  const completedCount = profile.completed.length;
  const nextMission = gameMenu.find(game => !profile.completed.includes(game.id)) || gameMenu[0];

  return (
    <div className="game-card game-suite">
      <div className="suite-header academy-hero">
        <div>
          <img src={dashboardImg} alt="Dashboard illustration" className="dashboard-illustration" />
          <p className="game-kicker">Game Najwa</p>
          <h1>Akademi Bintang Najwa</h1>
          <p>Halo {username}, selesaikan misi satu per satu, kumpulkan XP, dan naik rank sebagai pilot bintang.</p>
          <div className="academy-actions">
            <button className="start-game" type="button" onClick={() => onSelectGame(nextMission.id)}>
              Lanjut Misi: {nextMission.title}
            </button>
          </div>
        </div>
        <div className="academy-map" aria-label="Alur bermain">
          {missionSteps.map((step, index) => (
            <div className="academy-step" key={step}>
              <span>{index + 1}</span>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mission-panel">
        <div>
          <span>Rank</span>
          <strong>{getRankName(profile.xp)}</strong>
          <p>Level {level} - {levelProgress}/120 XP</p>
        </div>
        <div>
          <span>Misi Selesai</span>
          <strong>{completedCount}/5</strong>
          <p>{completedCount === 5 ? 'Semua arena sudah ditaklukkan.' : 'Selesaikan tiap game untuk melengkapi akademi.'}</p>
        </div>
        <div className="mission-progress">
          <span>Progres Level</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${(levelProgress / 120) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="suite-grid">
        {gameMenu.map(game => (
          <button key={game.id} className={`suite-game-card ${game.id} ${profile.completed.includes(game.id) ? 'cleared' : ''}`} type="button" onClick={() => onSelectGame(game.id)}>
            <img src={gameImages[game.id]} alt={`${game.title} icon`} className="suite-illustration" />
            <span>{profile.completed.includes(game.id) ? 'Selesai' : game.tag}</span>
            <strong>{game.title}</strong>
            <em>{game.goal}</em>
            <p>{game.description}</p>
            <small>{profile.completed.includes(game.id) ? 'Rekor tersimpan' : 'Klik untuk mulai'} - Skor: {profile.bestScores[game.id] || 0}</small>
          </button>
        ))}
      </div>

      {profile.recent.length > 0 && (
        <div className="recent-missions">
          <span>Aktivitas terbaru</span>
          {profile.recent.map(item => (
            <p key={`${item.id}-${item.time}`}>{item.title}: skor {item.score}, +{item.xp} XP</p>
          ))}
        </div>
      )}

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

function SkyDashGame({ username, onBack, onComplete }) {
  const [status, setStatus] = useState('ready');
  const [playerLane, setPlayerLane] = useState(1);
  const [drops, setDrops] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(skyLives);
  const [combo, setCombo] = useState(0);
  const [crystals, setCrystals] = useState(0);
  const [shield, setShield] = useState(0);
  const [timeLeft, setTimeLeft] = useState(skyDuration);
  const [message, setMessage] = useState('Buru kristal, ambil shield, dan hindari meteor.');
  const [bestScore, setBestScore] = useState(() => Number(window.localStorage.getItem('najwa-sky-dash-best') || 0));

  const lastSpawnRef = useRef(0);
  const lastTimerRef = useRef(Date.now());
  const reportedRoundRef = useRef(false);
  const level = useMemo(() => Math.min(8, Math.floor(score / 120) + 1), [score]);
  const playerLeft = `${playerLane * 33.33 + 16.66}%`;
  const activeCrystals = useMemo(
    () => drops.filter(drop => drop.type === 'crystal' || drop.type === 'mega-crystal').length,
    [drops]
  );
  const activeMeteors = useMemo(
    () => drops.filter(drop => drop.type === 'meteor' || drop.type === 'fast-meteor').length,
    [drops]
  );

  const resetRound = useCallback(() => {
    setPlayerLane(1);
    setDrops([]);
    setScore(0);
    setLives(skyLives);
    setCombo(0);
    setCrystals(0);
    setShield(0);
    setTimeLeft(skyDuration);
    setMessage('Buru kristal, ambil shield, dan hindari meteor.');
    reportedRoundRef.current = false;
    lastSpawnRef.current = 0;
    lastTimerRef.current = Date.now();
  }, []);

  const startRound = useCallback(() => {
    resetRound();
    setDrops([
      {
        ...createDrop(1),
        type: 'crystal',
        lane: randomItem(lanes),
        y: -12,
        speed: 1.18 + 1 * 0.14,
      },
      {
        ...createDrop(1),
        type: 'meteor',
        lane: randomItem(lanes),
        y: -28,
        speed: 1.5 + 1 * 0.18,
      },
    ]);
    setStatus('playing');
  }, [resetRound]);

  const finishRound = useCallback(finalScore => {
    setStatus('finished');
    setDrops([]);
    setCombo(0);
    setMessage(finalScore >= bestScore ? 'Rekor baru! Mainmu makin rapi.' : 'Ronde selesai. Coba kejar rekor lagi.');

    if (!reportedRoundRef.current) {
      reportedRoundRef.current = true;
      onComplete('sky', finalScore);
    }

    if (finalScore > bestScore) {
      setBestScore(finalScore);
      window.localStorage.setItem('najwa-sky-dash-best', String(finalScore));
    }
  }, [bestScore, onComplete]);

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
  }, [movePlayer, startRound, status, togglePause]);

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
        let collectedCrystals = 0;
        let shieldDelta = 0;
        let hitMeteor = false;
        let blockedMeteor = false;
        const nextDrops = [];

        currentDrops.forEach(drop => {
          const movedDrop = { ...drop, y: drop.y + drop.speed };
          const isOnPlayer = movedDrop.lane === playerLane && movedDrop.y >= 78 && movedDrop.y <= 92;

          if (isOnPlayer) {
            if (movedDrop.type === 'meteor' || movedDrop.type === 'fast-meteor') {
              if (shield > 0) {
                shieldDelta -= 1;
                blockedMeteor = true;
                scoreDelta += 8;
              } else {
                livesDelta -= 1;
                hitMeteor = true;
              }
            } else {
              collected += 1;
              if (movedDrop.type === 'shield') {
                shieldDelta += 1;
                scoreDelta += 12;
              } else if (movedDrop.type === 'mega-crystal') {
                collectedCrystals += 3;
                scoreDelta += 35 + level * 2;
              } else if (movedDrop.type === 'gold') {
                collectedCrystals += 1;
                scoreDelta += 22;
              } else {
                collectedCrystals += 1;
                scoreDelta += 10 + level;
              }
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

          if (shieldDelta > 0) {
            setShield(currentShield => Math.min(3, currentShield + shieldDelta));
            setMessage('Shield aktif. Satu meteor bisa ditahan.');
          }

          if (collectedCrystals > 0) {
            setCrystals(currentCrystals => {
              const nextCrystals = currentCrystals + collectedCrystals;
              if (nextCrystals >= skyCrystalTarget && currentCrystals < skyCrystalTarget) {
                setMessage('Target kristal tercapai! Kejar skor setinggi mungkin.');
              } else {
                setMessage(collectedCrystals >= 3 ? 'Kristal ungu besar!' : 'Kristal terkumpul!');
              }
              return nextCrystals;
            });
          } else if (shieldDelta > 0) {
            setMessage('Shield aktif. Satu meteor bisa ditahan.');
          } else {
            setMessage(collected > 1 ? 'Combo bagus!' : 'Kena! Ambil lagi.');
          }
        }

        if (blockedMeteor) {
          setShield(currentShield => Math.max(0, currentShield + shieldDelta));
          setCombo(0);
          setMessage('Shield pecah menahan meteor!');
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

        const spawnDelay = Math.max(310, 780 - level * 48);
        if (now - lastSpawnRef.current > spawnDelay) {
          const meteorDrop = createDrop(level, { forceType: 'meteor' });
          const crystalDrop = createDrop(level, { forceType: 'crystal' });
          nextDrops.push(meteorDrop, crystalDrop);

          if (level >= 3 && Math.random() > 0.5) {
            const extraDrop = createDrop(level);
            const laneWithoutMeteorCrystal = lanes.filter(lane => lane !== meteorDrop.lane && lane !== crystalDrop.lane);
            if (laneWithoutMeteorCrystal.length > 0) {
              nextDrops.push({ ...extraDrop, lane: randomItem(laneWithoutMeteorCrystal), y: -24 });
            } else {
              nextDrops.push({ ...extraDrop, y: -24 });
            }
          }
          lastSpawnRef.current = now;
        }

        return nextDrops;
      });
    }, 32);

    return () => window.clearInterval(loop);
  }, [finishRound, level, playerLane, score, shield, status]);

  const progress = (timeLeft / skyDuration) * 100;

  return (
    <GameShell
      title="Kejar Kristal Langit"
      eyebrow="Najwa Sky Dash"
      description={`Halo ${username}, geser ke kiri dan kanan untuk mencari kristal sambil menghindari hujan meteor.`}
      onBack={onBack}
    >
      <div className="best-score inline-best">
        <span>Rekor</span>
        <strong>{bestScore}</strong>
      </div>

      <div className="mission-brief">
        <strong>Misi aktif</strong>
        <span>Kumpulkan {skyCrystalTarget} kristal. Kristal ungu bernilai 3, shield menahan satu meteor, meteor merah mengurangi nyawa.</span>
      </div>

      <div className="crystal-mission" aria-label={`Kristal terkumpul ${Math.min(crystals, skyCrystalTarget)} dari ${skyCrystalTarget}`}>
        <div className="crystal-mission-head">
          <span>Target Kristal</span>
          <strong>{Math.min(crystals, skyCrystalTarget)}/{skyCrystalTarget}</strong>
        </div>
        <div className="crystal-track">
          <div className="crystal-fill" style={{ width: `${Math.min(100, (crystals / skyCrystalTarget) * 100)}%` }} />
        </div>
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
        <div><span>Kristal</span><strong>{crystals}</strong></div>
        <div><span>Shield</span><strong>{shield}</strong></div>
        <div><span>Nyawa</span><strong>{lives}</strong></div>
        <div><span>Kristal Aktif</span><strong>{activeCrystals}</strong></div>
        <div><span>Meteor Aktif</span><strong>{activeMeteors}</strong></div>
      </div>

      <div className="timer-track" aria-label={`Sisa waktu ${timeLeft} detik`}>
        <div className="timer-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="sky-arena">
        <div className="lane lane-one" />
        <div className="lane lane-two" />
        <div className="lane lane-three" />
        <div className="lane-highlight" style={{ left: playerLeft }} aria-hidden="true" />

        {drops.map(drop => (
          <div
            key={drop.id}
            className={`falling-item ${drop.type}`}
            style={{ left: `${drop.lane * 33.33 + 16.66}%`, top: `${drop.y}%` }}
            aria-hidden="true"
          />
        ))}

        <div className={`player-ship ${shield > 0 ? 'shielded' : ''}`} style={{ left: playerLeft }} aria-hidden="true">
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

function MemoryMatchGame({ onBack, onComplete }) {
  const createDeck = () => shuffle([...memoryIcons, ...memoryIcons].map((value, index) => ({
    id: `${value}-${index}`,
    value,
    matched: false,
  })));

  const [deck, setDeck] = useState(createDeck);
  const [openCards, setOpenCards] = useState([]);
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState('Buka dua kartu yang sama.');
  const reportedRoundRef = useRef(false);

  const matchedCount = deck.filter(card => card.matched).length;

  const reset = () => {
    setDeck(createDeck());
    setOpenCards([]);
    setMoves(0);
    setMessage('Buka dua kartu yang sama.');
    reportedRoundRef.current = false;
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
    if (matchedCount === deck.length && !reportedRoundRef.current) {
      reportedRoundRef.current = true;
      setMessage(`Selesai dalam ${moves} langkah.`);
      onComplete('memory', Math.max(30, 120 - moves * 5));
    }
  }, [deck.length, matchedCount, moves, onComplete]);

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

function MathSprintGame({ onBack, onComplete }) {
  const [question, setQuestion] = useState(createMathQuestion);
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('Tekan mulai, lalu jawab secepat mungkin.');
  const reportedRoundRef = useRef(false);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft(currentTime => {
        if (currentTime <= 1) {
          setRunning(false);
          setMessage('Waktu habis. Tekan mulai untuk ronde baru.');
          if (!reportedRoundRef.current) {
            reportedRoundRef.current = true;
            onComplete('math', score);
          }
          return 0;
        }
        return currentTime - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [onComplete, running, score]);

  const start = () => {
    setQuestion(createMathQuestion());
    setAnswer('');
    setScore(0);
    setStreak(0);
    setTimeLeft(45);
    setRunning(true);
    reportedRoundRef.current = false;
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

function ColorMatchGame({ onBack, onComplete }) {
  const [round, setRound] = useState(createColorRound);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [message, setMessage] = useState('Pilih warna tulisan, bukan kata.');
  const reportedRoundRef = useRef(false);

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
        if (nextLives === 0 && !reportedRoundRef.current) {
          reportedRoundRef.current = true;
          onComplete('color', score);
        }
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
    reportedRoundRef.current = false;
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

function StarCatcherGame({ onBack, onComplete }) {
  const starTarget = 18;
  const [activeCell, setActiveCell] = useState(() => Math.floor(Math.random() * 9));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('Tekan mulai, lalu tangkap bintang yang menyala.');
  const reportedRoundRef = useRef(false);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTimeLeft(currentTime => {
        if (currentTime <= 1) {
          setRunning(false);
          setMessage('Waktu habis. Berapa bintang yang bisa kamu kalahkan berikutnya?');
          if (!reportedRoundRef.current) {
            reportedRoundRef.current = true;
            onComplete('stars', score);
          }
          return 0;
        }
        return currentTime - 1;
      });
      setActiveCell(Math.floor(Math.random() * 9));
    }, 850);

    return () => window.clearInterval(timer);
  }, [onComplete, running, score]);

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setRunning(true);
    reportedRoundRef.current = false;
    setMessage('Tangkap sekarang.');
    setActiveCell(Math.floor(Math.random() * 9));
  };

  const hitCell = index => {
    if (!running) {
      return;
    }

    if (index === activeCell) {
      setScore(currentScore => {
        const nextScore = currentScore + 1;
        setMessage(nextScore >= starTarget ? 'Target tercapai. Pertahankan sampai waktu habis.' : 'Bintang tertangkap. Cari yang berikutnya.');
        return nextScore;
      });
      setActiveCell(Math.floor(Math.random() * 9));
    } else {
      setMessage('Meleset. Tunggu kotak yang menyala kuning.');
    }
  };

  const targetProgress = Math.min(100, (score / starTarget) * 100);

  return (
    <GameShell
      title="Star Catcher"
      eyebrow="Game 5"
      description="Bintang pindah tempat cepat. Tekan kotak yang menyala sebelum waktunya habis."
      onBack={onBack}
    >
      <div className="mini-stats">
        <div><span>Skor</span><strong>{score}</strong></div>
        <div><span>Target</span><strong>{Math.min(score, starTarget)}/{starTarget}</strong></div>
        <div><span>Waktu</span><strong>{timeLeft}</strong></div>
      </div>

      <div className="star-mission-card">
        <div>
          <strong>Misi Star Catcher</strong>
          <p>Tangkap {starTarget} bintang sebelum waktu habis. Tekan hanya kotak yang menyala emas.</p>
        </div>
        <div className="star-progress" aria-label={`Progress ${Math.round(targetProgress)} persen`}>
          <span style={{ width: `${targetProgress}%` }} />
        </div>
      </div>

      <div className="star-board">
        {Array.from({ length: 9 }).map((_, index) => (
          <button
            key={index}
            className={`star-cell ${index === activeCell && running ? 'active' : ''}`}
            type="button"
            onClick={() => hitCell(index)}
          >
            {index === activeCell && running ? 'BINTANG' : ''}
          </button>
        ))}
      </div>

      <div className="game-message">{message}</div>
      <button className="start-game" type="button" onClick={start}>
        {running ? 'Ulangi Ronde' : score > 0 ? 'Main Lagi' : 'Mulai Ronde'}
      </button>
    </GameShell>
  );
}

function GamePage({ username, onExitGame, onLogout }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [profile, setProfile] = useState(loadGameProfile);

  const handleGameComplete = useCallback((gameId, rawScore) => {
    const score = Math.max(0, Math.round(rawScore || 0));
    const title = gameMenu.find(game => game.id === gameId)?.title || 'Game';
    const earnedXp = rewardRules[gameId] ? rewardRules[gameId](score) : 30;

    setProfile(currentProfile => {
      const nextProfile = {
        ...currentProfile,
        xp: currentProfile.xp + earnedXp,
        completed: currentProfile.completed.includes(gameId)
          ? currentProfile.completed
          : [...currentProfile.completed, gameId],
        bestScores: {
          ...currentProfile.bestScores,
          [gameId]: Math.max(currentProfile.bestScores[gameId] || 0, score),
        },
        recent: [
          { id: gameId, title, score, xp: earnedXp, time: Date.now() },
          ...currentProfile.recent,
        ].slice(0, 3),
      };

      saveGameProfile(nextProfile);
      return nextProfile;
    });
  }, []);

  if (selectedGame === 'sky') {
    return <SkyDashGame username={username} onBack={() => setSelectedGame(null)} onComplete={handleGameComplete} />;
  }

  if (selectedGame === 'memory') {
    return <MemoryMatchGame onBack={() => setSelectedGame(null)} onComplete={handleGameComplete} />;
  }

  if (selectedGame === 'math') {
    return <MathSprintGame onBack={() => setSelectedGame(null)} onComplete={handleGameComplete} />;
  }

  if (selectedGame === 'color') {
    return <ColorMatchGame onBack={() => setSelectedGame(null)} onComplete={handleGameComplete} />;
  }

  if (selectedGame === 'stars') {
    return <StarCatcherGame onBack={() => setSelectedGame(null)} onComplete={handleGameComplete} />;
  }

  return (
    <GameMenu
      username={username}
      profile={profile}
      onSelectGame={setSelectedGame}
      onExitGame={onExitGame}
      onLogout={onLogout}
    />
  );
}

export default GamePage;

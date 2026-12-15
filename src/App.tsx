import { useEffect, useState } from 'react';
import { PlayCircle, Layers, MessageSquareText } from 'lucide-react';
import { FLASHCARDS, MODULES, type ModuleId } from './data/curriculum';
import { VideoPlayer } from './components/VideoPlayer';
import { Flashcards } from './components/Flashcards';
import { QuizAndQA } from './components/QuizAndQA';

type ActiveTab = 'video' | 'flashcards' | 'quiz';

const STORAGE_KEY = 'ml-uas-studio-progress-v1';

interface ProgressState {
  completedModules: string[];
  knownCards: string[];
  bestQuiz: { correct: number; total: number } | null;
}

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ProgressState;
  } catch {
    // ignore storage errors
  }
  return { completedModules: [], knownCards: [], bestQuiz: null };
}

export default function App() {
  const [tab, setTab] = useState<ActiveTab>('video');
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('pca');
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const activeModule = MODULES.find((m) => m.id === activeModuleId) ?? MODULES[0];

  const handleCompleteModule = (moduleId: string) => {
    setProgress((p) =>
      p.completedModules.includes(moduleId)
        ? p
        : { ...p, completedModules: [...p.completedModules, moduleId] }
    );
  };

  const handleToggleKnown = (cardId: string) => {
    setProgress((p) => {
      const exists = p.knownCards.includes(cardId);
      return {
        ...p,
        knownCards: exists
          ? p.knownCards.filter((id) => id !== cardId)
          : [...p.knownCards, cardId],
      };
    });
  };

  const handleRecordScore = (correct: number, total: number) => {
    setProgress((p) => {
      const prevPct = p.bestQuiz ? p.bestQuiz.correct / p.bestQuiz.total : -1;
      const newPct = correct / total;
      return newPct >= prevPct ? { ...p, bestQuiz: { correct, total } } : p;
    });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">ML</div>
            <div>
              <div className="brand-title">ML UAS Studio</div>
              <div className="brand-sub">Pertemuan 9–14 · Ringkas & Interaktif</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Navigasi utama">
            <button
              className={`nav-tab ${tab === 'video' ? 'active' : ''}`}
              onClick={() => setTab('video')}
            >
              <PlayCircle size={15} /> Video Interaktif
            </button>
            <button
              className={`nav-tab ${tab === 'flashcards' ? 'active' : ''}`}
              onClick={() => setTab('flashcards')}
            >
              <Layers size={15} /> Flashcard
            </button>
            <button
              className={`nav-tab ${tab === 'quiz' ? 'active' : ''}`}
              onClick={() => setTab('quiz')}
            >
              <MessageSquareText size={15} /> Kuis & Tanya Jawab
            </button>
          </nav>
        </div>
      </header>

      <main className="main-container">
        <section className="summary-band">
          <div>
            <h1>Persiapan UAS Machine Learning</h1>
            <p>
              5 bab inti dikupas padat lewat animasi interaktif, flashcard hafalan cepat, dan kuis ala slide kuliah.
            </p>
          </div>

          <div className="stats-row">
            <div className="stat-item">
              <div className="stat-value">
                {progress.completedModules.length}/{MODULES.length}
              </div>
              <div className="stat-label">Video selesai</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">
                {progress.knownCards.length}/{FLASHCARDS.length}
              </div>
              <div className="stat-label">Flashcard paham</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">
                {progress.bestQuiz
                  ? `${Math.round((progress.bestQuiz.correct / progress.bestQuiz.total) * 100)}%`
                  : '—'}
              </div>
              <div className="stat-label">Skor terbaik</div>
            </div>
          </div>
        </section>

        {tab === 'video' && (
          <>
            <div className="module-pills" role="tablist" aria-label="Pilih bab materi">
              {MODULES.map((m, idx) => (
                <button
                  key={m.id}
                  role="tab"
                  aria-selected={m.id === activeModuleId}
                  className={`module-pill ${m.id === activeModuleId ? 'active' : ''}`}
                  onClick={() => setActiveModuleId(m.id)}
                >
                  <span className="pill-num">0{idx + 1}</span>
                  <span>{m.shortLabel}</span>
                </button>
              ))}
            </div>

            <VideoPlayer
              module={activeModule}
              onCompleteModule={handleCompleteModule}
              isCompleted={progress.completedModules.includes(activeModule.id)}
            />
          </>
        )}

        {tab === 'flashcards' && (
          <Flashcards
            knownIds={progress.knownCards}
            onToggleKnown={handleToggleKnown}
          />
        )}

        {tab === 'quiz' && <QuizAndQA onRecordScore={handleRecordScore} />}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Materi: PCA, Evaluasi Klasifikasi, Overfitting & L1/L2, ANN & Backprop, RL & Q-Learning.</span>
          <a
            href="https://app.devin.ai/sessions/c028c562aaa04ee5b4085834a0051e07"
            target="_blank"
            rel="noreferrer"
          >
            Request changes
          </a>
        </div>
      </footer>
    </div>
  );
}

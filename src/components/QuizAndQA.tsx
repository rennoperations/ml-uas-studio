import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Search, HelpCircle } from 'lucide-react';
import { MODULES, QA_ITEMS, QUIZ_QUESTIONS, type ModuleId } from '../data/curriculum';

interface QuizAndQAProps {
  onRecordScore: (correct: number, total: number) => void;
}

export const QuizAndQA: React.FC<QuizAndQAProps> = ({ onRecordScore }) => {
  const [subTab, setSubTab] = useState<'quiz' | 'qa'>('quiz');
  const [filter, setFilter] = useState<'all' | ModuleId>('all');
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Q&A state
  const [query, setQuery] = useState('');

  const questions = useMemo(
    () => (filter === 'all' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.moduleId === filter)),
    [filter]
  );

  const current = questions[qIdx];

  const resetQuiz = (newFilter: 'all' | ModuleId = filter) => {
    setFilter(newFilter);
    setQIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      onRecordScore(score, questions.length);
    }
  };

  const filteredQA = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QA_ITEMS;
    return QA_ITEMS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q) || q.includes(k))
    );
  }, [query]);

  return (
    <div className="quiz-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="nav-tabs">
          <button
            className={`nav-tab ${subTab === 'quiz' ? 'active' : ''}`}
            onClick={() => setSubTab('quiz')}
          >
            Kuis Latihan UAS ({QUIZ_QUESTIONS.length})
          </button>
          <button
            className={`nav-tab ${subTab === 'qa' ? 'active' : ''}`}
            onClick={() => setSubTab('qa')}
          >
            <HelpCircle size={15} /> Tanya Jawab Cepat
          </button>
        </div>
      </div>

      {subTab === 'quiz' ? (
        <>
          <div className="module-pills" style={{ marginBottom: 0 }}>
            <button
              className={`module-pill ${filter === 'all' ? 'active' : ''}`}
              onClick={() => resetQuiz('all')}
            >
              Semua Bab ({QUIZ_QUESTIONS.length})
            </button>
            {MODULES.map((m) => (
              <button
                key={m.id}
                className={`module-pill ${filter === m.id ? 'active' : ''}`}
                onClick={() => resetQuiz(m.id)}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>

          {finished ? (
            <div className="card" style={{ padding: 28, textAlign: 'center' }}>
              <div className="stage-scene-tag" style={{ marginBottom: 6 }}>HASIL KUIS</div>
              <h2 style={{ margin: '0 0 8px', fontSize: 24 }}>
                Skor kamu: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </h2>
              <p style={{ color: '#52525b', marginBottom: 20 }}>
                {score / questions.length >= 0.8
                  ? 'Mantap! Konsep inti UAS sudah aman dipegang.'
                  : 'Coba ulangi kartu flashcard pada bab yang masih keliru, lalu tes lagi.'}
              </p>
              <button className="btn btn-primary" onClick={() => resetQuiz(filter)}>
                <RotateCcw size={15} /> Ulangi Kuis
              </button>
            </div>
          ) : (
            current && (
              <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="stage-scene-tag">
                    Soal {qIdx + 1} / {questions.length} ·{' '}
                    {MODULES.find((m) => m.id === current.moduleId)?.shortLabel}
                  </span>
                  <span className="mono" style={{ fontSize: 12.5, color: '#52525b' }}>
                    Benar: {score}
                  </span>
                </div>

                <h2 style={{ margin: 0, fontSize: 17.5, lineHeight: 1.45 }}>{current.question}</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {current.options.map((opt, idx) => {
                    let cls = 'option-btn';
                    if (selected !== null) {
                      if (idx === current.correctIndex) cls += ' correct';
                      else if (idx === selected) cls += ' wrong';
                    }
                    return (
                      <button
                        key={idx}
                        className={cls}
                        disabled={selected !== null}
                        onClick={() => handleSelect(idx)}
                      >
                        <span className="mono" style={{ fontWeight: 700, minWidth: 20 }}>
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {selected !== null && idx === current.correctIndex && <CheckCircle2 size={17} />}
                        {selected !== null && idx === selected && idx !== current.correctIndex && <XCircle size={17} />}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div
                    className="exam-tip"
                    style={{
                      background: selected === current.correctIndex ? '#f0fdf4' : '#fef2f2',
                      borderColor: selected === current.correctIndex ? '#bbf7d0' : '#fecaca',
                      color: selected === current.correctIndex ? '#14532d' : '#7f1d1d',
                    }}
                  >
                    <strong>{selected === current.correctIndex ? 'Benar!' : 'Kurang tepat.'}</strong>{' '}
                    {current.explanation}
                  </div>
                )}

                {selected !== null && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={handleNext}>
                      {qIdx + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Skor Akhir'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 13, top: 14, color: '#71717a' }}
            />
            <input
              type="text"
              className="qa-search"
              style={{ paddingLeft: 38 }}
              placeholder="Ketik pertanyaan atau topik... misal: L1 L2, PCA leakage, ROC, Q-learning"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {filteredQA.length === 0 ? (
            <div className="qa-item">
              <p>Topik tidak ditemukan. Coba kata kunci seperti: PCA, Recall, L1, Backprop, atau Q-Learning.</p>
            </div>
          ) : (
            filteredQA.map((item) => (
              <div key={item.id} className="qa-item">
                <div className="stage-scene-tag" style={{ marginBottom: 4 }}>
                  {MODULES.find((m) => m.id === item.moduleId)?.shortLabel}
                </div>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

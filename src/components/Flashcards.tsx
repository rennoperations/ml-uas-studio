import React, { useMemo, useState } from 'react';
import { RotateCw, ChevronLeft, ChevronRight, Check, RefreshCw } from 'lucide-react';
import { FLASHCARDS, MODULES, type ModuleId } from '../data/curriculum';

interface FlashcardsProps {
  knownIds: string[];
  onToggleKnown: (id: string) => void;
}

export const Flashcards: React.FC<FlashcardsProps> = ({ knownIds, onToggleKnown }) => {
  const [filter, setFilter] = useState<'all' | ModuleId>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(
    () => (filter === 'all' ? FLASHCARDS : FLASHCARDS.filter((c) => c.moduleId === filter)),
    [filter]
  );

  const card = cards[index] ?? cards[0];
  const isKnown = card ? knownIds.includes(card.id) : false;
  const modLabel = MODULES.find((m) => m.id === card?.moduleId)?.shortLabel ?? '';

  const changeFilter = (f: 'all' | ModuleId) => {
    setFilter(f);
    setIndex(0);
    setFlipped(false);
  };

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  };

  return (
    <div className="flashcard-wrap">
      <div className="module-pills" style={{ marginBottom: 0 }}>
        <button
          className={`module-pill ${filter === 'all' ? 'active' : ''}`}
          onClick={() => changeFilter('all')}
        >
          Semua ({FLASHCARDS.length})
        </button>
        {MODULES.map((m) => (
          <button
            key={m.id}
            className={`module-pill ${filter === m.id ? 'active' : ''}`}
            onClick={() => changeFilter(m.id)}
          >
            {m.shortLabel}
          </button>
        ))}
      </div>

      {card && (
        <>
          <div className="fc-scene" onClick={() => setFlipped((f) => !f)}>
            <div className={`fc-card ${flipped ? 'flipped' : ''}`}>
              <div className="fc-face">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="fc-tag">{modLabel} · Kartu {index + 1}/{cards.length}</span>
                  {isKnown && (
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#15803d' }}>Sudah paham</span>
                  )}
                </div>
                <div className="fc-question">{card.front}</div>
                <div className="fc-hint">Klik kartu untuk balik melihat jawaban</div>
              </div>

              <div className="fc-face fc-back">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="fc-tag">Jawaban Ringkas</span>
                  <span className="mono" style={{ fontSize: 12 }}>{index + 1}/{cards.length}</span>
                </div>
                <div className="fc-answer">{card.back}</div>
                <div className="fc-hint">Klik lagi untuk kembali ke pertanyaan</div>
              </div>
            </div>
          </div>

          <div className="controls-row">
            <div className="btn-group">
              <button className="btn" onClick={() => go(-1)}>
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <button className="btn" onClick={() => setFlipped((f) => !f)}>
                <RotateCw size={15} /> Balik
              </button>
              <button className="btn" onClick={() => go(1)}>
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>

            <button
              className={`btn ${isKnown ? 'btn-active' : 'btn-primary'}`}
              onClick={() => {
                onToggleKnown(card.id);
                if (!isKnown && index < cards.length - 1) {
                  setTimeout(() => go(1), 220);
                }
              }}
            >
              {isKnown ? <RefreshCw size={15} /> : <Check size={15} />}
              {isKnown ? 'Tandai Ulangi' : 'Sudah Paham'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

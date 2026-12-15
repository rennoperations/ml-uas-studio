import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  CheckCircle2,
} from 'lucide-react';
import type { LearningModule } from '../data/curriculum';
import { ModuleVisual } from './visuals/ModuleVisuals';

interface VideoPlayerProps {
  module: LearningModule;
  onCompleteModule: (moduleId: string) => void;
  isCompleted: boolean;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  module,
  onCompleteModule,
  isCompleted,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..100 within current scene
  const [voiceOn, setVoiceOn] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const timerRef = useRef<number | null>(null);

  const scene = module.scenes[sceneIdx] ?? module.scenes[0];

  // Reset when switching module
  useEffect(() => {
    setSceneIdx(0);
    setProgress(0);
    setIsPlaying(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [module.id]);

  // Speak narration when playing & voiceOn
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isPlaying && voiceOn) {
      const utter = new SpeechSynthesisUtterance(scene.narration);
      utter.lang = 'id-ID';
      utter.rate = speed;
      window.speechSynthesis.speak(utter);
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [isPlaying, voiceOn, sceneIdx, module.id, speed, scene.narration]);

  // Progress ticker
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    const stepMs = 150;
    const increment = (stepMs / (scene.durationSec * 1000)) * 100 * speed;
    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 100) {
          if (sceneIdx < module.scenes.length - 1) {
            setSceneIdx((i) => i + 1);
            return 0;
          } else {
            setIsPlaying(false);
            onCompleteModule(module.id);
            return 100;
          }
        }
        return prev + increment;
      });
    }, stepMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, sceneIdx, scene.durationSec, speed, module.scenes.length, module.id, onCompleteModule]);

  const jumpToScene = (idx: number) => {
    setSceneIdx(idx);
    setProgress(0);
  };

  const togglePlay = () => {
    if (progress >= 100 && sceneIdx === module.scenes.length - 1) {
      setSceneIdx(0);
      setProgress(0);
    }
    setIsPlaying((p) => !p);
  };

  const cycleSpeed = () => {
    setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1));
  };

  return (
    <div className="video-layout">
      {/* Left: Interactive Animated Video Stage */}
      <div className="video-stage">
        <div className="stage-header">
          <div>
            <div className="stage-scene-tag">
              {module.meeting} · Adegan {sceneIdx + 1}/{module.scenes.length}
            </div>
            <div className="stage-title">{scene.title}</div>
          </div>
          {isCompleted && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: '#15803d', fontWeight: 600 }}>
              <CheckCircle2 size={15} /> Selesai
            </span>
          )}
        </div>

        <div className="stage-canvas">
          <ModuleVisual moduleId={module.id} preset={scene.visualPreset} />
        </div>

        <div className="subtitle-bar" aria-live="polite">
          <span>{scene.narration}</span>
        </div>

        <div className="video-controls">
          <div
            className="timeline-track"
            style={{ gridTemplateColumns: `repeat(${module.scenes.length}, 1fr)` }}
          >
            {module.scenes.map((sc, i) => {
              const fill = i < sceneIdx ? 100 : i === sceneIdx ? progress : 0;
              return (
                <div
                  key={sc.id}
                  className="timeline-seg"
                  onClick={() => jumpToScene(i)}
                  title={sc.title}
                >
                  <div className="timeline-fill" style={{ width: `${fill}%` }} />
                </div>
              );
            })}
          </div>

          <div className="controls-row">
            <div className="btn-group">
              <button className="btn btn-primary" onClick={togglePlay}>
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                {isPlaying ? 'Jeda' : 'Putar Video'}
              </button>
              <button
                className="btn"
                disabled={sceneIdx === 0}
                onClick={() => jumpToScene(sceneIdx - 1)}
                aria-label="Adegan sebelumnya"
              >
                <SkipBack size={15} />
              </button>
              <button
                className="btn"
                disabled={sceneIdx === module.scenes.length - 1}
                onClick={() => jumpToScene(sceneIdx + 1)}
                aria-label="Adegan berikutnya"
              >
                <SkipForward size={15} />
              </button>
            </div>

            <div className="btn-group">
              <button className="btn mono" onClick={cycleSpeed} title="Kecepatan narasi">
                {speed}x
              </button>
              <button
                className={`btn ${voiceOn ? 'btn-active' : ''}`}
                onClick={() => setVoiceOn((v) => !v)}
                title="Aktifkan/matikan suara narasi Indonesia"
              >
                {voiceOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
                {voiceOn ? 'Suara On' : 'Bisukan'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Concise Cheat Sheet & Scene Navigator */}
      <div className="card notes-panel">
        <div>
          <div className="stage-scene-tag" style={{ marginBottom: 4 }}>RINGKASAN CEPAT</div>
          <h2>{module.title}</h2>
        </div>

        {scene.formula && <div className="formula-box">{scene.formula}</div>}

        <ul className="bullet-list">
          {scene.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        <div className="exam-tip">
          <strong>Tips UAS:</strong> {scene.examTip}
        </div>

        <div className="scene-list">
          <div style={{ fontSize: 12, fontWeight: 700, color: '#52525b', marginBottom: 2 }}>
            Daftar adegan ({module.scenes.length} bagian)
          </div>
          {module.scenes.map((sc, i) => (
            <button
              key={sc.id}
              className={`scene-item ${i === sceneIdx ? 'active' : ''}`}
              onClick={() => jumpToScene(i)}
            >
              <span>{i + 1}. {sc.title}</span>
              <span className="mono" style={{ fontSize: 11.5 }}>{sc.durationSec}d</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

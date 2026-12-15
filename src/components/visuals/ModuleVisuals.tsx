import React, { useEffect, useState } from 'react';
import type { ModuleId } from '../../data/curriculum';
import { Play, RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';

interface VisualProps {
  moduleId: ModuleId;
  preset: string;
}

/* ================= 1. PCA INTERACTIVE VISUAL ================= */
const PCA_POINTS: [number, number][] = [
  [-2.6, -1.8], [-2.1, -1.9], [-1.8, -1.1], [-1.5, -1.3], [-1.1, -0.7],
  [-0.9, -1.0], [-0.5, -0.2], [-0.2, -0.4], [0.1, 0.3], [0.4, 0.1],
  [0.8, 0.7], [1.1, 0.5], [1.4, 1.2], [1.8, 1.1], [2.1, 1.7], [2.5, 1.9],
];

const PCAVisual: React.FC<{ preset: string }> = ({ preset }) => {
  const [angle, setAngle] = useState(preset === 'optimal' ? 38 : 12);

  useEffect(() => {
    if (preset === 'optimal') setAngle(38);
    else if (preset === 'scatter') setAngle(12);
  }, [preset]);

  if (preset === 'compare') {
    return (
      <div className="viz-box">
        <div style={{ fontWeight: 700, fontSize: 14 }}>Perbandingan cepat PCA vs t-SNE</div>
        <table className="mini-table">
          <thead>
            <tr>
              <th>Aspek</th>
              <th>PCA</th>
              <th>t-SNE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Sifat</td>
              <td>Linear, deterministik</td>
              <td>Non-linear, probabilistik</td>
            </tr>
            <tr>
              <td>Struktur dijaga</td>
              <td>Global (varians total)</td>
              <td>Lokal (tetangga & klaster)</td>
            </tr>
            <tr>
              <td>Transform data baru</td>
              <td>Bisa (fit train → transform test)</td>
              <td>Tidak bisa langsung</td>
            </tr>
            <tr>
              <td>Penggunaan utama</td>
              <td>Preprocessing & kompresi fitur</td>
              <td>Visualisasi 2D / 3D saja</td>
            </tr>
          </tbody>
        </table>
        <div className="exam-tip" style={{ marginTop: 4 }}>
          Pipeline aman: <strong>StandardScaler → PCA</strong> di-fit HANYA pada <span className="mono">X_train</span>.
        </div>
      </div>
    );
  }

  const rad = (angle * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const projections = PCA_POINTS.map(([x, y]) => x * ux + y * uy);
  const meanP = projections.reduce((a, b) => a + b, 0) / projections.length;
  const varPC1 = projections.reduce((a, b) => a + (b - meanP) ** 2, 0) / projections.length;
  const totalVar = PCA_POINTS.reduce((a, [x, y]) => a + x * x + y * y, 0) / PCA_POINTS.length;
  const explainedPct = Math.min(99.5, Math.max(2, (varPC1 / totalVar) * 100));

  const cx = 190;
  const cy = 105;
  const scale = 34;

  return (
    <div className="viz-box">
      <svg viewBox="0 0 380 210" style={{ width: '100%', background: '#fafaf8', borderRadius: 8, border: '1px solid #e4e2dc' }}>
        <line x1={20} y1={cy} x2={360} y2={cy} stroke="#e4e2dc" strokeDasharray="3 3" />
        <line x1={cx} y1={15} x2={cx} y2={195} stroke="#e4e2dc" strokeDasharray="3 3" />
        {/* PC1 axis */}
        <line
          x1={cx - ux * 155}
          y1={cy + uy * 155}
          x2={cx + ux * 155}
          y2={cy - uy * 155}
          stroke="#c2410c"
          strokeWidth={2.5}
        />
        {/* PC2 axis */}
        <line
          x1={cx + uy * 75}
          y1={cy + ux * 75}
          x2={cx - uy * 75}
          y2={cy - ux * 75}
          stroke="#94a3b8"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
        {PCA_POINTS.map(([x, y], idx) => {
          const p = projections[idx];
          const px = cx + x * scale;
          const py = cy - y * scale;
          const projX = cx + p * ux * scale;
          const projY = cy - p * uy * scale;
          return (
            <g key={idx}>
              <line x1={px} y1={py} x2={projX} y2={projY} stroke="#fdba74" strokeWidth={1.2} />
              <circle cx={projX} cy={projY} r={3} fill="#c2410c" />
              <circle cx={px} cy={py} r={4.2} fill="#18181b" />
            </g>
          );
        })}
        <text x={14} y={24} fontSize="11" fill="#52525b" fontFamily="JetBrains Mono, monospace">
          PC1 Explained Variance: {explainedPct.toFixed(1)}%
        </text>
        <text x={cx + ux * 118} y={cy - uy * 118 - 6} fontSize="11" fontWeight="700" fill="#c2410c">
          PC1
        </text>
      </svg>

      <div className="viz-controls">
        <label>
          Sudut PC1: <span className="mono">{angle}°</span>
          <input type="range" min={0} max={180} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
        </label>
        <button className="btn btn-active" onClick={() => setAngle(38)}>
          Snap ke Optimal (38°)
        </button>
      </div>
    </div>
  );
};

/* ================= 2. EVALUATION & ROC INTERACTIVE VISUAL ================= */
const EVAL_CASES: { score: number; actual: 0 | 1 }[] = [
  { score: 0.95, actual: 1 },
  { score: 0.88, actual: 1 },
  { score: 0.80, actual: 0 },
  { score: 0.72, actual: 1 },
  { score: 0.65, actual: 1 },
  { score: 0.55, actual: 0 },
  { score: 0.45, actual: 1 },
  { score: 0.35, actual: 0 },
  { score: 0.20, actual: 0 },
  { score: 0.10, actual: 0 },
];

const EvalVisual: React.FC<{ preset: string }> = ({ preset }) => {
  const [mode, setMode] = useState<'threshold' | 'fraud'>(preset === 'fraud' ? 'fraud' : 'threshold');
  const [threshold, setThreshold] = useState(0.5);

  useEffect(() => {
    setMode(preset === 'fraud' ? 'fraud' : 'threshold');
  }, [preset]);

  if (mode === 'fraud') {
    return (
      <div className="viz-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>Jebakan Imbalanced Data: 1.000 Transaksi (10 Fraud)</strong>
          <button className="btn" onClick={() => setMode('threshold')}>
            Kembali ke Slider Threshold
          </button>
        </div>
        <div className="cm-grid">
          <div className="cm-cell bad">
            <div className="mono" style={{ fontWeight: 700, fontSize: 16 }}>TP = 0</div>
            <div>Fraud terdeteksi</div>
          </div>
          <div className="cm-cell bad">
            <div className="mono" style={{ fontWeight: 700, fontSize: 16 }}>FN = 10</div>
            <div>Semua fraud lolos!</div>
          </div>
          <div className="cm-cell good">
            <div className="mono" style={{ fontWeight: 700, fontSize: 16 }}>FP = 0</div>
            <div>False alarm</div>
          </div>
          <div className="cm-cell good">
            <div className="mono" style={{ fontWeight: 700, fontSize: 16 }}>TN = 990</div>
            <div>Normal ditebak benar</div>
          </div>
        </div>
        <div className="metrics-grid">
          <div className="metric-chip">
            <div className="val" style={{ color: '#15803d' }}>99,0%</div>
            <div className="lbl">Accuracy (Menipu!)</div>
          </div>
          <div className="metric-chip">
            <div className="val" style={{ color: '#b91c1c' }}>0,0%</div>
            <div className="lbl">Recall Fraud</div>
          </div>
          <div className="metric-chip">
            <div className="val">0 / 0</div>
            <div className="lbl">Precision</div>
          </div>
          <div className="metric-chip">
            <div className="val" style={{ color: '#b91c1c' }}>0,0%</div>
            <div className="lbl">F1-Score</div>
          </div>
        </div>
      </div>
    );
  }

  let tp = 0, fp = 0, fn = 0, tn = 0;
  EVAL_CASES.forEach((c) => {
    const pred = c.score >= threshold ? 1 : 0;
    if (pred === 1 && c.actual === 1) tp++;
    else if (pred === 1 && c.actual === 0) fp++;
    else if (pred === 0 && c.actual === 1) fn++;
    else tn++;
  });

  const acc = ((tp + tn) / EVAL_CASES.length) * 100;
  const prec = tp + fp === 0 ? 0 : (tp / (tp + fp)) * 100;
  const rec = tp + fn === 0 ? 0 : (tp / (tp + fn)) * 100;
  const f1 = prec + rec === 0 ? 0 : (2 * prec * rec) / (prec + rec);
  const fpr = fp + tn === 0 ? 0 : fp / (fp + tn);
  const tpr = tp + fn === 0 ? 0 : tp / (tp + fn);

  // Build ROC points across all thresholds
  const rocPts: [number, number][] = [1.01, ...EVAL_CASES.map((c) => c.score), 0].map((th) => {
    let ttp = 0, tfp = 0, tfn = 0, ttn = 0;
    EVAL_CASES.forEach((c) => {
      const p = c.score >= th ? 1 : 0;
      if (p === 1 && c.actual === 1) ttp++;
      else if (p === 1 && c.actual === 0) tfp++;
      else if (p === 0 && c.actual === 1) tfn++;
      else ttn++;
    });
    return [tfp / (tfp + ttn), ttp / (ttp + tfn)];
  });

  const pathD = rocPts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${28 + x * 135} ${145 - y * 120}`)
    .join(' ');

  return (
    <div className="viz-box">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'center' }}>
        <div className="cm-grid">
          <div className="cm-cell good">
            <div className="mono" style={{ fontWeight: 700 }}>TP = {tp}</div>
            <div>Sakit → Sakit</div>
          </div>
          <div className="cm-cell bad">
            <div className="mono" style={{ fontWeight: 700 }}>FN = {fn}</div>
            <div>Sakit → Terlewat</div>
          </div>
          <div className="cm-cell bad">
            <div className="mono" style={{ fontWeight: 700 }}>FP = {fp}</div>
            <div>Sehat → Alarm</div>
          </div>
          <div className="cm-cell good">
            <div className="mono" style={{ fontWeight: 700 }}>TN = {tn}</div>
            <div>Sehat → Sehat</div>
          </div>
        </div>

        <svg viewBox="0 0 185 165" style={{ width: '100%', background: '#fafaf8', borderRadius: 8, border: '1px solid #e4e2dc' }}>
          <line x1={28} y1={145} x2={163} y2={25} stroke="#cbd5e1" strokeDasharray="4 4" />
          <line x1={28} y1={145} x2={163} y2={145} stroke="#71717a" />
          <line x1={28} y1={145} x2={28} y2={25} stroke="#71717a" />
          <path d={pathD} fill="none" stroke="#c2410c" strokeWidth={2.4} />
          <circle cx={28 + fpr * 135} cy={145 - tpr * 120} r={5.5} fill="#1d4ed8" stroke="#fff" strokeWidth={2} />
          <text x={72} y={160} fontSize="10" fill="#52525b">FPR ({fpr.toFixed(2)})</text>
          <text x={34} y={20} fontSize="10" fontWeight="700" fill="#c2410c">Kurva ROC</text>
        </svg>
      </div>

      <div className="metrics-grid">
        <div className="metric-chip"><div className="val">{acc.toFixed(0)}%</div><div className="lbl">Accuracy</div></div>
        <div className="metric-chip"><div className="val">{prec.toFixed(0)}%</div><div className="lbl">Precision</div></div>
        <div className="metric-chip"><div className="val">{rec.toFixed(0)}%</div><div className="lbl">Recall (TPR)</div></div>
        <div className="metric-chip"><div className="val">{f1.toFixed(0)}%</div><div className="lbl">F1-Score</div></div>
      </div>

      <div className="viz-controls">
        <label>
          Threshold: <span className="mono">{threshold.toFixed(2)}</span>
          <input
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </label>
        <button className="btn btn-active" onClick={() => setMode('fraud')}>
          Mode Jebakan Fraud 99%
        </button>
      </div>
    </div>
  );
};

/* ================= 3. REGULARIZATION L1/L2 INTERACTIVE VISUAL ================= */
const BASE_WEIGHTS = [
  { name: 'w₁', val: 2.0 },
  { name: 'w₂', val: -1.0 },
  { name: 'w₃', val: 0.5 },
];

const RegVisual: React.FC<{ preset: string }> = ({ preset }) => {
  const [regType, setRegType] = useState<'L1' | 'L2'>('L1');
  const [lambda, setLambda] = useState(0.5);

  useEffect(() => {
    if (preset === 'l1l2') setLambda(0.5);
  }, [preset]);

  const omega1 = BASE_WEIGHTS.reduce((s, w) => s + Math.abs(w.val), 0); // 3.5
  const omega2 = BASE_WEIGHTS.reduce((s, w) => s + w.val * w.val, 0); // 5.25
  const mse = 4.0;
  const penalty = regType === 'L1' ? lambda * omega1 : lambda * omega2;
  const totalJ = mse + penalty;

  // Soft-thresholding for L1 vs ridge scaling for L2 to illustrate shrinkage
  const effectiveWeights = BASE_WEIGHTS.map((w) => {
    if (regType === 'L1') {
      const mag = Math.max(0, Math.abs(w.val) - lambda * 0.85);
      return { ...w, eff: Math.sign(w.val) * mag };
    }
    return { ...w, eff: w.val / (1 + lambda * 0.9) };
  });

  return (
    <div className="viz-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>
          Contoh Slide: w = (2, −1, 0,5) | MSE = 4,0
        </strong>
        <div className="btn-group">
          <button className={`btn ${regType === 'L1' ? 'btn-active' : ''}`} onClick={() => setRegType('L1')}>
            L1 (Lasso)
          </button>
          <button className={`btn ${regType === 'L2' ? 'btn-active' : ''}`} onClick={() => setRegType('L2')}>
            L2 (Ridge)
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {effectiveWeights.map((w) => {
          const pct = (Math.abs(w.eff) / 2.2) * 100;
          const isZero = Math.abs(w.eff) < 0.001;
          return (
            <div key={w.name} style={{ display: 'grid', gridTemplateColumns: '42px 1fr 78px', alignItems: 'center', gap: 10 }}>
              <span className="mono" style={{ fontWeight: 700 }}>{w.name}</span>
              <div style={{ height: 18, background: '#f2f0eb', borderRadius: 4, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: isZero ? '#b91c1c' : regType === 'L1' ? '#c2410c' : '#1d4ed8',
                    transition: 'width 0.15s',
                  }}
                />
              </div>
              <span className="mono" style={{ fontSize: 12.5, color: isZero ? '#b91c1c' : '#18181b', fontWeight: isZero ? 700 : 500 }}>
                {isZero ? '0.00 (NOL!)' : w.eff.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="metric-chip">
          <div className="val">{(regType === 'L1' ? omega1 : omega2).toFixed(2)}</div>
          <div className="lbl">Ω(w) {regType}</div>
        </div>
        <div className="metric-chip">
          <div className="val">{penalty.toFixed(3)}</div>
          <div className="lbl">λ · Ω(w)</div>
        </div>
        <div className="metric-chip">
          <div className="val" style={{ color: '#c2410c' }}>{totalJ.toFixed(3)}</div>
          <div className="lbl">Loss Total J(w)</div>
        </div>
      </div>

      <div className="viz-controls">
        <label>
          Lambda (λ): <span className="mono">{lambda.toFixed(2)}</span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
};

/* ================= 4. ANN & BACKPROP INTERACTIVE VISUAL ================= */
const AnnVisual: React.FC<{ preset: string }> = ({ preset }) => {
  const [phase, setPhase] = useState<'idle' | 'forward' | 'backprop'>(
    preset === 'backprop' ? 'backprop' : 'forward'
  );
  const [act, setAct] = useState<'sigmoid' | 'relu'>('sigmoid');

  useEffect(() => {
    if (preset === 'backprop') setPhase('backprop');
    else setPhase('forward');
  }, [preset]);

  const yIn = 0.85;
  const outputVal = act === 'sigmoid' ? 1 / (1 + Math.exp(-yIn)) : Math.max(0, yIn);
  const derivVal = act === 'sigmoid' ? outputVal * (1 - outputVal) : yIn > 0 ? 1 : 0;
  const target = 1.0;
  const delta = (target - outputVal) * derivVal;

  const isFwd = phase === 'forward';
  const isBwd = phase === 'backprop';
  const edgeColor = isBwd ? '#b91c1c' : isFwd ? '#c2410c' : '#cbd5e1';

  return (
    <div className="viz-box">
      <svg viewBox="0 0 380 185" style={{ width: '100%', background: '#fafaf8', borderRadius: 8, border: '1px solid #e4e2dc' }}>
        {/* Connections Input -> Hidden */}
        {[55, 130].map((iy, i) =>
          [38, 92, 146].map((hy, j) => (
            <line
              key={`ih-${i}-${j}`}
              x1={70}
              y1={iy}
              x2={190}
              y2={hy}
              stroke={edgeColor}
              strokeWidth={isFwd || isBwd ? 2 : 1.2}
              strokeDasharray={isBwd ? '5 3' : undefined}
            />
          ))
        )}
        {/* Connections Hidden -> Output */}
        {[38, 92, 146].map((hy, j) => (
          <line
            key={`ho-${j}`}
            x1={190}
            y1={hy}
            x2={310}
            y2={92}
            stroke={edgeColor}
            strokeWidth={isFwd || isBwd ? 2.4 : 1.2}
            strokeDasharray={isBwd ? '5 3' : undefined}
          />
        ))}
        {/* Input Layer */}
        {[55, 130].map((y, i) => (
          <g key={`in-${i}`}>
            <circle cx={70} cy={y} r={16} fill="#ffffff" stroke="#18181b" strokeWidth={2} />
            <text x={70} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700">x{i + 1}</text>
          </g>
        ))}
        {/* Hidden Layer */}
        {[38, 92, 146].map((y, i) => (
          <g key={`hid-${i}`}>
            <circle cx={190} cy={y} r={16} fill={isFwd ? '#fff4ed' : '#ffffff'} stroke={isFwd ? '#c2410c' : '#18181b'} strokeWidth={2} />
            <text x={190} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700">z{i + 1}</text>
          </g>
        ))}
        {/* Output Layer */}
        <g>
          <circle cx={310} cy={92} r={18} fill={isBwd ? '#fef2f2' : '#fff4ed'} stroke={isBwd ? '#b91c1c' : '#c2410c'} strokeWidth={2.5} />
          <text x={310} y={96} textAnchor="middle" fontSize="11" fontWeight="700">y</text>
        </g>

        <text x={70} y={174} textAnchor="middle" fontSize="10.5" fill="#52525b">Input</text>
        <text x={190} y={174} textAnchor="middle" fontSize="10.5" fill="#52525b">Hidden ({act === 'sigmoid' ? 'Sigmoid' : 'ReLU'})</text>
        <text x={310} y={174} textAnchor="middle" fontSize="10.5" fill="#52525b">Output</text>
        <text x={190} y={16} textAnchor="middle" fontSize="11" fontWeight="700" fill={isBwd ? '#b91c1c' : '#c2410c'}>
          {isBwd
            ? `← Backprop Error: δ = (t−y)·f' = ${delta.toFixed(3)} → Update bobot!`
            : `→ Feedforward: y_in = ${yIn.toFixed(2)} → y = ${outputVal.toFixed(3)}`}
        </text>
      </svg>

      <div className="viz-controls" style={{ justifyContent: 'space-between' }}>
        <div className="btn-group">
          <button className={`btn ${isFwd ? 'btn-primary' : ''}`} onClick={() => setPhase('forward')}>
            <ArrowRight size={14} /> Forward Pass
          </button>
          <button className={`btn ${isBwd ? 'btn-primary' : ''}`} onClick={() => setPhase('backprop')}>
            <ArrowLeft size={14} /> Backpropagation
          </button>
        </div>
        <div className="btn-group">
          <button className={`btn ${act === 'sigmoid' ? 'btn-active' : ''}`} onClick={() => setAct('sigmoid')}>Sigmoid</button>
          <button className={`btn ${act === 'relu' ? 'btn-active' : ''}`} onClick={() => setAct('relu')}>ReLU</button>
        </div>
      </div>
    </div>
  );
};

/* ================= 5. RL & Q-LEARNING INTERACTIVE VISUAL ================= */
const Q_EPISODES = [
  { ep: 0, qAB: 0, qBC: 0, note: 'Awal: Q-Table kosong, robot belum tahu jalur terbaik.' },
  { ep: 1, qAB: 0, qBC: 50, note: 'Ep 1: B→C dapat +100 → Q(B,C) = 0 + 0,5[100] = 50.' },
  { ep: 2, qAB: 22.5, qBC: 75, note: 'Ep 2: A→B melihat maxQ(B)=50 → Q(A,B) = 0,5[0,9×50] = 22,5.' },
  { ep: 3, qAB: 45, qBC: 87.5, note: 'Ep 3: Nilai dari C terus merambat mundur ke A (45) & B (87,5).' },
  { ep: 4, qAB: 61.875, qBC: 93.75, note: 'Ep 4: Q(B,C) makin mendekati 100 (93,75).' },
  { ep: 5, qAB: 73.125, qBC: 96.875, note: 'Ep 5: Optimal! Di B, Q(B,C)=96,875 >> Q(B,A)=0 → pilih A→B→C.' },
];

const RlVisual: React.FC<{ preset: string }> = ({ preset }) => {
  const [ep, setEp] = useState(preset === 'sim' ? 2 : 0);

  useEffect(() => {
    if (preset === 'sim') setEp(2);
    else if (preset === 'intro') setEp(0);
  }, [preset]);

  const cur = Q_EPISODES[ep];

  return (
    <div className="viz-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 14 }}>Simulasi Slide Kuliah 14: Robot A → B → C (α=0,5, γ=0,9)</strong>
        <span className="mono" style={{ fontSize: 12, color: '#c2410c', fontWeight: 700 }}>Episode {cur.ep} / 5</span>
      </div>

      <svg viewBox="0 0 380 110" style={{ width: '100%', background: '#fafaf8', borderRadius: 8, border: '1px solid #e4e2dc' }}>
        {/* Edges */}
        <line x1={85} y1={55} x2={160} y2={55} stroke="#c2410c" strokeWidth={2.5} />
        <line x1={220} y1={55} x2={295} y2={55} stroke="#15803d" strokeWidth={2.5} />
        {/* Rewards */}
        <text x={122} y={42} textAnchor="middle" fontSize="10.5" fill="#52525b">r = 0</text>
        <text x={122} y={76} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#c2410c">Q = {cur.qAB}</text>
        <text x={258} y={42} textAnchor="middle" fontSize="10.5" fill="#15803d" fontWeight="700">r = +100</text>
        <text x={258} y={76} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803d">Q = {cur.qBC}</text>
        {/* Nodes */}
        <circle cx={60} cy={55} r={24} fill="#ffffff" stroke="#18181b" strokeWidth={2} />
        <text x={60} y={59} textAnchor="middle" fontSize="14" fontWeight="800">A</text>
        <text x={60} y={96} textAnchor="middle" fontSize="10" fill="#52525b">Start</text>

        <circle cx={190} cy={55} r={24} fill="#fff4ed" stroke="#c2410c" strokeWidth={2} />
        <text x={190} y={59} textAnchor="middle" fontSize="14" fontWeight="800">B</text>
        <text x={190} y={96} textAnchor="middle" fontSize="10" fill="#52525b">Perantara</text>

        <circle cx={320} cy={55} r={24} fill="#f0fdf4" stroke="#15803d" strokeWidth={2.5} />
        <text x={320} y={59} textAnchor="middle" fontSize="14" fontWeight="800" fill="#15803d">C</text>
        <text x={320} y={96} textAnchor="middle" fontSize="10" fill="#15803d">Tujuan</text>
      </svg>

      <div style={{ fontSize: 13, background: '#f2f0eb', padding: '8px 12px', borderRadius: 6 }}>
        {cur.note}
      </div>

      <div className="viz-controls" style={{ justifyContent: 'space-between' }}>
        <div className="btn-group">
          <button
            className="btn btn-primary"
            onClick={() => setEp((e) => (e < 5 ? e + 1 : 0))}
          >
            <Play size={14} /> {ep < 5 ? `Jalankan Episode ${ep + 1}` : 'Ulangi dari Awal'}
          </button>
          <button className="btn" onClick={() => setEp(0)}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
        <span className="mono" style={{ fontSize: 12 }}>Q(B,A) = 0</span>
      </div>
    </div>
  );
};

export const ModuleVisual: React.FC<VisualProps> = ({ moduleId, preset }) => {
  switch (moduleId) {
    case 'pca':
      return <PCAVisual preset={preset} />;
    case 'eval':
      return <EvalVisual preset={preset} />;
    case 'reg':
      return <RegVisual preset={preset} />;
    case 'ann':
      return <AnnVisual preset={preset} />;
    case 'rl':
      return <RlVisual preset={preset} />;
  }
};

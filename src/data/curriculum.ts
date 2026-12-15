export type ModuleId = 'pca' | 'eval' | 'reg' | 'ann' | 'rl';

export interface VideoScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  formula?: string;
  bullets: string[];
  examTip: string;
  visualPreset: string;
}

export interface LearningModule {
  id: ModuleId;
  shortLabel: string;
  meeting: string;
  title: string;
  tagline: string;
  scenes: VideoScene[];
}

export interface FlashcardItem {
  id: string;
  moduleId: ModuleId;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: ModuleId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QAItem {
  id: string;
  moduleId: ModuleId;
  question: string;
  answer: string;
  keywords: string[];
}

export const MODULES: LearningModule[] = [
  {
    id: 'pca',
    shortLabel: 'PCA & Fitur',
    meeting: 'Pertemuan 9',
    title: 'Reduksi Dimensi, Feature Selection & PCA',
    tagline: 'Ringkas fitur banyak tanpa kehilangan pola utama — plus bedanya PCA vs t-SNE.',
    scenes: [
      {
        id: 'pca-1',
        title: 'Kenapa fitur terlalu banyak bikin masalah?',
        durationSec: 12,
        narration:
          'Bayangkan data punya ratusan fitur yang saling mirip. Model jadi lambat, gampang overfitting, dan jarak antar data jadi kurang bermakna — ini disebut Curse of Dimensionality.',
        formula: 'Feature Selection (pilih subset)  vs  Feature Extraction (gabung jadi fitur baru)',
        bullets: [
          'Feature Selection: pilih fitur asli yang paling penting (mudah diinterpretasi).',
          'Feature Extraction (PCA): buat sumbu baru (Principal Components) gabungan fitur lama.',
          'Nonlinear Visualization (t-SNE): khusus visualisasi 2D/3D untuk melihat klaster lokal.',
        ],
        examTip: 'Di UAS, jangan tertukar: PCA itu feature extraction linear, bukan feature selection.',
        visualPreset: 'scatter',
      },
      {
        id: 'pca-2',
        title: 'Cara kerja PCA: cari arah varians terbesar',
        durationSec: 14,
        narration:
          'PCA mencari garis baru bernama PC1 yang menangkap sebaran atau varians data paling besar. Lalu PC2 tegak lurus terhadap PC1 untuk menangkap sisa informasi. Geser sudut di sebelah kiri untuk melihat varians berubah.',
        formula: '1. Standardisasi → 2. Matriks Kovarians → 3. Eigenvalue & Eigenvector → 4. Proyeksi',
        bullets: [
          'Wajib standardisasi (mean=0, std=1) dulu agar fitur berskala besar tidak mendominasi.',
          'Eigenvalue menunjukkan seberapa besar varians yang dijelaskan setiap PC.',
          'Pilih jumlah k komponen dari Scree Plot / cumulative explained variance (mis. ≥ 80–90%).',
        ],
        examTip: 'Coba geser slider sudut di kiri ke 38° — di situ varians PC1 mencapai puncak!',
        visualPreset: 'optimal',
      },
      {
        id: 'pca-3',
        title: 'PCA vs t-SNE & jebakan Data Leakage',
        durationSec: 12,
        narration:
          'PCA cepat, deterministik, dan bisa dipakai untuk preprocessing model. Sebaliknya, t-SNE hanya untuk visualisasi klaster, bukan input training. Dan ingat: fit PCA hanya pada data training agar tidak terjadi data leakage!',
        formula: 'pca.fit_transform(X_train)  →  pca.transform(X_test)  (JANGAN fit ke X_test!)',
        bullets: [
          'PCA menjaga struktur global & bisa transform data baru; t-SNE menjaga tetangga lokal.',
          'Data leakage terjadi jika scaler/PCA di-fit pada seluruh dataset sebelum train-test split.',
          'Pasang scaler + PCA di dalam Pipeline agar aman saat Cross-Validation.',
        ],
        examTip: 'Kalau soal tanya kenapa evaluasi terlalu optimistis saat pakai PCA: jawab Data Leakage.',
        visualPreset: 'compare',
      },
    ],
  },
  {
    id: 'eval',
    shortLabel: 'Evaluasi Klasifikasi',
    meeting: 'Pertemuan 11',
    title: 'Confusion Matrix, ROC AUC & Cross-Validation',
    tagline: 'Ukur kualitas model klasifikasi tanpa tertipu Accuracy 99%.',
    scenes: [
      {
        id: 'eval-1',
        title: 'Confusion Matrix & 4 metrik wajib',
        durationSec: 14,
        narration:
          'Dari 100 pasien di slide kuliah, 18 sakit terdeteksi (TP), 2 sakit terlewat (FN), 8 sehat salah alarm (FP), dan 72 sehat benar (TN). Dari 4 angka ini lahir Accuracy, Precision, Recall, dan F1-score.',
        formula: 'Precision = TP/(TP+FP)  |  Recall = TP/(TP+FN)  |  F1 = 2PR/(P+R)',
        bullets: [
          'Precision (69,23%): dari semua yang diprediksi positif, berapa yang benar-benar positif.',
          'Recall / Sensitivity (90,00%): dari semua positif asli, berapa yang berhasil ditemukan.',
          'F1-score (78,20%): harmonic mean — otomatis jatuh kalau salah satu P atau R rendah.',
        ],
        examTip: 'Kasus medis/fraud: FN sangat mahal, jadi prioritaskan Recall tinggi.',
        visualPreset: 'default',
      },
      {
        id: 'eval-2',
        title: 'Kenapa Accuracy 99% bisa menipu?',
        durationSec: 12,
        narration:
          'Pada 1.000 transaksi dengan hanya 10 fraud, model malas yang menebak semua normal langsung dapat Accuracy 99 persen! Padahal Recall fraud-nya 0 persen. Klik tombol Mode Fraud di kiri untuk melihat buktinya.',
        formula: '1000 transaksi (10 fraud): Accuracy = 990/1000 = 99%, tapi Recall = 0/10 = 0%',
        bullets: [
          'Data sangat tidak seimbang (imbalanced) membuat Accuracy tidak bermakna.',
          'Gunakan Confusion Matrix, Recall, Precision, F1, dan PR AUC untuk kelas langka.',
          'Pilih metrik selalu mulai dari pertanyaan: kesalahan mana yang paling mahal (FP atau FN)?',
        ],
        examTip: 'Soal UAS hampir pasti keluar jebakan imbalanced data — selalu cek Recall kelas minoritas.',
        visualPreset: 'fraud',
      },
      {
        id: 'eval-3',
        title: 'Threshold, ROC Curve, AUC & Stratified K-Fold',
        durationSec: 14,
        narration:
          'Model mengeluarkan probabilitas, lalu threshold mengubahnya jadi label. Menggeser threshold menggeser trade-off FP dan FN. ROC memplot TPR lawan FPR di semua threshold, dan AUC meringkas kemampuan ranking model.',
        formula: 'TPR = TP/(TP+FN)  |  FPR = FP/(FP+TN)  |  AUC = 0,7917 (peluang ranking benar)',
        bullets: [
          'AUC = 1,0 sempurna, 0,5 setara tebakan acak; AUC bukan persentase akurasi!',
          'Geser slider threshold di kiri untuk melihat titik biru bergerak sepanjang kurva ROC.',
          'Stratified K-Fold menjaga proporsi kelas di setiap fold (wajib untuk data tidak seimbang).',
        ],
        examTip: 'Ingat: ROC AUC menilai ranking lintas semua threshold, bukan satu threshold operasional.',
        visualPreset: 'roc',
      },
    ],
  },
  {
    id: 'reg',
    shortLabel: 'Overfitting & L1/L2',
    meeting: 'Pertemuan 12',
    title: 'Bias–Variance, Regularisasi L1/L2 & Tuning',
    tagline: 'Cegah model menghafal data training dan pilih hyperparameter tanpa bocor.',
    scenes: [
      {
        id: 'reg-1',
        title: 'Underfitting (Bias) vs Overfitting (Variance)',
        durationSec: 12,
        narration:
          'Underfitting berarti model terlalu sederhana sehingga error di training dan validasi sama-sama tinggi. Overfitting berarti model menghafal noise: training loss kecil banget, tapi validation loss malah melonjak.',
        formula: 'Overfitting = Train Loss rendah + Val Loss tinggi (gap lebar)',
        bullets: [
          'Atasi Underfitting: tambah fitur relevan, naikkan kompleksitas model, kurangi regularisasi.',
          'Atasi Overfitting: tambah data, sederhanakan model, atau pakai regularisasi L1/L2.',
          'Regularisasi memberi biaya tambahan pada bobot model yang terlalu besar.',
        ],
        examTip: 'Lihat gap antara train loss & validation loss untuk mendiagnosis model di soal UAS.',
        visualPreset: 'bias',
      },
      {
        id: 'reg-2',
        title: 'L1 (Lasso) vs L2 (Ridge) & pengaruh Lambda',
        durationSec: 15,
        narration:
          'Dengan bobot w = (2, -1, 0,5), MSE = 4, dan lambda = 0,5: L1 menjumlahkan nilai absolut sehingga bisa memaksa bobot kecil jadi tepat nol (sparse). L2 menjumlahkan kuadrat sehingga bobot menyusut halus tapi jarang nol.',
        formula: 'J(w) = L_data(w) + λ·Ω(w)  |  L1: Σ|wⱼ|  |  L2: Σwⱼ²',
        bullets: [
          'L1 (Lasso): seleksi fitur otomatis (sparse), cocok jika banyak fitur tak relevan.',
          'L2 (Ridge): menyusutkan bobot merata & stabil untuk fitur yang saling berkorelasi.',
          'Wajib feature scaling sebelum L1/L2, dan bias tidak ikut dikenai penalti.',
        ],
        examTip: 'Geser slider λ di kiri & ganti mode L1/L2 — perhatikan w₃ menyentuh tepat 0 di L1!',
        visualPreset: 'l1l2',
      },
      {
        id: 'reg-3',
        title: 'Grid Search, Random Search & Nested CV',
        durationSec: 12,
        narration:
          'Parameter seperti bobot w dipelajari dari data, sedangkan hyperparameter seperti lambda atau C harus kita atur. Grid Search mencoba semua kombinasi, Random Search lebih efisien di ruang besar, dan Nested CV mencegah bias evaluasi.',
        formula: 'Outer CV (estimasi performa jujur)  ⊃  Inner CV (pilih hyperparameter)',
        bullets: [
          'Grid Search: deterministik & menyeluruh, tapi boros jika kombinasi banyak (mis. 4×5×3 = 60).',
          'Random Search: hemat komputasi saat hanya beberapa hyperparameter yang dominan.',
          'Nested CV memisahkan loop pencarian hyperparameter (inner) dan penilaian akhir (outer).',
        ],
        examTip: 'Jangan pernah pakai test set berulang kali untuk memilih hyperparameter!',
        visualPreset: 'search',
      },
    ],
  },
  {
    id: 'ann',
    shortLabel: 'ANN & Backprop',
    meeting: 'Pertemuan 13',
    title: 'Artificial Neural Network & Backpropagation',
    tagline: 'Dari satu Perceptron sederhana sampai jaringan multilayer belajar lewat gradien.',
    scenes: [
      {
        id: 'ann-1',
        title: 'Struktur Neuron, Bobot, Bias & Arsitektur',
        durationSec: 13,
        narration:
          'ANN meniru cara kerja neuron biologis secara matematis. Setiap input dikali bobot lalu dijumlahkan bersama bias, kemudian dilewatkan ke fungsi aktivasi. Banyak hidden layer membentuk Deep Learning.',
        formula: 'y_in = b + Σ (wᵢ · xᵢ)   →   y = f(y_in)',
        bullets: [
          'Single-layer (Perceptron): hanya bisa memisahkan kelas yang linear (gagal di XOR).',
          'Multilayer Feedforward (MLP): sinyal maju Input → Hidden → Output, mampu pola non-linear.',
          'Recurrent Net: punya loop umpan balik (cocok untuk data berurutan).',
        ],
        examTip: 'Bias (x₀ = 1) berfungsi menggeser garis aktivasi agar fleksibel, mirip intercept.',
        visualPreset: 'forward',
      },
      {
        id: 'ann-2',
        title: 'Fungsi Aktivasi: Identity, Sigmoid & ReLU',
        durationSec: 12,
        narration:
          'Tanpa fungsi aktivasi non-linear, tumpukan layer hanyalah perkalian linear biasa. Sigmoid memetakan output ke rentang 0 sampai 1 dan punya turunan rapi f(x)(1-f(x)), sedangkan ReLU cepat dan menghindari vanishing gradient.',
        formula: 'Sigmoid: 1/(1+e⁻ˣ), f\'=f(1−f)   |   ReLU: max(0, x)',
        bullets: [
          'Identity f(x) = x: biasanya untuk output regresi.',
          'Sigmoid biner: output (0,1), populer untuk probabilitas klasifikasi biner.',
          'ReLU: sederhana, nol untuk x ≤ 0 dan linear untuk x > 0 — standar di hidden layer modern.',
        ],
        examTip: 'Coba klik tombol Sigmoid vs ReLU dan Forward Pass di kiri untuk melihat sinyal mengalir.',
        visualPreset: 'activation',
      },
      {
        id: 'ann-3',
        title: '3 Fase Backpropagation (Inti Kuliah 13 Bag. 2)',
        durationSec: 14,
        narration:
          'Backpropagation melatih MLP dalam tiga fase berulang: pertama Feedforward menghitung prediksi, kedua Backpropagation Error mengirim kesalahan dari output mundur ke hidden layer memakai turunan aktivasi, dan ketiga Update Bobot serta Bias.',
        formula: 'δ_k = (t_k − y_k)·f\'(y_in)  →  Δw = α · δ · z  →  w_baru = w_lama + Δw',
        bullets: [
          'Fase 1 (Feedforward): hitung z_in → z (hidden), lalu y_in → y (output).',
          'Fase 2 (Backprop Error): hitung δ di output, lalu sebarkan mundur ke hidden layer.',
          'Fase 3 (Update): perbarui semua bobot (v dan w) dan bias menggunakan learning rate α.',
        ],
        examTip: 'Klik tombol "Backpropagation" di visual kiri — perhatikan sinyal merah mundur dari output!',
        visualPreset: 'backprop',
      },
    ],
  },
  {
    id: 'rl',
    shortLabel: 'RL & Q-Learning',
    meeting: 'Pertemuan 14',
    title: 'Reinforcement Learning & Studi Kasus Q-Learning',
    tagline: 'Agen belajar lewat trial-and-error dan reward sampai menemukan jalur optimal.',
    scenes: [
      {
        id: 'rl-1',
        title: '4 Komponen RL: Agent, Environment, Action, Reward',
        durationSec: 12,
        narration:
          'Berbeda dari supervised learning yang punya label kunci jawaban, di Reinforcement Learning agen belajar sendiri lewat interaksi. Agen melakukan aksi di lingkungan, berpindah state, dan mendapat hadiah atau hukuman berupa reward.',
        formula: 'Agent → Action (a) → Environment → State baru (s\') + Reward (r)',
        bullets: [
          'Agent: pengambil keputusan (mis. robot mencari jalan keluar).',
          'Environment & State: dunia tempat agen berada dan posisinya saat ini.',
          'Reward: sinyal umpan balik (+100 tujuan, +10 mendekat, −5 nabrak dinding).',
        ],
        examTip: 'Exploration = coba jalan baru; Exploitation = pilih aksi dengan nilai Q tertinggi.',
        visualPreset: 'intro',
      },
      {
        id: 'rl-2',
        title: 'Rumus Update Q-Learning (Persamaan Bellman)',
        durationSec: 14,
        narration:
          'Q-Table menyimpan perkiraan total reward jangka panjang untuk setiap pasangan state dan aksi. Setiap langkah, nilai Q diperbarui dengan learning rate alfa dan discount factor gamma yang menimbang reward masa depan.',
        formula: 'Q(s,a) ← Q(s,a) + α · [ r + γ · max Q(s\', a\') − Q(s,a) ]',
        bullets: [
          'α (Learning Rate = 0,5): seberapa cepat nilai baru menggantikan pengetahuan lama.',
          'γ (Discount Factor = 0,9): seberapa penting reward masa depan dibanding saat ini.',
          'Nilai dari state tujuan merambat mundur ke state sebelumnya seiring bertambahnya episode.',
        ],
        examTip: 'Hafalkan rumus update Q(s,a) — soal hitungan UAS hampir pasti pakai α=0,5 dan γ=0,9!',
        visualPreset: 'formula',
      },
      {
        id: 'rl-3',
        title: 'Simulasi Slide Kuliah: Robot A → B → C',
        durationSec: 14,
        narration:
          'Di Episode 1, robot lewat A ke B dapat 0, lalu B ke C dapat 100 sehingga Q(B,C) naik jadi 50. Di Episode 2, saat robot dari A ke B, nilai masa depan 50 dari B ikut ditarik ke A menjadi 22,5! Klik Jalankan Episode di kiri.',
        formula: 'Ep 1: Q(B,C)=50  |  Ep 2: Q(A,B)=0+0,5[0+0,9(50)−0]=22,5  |  Ep 5: Q(B,C)=96,875',
        bullets: [
          'Awalnya semua Q = 0. Setelah Episode 1, baru Q(B,C) yang terisi 50.',
          'Episode 2: Q(A,B) mulai naik jadi 22,5 karena melihat max Q dari state B = 50.',
          'Setelah Episode 5: Q(B,C) = 96,875 vs Q(B,A) = 0 → robot pasti pilih A → B → C.',
        ],
        examTip: 'Coba klik "Jalankan Episode" 1 per 1 di kiri dan cocokkan angkanya dengan tabel slide!',
        visualPreset: 'sim',
      },
    ],
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  // PCA
  {
    id: 'fc-1',
    moduleId: 'pca',
    front: 'Bedanya Feature Selection vs Feature Extraction (PCA)?',
    back: 'Feature Selection memilih subset fitur asli tanpa mengubahnya. Feature Extraction (PCA) menggabungkan fitur lama menjadi sumbu baru (Principal Components) yang saling ortogonal.',
  },
  {
    id: 'fc-2',
    moduleId: 'pca',
    front: 'Kenapa data wajib distandardisasi sebelum PCA?',
    back: 'Karena PCA memaksimalkan varians. Jika satu fitur berskala jutaan dan lainnya 0–1, fitur berskala besar akan mendominasi PC1 meski tidak lebih informatif.',
  },
  {
    id: 'fc-3',
    moduleId: 'pca',
    front: 'Kapan pilih PCA dibanding t-SNE?',
    back: 'Pilih PCA untuk reduksi dimensi sebelum melatih model, menjaga struktur global, cepat, dan bisa transform data baru. Pilih t-SNE khusus visualisasi klaster lokal 2D/3D.',
  },
  {
    id: 'fc-4',
    moduleId: 'pca',
    front: 'Bagaimana mencegah Data Leakage saat memakai PCA?',
    back: 'Fit scaler dan PCA HANYA pada training set (fit_transform), lalu pakai parameter itu untuk transform validation/test set (jangan pernah fit pada seluruh data sebelum split).',
  },
  // Eval
  {
    id: 'fc-5',
    moduleId: 'eval',
    front: 'Rumus & makna Precision vs Recall?',
    back: 'Precision = TP/(TP+FP) → ketepatan prediksi positif. Recall = TP/(TP+FN) → proporsi kasus positif nyata yang berhasil ditemukan.',
  },
  {
    id: 'fc-6',
    moduleId: 'eval',
    front: 'Kenapa F1-score memakai Harmonic Mean, bukan rata-rata biasa?',
    back: 'Harmonic mean (2PR/(P+R)) memberi penalti berat jika salah satu nilai Precision atau Recall sangat rendah, sehingga F1 hanya tinggi jika keduanya seimbang.',
  },
  {
    id: 'fc-7',
    moduleId: 'eval',
    front: 'Apa arti ROC AUC = 0,7917?',
    back: 'Ada peluang 79,17% bahwa satu contoh positif acak diberi skor lebih tinggi daripada satu contoh negatif acak. BUKAN berarti akurasi 79,17%!',
  },
  {
    id: 'fc-8',
    moduleId: 'eval',
    front: 'Kapan wajib pakai Stratified K-Fold?',
    back: 'Pada masalah klasifikasi — terutama data tidak seimbang (imbalanced) — agar setiap fold memiliki proporsi kelas positif dan negatif yang sama dengan dataset asli.',
  },
  // Reg
  {
    id: 'fc-9',
    moduleId: 'reg',
    front: 'Ciri Overfitting vs Underfitting dari kurva loss?',
    back: 'Underfitting (bias tinggi): train loss tinggi & val loss tinggi. Overfitting (variance tinggi): train loss sangat rendah tapi val loss tinggi (gap lebar).',
  },
  {
    id: 'fc-10',
    moduleId: 'reg',
    front: 'Perbedaan utama L1 (Lasso) dan L2 (Ridge)?',
    back: 'L1 pakai penalti Σ|wⱼ| dan bisa mendorong sebagian bobot menjadi tepat 0 (sparse / seleksi fitur). L2 pakai Σwⱼ² yang menyusutkan bobot secara halus dan stabil tanpa membuatnya 0.',
  },
  {
    id: 'fc-11',
    moduleId: 'reg',
    front: 'Hitung penalti L1 & L2 untuk w = (2, −1, 0,5) dengan λ = 0,5!',
    back: 'L1: Ω₁ = |2|+|−1|+|0,5| = 3,5 → λΩ₁ = 1,75. L2: Ω₂ = 4+1+0,25 = 5,25 → λΩ₂ = 2,625. (Bias tidak ikut dihitung dalam penalti).',
  },
  {
    id: 'fc-12',
    moduleId: 'reg',
    front: 'Apa fungsi Nested Cross-Validation?',
    back: 'Memisahkan Inner CV (untuk memilih hyperparameter terbaik) dan Outer CV (untuk mengukur performa generalisasi yang jujur tanpa bias optimistik).',
  },
  // ANN
  {
    id: 'fc-13',
    moduleId: 'ann',
    front: 'Mengapa Perceptron single-layer gagal menyelesaikan fungsi XOR?',
    back: 'Karena single-layer hanya membentuk satu garis pemisah linear, sedangkan data XOR tidak dapat dipisahkan secara linear (butuh minimal 1 hidden layer / MLP).',
  },
  {
    id: 'fc-14',
    moduleId: 'ann',
    front: 'Apa rumus Sigmoid biner, turunannya, dan ReLU?',
    back: 'Sigmoid: f(x) = 1/(1+e⁻ˣ) dengan turunan f\'(x) = f(x)(1−f(x)). ReLU: f(x) = max(0, x).',
  },
  {
    id: 'fc-15',
    moduleId: 'ann',
    front: 'Sebutkan 3 fase algoritma Backpropagation!',
    back: '1. Feedforward input pattern ke output. 2. Backpropagation error (hitung δ mundur dari output ke hidden). 3. Update bobot dan bias.',
  },
  {
    id: 'fc-16',
    moduleId: 'ann',
    front: 'Apa peran Bias (x₀ = 1) pada neuron ANN?',
    back: 'Menggeser fungsi aktivasi ke kiri/kanan sehingga neuron bisa aktif walau semua input bernilai 0, meningkatkan fleksibilitas batas keputusan.',
  },
  // RL
  {
    id: 'fc-17',
    moduleId: 'rl',
    front: 'Sebutkan 4 komponen utama Q-Learning di slide Kuliah 14!',
    back: '1. Agent (pihak yang belajar), 2. Environment (lingkungan), 3. Action (tindakan yang dipilih), 4. Reward (hadiah/hukuman dari tindakan).',
  },
  {
    id: 'fc-18',
    moduleId: 'rl',
    front: 'Apa peran Learning Rate (α) dan Discount Factor (γ) di Q-Learning?',
    back: 'α (0–1) mengatur seberapa cepat nilai Q diperbarui dari pengalaman baru. γ (0–1) mengatur bobot reward masa depan dibanding reward langsung saat ini.',
  },
  {
    id: 'fc-19',
    moduleId: 'rl',
    front: 'Mengapa di Episode 2 nilai Q(A,B) naik dari 0 menjadi 22,5 padahal reward A→B = 0?',
    back: 'Karena dari B ada aksi B→C dengan Q(B,C)=50. Rumus Bellman menarik nilai masa depan: 0 + 0,5 × [0 + 0,9×50 − 0] = 22,5.',
  },
  {
    id: 'fc-20',
    moduleId: 'rl',
    front: 'Bagaimana robot memilih tindakan setelah Q-Table selesai dilatih?',
    back: 'Pada setiap state, robot memilih aksi dengan Q-Value tertinggi (greedy policy), misal di state B memilih B→C (96,875) ketimbang B→A (0).',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // PCA
  {
    id: 'q-1',
    moduleId: 'pca',
    question: 'Langkah pertama yang sangat disarankan sebelum menghitung matriks kovarians pada PCA adalah...',
    options: [
      'Menghapus semua fitur numerik',
      'Standardisasi fitur agar memiliki rata-rata 0 dan varians 1',
      'Menjalankan t-SNE terlebih dahulu',
      'Menggabungkan data training dan test lalu di-fit bersama',
    ],
    correctIndex: 1,
    explanation: 'PCA sensitif terhadap skala; fitur berskala besar akan mendominasi arah varians jika tidak distandardisasi.',
  },
  {
    id: 'q-2',
    moduleId: 'pca',
    question: 'Manakah pernyataan yang BENAR mengenai perbandingan PCA dan t-SNE?',
    options: [
      't-SNE dapat dipakai untuk memproyeksikan data test baru secara langsung',
      'PCA adalah metode non-linear, sedangkan t-SNE linear',
      'PCA cocok untuk reduksi dimensi pra-pemodelan, sedangkan t-SNE khusus visualisasi klaster lokal',
      'Keduanya selalu menghasilkan fitur asli yang terpilih',
    ],
    correctIndex: 2,
    explanation: 'PCA bersifat linear & mendukung transform data baru; t-SNE bersifat non-linear dan fokus memvisualisasikan struktur lokal.',
  },
  {
    id: 'q-3',
    moduleId: 'pca',
    question: 'Seseorang menjalankan pca.fit_transform(X_all) sebelum membagi data menjadi train dan test. Risiko apa yang terjadi?',
    options: [
      'Underfitting berat',
      'Data leakage sehingga skor evaluasi menjadi terlalu optimistis',
      'Vanishing gradient',
      'Model tidak bisa konvergen',
    ],
    correctIndex: 1,
    explanation: 'Informasi distribusi test set bocor ke proses pemilihan komponen utama (data leakage).',
  },
  // Eval
  {
    id: 'q-4',
    moduleId: 'eval',
    question: 'Dari confusion matrix: TP=18, FN=2, FP=8, TN=72. Berapa nilai Recall dan Precision?',
    options: [
      'Recall 90,0% dan Precision 69,23%',
      'Recall 69,23% dan Precision 90,0%',
      'Recall 90,0% dan Precision 90,0%',
      'Recall 78,2% dan Precision 80,0%',
    ],
    correctIndex: 0,
    explanation: 'Recall = TP/(TP+FN) = 18/20 = 90,0%. Precision = TP/(TP+FP) = 18/26 = 69,23%.',
  },
  {
    id: 'q-5',
    moduleId: 'eval',
    question: 'Pada 1.000 transaksi dengan 10 fraud, model selalu memprediksi "normal". Berapa Accuracy dan Recall fraud-nya?',
    options: [
      'Accuracy 99% dan Recall 99%',
      'Accuracy 99% dan Recall 0%',
      'Accuracy 1% dan Recall 100%',
      'Accuracy 50% dan Recall 0%',
    ],
    correctIndex: 1,
    explanation: '990 transaksi normal ditebak benar (Accuracy 99%), tapi 0 dari 10 fraud ditemukan (Recall 0%).',
  },
  {
    id: 'q-6',
    moduleId: 'eval',
    question: 'Makna paling tepat dari ROC AUC = 0,7917 adalah...',
    options: [
      '79,17% pasien diprediksi dengan label yang benar',
      'Nilai F1-score model adalah 0,7917',
      'Ada peluang 79,17% skor satu kasus positif acak lebih tinggi daripada satu kasus negatif acak',
      'Threshold optimal model pasti berada di 0,7917',
    ],
    correctIndex: 2,
    explanation: 'ROC AUC adalah metrik pemeringkatan (ranking discrimination) lintas seluruh threshold, bukan akurasi.',
  },
  // Reg
  {
    id: 'q-7',
    moduleId: 'reg',
    question: 'Model memiliki training loss = 0,04 dan validation loss = 0,48. Diagnosis yang paling tepat adalah...',
    options: [
      'Underfitting (High Bias)',
      'Overfitting (High Variance)',
      'Good Fit yang sudah optimal',
      'Data leakage pada test set',
    ],
    correctIndex: 1,
    explanation: 'Gap besar antara train loss yang sangat kecil dan validation loss yang tinggi adalah ciri klasik overfitting.',
  },
  {
    id: 'q-8',
    moduleId: 'reg',
    question: 'Diketahui bobot w = (2, −1, 0,5), MSE = 4,0, dan λ = 0,5. Berapa loss total J₁ dengan regularisasi L1?',
    options: ['4,75', '5,75', '6,625', '7,50'],
    correctIndex: 1,
    explanation: 'Ω₁ = |2| + |−1| + |0,5| = 3,5. Biaya penalti = 0,5 × 3,5 = 1,75. Total J₁ = 4,0 + 1,75 = 5,75.',
  },
  {
    id: 'q-9',
    moduleId: 'reg',
    question: 'Mengapa Nested Cross-Validation diperlukan saat melakukan hyperparameter tuning?',
    options: [
      'Untuk mempercepat training dibanding satu kali split',
      'Agar pemilihan hyperparameter (inner) terpisah dari estimasi performa akhir (outer) sehingga tidak bias',
      'Karena Grid Search tidak bisa dipakai dengan K-Fold biasa',
      'Untuk menghapus fitur berkorelasi secara otomatis',
    ],
    correctIndex: 1,
    explanation: 'Jika hyperparameter dipilih dan performa dilaporkan pada fold yang sama, estimasi performa jadi terlalu optimistis.',
  },
  // ANN
  {
    id: 'q-10',
    moduleId: 'ann',
    question: 'Fungsi aktivasi ReLU didefinisikan sebagai f(x) = max(0, x). Jika y_in = −2,5, maka outputnya adalah...',
    options: ['−2,5', '0', '0,5', '1'],
    correctIndex: 1,
    explanation: 'Untuk semua input negatif atau nol, ReLU mengeluarkan 0; untuk input positif, ia mengeluarkan x.',
  },
  {
    id: 'q-11',
    moduleId: 'ann',
    question: 'Urutan tiga fase utama dalam satu iterasi pelatihan Backpropagation adalah...',
    options: [
      'Update bobot → Feedforward → Hitung error',
      'Feedforward → Backpropagation error → Update bobot & bias',
      'Backpropagation error → Inisialisasi → Feedforward',
      'Standardisasi → Eigenvalue → Update bobot',
    ],
    correctIndex: 1,
    explanation: 'Sinyal mengalir maju dulu (Feedforward), lalu error disebar mundur (Backprop), baru bobot & bias diperbarui.',
  },
  {
    id: 'q-12',
    moduleId: 'ann',
    question: 'Jika nilai Sigmoid f(x) = 0,5, berapakah nilai turunan f\'(x) = f(x)(1 − f(x))?',
    options: ['0,5', '0,25', '0,75', '1,0'],
    correctIndex: 1,
    explanation: 'f\'(x) = 0,5 × (1 − 0,5) = 0,5 × 0,5 = 0,25 (ini juga nilai maksimum turunan Sigmoid).',
  },
  // RL
  {
    id: 'q-13',
    moduleId: 'rl',
    question: 'Pada studi kasus robot A→B→C (α=0,5, γ=0,9, R(B→C)=100, semua Q awal=0), berapa Q(B,C) setelah Episode 1?',
    options: ['22,5', '50', '75', '90'],
    correctIndex: 1,
    explanation: 'Q(B,C) = 0 + 0,5 × [100 + 0,9×0 − 0] = 50.',
  },
  {
    id: 'q-14',
    moduleId: 'rl',
    question: 'Melanjutkan soal sebelumnya, pada Episode 2 saat robot bergerak A→B (R=0, Q(B,C)=50), berapa nilai baru Q(A,B)?',
    options: ['0', '22,5', '45', '50'],
    correctIndex: 1,
    explanation: 'Q(A,B) = 0 + 0,5 × [0 + 0,9×50 − 0] = 0,5 × 45 = 22,5.',
  },
  {
    id: 'q-15',
    moduleId: 'rl',
    question: 'Jika discount factor γ diset mendekati 0 (misal γ = 0,05), bagaimana perilaku agen Q-Learning?',
    options: [
      'Sangat mementingkan reward jangka panjang',
      'Hanya peduli pada reward langsung saat ini (jangka pendek / myopic)',
      'Tidak akan pernah memperbarui Q-Table',
      'Selalu bergerak acak selamanya',
    ],
    correctIndex: 1,
    explanation: 'γ mengalikan max Q masa depan; jika γ kecil, agen mengabaikan reward masa depan dan fokus pada reward langsung.',
  },
];

export const QA_ITEMS: QAItem[] = [
  {
    id: 'qa-1',
    moduleId: 'pca',
    question: 'Kenapa PCA nggak boleh di-fit ke seluruh dataset sebelum split?',
    answer:
      'Karena mean, std, dan arah komponen utama akan ikut memakai informasi dari test set (data leakage). Akibatnya akurasi uji terlihat tinggi secara semu. Selalu fit di train, lalu transform di test.',
    keywords: ['pca', 'leakage', 'split', 'test', 'fit', 'transform'],
  },
  {
    id: 'qa-2',
    moduleId: 'pca',
    question: 'Cara cepat bedain PCA vs t-SNE pas ujian?',
    answer:
      'Ingat 3 kata: PCA = Linear, Global, Bisa buat preprocessing model. t-SNE = Non-linear, Lokal (klaster), Cuma buat visualisasi 2D/3D (nggak bisa transform data baru).',
    keywords: ['pca', 'tsne', 't-sne', 'beda', 'visualisasi', 'linear'],
  },
  {
    id: 'qa-3',
    moduleId: 'eval',
    question: 'Kapan harus utamakan Precision vs kapan utamakan Recall?',
    answer:
      'Utamakan Recall kalau False Negative mahal (deteksi kanker, deteksi fraud — jangan sampai lolos). Utamakan Precision kalau False Positive mahal (filter spam email penting, rekomendasi blokir akun — jangan sampai salah tuduh).',
    keywords: ['precision', 'recall', 'fp', 'fn', 'kapan', 'pilih', 'metrik'],
  },
  {
    id: 'qa-4',
    moduleId: 'eval',
    question: 'Apa bedanya ROC Curve dan ROC AUC?',
    answer:
      'ROC Curve adalah grafik garis TPR vs FPR untuk semua kemungkinan threshold. ROC AUC adalah satu angka luas di bawah kurva tersebut (0 sampai 1) yang meringkas seberapa baik model meranking positif di atas negatif.',
    keywords: ['roc', 'auc', 'curve', 'beda', 'threshold', 'tpr', 'fpr'],
  },
  {
    id: 'qa-5',
    moduleId: 'reg',
    question: 'Kenapa L1 bisa bikin bobot tepat 0, sedangkan L2 nggak?',
    answer:
      'Turunan penalti L1 konstan (±λ) bahkan saat bobot mendekati 0, sehingga bobot kecil terus didorong sampai menyentuh tepat 0. Turunan L2 adalah 2λw yang ikut mengecil saat w mendekati 0, jadi w menyusut pelan tapi jarang tepat 0.',
    keywords: ['l1', 'l2', 'lasso', 'ridge', 'nol', 'sparse', 'bobot'],
  },
  {
    id: 'qa-6',
    moduleId: 'reg',
    question: 'Apakah loss total L1 dan L2 boleh dibandingkan langsung untuk memilih model terbaik?',
    answer:
      'Tidak! Karena definisi penaltinya berbeda (Σ|w| vs Σw²). Untuk memilih model atau nilai λ terbaik, selalu bandingkan metrik evaluasi pada validation set (misalnya val MSE atau val F1).',
    keywords: ['loss', 'banding', 'l1', 'l2', 'lambda', 'validasi'],
  },
  {
    id: 'qa-7',
    moduleId: 'reg',
    question: 'Bedanya Parameter vs Hyperparameter?',
    answer:
      'Parameter dipelajari otomatis dari data saat training (mis. bobot w dan bias b). Hyperparameter ditentukan sebelum training (mis. λ, C, jumlah hidden neuron, learning rate α) dan dicari lewat Grid/Random Search.',
    keywords: ['parameter', 'hyperparameter', 'grid', 'random', 'search'],
  },
  {
    id: 'qa-8',
    moduleId: 'ann',
    question: 'Gimana cara gampang hafal alur Backpropagation?',
    answer:
      'Ingat 3 langkah: (1) Maju: hitung z_in→z dan y_in→y. (2) Mundur: hitung error δ_k = (t_k−y_k)·f\'(y_in), lalu kirim mundur ke hidden. (3) Update: w_baru = w_lama + α·δ·input.',
    keywords: ['backprop', 'backpropagation', 'ann', 'langkah', 'rumus', 'delta', 'bobot'],
  },
  {
    id: 'qa-9',
    moduleId: 'ann',
    question: 'Kenapa ANN butuh fungsi aktivasi non-linear seperti Sigmoid/ReLU?',
    answer:
      'Karena komposisi fungsi linear tetap menghasilkan fungsi linear. Tanpa aktivasi non-linear, jaringan 10 layer pun kemampuannya cuma setara 1 layer regresi linear.',
    keywords: ['aktivasi', 'sigmoid', 'relu', 'nonlinear', 'ann'],
  },
  {
    id: 'qa-10',
    moduleId: 'rl',
    question: 'Gimana hitung cepat Q-Learning Episode 1 & 2 di slide robot A→B→C?',
    answer:
      'Pakai Q_baru = Q_lama + 0,5·[r + 0,9·maxQ_next − Q_lama]. Ep 1: B→C dapat r=100 → 0 + 0,5[100] = 50. Ep 2: A→B dapat r=0 tapi maxQ(B)=50 → 0 + 0,5[0 + 0,9×50] = 22,5; lalu B→C → 50 + 0,5[100−50] = 75.',
    keywords: ['q-learning', 'qlearning', 'episode', 'hitung', 'robot', 'bellman', 'alfa', 'gamma'],
  },
];

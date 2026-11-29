import React, { useState } from 'react';
import { CheckCircle2, Hammer, ShieldCheck } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface Stage3MiniGameProps {
  cluesFound: string[];
  onAddXp: (amount: number) => void;
  onBridgeProgress: (count: number) => void;
  onTriggerCrossing: () => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

const CHALLENGES = [
  {
    id: 1,
    clue: 'Blueprint tidak lengkap',
    category: 'Perencanaan',
    material: 'Fondasi Batu',
    options: [
      { label: 'Langsung membangun tanpa rencana', ok: false },
      { label: 'Membuat rencana rapi dan memeriksa kebutuhan terlebih dahulu', ok: true },
      { label: 'Menyerah karena terlalu rumit', ok: false },
    ],
  },
  {
    id: 2,
    clue: 'Material kurang',
    category: 'Bantuan',
    material: 'Penyangga Kayu',
    options: [
      { label: 'Menyalahkan anggota tim lain', ok: false },
      { label: 'Mengidentifikasi kekurangan dan meminta bantuan pihak yang tepat', ok: true },
      { label: 'Membiarkan jembatan kosong', ok: false },
    ],
  },
  {
    id: 3,
    clue: 'Strategi sebelumnya gagal',
    category: 'Strategi',
    material: 'Papan Jembatan',
    options: [
      { label: 'Mengulangi cara yang sama persis tanpa evaluasi', ok: false },
      { label: 'Mengevaluasi penyebab gagal dan mencoba strategi alternatif', ok: true },
      { label: 'Berhenti mencoba selamanya', ok: false },
    ],
  },
  {
    id: 4,
    clue: 'Tim mulai kehilangan semangat',
    category: 'Motivasi',
    material: 'Tali Pengikat & Penguat',
    options: [
      { label: 'Mengingatkan tujuan, membagi langkah kecil, dan saling mendukung', ok: true },
      { label: 'Meninggalkan tim sendiri', ok: false },
    ],
  },
];

const BRIDGE_SLOTS = ['Fondasi', 'Penyangga', 'Papan', 'Pengikat', 'Penguat'];

export const Stage3MiniGame: React.FC<Stage3MiniGameProps> = ({
  cluesFound,
  onAddXp,
  onBridgeProgress,
  onTriggerCrossing,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'challenges' | 'rebuild' | 'mindset'>('challenges');
  const [solvedChallenges, setSolvedChallenges] = useState<number[]>([]);
  const [placedSlots, setPlacedSlots] = useState<number>(0);
  const [feedback, setFeedback] = useState('Atasi 4 tantangan kegagalan untuk mengumpulkan seluruh material jembatan!');
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null);
  const [mindsetDone, setMindsetDone] = useState(false);
  const [watchingCrossing, setWatchingCrossing] = useState(false);

  const answerChallenge = (cid: number, ok: boolean, material: string) => {
    if (ok) {
      audioEngine.playCorrect();
      if (!solvedChallenges.includes(cid)) {
        const next = [...solvedChallenges, cid];
        setSolvedChallenges(next);
        onAddXp(20);
        setFeedback(`Bagus! Kamu mendapat material "${material}" dan belajar strategi resiliensi.`);
      }
    } else {
      audioEngine.playWrong();
      setFeedback('Cara itu belum membantu kita bangkit dari kegagalan. Pilih strategi yang lebih tangguh!');
    }
  };

  const placeBridgePiece = (pieceName: string) => {
    const expected = BRIDGE_SLOTS[placedSlots];
    if (pieceName === expected) {
      audioEngine.playPuzzle();
      const next = placedSlots + 1;
      setPlacedSlots(next);
      onBridgeProgress(next);
      setSelectedPiece(null);
      if (next === 5) {
        onAddXp(50);
        onTriggerCrossing();
        setWatchingCrossing(true);
        setTimeout(() => setWatchingCrossing(false), 3600);
        setFeedback('Jembatan utuh! Lihat di layar 3D — detektifmu sedang menyeberangi jembatan!');
      } else {
        setFeedback(`Mantap! Bagian ${pieceName} terpasang kokoh.`);
      }
    } else {
      audioEngine.playWrong();
      setFeedback(`Susun jembatan secara berurutan! Langkah berikutnya membutuhkan: ${expected}.`);
    }
  };

  if (watchingCrossing) {
    return (
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl border-2 border-white flex items-center gap-3 animate-pop-in">
        <ShieldCheck className="w-5 h-5 text-amber-300" />
        <span className="font-display font-bold text-sm">
          Jembatan Selesai! Detektifmu sedang menyeberangi sungai di dunia 3D...
        </span>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-amber-500 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-amber-100 font-semibold">
              Stage 3 · Zona Resiliensi · Clue Sungai: {cluesFound.length}/4
            </div>
            <h2 className="font-display font-bold text-xl">Rebuild The Bridge</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
          >
            Kembali ke Tebing 3D
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'challenges' && (
            <>
              <div className="grid md:grid-cols-2 gap-3.5">
                {CHALLENGES.map((c) => {
                  const done = solvedChallenges.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className={`rounded-2xl border p-4 ${
                        done ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-amber-700">
                          Tantangan {c.id} · {c.category}
                        </span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <div className="font-bold text-sm text-slate-900 mb-2.5">{c.clue}</div>
                      <div className="space-y-1.5">
                        {c.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={done}
                            onClick={() => answerChallenge(c.id, opt.ok, c.material)}
                            className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                              done && opt.ok
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 hover:bg-amber-50 border-slate-200 text-slate-800'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={solvedChallenges.length < 4}
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setPhase('rebuild');
                    setFeedback('Rakit 5 bagian jembatan dari dasar ke atas: Fondasi → Penyangga → Papan → Pengikat → Penguat!');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    solvedChallenges.length === 4
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Rakit Jembatan 3D ({solvedChallenges.length}/4 Material)
                </button>
              </div>
            </>
          )}

          {phase === 'rebuild' && (
            <div className="space-y-5">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Kepingan Material (Klik atau seret ke slot berikutnya)
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Papan', 'Fondasi', 'Penguat', 'Penyangga', 'Pengikat'].map((piece, idx) => {
                    const slotIndex = BRIDGE_SLOTS.indexOf(piece);
                    const used = slotIndex < placedSlots;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={used}
                        draggable={!used}
                        onDragStart={() => setSelectedPiece(piece)}
                        onClick={() => {
                          audioEngine.playClick();
                          placeBridgePiece(piece);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer ${
                          used
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-700 opacity-65'
                            : selectedPiece === piece
                              ? 'bg-orange-500 text-white border-orange-600'
                              : 'bg-white border-amber-300 text-slate-900 hover:bg-amber-50'
                        }`}
                      >
                        <Hammer className="w-4 h-4" />
                        <span>{piece}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (selectedPiece) placeBridgePiece(selectedPiece);
                }}
                className="grid grid-cols-5 gap-2"
              >
                {BRIDGE_SLOTS.map((slot, idx) => {
                  const filled = idx < placedSlots;
                  return (
                    <div
                      key={slot}
                      className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center p-2 text-center ${
                        filled
                          ? 'bg-amber-500 border-amber-600 text-white shadow'
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                      }`}
                    >
                      <div className="text-[11px] font-bold">Slot {idx + 1}</div>
                      <div className="text-xs font-bold mt-1">{filled ? slot : 'Kosong'}</div>
                    </div>
                  );
                })}
              </div>

              {placedSlots === 5 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playPuzzle();
                      setPhase('mindset');
                      setFeedback('Terakhir, ubah pola pikir "Aku tidak bisa" menjadi Growth Mindset!');
                    }}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Lanjut ke Growth Mindset
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === 'mindset' && (
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center">
                <div className="text-xs text-rose-700 font-bold mb-1">Pola Pikir Lama</div>
                <div className="font-display text-lg font-bold text-rose-900 line-through">
                  &ldquo;Aku tidak bisa.&rdquo;
                </div>
              </div>

              <p className="text-sm font-bold text-slate-800">
                Pilih transformasi kalimat Growth Mindset yang tepat:
              </p>

              {[
                {
                  text: 'Aku memang tidak berbakat dan sebaiknya berhenti mencoba.',
                  ok: false,
                },
                {
                  text: 'Aku belum bisa, tetapi aku dapat belajar, berlatih, dan mencoba strategi lain.',
                  ok: true,
                },
              ].map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (opt.ok) {
                      audioEngine.playVictory();
                      setMindsetDone(true);
                      onComplete(70);
                    } else {
                      audioEngine.playWrong();
                      setFeedback('Tambahkan kata "belum" dan semangat untuk belajar serta mencoba strategi baru!');
                    }
                  }}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-bold cursor-pointer ${
                    mindsetDone && opt.ok
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-white border-slate-200 hover:border-amber-400 text-slate-900'
                  }`}
                >
                  &ldquo;{opt.text}&rdquo;
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

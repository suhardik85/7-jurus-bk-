import React, { useState } from 'react';
import { CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { Difficulty, GradeLevel } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface Stage1MiniGameProps {
  cluesFound: string[];
  grade: GradeLevel;
  difficulty: Difficulty;
  onAddXp: (amount: number) => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

const OBJECT_ITEMS = [
  {
    id: 's1_ball',
    name: 'Bola Basket',
    clue: 'Olahraga dapat melatih koordinasi, ketekunan, kerja sama, dan keterampilan fisik.',
    validCats: ['Olahraga', 'Kepemimpinan'],
  },
  {
    id: 's1_camera',
    name: 'Kamera',
    clue: 'Fotografi dan videografi berkaitan dengan kreativitas visual, pengamatan, dan kemampuan menyampaikan cerita.',
    validCats: ['Seni dan Kreativitas', 'Teknologi', 'Komunikasi'],
  },
  {
    id: 's1_book',
    name: 'Buku',
    clue: 'Membaca dapat mengembangkan pengetahuan, pemahaman, bahasa, dan kemampuan berpikir.',
    validCats: ['Akademik dan Sains', 'Komunikasi'],
  },
  {
    id: 's1_mic',
    name: 'Mikrofon',
    clue: 'Berbicara, menyanyi, mempresentasikan ide, dan berkomunikasi dapat menjadi aktivitas yang dikembangkan.',
    validCats: ['Komunikasi', 'Seni dan Kreativitas', 'Kepemimpinan'],
  },
  {
    id: 's1_brush',
    name: 'Kuas',
    clue: 'Menggambar, melukis, dan membuat karya visual dapat mengembangkan kreativitas.',
    validCats: ['Seni dan Kreativitas'],
  },
];

const CATEGORIES = [
  'Olahraga',
  'Seni dan Kreativitas',
  'Akademik dan Sains',
  'Komunikasi',
  'Teknologi',
  'Sosial',
  'Kepemimpinan',
];

export const Stage1MiniGame: React.FC<Stage1MiniGameProps> = ({
  cluesFound,
  grade,
  onAddXp,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'board' | 'conclusion' | 'challenge'>('board');
  const [selectedItem, setSelectedItem] = useState<string | null>(OBJECT_ITEMS[0].id);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string>('Pilih atau seret setiap benda ke kategori potensi yang sesuai.');
  const [conclusionPick, setConclusionPick] = useState<string | null>(null);
  const [dimasPicks, setDimasPicks] = useState<string[]>([]);
  const [earnedLocal, setEarnedLocal] = useState(0);

  const assignItemToCat = (itemId: string, cat: string) => {
    const item = OBJECT_ITEMS.find((i) => i.id === itemId);
    if (!item) return;

    if (item.validCats.includes(cat)) {
      audioEngine.playCorrect();
      if (!placements[itemId]) {
        onAddXp(15);
        setEarnedLocal((v) => v + 15);
      }
      setPlacements((prev) => ({ ...prev, [itemId]: cat }));
      setFeedback(`Tepat! ${item.name} berkaitan dengan potensi ${cat}. Clue: "${item.clue}"`);
      const nextUnplaced = OBJECT_ITEMS.find((o) => o.id !== itemId && !placements[o.id]);
      setSelectedItem(nextUnplaced ? nextUnplaced.id : null);
    } else {
      audioEngine.playWrong();
      setFeedback(`Hmm, ${item.name} kurang dekat dengan ${cat}. Coba baca clue-nya: "${item.clue}"`);
    }
  };

  const allPlaced = OBJECT_ITEMS.every((o) => Boolean(placements[o.id]));

  const handleConclusion = (opt: string, correct: boolean) => {
    setConclusionPick(opt);
    if (correct) {
      audioEngine.playCorrect();
      onAddXp(20);
      setEarnedLocal((v) => v + 20);
      setFeedback('Benar! Potensi terus berkembang melalui eksplorasi, latihan, asesmen, pengalaman, dan refleksi.');
    } else {
      audioEngine.playWrong();
      setFeedback('Potensi bukan sesuatu yang tetap atau muncul hanya dengan menunggu. Coba pilih pernyataan yang lebih membangun.');
    }
  };

  const toggleDimasPick = (cat: string) => {
    audioEngine.playClick();
    setDimasPicks((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : prev.length < 3 ? [...prev, cat] : prev
    );
  };

  const submitFinalChallenge = () => {
    const good = ['Seni dan Kreativitas', 'Teknologi', 'Sosial', 'Komunikasi'];
    const matchCount = dimasPicks.filter((p) => good.includes(p)).length;
    if (matchCount >= 2) {
      audioEngine.playVictory();
      onAddXp(50);
      onComplete(earnedLocal + 50);
    } else {
      audioEngine.playWrong();
      setFeedback('Perhatikan hobi Dimas: membuat video (Teknologi/Komunikasi), membantu teman (Sosial), dan menggambar (Seni). Pilih minimal 2 bidang yang sesuai!');
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-sky-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        {/* Header */}
        <div className="bg-sky-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-sky-100 font-semibold">
              Stage 1 · Ruang Potensi · Clue Ditemukan: {cluesFound.length}/5
            </div>
            <h2 className="font-display font-bold text-xl">Papan Analisis Potensi</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            Kembali ke Ruang 3D
          </button>
        </div>

        {/* Phase steps */}
        <div className="bg-sky-50 border-b border-sky-100 px-6 py-2.5 flex items-center gap-3 text-xs font-bold">
          <span className={phase === 'board' ? 'text-sky-700' : 'text-emerald-600'}>
            1. Kelompokkan 5 Benda
          </span>
          <span className="text-slate-300">/</span>
          <span className={phase === 'conclusion' ? 'text-sky-700' : phase === 'challenge' ? 'text-emerald-600' : 'text-slate-400'}>
            2. Kesimpulan Kasus
          </span>
          <span className="text-slate-300">/</span>
          <span className={phase === 'challenge' ? 'text-sky-700' : 'text-slate-400'}>
            3. Tantangan Kasus Dimas
          </span>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          {/* Feedback banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
            <Compass className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'board' && (
            <>
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Benda Temuan (Seret atau klik benda, lalu klik kategori target)
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {OBJECT_ITEMS.map((item) => {
                    const placed = placements[item.id];
                    const isSel = selectedItem === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        draggable={!placed}
                        onDragStart={() => setSelectedItem(item.id)}
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedItem(item.id);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
                          placed
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : isSel
                              ? 'bg-orange-500 border-orange-600 text-white shadow-md scale-[1.02]'
                              : 'bg-white border-slate-300 text-slate-800 hover:border-sky-400'
                        }`}
                      >
                        {placed && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        <span>{item.name}</span>
                        {placed && <span className="text-xs font-normal opacity-80">→ {placed}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => {
                  const itemsInCat = OBJECT_ITEMS.filter((o) => placements[o.id] === cat);
                  return (
                    <div
                      key={cat}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (selectedItem) assignItemToCat(selectedItem, cat);
                      }}
                      onClick={() => {
                        if (selectedItem) assignItemToCat(selectedItem, cat);
                      }}
                      className={`min-h-[92px] rounded-2xl border-2 border-dashed p-3.5 transition-colors cursor-pointer ${
                        selectedItem
                          ? 'border-sky-300 bg-sky-50/40 hover:bg-sky-50 hover:border-sky-500'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="font-display font-bold text-sm text-slate-900 mb-2">{cat}</div>
                      {itemsInCat.length === 0 ? (
                        <div className="text-xs text-slate-400">Letakkan benda di sini</div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {itemsInCat.map((i) => (
                            <span
                              key={i.id}
                              className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg"
                            >
                              {i.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!allPlaced}
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setPhase('conclusion');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm transition-all ${
                    allPlaced
                      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-md cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Lanjut ke Kesimpulan Kasus
                </button>
              </div>
            </>
          )}

          {phase === 'conclusion' && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Susun Kesimpulan: Bagaimana cara potensi siswa berkembang?
              </h3>
              <div className="space-y-2.5">
                {[
                  {
                    text: 'Potensi hanya dimiliki siswa berprestasi sejak lahir dan tidak bisa dilatih.',
                    ok: false,
                  },
                  {
                    text: 'Potensi tidak selalu langsung terlihat. Potensi dapat berkembang melalui minat, latihan, asesmen, pengalaman, dan refleksi.',
                    ok: true,
                  },
                  {
                    text: 'Jika belum tahu bakat sekarang, lebih baik menunggu saja tanpa mencoba hal baru.',
                    ok: false,
                  },
                ].map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleConclusion(opt.text, opt.ok)}
                    className={`w-full text-left p-4 rounded-2xl border-2 text-sm transition-all cursor-pointer ${
                      conclusionPick === opt.text
                        ? opt.ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                          : 'border-rose-300 bg-rose-50 text-rose-900'
                        : 'border-slate-200 hover:border-sky-400 bg-white text-slate-800'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {conclusionPick &&
                conclusionPick.includes('latihan, asesmen') && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playPuzzle();
                        setPhase('challenge');
                      }}
                      className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm cursor-pointer"
                    >
                      Lanjut ke Tantangan Kasus Dimas
                    </button>
                  </div>
                )}
            </div>
          )}

          {phase === 'challenge' && (
            <div className="space-y-4">
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-sky-700 mb-1">
                  Kasus Siswa · Adaptasi Kelas {grade}
                </div>
                <p className="text-base font-semibold text-slate-900">
                  &ldquo;Dimas senang membuat video, membantu teman yang kesulitan, dan menggambar poster.&rdquo;
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Pilih 2–3 bidang potensi yang dapat dikembangkan Dimas:
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const active = dimasPicks.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleDimasPick(cat)}
                      className={`p-3 rounded-xl border text-sm font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-sky-600 border-sky-600 text-white shadow'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Terpilih: {dimasPicks.length}/3 bidang
                </span>
                <button
                  type="button"
                  onClick={submitFinalChallenge}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm shadow-md cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Selesaikan Kasus Potensi</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

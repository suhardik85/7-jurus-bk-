import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCw, Sparkles } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface Stage7MiniGameProps {
  cluesFound: string[];
  onAddXp: (amount: number) => void;
  onClassroomTransformed: () => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

interface ClassroomItem {
  id: string;
  label: string;
  placed: boolean;
  rotation: number;
}

export const Stage7MiniGame: React.FC<Stage7MiniGameProps> = ({
  cluesFound,
  onAddXp,
  onClassroomTransformed,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'safety' | 'makeover' | 'beforeafter' | 'decision'>('safety');
  const [cableSafe, setCableSafe] = useState(false);
  const [chairSafe, setChairSafe] = useState(false);
  const [items, setItems] = useState<ClassroomItem[]>([
    { id: 'desk', label: 'Meja Belajar (Buka Jalur Jalan)', placed: false, rotation: 45 },
    { id: 'trash', label: 'Sampah → Tempat Sampah', placed: false, rotation: 0 },
    { id: 'books', label: 'Buku → Rak Rapi', placed: false, rotation: 0 },
    { id: 'plant', label: 'Tanaman Hias Sudut Jendela', placed: false, rotation: 0 },
  ]);
  const [sliderPct, setSliderPct] = useState(85);
  const [feedback, setFeedback] = useState('Tangani dulu potensi bahaya keselamatan dengan cara yang aman!');

  const safetyScore = (cableSafe ? 50 : 0) + (chairSafe ? 50 : 0);
  const placedCount = items.filter((i) => i.placed).length;
  const cleanliness = Math.min(100, 20 + placedCount * 20);
  const comfort = Math.min(100, 25 + placedCount * 18 + (chairSafe ? 10 : 0));
  const organization = Math.min(100, 15 + placedCount * 22);

  const handleCableAction = (safe: boolean) => {
    if (safe) {
      audioEngine.playCorrect();
      onAddXp(20);
      setCableSafe(true);
      setFeedback('Benar! Jangan menyentuh kabel listrik berbahaya—tandai area dan laporkan ke guru/petugas sekolah!');
    } else {
      audioEngine.playWrong();
      setFeedback('Berbahaya! Siswa tidak boleh mencabut atau memperbaiki kabel listrik rusak sendiri.');
    }
  };

  const handleChairAction = (safe: boolean) => {
    if (safe) {
      audioEngine.playCorrect();
      onAddXp(15);
      setChairSafe(true);
      setFeedback('Tepat! Kursi rusak diberi tanda, dipindahkan ke zona aman, dan dilaporkan ke pihak sekolah.');
    } else {
      audioEngine.playWrong();
      setFeedback('Membiarkan kursi rusak bisa membuat teman terjatuh saat duduk.');
    }
  };

  const placeItem = (id: string) => {
    audioEngine.playPuzzle();
    onAddXp(15);
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, placed: true, rotation: 0 } : it))
    );
  };

  const rotateItem = (id: string) => {
    audioEngine.playClick();
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, rotation: (it.rotation + 45) % 360 } : it))
    );
  };

  const allPlaced = items.every((i) => i.placed);

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-teal-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-teal-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-teal-100 font-semibold">
              Stage 7 · Ruang Kendali Situasi · Masalah Terdeteksi: {cluesFound.length}/5
            </div>
            <h2 className="font-display font-bold text-xl">Classroom Makeover &amp; Safety</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
          >
            Kembali ke Kelas 3D
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          {/* Environment Quality Meter */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
            {[
              { label: 'Safety', val: safetyScore, color: 'bg-rose-500' },
              { label: 'Cleanliness', val: cleanliness, color: 'bg-emerald-500' },
              { label: 'Comfort', val: comfort, color: 'bg-sky-500' },
              { label: 'Organization', val: organization, color: 'bg-amber-500' },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{m.label}</span>
                  <span className="font-mono-num">{m.val}%</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full ${m.color} transition-all duration-300`} style={{ width: `${m.val}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-2xl px-4 py-3 text-sm text-teal-950 flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'safety' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className={`p-4 rounded-2xl border-2 ${cableSafe ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-200'}`}>
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 mb-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>1. Kabel Proyektor Melintang &amp; Terkelupas</span>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={cableSafe}
                    onClick={() => handleCableAction(false)}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Menarik kabelnya langsung dengan tangan
                  </button>
                  <button
                    type="button"
                    disabled={cableSafe}
                    onClick={() => handleCableAction(true)}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 cursor-pointer"
                  >
                    Menandai area agar tidak diinjak &amp; melapor ke guru/petugas
                  </button>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border-2 ${chairSafe ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-200'}`}>
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 mb-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>2. Kursi Patah di Baris Belakang</span>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={chairSafe}
                    onClick={() => handleChairAction(false)}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Membiarkannya saja di tempat duduk siswa
                  </button>
                  <button
                    type="button"
                    disabled={chairSafe}
                    onClick={() => handleChairAction(true)}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 cursor-pointer"
                  >
                    Beri tanda, pindahkan ke zona tidak dipakai &amp; laporkan
                  </button>
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="button"
                  disabled={!cableSafe || !chairSafe}
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setPhase('makeover');
                    setFeedback('Sekarang tata ulang objek kelas ke area target yang rapi!');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    cableSafe && chairSafe
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Masuk ke Penataan Kelas
                </button>
              </div>
            </div>
          )}

          {phase === 'makeover' && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {items.map((it) => (
                  <div
                    key={it.id}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                      it.placed
                        ? 'bg-emerald-50 border-emerald-400'
                        : 'bg-white border-teal-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        style={{ transform: `rotate(${it.rotation}deg)` }}
                        className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs transition-transform"
                      >
                        {it.placed ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : '📦'}
                      </div>
                      <span className="text-sm font-bold text-slate-900">{it.label}</span>
                    </div>

                    {!it.placed && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => rotateItem(it.id)}
                          title="Putar posisi"
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => placeItem(it.id)}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Tata Rapi
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!allPlaced}
                  onClick={() => {
                    audioEngine.playBadge();
                    onClassroomTransformed();
                    setPhase('beforeafter');
                    setFeedback('Luar biasa! Ruang kelas 3D kini berubah terang, rapi, dan siswa nyaman belajar!');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    allPlaced
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Lihat Transformasi Before-After
                </button>
              </div>
            </div>
          )}

          {phase === 'beforeafter' && (
            <div className="space-y-4">
              <div className="relative h-44 rounded-2xl overflow-hidden border-2 border-teal-200 select-none">
                {/* Before layer */}
                <div className="absolute inset-0 bg-slate-200 p-5 flex flex-col justify-between">
                  <span className="text-xs font-bold text-rose-700">SEBELUM (Tidak Kondusif)</span>
                  <p className="text-sm font-semibold text-slate-700">
                    Meja menghalangi lorong, sampah berserakan, kabel melintang, suasana suram.
                  </p>
                </div>
                {/* After layer clipped by slider */}
                <div
                  style={{ width: `${sliderPct}%` }}
                  className="absolute inset-y-0 left-0 bg-gradient-to-br from-emerald-100 to-sky-100 border-r-4 border-teal-600 p-5 flex flex-col justify-between overflow-hidden"
                >
                  <span className="text-xs font-bold text-emerald-800 whitespace-nowrap">
                    SESUDAH (Aman, Bersih &amp; Nyaman)
                  </span>
                  <p className="text-sm font-bold text-teal-950 min-w-[260px]">
                    Meja tertata lega, tanaman segar, bahaya tertangani aman, teman belajar gembira!
                  </p>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                  <span>Geser Perbandingan Before / After</span>
                  <span className="font-mono-num">{sliderPct}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={sliderPct}
                  onChange={(e) => setSliderPct(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setPhase('decision');
                  }}
                  className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm cursor-pointer"
                >
                  Lanjut ke Keputusan Akhir
                </button>
              </div>
            </div>
          )}

          {phase === 'decision' && (
            <div className="space-y-3">
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-teal-700 mb-1">Skenario Menjaga Situasi</div>
                <p className="text-base font-bold text-slate-900">
                  &ldquo;Beberapa hari kemudian, kelas kembali ramai dan jalur belajar mulai terganggu tas berserakan. Apa tindakanmu?&rdquo;
                </p>
              </div>
              {[
                { label: 'Mengabaikannya karena bukan tugasku', ok: false },
                { label: 'Ikut berteriak agar suasana makin ramai', ok: false },
                { label: 'Mengingatkan teman dengan sopan, membantu menata jalur, dan melapor ke guru bila perlu', ok: true },
              ].map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (opt.ok) {
                      audioEngine.playVictory();
                      onAddXp(50);
                      onComplete(80);
                    } else {
                      audioEngine.playWrong();
                      setFeedback('Menjaga situasi belajar nyaman butuh kepedulian dan cara mengingatkan yang sopan!');
                    }
                  }}
                  className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-teal-500 text-sm font-bold text-slate-900 cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

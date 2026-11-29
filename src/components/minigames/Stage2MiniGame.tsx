import React, { useEffect, useState } from 'react';
import { CheckCircle2, HeartHandshake, Wind } from 'lucide-react';
import { Difficulty, GradeLevel } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface Stage2MiniGameProps {
  grade: GradeLevel;
  difficulty: Difficulty;
  onAddXp: (amount: number) => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

type EmotionZone = 'Bahagia' | 'Sedih' | 'Marah' | 'Takut/Cemas' | 'Tenang';

const EMOTION_BALLS: Array<{ id: string; situation: string; face: string; validZones: EmotionZone[] }> = [
  { id: 'b1', situation: 'Mendapat kabar menyenangkan dari teman', face: '😄', validZones: ['Bahagia'] },
  { id: 'b2', situation: 'Kehilangan barang kesayangan di sekolah', face: '😢', validZones: ['Sedih'] },
  { id: 'b3', situation: 'Diejek teman saat mengerjakan tugas', face: '😠', validZones: ['Marah', 'Sedih'] },
  { id: 'b4', situation: 'Takut dan gugup sebelum presentasi di depan kelas', face: '😰', validZones: ['Takut/Cemas'] },
  { id: 'b5', situation: 'Mendapat dukungan hangat saat sedang bingung', face: '😌', validZones: ['Tenang', 'Bahagia'] },
  { id: 'b6', situation: 'Gagal meraih nilai yang diharapkan di ujian', face: '😞', validZones: ['Sedih', 'Takut/Cemas'] },
  { id: 'b7', situation: 'Salah paham dengan sahabat karena pesan singkat', face: '😣', validZones: ['Marah', 'Takut/Cemas', 'Sedih'] },
  { id: 'b8', situation: 'Berhasil menyelesaikan tugas kelompok tepat waktu', face: '😊', validZones: ['Bahagia', 'Tenang'] },
];

const ZONES: Array<{ name: EmotionZone; color: string }> = [
  { name: 'Bahagia', color: 'bg-amber-50 border-amber-300 text-amber-900' },
  { name: 'Sedih', color: 'bg-sky-50 border-sky-300 text-sky-900' },
  { name: 'Marah', color: 'bg-rose-50 border-rose-300 text-rose-900' },
  { name: 'Takut/Cemas', color: 'bg-purple-50 border-purple-300 text-purple-900' },
  { name: 'Tenang', color: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
];

export const Stage2MiniGame: React.FC<Stage2MiniGameProps> = ({
  onAddXp,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'sorting' | 'trigger' | 'calmdown' | 'decision'>('sorting');
  const [sortedIds, setSortedIds] = useState<string[]>([]);
  const [selectedBall, setSelectedBall] = useState<string | null>(EMOTION_BALLS[0].id);
  const [feedback, setFeedback] = useState('Kelompokkan semua 8 bola situasi emosi ke zona yang sesuai!');
  const [triggerStep, setTriggerStep] = useState<string[]>([]);

  // Calm Down Breathing Circle state (3 smooth cycles, scale 0.75 -> 1.15 -> 0.75)
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathCycle, setBreathCycle] = useState(0);
  const [breathLabel, setBreathLabel] = useState('Siap memulai teknik STOP');
  const [circleScale, setCircleScale] = useState(0.75);
  const [decisionPick, setDecisionPick] = useState<string | null>(null);

  const handleSort = (zone: EmotionZone) => {
    if (!selectedBall) return;
    const ball = EMOTION_BALLS.find((b) => b.id === selectedBall);
    if (!ball) return;

    if (ball.validZones.includes(zone)) {
      audioEngine.playCorrect();
      if (!sortedIds.includes(ball.id)) {
        const next = [...sortedIds, ball.id];
        setSortedIds(next);
        onAddXp(10);
        const remaining = EMOTION_BALLS.find((b) => !next.includes(b.id));
        setSelectedBall(remaining ? remaining.id : null);
        setFeedback(`Tepat! Situasi "${ball.situation}" masuk zona ${zone}.`);
      }
    } else {
      audioEngine.playWrong();
      setFeedback(`Situasi ini biasanya memunculkan emosi yang berbeda. Coba perhatikan ekspresi ${ball.face} dan konteksnya!`);
    }
  };

  const triggerOrder = ['Situasi', 'Pikiran', 'Emosi', 'Respons'];
  const handleTriggerNode = (node: string) => {
    const expected = triggerOrder[triggerStep.length];
    if (node === expected) {
      audioEngine.playCorrect();
      const next = [...triggerStep, node];
      setTriggerStep(next);
      if (next.length === 4) {
        onAddXp(15);
        setFeedback('Hebat! Kamu memahami rantai emosi: Situasi → Pikiran → Emosi → Respons. Respons selalu bisa kita pilih secara sadar!');
      }
    } else {
      audioEngine.playWrong();
      setFeedback(`Urutan yang benar setelah ${triggerStep[triggerStep.length - 1] || 'awal'} adalah ${expected}.`);
    }
  };

  useEffect(() => {
    if (!breathRunning) return;
    let cancelled = false;
    const runCycles = async () => {
      for (let c = 1; c <= 3; c++) {
        if (cancelled) return;
        setBreathCycle(c);
        setBreathLabel(`Siklus ${c}/3 · Take a Breath (Tarik Napas Perlahan)`);
        setCircleScale(1.15);
        await new Promise((r) => setTimeout(r, 2000));
        if (cancelled) return;
        setBreathLabel(`Siklus ${c}/3 · Observe (Tahan Sejenak & Amati Perasaan)`);
        await new Promise((r) => setTimeout(r, 1100));
        if (cancelled) return;
        setBreathLabel(`Siklus ${c}/3 · Proceed (Hembuskan Napas Tenang)`);
        setCircleScale(0.75);
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) {
        setBreathRunning(false);
        setBreathLabel('Selesai 3 Siklus! Pikiran jauh lebih tenang.');
        audioEngine.playBadge();
        onAddXp(20);
      }
    };
    runCycles();
    return () => {
      cancelled = true;
    };
  }, [breathRunning]);

  const handleDecision = (choice: string, healthy: boolean) => {
    setDecisionPick(choice);
    if (healthy) {
      audioEngine.playVictory();
      onAddXp(50);
      onComplete(70);
    } else {
      audioEngine.playWrong();
      setFeedback('Membalas ejekan atau merusak barang justru memperbesar masalah. Coba pilih respons yang tenang dan asertif!');
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-rose-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-rose-500 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-rose-100 font-semibold">
              Stage 2 · Laboratorium Emosi · Bola Tersusun: {sortedIds.length}/8
            </div>
            <h2 className="font-display font-bold text-xl">Misi Pengelolaan Emosi &amp; STOP</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
          >
            Kembali ke Lab 3D
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
            <HeartHandshake className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'sorting' && (
            <>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {EMOTION_BALLS.map((ball) => {
                  const done = sortedIds.includes(ball.id);
                  const active = selectedBall === ball.id;
                  return (
                    <button
                      key={ball.id}
                      type="button"
                      disabled={done}
                      draggable={!done}
                      onDragStart={() => setSelectedBall(ball.id)}
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedBall(ball.id);
                      }}
                      className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        done
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 opacity-75'
                          : active
                            ? 'bg-orange-500 border-orange-600 text-white shadow-md'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-rose-300'
                      }`}
                    >
                      <span className="text-2xl">{ball.face}</span>
                      <span className="text-xs font-semibold leading-snug">{ball.situation}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {ZONES.map((z) => (
                  <div
                    key={z.name}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleSort(z.name)}
                    onClick={() => handleSort(z.name)}
                    className={`p-4 rounded-2xl border-2 text-center font-display font-bold text-sm cursor-pointer transition-transform hover:scale-[1.02] ${z.color}`}
                  >
                    {z.name}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={sortedIds.length < 8}
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setPhase('trigger');
                    setFeedback('Susun rantai pemicu emosi secara berurutan dari langkah 1 sampai 4!');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    sortedIds.length === 8
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Lanjut ke Investigasi Pemicu
                </button>
              </div>
            </>
          )}

          {phase === 'trigger' && (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-slate-500 mb-1">Contoh Kasus</div>
                <p className="text-sm font-semibold text-slate-900">
                  &ldquo;Teman mengejek hasil tugasmu di depan kelas.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className={`px-4 py-2.5 rounded-xl border-2 text-sm font-bold ${
                      triggerStep[slot]
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {slot + 1}. {triggerStep[slot] || '???'}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['Pikiran', 'Respons', 'Situasi', 'Emosi'].map((node) => (
                  <button
                    key={node}
                    type="button"
                    disabled={triggerStep.includes(node)}
                    onClick={() => handleTriggerNode(node)}
                    className={`py-3 rounded-xl border font-bold text-sm cursor-pointer ${
                      triggerStep.includes(node)
                        ? 'bg-slate-100 border-slate-200 text-slate-400'
                        : 'bg-white border-sky-300 text-sky-900 hover:bg-sky-50'
                    }`}
                  >
                    {node}
                  </button>
                ))}
              </div>

              {triggerStep.length === 4 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playPuzzle();
                      setPhase('calmdown');
                      setFeedback('Jalankan Teknik STOP: Stop, Take a breath, Observe, Proceed selama 3 siklus!');
                    }}
                    className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Masuk ke Misi Calm Down (STOP)
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === 'calmdown' && (
            <div className="text-center space-y-5 py-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
                {[
                  ['S', 'Stop · Berhenti sejenak'],
                  ['T', 'Take a breath · Tarik napas'],
                  ['O', 'Observe · Amati emosi'],
                  ['P', 'Proceed · Pilih respons tepat'],
                ].map(([k, desc]) => (
                  <div key={k} className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-xs">
                    <span className="font-extrabold text-emerald-700">{k} — </span>
                    <span className="text-slate-700">{desc}</span>
                  </div>
                ))}
              </div>

              <div className="h-48 flex items-center justify-center">
                <div
                  style={{
                    transform: `scale(${circleScale})`,
                    transition: 'transform 1900ms ease-in-out',
                  }}
                  className="w-32 h-32 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex flex-col items-center justify-center shadow-xl border-4 border-white"
                >
                  <Wind className="w-7 h-7 mb-1" />
                  <span className="text-xs font-bold">STOP</span>
                </div>
              </div>

              <p className="font-display font-bold text-base text-slate-900">{breathLabel}</p>

              <div className="flex items-center justify-center gap-3">
                {!breathRunning && breathCycle < 3 && (
                  <button
                    type="button"
                    onClick={() => setBreathRunning(true)}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Mulai Latihan Napas (3 Siklus)
                  </button>
                )}

                {!breathRunning && breathCycle >= 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playPuzzle();
                      setPhase('decision');
                      setFeedback('Sekarang pilih respons yang paling sehat saat menghadapi situasi sulit!');
                    }}
                    className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm cursor-pointer"
                  >
                    Lanjut ke Keputusan Emosi
                  </button>
                )}
              </div>
            </div>
          )}

          {phase === 'decision' && (
            <div className="space-y-3">
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-rose-700 mb-1">Skenario Terakhir</div>
                <p className="text-base font-bold text-slate-900">
                  &ldquo;Teman mengejek hasil tugasmu di depan kelas.&rdquo;
                </p>
              </div>

              {[
                { id: 'A', label: 'A. Membalas ejekan dengan kata yang lebih keras', healthy: false },
                { id: 'B', label: 'B. Merusak barang atau membanting buku', healthy: false },
                { id: 'C', label: 'C. Menenangkan diri dengan teknik STOP dan menyampaikan perasaan secara baik', healthy: true },
                { id: 'D', label: 'D. Mengajak bicara baik-baik atau meminta bantuan guru bila perlu', healthy: true },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleDecision(opt.id, opt.healthy)}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-semibold cursor-pointer flex items-center justify-between ${
                    decisionPick === opt.id
                      ? opt.healthy
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-300 bg-rose-50 text-rose-900'
                      : 'border-slate-200 hover:border-sky-400 bg-white text-slate-800'
                  }`}
                >
                  <span>{opt.label}</span>
                  {decisionPick === opt.id && opt.healthy && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { CheckCircle2, MessageCircleHeart } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface Stage5MiniGameProps {
  npcsTalked: string[];
  onAddXp: (amount: number) => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

const NPC_CASES = [
  {
    id: 's5_npc_rina',
    name: 'Rina',
    story: 'Aku sedih karena teman-temanku pergi ke kantin tanpa mengajakku tadi istirahat.',
    clues: [
      'Kejadian: Teman pergi ke kantin lebih dulu',
      'Perasaan: Merasa sedih dan tersisih',
      'Kebutuhan: Didengarkan dan diajak bicara',
    ],
    options: [
      { label: 'A. "Sudahlah, jangan terlalu sensitif begitu."', delta: -10, feedback: 'Respons meremehkan membuat Rina merasa perasaannya tidak dihargai.' },
      { label: 'B. "Mungkin mereka memang sengaja menghindarimu."', delta: -5, feedback: 'Menuduh tanpa bukti bisa memperkeruh kesalahpahaman.' },
      { label: 'C. "Kamu pasti merasa sedih. Mau cerita lebih lanjut?"', delta: 20, feedback: 'Tepat! Respons empatik mengakui perasaan Rina dan membantunya merasa aman.' },
      { label: 'D. "Aku mau mendengarkan. Apa yang terjadi sebelumnya?"', delta: 20, feedback: 'Hebat! Mendengarkan aktif membantu menggali situasi secara utuh.' },
    ],
  },
  {
    id: 's5_npc_bagas',
    name: 'Bagas',
    story: 'Tadi kami buru-buru ke kantin karena jam istirahat pendek, kami kira Rina masih di ruang guru.',
    clues: [
      'Kejadian: Terburu-buru dan mengira Rina masih di ruang guru',
      'Perasaan: Kaget & tidak enak hati karena terjadi salah paham',
      'Kebutuhan: Kesempatan menjelaskan maksud sebenarnya',
    ],
    options: [
      { label: 'A. "Terima kasih sudah menjelaskan. Yuk kita samakan persepsi dengan Rina."', delta: 20, feedback: 'Bagus! Mengajak klarifikasi langsung mencegah prasangka.' },
      { label: 'B. "Ah alasan saja kamu pasti lupa sama teman."', delta: -10, feedback: 'Menghakimi langsung menutup ruang komunikasi sehat.' },
    ],
  },
  {
    id: 's5_npc_tari',
    name: 'Tari',
    story: 'Di grup chat ada pesan singkat "Terserah kalian deh", aku bingung itu marah atau setuju.',
    clues: [
      'Kejadian: Pesan teks singkat tanpa nada suara',
      'Perasaan: Bingung dan khawatir ada anggota kesal',
      'Kebutuhan: Klarifikasi sopan sebelum menyimpulkan',
    ],
    options: [
      { label: 'A. Sebarkan tangkapan layar chat ke grup lain', delta: -10, feedback: 'Menyebarkan pesan memperluas konflik digital.' },
      { label: 'B. Tanya langsung secara pribadi & sopan untuk memastikan maksudnya', delta: 25, feedback: 'Tepat! Komunikasi digital sehat selalu mengutamakan klarifikasi sopan.' },
    ],
  },
];

export const Stage5MiniGame: React.FC<Stage5MiniGameProps> = ({
  npcsTalked,
  onAddXp,
  onComplete,
  onClose,
}) => {
  const [npcIdx, setNpcIdx] = useState(0);
  const [phase, setPhase] = useState<'dialogue' | 'resolve'>('dialogue');
  const [trust, setTrust] = useState(50);
  const [understanding, setUnderstanding] = useState(45);
  const [communication, setCommunication] = useState(50);
  const [feedback, setFeedback] = useState('Simak cerita setiap teman dan pilih respons empatik untuk menaikkan Connection Meter!');
  const [resolveOrder, setResolveOrder] = useState<string[]>([]);

  const currentNpc = NPC_CASES[npcIdx];

  const chooseDialogue = (delta: number, fb: string) => {
    setFeedback(fb);
    if (delta > 0) {
      audioEngine.playCorrect();
      onAddXp(20);
      setTrust((v) => Math.min(100, v + delta));
      setUnderstanding((v) => Math.min(100, v + delta));
      setCommunication((v) => Math.min(100, v + delta));
      if (npcIdx + 1 < NPC_CASES.length) {
        setNpcIdx(npcIdx + 1);
      } else {
        setPhase('resolve');
      }
    } else {
      audioEngine.playWrong();
      setTrust((v) => Math.max(20, v + delta));
    }
  };

  const correctSteps = ['Mendengarkan', 'Memahami perasaan', 'Klarifikasi dan mencari solusi'];
  const pickResolveStep = (step: string) => {
    const expected = correctSteps[resolveOrder.length];
    if (step === expected) {
      audioEngine.playCorrect();
      const next = [...resolveOrder, step];
      setResolveOrder(next);
      if (next.length === 3) {
        audioEngine.playVictory();
        onAddXp(50);
        onComplete(85);
      }
    } else {
      audioEngine.playWrong();
      setFeedback(`Urutan yang sehat dimulai dari ${expected}!`);
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-emerald-100 font-semibold">
              Stage 5 · Taman Koneksi · NPC Terkunjungi di 3D: {npcsTalked.length}/3
            </div>
            <h2 className="font-display font-bold text-xl">Empathy Dialogue &amp; Chat Mystery</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
          >
            Kembali ke Taman 3D
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          {/* Connection Meter */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
            {[
              { label: 'Trust', val: trust, bar: 'bg-sky-500' },
              { label: 'Understanding', val: understanding, bar: 'bg-emerald-500' },
              { label: 'Communication', val: communication, bar: 'bg-amber-500' },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{m.label}</span>
                  <span className="font-mono-num">{m.val}%</span>
                </div>
                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${m.bar} transition-all duration-300`}
                    style={{ width: `${m.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
            <MessageCircleHeart className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'dialogue' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-emerald-700 mb-1">
                  Percakapan {npcIdx + 1} / {NPC_CASES.length} · {currentNpc.name}
                </div>
                <p className="text-base font-bold text-slate-900 mb-3">
                  &ldquo;{currentNpc.story}&rdquo;
                </p>
                <div className="grid sm:grid-cols-3 gap-2">
                  {currentNpc.clues.map((c, i) => (
                    <div key={i} className="bg-white border border-emerald-100 rounded-xl p-2.5 text-xs text-slate-700">
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {currentNpc.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => chooseDialogue(opt.delta, opt.feedback)}
                    className="w-full text-left p-3.5 rounded-2xl border-2 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-sm font-semibold text-slate-900 cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'resolve' && (
            <div className="space-y-4">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Susun 3 Langkah Menyelesaikan Kesalahpahaman Secara Sehat:
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border-2 text-center text-xs font-bold ${
                      resolveOrder[idx]
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {idx + 1}. {resolveOrder[idx] || 'Pilih langkah'}
                  </div>
                ))}
              </div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {['Klarifikasi dan mencari solusi', 'Mendengarkan', 'Memahami perasaan'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={resolveOrder.includes(s)}
                    onClick={() => pickResolveStep(s)}
                    className={`p-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                      resolveOrder.includes(s)
                        ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                        : 'bg-white border-sky-300 text-slate-900 hover:bg-sky-50'
                    }`}
                  >
                    {resolveOrder.includes(s) && <CheckCircle2 className="w-4 h-4" />}
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

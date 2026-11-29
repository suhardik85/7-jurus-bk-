import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface Stage4MiniGameProps {
  cluesFound: string[];
  onAddXp: (amount: number) => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

const DIAGNOSIS_PAIRS = [
  { id: 's4_clock', obj: 'Jam Menunjukkan Terlambat', issue: 'Poor time management' },
  { id: 's4_books', obj: 'Buku Tugas Menumpuk', issue: 'Procrastination' },
  { id: 's4_bag', obj: 'Tas Belum Disiapkan', issue: 'Forgetfulness' },
  { id: 's4_gadget', obj: 'Gadget Menyala Terus', issue: 'Excessive distraction' },
  { id: 's4_calendar', obj: 'Kalender Kosong', issue: 'Lack of planning' },
];

type TimePeriod = 'Pagi' | 'Siang' | 'Sore' | 'Malam';

const ACTIVITIES: Array<{ id: string; label: string; ideal: TimePeriod[] }> = [
  { id: 'bangun', label: 'Bangun, Mandi & Sarapan', ideal: ['Pagi'] },
  { id: 'sekolah', label: 'Belajar di Sekolah', ideal: ['Pagi', 'Siang'] },
  { id: 'istirahat', label: 'Istirahat & Makan Siang', ideal: ['Siang'] },
  { id: 'tugas', label: 'Mengerjakan Tugas & Belajar', ideal: ['Sore', 'Malam'] },
  { id: 'bermain', label: 'Bermain / Hobi Seimbang', ideal: ['Sore'] },
  { id: 'bantu', label: 'Membantu Keluarga', ideal: ['Sore', 'Malam'] },
  { id: 'siap', label: 'Menyiapkan Tas Sekolah', ideal: ['Malam'] },
  { id: 'tidur', label: 'Tidur Cukup Tepat Waktu', ideal: ['Malam'] },
];

const HABITS = [
  'Membaca 15 menit',
  'Menyiapkan perlengkapan malam',
  'Belajar terjadwal',
  'Tidur tepat waktu',
  'Merapikan meja belajar',
];

export const Stage4MiniGame: React.FC<Stage4MiniGameProps> = ({
  cluesFound,
  onAddXp,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'diagnosis' | 'timeline' | 'sim' | 'tracker'>('diagnosis');
  const [diagIdx, setDiagIdx] = useState(0);
  const [feedback, setFeedback] = useState('Hubungkan benda clue dengan akar masalah kebiasaan Ardi!');
  const [selectedAct, setSelectedAct] = useState<string | null>(ACTIVITIES[0].id);
  const [schedule, setSchedule] = useState<Record<string, TimePeriod>>({});
  const [simDay, setSimDay] = useState(1);
  const [selectedHabit, setSelectedHabit] = useState(HABITS[0]);
  const [checkedDays, setCheckedDays] = useState<number[]>([]);

  const handleDiagAnswer = (issue: string) => {
    const current = DIAGNOSIS_PAIRS[diagIdx];
    if (issue === current.issue) {
      audioEngine.playCorrect();
      onAddXp(15);
      if (diagIdx + 1 < DIAGNOSIS_PAIRS.length) {
        setDiagIdx(diagIdx + 1);
        setFeedback(`Benar! "${current.obj}" berkaitan dengan ${issue}. Lanjut ke objek berikutnya.`);
      } else {
        setPhase('timeline');
        setFeedback('Semua diagnosis tepat! Sekarang susun Timeline 24 Jam Ardi agar seimbang.');
      }
    } else {
      audioEngine.playWrong();
      setFeedback(`Kurang pas untuk "${current.obj}". Pikirkan dampak langsung dari benda itu!`);
    }
  };

  const assignActivity = (actId: string, period: TimePeriod) => {
    const act = ACTIVITIES.find((a) => a.id === actId);
    if (!act) return;
    if (act.ideal.includes(period)) {
      audioEngine.playCorrect();
      if (!schedule[actId]) onAddXp(10);
      const next = { ...schedule, [actId]: period };
      setSchedule(next);
      const nextUnplaced = ACTIVITIES.find((a) => !next[a.id]);
      setSelectedAct(nextUnplaced ? nextUnplaced.id : null);
      setFeedback(`Tepat! "${act.label}" ditempatkan pada waktu ${period}.`);
    } else {
      audioEngine.playWrong();
      setFeedback(`"${act.label}" kurang cocok di waktu ${period}. Pilih slot waktu yang sehat & logis!`);
    }
  };

  const allScheduled = ACTIVITIES.every((a) => Boolean(schedule[a.id]));

  const simChallenges = [
    {
      day: 1,
      title: 'Hari 1 · Rutinitas Normal',
      prompt: 'Ardi pulang sekolah dan merasa lelah. Apa langkah terbaik sebelum mengerjakan tugas?',
      opts: [
        { label: 'Langsung main game 4 jam tanpa henti', ok: false },
        { label: 'Istirahat sejenak 30 menit lalu lanjut mengerjakan tugas', ok: true },
      ],
    },
    {
      day: 2,
      title: 'Hari 2 · Ada Tugas Tambahan',
      prompt: 'Guru memberi tugas proyek mendadak untuk besok. Bagaimana menyesuaikan jadwal?',
      opts: [
        { label: 'Mengurangi waktu bermain sore untuk memprioritaskan tugas tanpa mengurangi jam tidur', ok: true },
        { label: 'Begadang sampai jam 2 pagi', ok: false },
      ],
    },
    {
      day: 3,
      title: 'Hari 3 · Godaan Gadget',
      prompt: 'Teman mengajak push-rank saat jam belajar malam dan tas besok belum disiapkan.',
      opts: [
        { label: 'Menolak dengan sopan, selesaikan belajar & siapkan tas, baru atur waktu main besok sore', ok: true },
        { label: 'Ikut bermain saja dan menyiapkan tas besok pagi terburu-buru', ok: false },
      ],
    },
  ];

  const handleSimChoice = (ok: boolean) => {
    if (ok) {
      audioEngine.playCorrect();
      onAddXp(20);
      if (simDay < 3) {
        setSimDay(simDay + 1);
        setFeedback(`Hari ${simDay} berhasil diatasi dengan disiplin!`);
      } else {
        setPhase('tracker');
        setFeedback('Simulasi 3 hari tuntas! Pilih kebiasaan positif dan centang tracker 7 hari!');
      }
    } else {
      audioEngine.playWrong();
      setFeedback('Pilihan itu bisa mengorbankan tidur atau tanggung jawab Ardi. Coba atur prioritas yang lebih seimbang!');
    }
  };

  const toggleDay = (day: number) => {
    audioEngine.playPuzzle();
    setCheckedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-indigo-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-indigo-100 font-semibold">
              Stage 4 · Menara Konsistensi · Clue Kamar: {cluesFound.length}/5
            </div>
            <h2 className="font-display font-bold text-xl">Daily Routine Puzzle &amp; Habit Tracker</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-bold cursor-pointer"
          >
            Kembali ke Menara 3D
          </button>
        </div>

        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 space-y-5">
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-3 text-sm text-indigo-950 flex items-start gap-2.5">
            <Clock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          {phase === 'diagnosis' && (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-indigo-600">
                  Diagnosis {diagIdx + 1} / {DIAGNOSIS_PAIRS.length}
                </div>
                <div className="font-display font-bold text-lg text-slate-900 mt-1">
                  Objek Clue: {DIAGNOSIS_PAIRS[diagIdx].obj}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {DIAGNOSIS_PAIRS.map((d) => (
                  <button
                    key={d.issue}
                    type="button"
                    onClick={() => handleDiagAnswer(d.issue)}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-left text-sm font-bold text-slate-800 cursor-pointer"
                  >
                    {d.issue}
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'timeline' && (
            <>
              <div className="flex flex-wrap gap-2">
                {ACTIVITIES.map((a) => {
                  const placed = schedule[a.id];
                  const sel = selectedAct === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      draggable={!placed}
                      onDragStart={() => setSelectedAct(a.id)}
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedAct(a.id);
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        placed
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : sel
                            ? 'bg-orange-500 border-orange-600 text-white'
                            : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      {placed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{a.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid sm:grid-cols-4 gap-3">
                {(['Pagi', 'Siang', 'Sore', 'Malam'] as TimePeriod[]).map((period) => {
                  const items = ACTIVITIES.filter((a) => schedule[a.id] === period);
                  return (
                    <div
                      key={period}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => selectedAct && assignActivity(selectedAct, period)}
                      onClick={() => selectedAct && assignActivity(selectedAct, period)}
                      className="min-h-[140px] rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-3 cursor-pointer hover:border-indigo-400"
                    >
                      <div className="font-display font-bold text-sm text-indigo-900 mb-2">{period}</div>
                      <div className="space-y-1.5">
                        {items.map((it) => (
                          <div key={it.id} className="text-xs font-semibold bg-white border border-emerald-200 text-emerald-900 px-2.5 py-1.5 rounded-lg">
                            {it.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!allScheduled}
                  onClick={() => {
                    audioEngine.playPuzzle();
                    onAddXp(30);
                    setPhase('sim');
                    setFeedback('Jadwal seimbang terbentuk! Sekarang uji ketangguhan jadwalmu dalam simulasi 3 hari!');
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    allScheduled
                      ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Uji Simulasi 3 Hari
                </button>
              </div>
            </>
          )}

          {phase === 'sim' && (
            <div className="space-y-4">
              {(() => {
                const current = simChallenges[simDay - 1];
                return (
                  <>
                    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
                      <div className="text-xs font-bold text-sky-700">{current.title}</div>
                      <p className="text-base font-bold text-slate-900 mt-1">{current.prompt}</p>
                    </div>
                    <div className="space-y-2.5">
                      {current.opts.map((o, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSimChoice(o.ok)}
                          className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-indigo-400 text-sm font-semibold text-slate-900 cursor-pointer"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {phase === 'tracker' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Pilih Fokus Kebiasaan Baik (Simulasi 7 Hari)
                </div>
                <div className="flex flex-wrap gap-2">
                  {HABITS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedHabit(h);
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        selectedHabit === h
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-emerald-600" />
                    <span>{selectedHabit}</span>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-emerald-700">
                    Streak: {checkedDays.length} / 7 Hari
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                    const checked = checkedDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(d)}
                        className={`py-3 rounded-xl border-2 text-center font-bold text-xs cursor-pointer transition-all ${
                          checked
                            ? 'bg-emerald-500 border-emerald-600 text-white scale-105 shadow'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        <div>Hari {d}</div>
                        <div className="mt-1">{checked ? '✓' : '○'}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={checkedDays.length < 7}
                  onClick={() => {
                    audioEngine.playVictory();
                    onAddXp(50);
                    onComplete(70);
                  }}
                  className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                    checkedDays.length === 7
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Selesaikan Misi Konsistensi ({checkedDays.length}/7)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

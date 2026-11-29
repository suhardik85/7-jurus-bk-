import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Wind, X } from 'lucide-react';
import { StageId } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface InWorldIconPromptProps {
  stageId: StageId;
  targetId: string;
  solvedIds: string[];
  onSolveIcon: (targetId: string, xpEarned: number) => void;
  onTriggerBridgeBuild?: (count: number) => void;
  onTriggerCrossing?: () => void;
  onTriggerClassroomClean?: () => void;
  onCompleteStage: () => void;
  onClose: () => void;
}

export const InWorldIconPrompt: React.FC<InWorldIconPromptProps> = ({
  stageId,
  targetId,
  solvedIds,
  onSolveIcon,
  onTriggerBridgeBuild,
  onTriggerCrossing,
  onTriggerClassroomClean,
  onCompleteStage,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string>('');
  const [step, setStep] = useState<number>(0);

  // Stage 2 Calm Down breathing state
  const [breathScale, setBreathScale] = useState(0.75);
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathText, setBreathText] = useState('Klik mulai untuk 3 siklus napas STOP');
  const [breathDone, setBreathDone] = useState(false);

  // Stage 4 Tracker 7 days state
  const [daysChecked, setDaysChecked] = useState<number[]>([]);

  // Stage 6 Hub Network state
  const [caseIdx, setCaseIdx] = useState(0);
  const [connected, setConnected] = useState<string[]>([]);

  // Stage 1 final Dimas picks
  const [dimasPicks, setDimasPicks] = useState<string[]>([]);

  useEffect(() => {
    setFeedback('');
    setStep(0);
    setBreathDone(false);
    setBreathRunning(false);
  }, [targetId]);

  useEffect(() => {
    if (!breathRunning) return;
    let cancelled = false;
    const run = async () => {
      for (let c = 1; c <= 3; c++) {
        if (cancelled) return;
        setBreathText(`Siklus ${c}/3 · Take a breath (Tarik Napas)`);
        setBreathScale(1.15);
        await new Promise((r) => setTimeout(r, 1800));
        if (cancelled) return;
        setBreathText(`Siklus ${c}/3 · Observe (Amati Perasaan)`);
        await new Promise((r) => setTimeout(r, 900));
        if (cancelled) return;
        setBreathText(`Siklus ${c}/3 · Proceed (Hembuskan Tenang)`);
        setBreathScale(0.75);
        await new Promise((r) => setTimeout(r, 1800));
      }
      if (!cancelled) {
        setBreathRunning(false);
        setBreathDone(true);
        setBreathText('Pikiran lebih tenang! Pilih respons sehat di bawah.');
        audioEngine.playBadge();
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [breathRunning]);

  const solveAndAdvance = (xp: number, finishStage = false) => {
    audioEngine.playCorrect();
    onSolveIcon(targetId, xp);
    if (finishStage) {
      onCompleteStage();
    } else {
      onClose();
    }
  };

  // ---------------- STAGE 1: LAPANGAN BASKET ----------------
  if (stageId === 1) {
    const s1Items: Record<string, { title: string; clue: string; valid: string[] }> = {
      s1_ball: {
        title: '🏀 Bola Basket Ditemukan!',
        clue: 'Olahraga melatih koordinasi, ketekunan, kerja sama, dan keterampilan fisik.',
        valid: ['Olahraga', 'Kepemimpinan'],
      },
      s1_camera: {
        title: '📷 Kamera Retro Ditemukan!',
        clue: 'Fotografi & videografi melatih kreativitas visual, pengamatan, dan bercerita.',
        valid: ['Seni & Kreativitas', 'Teknologi', 'Komunikasi'],
      },
      s1_book: {
        title: '📖 Buku Ensiklopedia Ditemukan!',
        clue: 'Membaca mengembangkan pengetahuan, bahasa, dan kemampuan berpikir kritis.',
        valid: ['Akademik & Sains', 'Komunikasi'],
      },
      s1_mic: {
        title: '🎤 Mikrofon Panggung Ditemukan!',
        clue: 'Berbicara, menyanyi, dan mempresentasikan ide melatih komunikasi percaya diri.',
        valid: ['Komunikasi', 'Seni & Kreativitas', 'Kepemimpinan'],
      },
      s1_brush: {
        title: '🎨 Kuas & Palet Seni Ditemukan!',
        clue: 'Menggambar dan melukis mengembangkan ekspresi visual dan kreativitas.',
        valid: ['Seni & Kreativitas'],
      },
    };

    const item = s1Items[targetId];
    if (item) {
      return (
        <CardShell title={item.title} subtitle="Kelompokkan potensi benda ini langsung di lapangan" onClose={onClose}>
          <p className="text-sm text-slate-700 bg-sky-50 border border-sky-200 rounded-xl p-3 mb-3">
            <strong>Clue:</strong> {item.clue}
          </p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['Olahraga', 'Seni & Kreativitas', 'Akademik & Sains', 'Komunikasi', 'Teknologi', 'Kepemimpinan'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  if (item.valid.includes(cat)) {
                    solveAndAdvance(25);
                  } else {
                    audioEngine.playWrong();
                    setFeedback(`Kurang pas dengan ${cat}. Perhatikan clue benda di atas!`);
                  }
                }}
                className="p-2.5 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50 text-xs font-bold text-slate-800 cursor-pointer"
              >
                {cat}
              </button>
            ))}
          </div>
        </CardShell>
      );
    }

    if (targetId === 's1_prof_final') {
      const objectsDone = ['s1_ball', 's1_camera', 's1_book', 's1_mic', 's1_brush'].every((id) =>
        solvedIds.includes(id)
      );
      if (!objectsDone) {
        return (
          <CardShell title="👨‍🏫 Profesor BK" subtitle="Lapangan Basket" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              &ldquo;Detektif! Kumpulkan dan kelompokkan dulu ke-5 ikon benda di sekitar lapangan basket ({solvedIds.length}/5 selesai), lalu kembali padaku untuk menyusun kesimpulan!&rdquo;
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-sky-600 text-white font-bold text-sm cursor-pointer"
            >
              Siap, Lanjutkan Eksplorasi!
            </button>
          </CardShell>
        );
      }

      return (
        <CardShell title="👨‍🏫 Laporan Akhir ke Profesor BK" subtitle="Kesimpulan & Kasus Dimas" onClose={onClose}>
          {step === 0 ? (
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-slate-800">
                1. Bagaimana potensi diri siswa dapat berkembang?
              </p>
              {feedback && <FeedbackBox text={feedback} />}
              {[
                { t: 'Potensi hanya bawaan lahir dan tidak perlu dilatih.', ok: false },
                { t: 'Potensi berkembang lewat minat, latihan, asesmen, pengalaman, dan refleksi.', ok: true },
              ].map((o, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (o.ok) {
                      audioEngine.playCorrect();
                      setFeedback('');
                      setStep(1);
                    } else {
                      audioEngine.playWrong();
                      setFeedback('Potensi justru tumbuh saat kita berlatih dan bereksplorasi!');
                    }
                  }}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-sky-500 text-xs font-semibold cursor-pointer"
                >
                  {o.t}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-800">
                2. Kasus Dimas: &ldquo;Dimas senang membuat video, membantu teman, dan menggambar.&rdquo; Pilih 2 bidang potensinya:
              </p>
              {feedback && <FeedbackBox text={feedback} />}
              <div className="grid grid-cols-2 gap-2">
                {['Seni & Kreativitas', 'Teknologi', 'Sosial', 'Olahraga'].map((c) => {
                  const sel = dimasPicks.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        setDimasPicks((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))
                      }
                      className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        sel ? 'bg-sky-600 border-sky-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  const good = dimasPicks.filter((p) => ['Seni & Kreativitas', 'Teknologi', 'Sosial'].includes(p));
                  if (good.length >= 2) {
                    solveAndAdvance(70, true);
                  } else {
                    audioEngine.playWrong();
                    setFeedback('Pilih minimal 2 bidang yang sesuai hobi Dimas (video, membantu teman, menggambar)!');
                  }
                }}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                Selesaikan Jurus 1!
              </button>
            </div>
          )}
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 2: LABORATORIUM EMOSI ----------------
  if (stageId === 2) {
    const emotionStations: Record<string, { title: string; correctSit: string; wrongSit: string; chain: string }> = {
      s2_zone_happy: {
        title: '😄 Tabung Zona Bahagia',
        correctSit: 'Mendapat kabar baik & berhasil menyelesaikan tugas bersama',
        wrongSit: 'Kehilangan barang kesayangan di sekolah',
        chain: 'Situasi positif → Pikiran bersyukur → Emosi Bahagia → Berbagi semangat',
      },
      s2_zone_sad: {
        title: '😢 Tabung Zona Sedih',
        correctSit: 'Gagal dalam ujian atau kehilangan barang kesayangan',
        wrongSit: 'Mendapat kejutan ulang tahun dari sahabat',
        chain: 'Situasi kecewa → Pikiran kehilangan → Emosi Sedih → Menerima & curhat sehat',
      },
      s2_zone_angry: {
        title: '😠 Tabung Zona Marah',
        correctSit: 'Diejek teman saat mengerjakan tugas kelompok',
        wrongSit: 'Mendengarkan musik santai di taman',
        chain: 'Situasi terganggu → Pikiran merasa tidak adil → Emosi Marah → Tahan & komunikasikan baik',
      },
      s2_zone_anxious: {
        title: '😰 Tabung Zona Takut / Cemas',
        correctSit: 'Merasa gugup sebelum tampil presentasi di depan kelas',
        wrongSit: 'Berhasil meraih juara lomba',
        chain: 'Situasi menantang → Pikiran khawatir → Emosi Cemas → Siapkan diri & tarik napas',
      },
    };

    const st = emotionStations[targetId];
    if (st) {
      return (
        <CardShell title={st.title} subtitle="Sortir bola situasi yang cocok ke tabung lab ini" onClose={onClose}>
          <p className="text-xs text-slate-600 mb-3">
            Rantai emosi: <strong>{st.chain}</strong>
          </p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            {[
              { text: st.wrongSit, ok: false },
              { text: st.correctSit, ok: true },
            ].map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (opt.ok) solveAndAdvance(25);
                  else {
                    audioEngine.playWrong();
                    setFeedback('Situasi itu bukan pemicu emosi untuk tabung zona ini!');
                  }
                }}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-rose-400 text-xs font-bold text-slate-800 cursor-pointer"
              >
                {opt.text}
              </button>
            ))}
          </div>
        </CardShell>
      );
    }

    if (targetId === 's2_zone_calm') {
      const zonesDone = ['s2_zone_happy', 's2_zone_sad', 's2_zone_angry', 's2_zone_anxious'].every((z) =>
        solvedIds.includes(z)
      );
      if (!zonesDone) {
        return (
          <CardShell title="🧘 Sudut STOP Tenang" subtitle="Laboratorium Emosi" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              Selesaikan sortir di ke-4 tabung emosi ({solvedIds.length}/4) terlebih dahulu sebelum melakukan latihan pernapasan STOP di sudut ini!
            </p>
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm cursor-pointer">
              Kembali ke Lab Emosi
            </button>
          </CardShell>
        );
      }

      return (
        <CardShell title="🧘 Misi Calm Down STOP & Keputusan" subtitle="Stop · Take a breath · Observe · Proceed" onClose={onClose}>
          <div className="flex flex-col items-center py-2 mb-3">
            <div
              style={{ transform: `scale(${breathScale})`, transition: 'transform 1700ms ease-in-out' }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-white flex flex-col items-center justify-center shadow-lg border-4 border-white mb-3"
            >
              <Wind className="w-6 h-6" />
              <span className="text-[11px] font-bold">STOP</span>
            </div>
            <p className="text-xs font-bold text-slate-800 mb-2 text-center">{breathText}</p>
            {!breathRunning && !breathDone && (
              <button
                type="button"
                onClick={() => setBreathRunning(true)}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
              >
                Mulai Napas STOP (3 Siklus)
              </button>
            )}
          </div>

          {breathDone && (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <p className="text-xs font-bold text-slate-800">
                Jika teman mengejek hasil tugasmu, respons sehatmu adalah:
              </p>
              {feedback && <FeedbackBox text={feedback} />}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playWrong();
                  setFeedback('Membalas ejekan justru memicu pertengkaran!');
                }}
                className="w-full text-left p-2.5 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Membalas ejekan dengan nada lebih keras
              </button>
              <button
                type="button"
                onClick={() => solveAndAdvance(70, true)}
                className="w-full text-left p-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-xs font-bold text-emerald-900 cursor-pointer"
              >
                Menenangkan diri (STOP), menyampaikan perasaan dengan baik, atau meminta bantuan guru
              </button>
            </div>
          )}
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 3: SUNGAI & JEMBATAN RESILIENSI ----------------
  if (stageId === 3) {
    const bridgeNodes: Record<string, { title: string; issue: string; good: string; bad: string }> = {
      s3_clue_blueprint: {
        title: '📐 Pos Blueprint Rusak',
        issue: 'Jembatan gagal karena dibangun tanpa perencanaan.',
        good: 'Membuat rencana matang & memeriksa kebutuhan sebelum membangun',
        bad: 'Langsung membangun asal cepat selesai',
      },
      s3_clue_material: {
        title: '🪵 Pos Peti Material',
        issue: 'Persediaan kayu kurang saat pengerjaan.',
        good: 'Mengidentifikasi kekurangan dan berani meminta bantuan tim/guru',
        bad: 'Menyalahkan orang lain dan berhenti bekerja',
      },
      s3_clue_strategy: {
        title: '📝 Pos Catatan Strategi',
        issue: 'Cara lama tidak cukup menahan arus sungai.',
        good: 'Mengevaluasi kegagalan lalu mencoba strategi alternatif',
        bad: 'Mengulang cara yang sama persis tanpa perbaikan',
      },
      s3_clue_team: {
        title: '🚩 Pos Bendera Tim',
        issue: 'Tim kehilangan semangat karena merasa terlalu berat.',
        good: 'Membagi tugas jadi langkah kecil & saling menyemangati',
        bad: 'Menyerah dan meninggalkan proyek',
      },
    };

    const node = bridgeNodes[targetId];
    if (node) {
      return (
        <CardShell title={node.title} subtitle="Selesaikan untuk memunculkan bagian Jembatan 3D!" onClose={onClose}>
          <p className="text-xs text-slate-600 mb-3">{node.issue}</p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Cara itu belum membangun ketangguhan. Pilih langkah yang solutif!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              {node.bad}
            </button>
            <button
              type="button"
              onClick={() => {
                const nextCount = Math.min(4, solvedIds.filter((id) => id !== 's3_bridge_cross' && id !== targetId).length + 1);
                onTriggerBridgeBuild?.(nextCount);
                solveAndAdvance(30);
              }}
              className="w-full text-left p-3 rounded-xl border border-amber-300 bg-amber-50 text-xs font-bold text-amber-950 cursor-pointer"
            >
              {node.good}
            </button>
          </div>
        </CardShell>
      );
    }

    if (targetId === 's3_bridge_cross') {
      const ready = ['s3_clue_blueprint', 's3_clue_material', 's3_clue_strategy', 's3_clue_team'].every((id) =>
        solvedIds.includes(id)
      );
      if (!ready) {
        return (
          <CardShell title="🌉 Jembatan Terputus" subtitle="Sungai Resiliensi" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              Kumpulkan dulu ke-4 material dari pos di tepi sungai ({solvedIds.length}/4) agar jembatan tersambung utuh!
            </p>
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-amber-500 text-white font-bold text-sm cursor-pointer">
              Cari Pos Lainnya
            </button>
          </CardShell>
        );
      }

      return (
        <CardShell title="🌉 Jembatan Siap Diseberangi!" subtitle="Ubah Pola Pikir ke Growth Mindset" onClose={onClose}>
          <p className="text-sm font-bold text-slate-800 mb-3">
            Ubah kalimat &ldquo;Aku tidak bisa&rdquo; menjadi Growth Mindset untuk menyeberangi jembatan 3D:
          </p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Tambahkan kata "belum" dan kemauan untuk berlatih!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              &ldquo;Aku memang tidak berbakat di bidang ini.&rdquo;
            </button>
            <button
              type="button"
              onClick={() => {
                onTriggerBridgeBuild?.(5);
                onTriggerCrossing?.();
                solveAndAdvance(70, true);
              }}
              className="w-full text-left p-3 rounded-xl border border-emerald-400 bg-emerald-50 text-xs font-bold text-emerald-950 cursor-pointer"
            >
              &ldquo;Aku belum bisa, tetapi aku dapat belajar, berlatih, dan mencoba strategi lain.&rdquo;
            </button>
          </div>
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 4: LAPANGAN SEPAK BOLA ----------------
  if (stageId === 4) {
    const fieldStations: Record<string, { title: string; prompt: string; good: string; bad: string }> = {
      s4_clock: {
        title: '⏰ Pos Pagi · Gawang Barat',
        prompt: 'Ardi sering terlambat bangun pagi. Kebiasaan apa yang tepat untuk jadwal PAGI?',
        good: 'Bangun teratur, mandi, sarapan bergizi, dan berangkat tepat waktu',
        bad: 'Menekan snooze alarm berkali-kali lalu melewatkan sarapan',
      },
      s4_books: {
        title: '📚 Pos Sore · Tengah Lapangan',
        prompt: 'Tugas Ardi menumpuk karena sering menunda (procrastination). Solusi jadwal SORE?',
        good: 'Istirahat 30 menit sepulang sekolah, lalu kerjakan tugas prioritas sebelum bermain',
        bad: 'Bermain terus sampai malam hingga lupa ada PR',
      },
      s4_bag: {
        title: '🎒 Pos Malam · Gawang Timur',
        prompt: 'Ardi sering lupa membawa buku pelajaran. Kapan sebaiknya menyiapkan tas?',
        good: 'Menyiapkan buku & seragam di malam hari sebelum tidur tepat waktu',
        bad: 'Menyiapkan tas terburu-buru saat pagi hari',
      },
      s4_gadget: {
        title: '📱 Pos Kendali Gadget · Lintasan Lari',
        prompt: 'Teman mengajak main game online tepat di jam belajar malam.',
        good: 'Menolak dengan sopan, selesaikan belajar dulu, baru jadwalkan main di waktu luang',
        bad: 'Langsung main sampai tengah malam dan mengorbankan jam tidur',
      },
    };

    const fs = fieldStations[targetId];
    if (fs) {
      return (
        <CardShell title={fs.title} subtitle="Pos Disiplin Lapangan Sepak Bola" onClose={onClose}>
          <p className="text-sm font-bold text-slate-800 mb-3">{fs.prompt}</p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Itu bisa membuat jadwal berantakan lagi. Pilih kebiasaan positif!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              {fs.bad}
            </button>
            <button
              type="button"
              onClick={() => solveAndAdvance(25)}
              className="w-full text-left p-3 rounded-xl border border-indigo-300 bg-indigo-50 text-xs font-bold text-indigo-950 cursor-pointer"
            >
              {fs.good}
            </button>
          </div>
        </CardShell>
      );
    }

    if (targetId === 's4_calendar') {
      const preDone = ['s4_clock', 's4_books', 's4_bag', 's4_gadget'].every((id) => solvedIds.includes(id));
      if (!preDone) {
        return (
          <CardShell title="📅 Pos Tracker 7 Hari" subtitle="Papan Skor Utara" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              Selesaikan dulu 4 pos latihan di sekeliling lapangan bola ({solvedIds.length}/4) sebelum mengisi Habit Tracker 7 hari!
            </p>
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm cursor-pointer">
              Lanjut Keliling Lapangan
            </button>
          </CardShell>
        );
      }

      return (
        <CardShell title="📅 Simulasi Habit Tracker 7 Hari" subtitle="Bangun streak kebiasaan baik!" onClose={onClose}>
          <p className="text-xs text-slate-600 mb-3">
            Centang seluruh 7 hari latihan konsisten (menyiapkan tas malam &amp; belajar rutin):
          </p>
          <div className="grid grid-cols-7 gap-1.5 mb-4">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const ok = daysChecked.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    audioEngine.playPuzzle();
                    setDaysChecked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));
                  }}
                  className={`py-2.5 rounded-xl border font-bold text-xs cursor-pointer ${
                    ok ? 'bg-emerald-500 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  H{d} {ok ? '✓' : ''}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={daysChecked.length < 7}
            onClick={() => solveAndAdvance(70, true)}
            className={`w-full py-3 rounded-xl font-bold text-sm ${
              daysChecked.length === 7
                ? 'bg-emerald-600 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Selesaikan Jurus Konsistensi ({daysChecked.length}/7)
          </button>
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 5: TAMAN KONEKSI ----------------
  if (stageId === 5) {
    const npcDialogues: Record<string, { name: string; story: string; good: string; bad: string }> = {
      s5_npc_rina: {
        name: '💬 Rina (Siswa)',
        story: '"Aku sedih karena teman-temanku pergi ke kantin tanpa mengajakku..."',
        good: '"Kamu pasti merasa sedih. Aku mau mendengarkan, apa yang terjadi sebelumnya?"',
        bad: '"Sudahlah, jangan terlalu sensitif begitu."',
      },
      s5_npc_bagas: {
        name: '💬 Bagas (Teman)',
        story: '"Tadi kami buru-buru ke kantin dan mengira Rina masih di ruang guru!"',
        good: '"Terima kasih sudah menjelaskan. Yuk kita klarifikasi baik-baik dengan Rina."',
        bad: '"Alasan saja kamu pasti sengaja melupakan teman."',
      },
      s5_npc_tari: {
        name: '💬 Tari (Ketua Kelompok)',
        story: '"Di chat grup ada pesan singkat \'Terserah deh\', aku bingung itu marah atau setuju."',
        good: '"Tanya langsung secara pribadi dengan sopan sebelum menyimpulkan ya!"',
        bad: '"Sebarkan saja tangkapan layarnya ke grup lain."',
      },
    };

    const npc = npcDialogues[targetId];
    if (npc) {
      return (
        <CardShell title={npc.name} subtitle="Taman Koneksi · Dialog Empati" onClose={onClose}>
          <p className="text-sm font-semibold text-slate-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-3">
            {npc.story}
          </p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Respons itu bisa menurunkan rasa percaya. Pilih kalimat yang lebih empatik!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              {npc.bad}
            </button>
            <button
              type="button"
              onClick={() => solveAndAdvance(30)}
              className="w-full text-left p-3 rounded-xl border border-emerald-400 bg-emerald-50 text-xs font-bold text-emerald-950 cursor-pointer"
            >
              {npc.good}
            </button>
          </div>
        </CardShell>
      );
    }

    if (targetId === 's5_fountain') {
      const npcsDone = ['s5_npc_rina', 's5_npc_bagas', 's5_npc_tari'].every((id) => solvedIds.includes(id));
      if (!npcsDone) {
        return (
          <CardShell title="⛲ Air Mancur Klarifikasi" subtitle="Taman Koneksi" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              Temui dan dengarkan dulu Rina, Bagas, serta Tari di sekitar taman ({solvedIds.length}/3 selesai)!
            </p>
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer">
              Kembali ke Taman
            </button>
          </CardShell>
        );
      }

      return (
        <CardShell title="⛲ Resolusi 3 Langkah Empati" subtitle="Selesaikan Kasus Kesalahpahaman" onClose={onClose}>
          <p className="text-sm font-bold text-slate-800 mb-3">
            Urutan penyelesaian kesalahpahaman yang sehat adalah:
          </p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Kita harus mendengarkan terlebih dahulu sebelum menyimpulkan!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              Menuduh → Menyebarkan chat → Menghindar
            </button>
            <button
              type="button"
              onClick={() => solveAndAdvance(70, true)}
              className="w-full text-left p-3 rounded-xl border border-emerald-400 bg-emerald-50 text-xs font-bold text-emerald-950 cursor-pointer"
            >
              1. Mendengarkan aktif → 2. Memahami perasaan → 3. Klarifikasi &amp; mencari solusi bersama
            </button>
          </div>
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 6: OBSERVATORIUM KOLABORASI ----------------
  if (stageId === 6) {
    const memberRoles: Record<string, { title: string; role: string }> = {
      s6_npc_gurubk: {
        title: '👩‍🏫 Ibu Sari (Guru BK)',
        role: 'Membantu memahami kebutuhan siswa, memetakan potensi, memberi layanan konseling & menjaga kerahasiaan.',
      },
      s6_npc_gurumapel: {
        title: '👨‍🏫 Pak Budi (Guru Mapel)',
        role: 'Memberikan dukungan pembelajaran, mengidentifikasi kesulitan akademik, & menyesuaikan strategi belajar.',
      },
      s6_npc_walikelas: {
        title: '👩‍💼 Bu Lina (Wali Kelas)',
        role: 'Membantu koordinasi kelas dan memantau perkembangan siswa bersama pihak terkait.',
      },
      s6_npc_ortu: {
        title: '👪 Orang Tua Murid',
        role: 'Mendukung rutinitas positif dan memberi pendampingan hangat di rumah.',
      },
    };

    const mem = memberRoles[targetId];
    if (mem) {
      return (
        <CardShell title={mem.title} subtitle="Observatorium Kolaborasi" onClose={onClose}>
          <p className="text-sm text-slate-800 bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4">
            <strong>Peran Utama:</strong> {mem.role}
          </p>
          <button
            type="button"
            onClick={() => solveAndAdvance(20)}
            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm cursor-pointer"
          >
            Catat Peran ke Jaringan Tim (+20 XP)
          </button>
        </CardShell>
      );
    }

    if (targetId === 's6_hub') {
      const membersDone = ['s6_npc_gurubk', 's6_npc_gurumapel', 's6_npc_walikelas', 's6_npc_ortu'].every((id) =>
        solvedIds.includes(id)
      );
      if (!membersDone) {
        return (
          <CardShell title="🌐 Meja Jaringan Tim" subtitle="Observatorium Kolaborasi" onClose={onClose}>
            <p className="text-sm text-slate-700 mb-3">
              Temui dulu keempat pihak pendukung di sekeliling observatorium ({solvedIds.length}/4) agar kamu tahu peran masing-masing!
            </p>
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-bold text-sm cursor-pointer">
              Temui Tim Lainnya
            </button>
          </CardShell>
        );
      }

      const hubCases = [
        { title: 'Kasus 1: Kesulitan Belajar Matematika', need: ['Siswa', 'Guru BK', 'Guru Mapel', 'Orang Tua'] },
        { title: 'Kasus 2: Masalah Pertemanan di Kelas', need: ['Siswa', 'Guru BK', 'Wali Kelas', 'Teman'] },
        { title: 'Kasus 3: Persiapan Lomba Potensi Siswa', need: ['Siswa', 'Guru BK', 'Guru Mapel', 'Orang Tua'] },
      ];
      const cur = hubCases[caseIdx];
      const readyNext = cur.need.every((r) => connected.includes(r));

      return (
        <CardShell title="🌐 Hubungkan Jaringan Tim Relevan" subtitle={cur.title} onClose={onClose}>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {['Siswa', 'Guru BK', 'Guru Mapel', 'Wali Kelas', 'Orang Tua', 'Teman'].map((role) => {
              const active = connected.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    if (active) {
                      setConnected((p) => p.filter((x) => x !== role));
                    } else if (cur.need.includes(role)) {
                      audioEngine.playPuzzle();
                      setConnected((p) => [...p, role]);
                      setFeedback('');
                    } else {
                      audioEngine.playWrong();
                      setFeedback(`${role} bukan prioritas utama untuk kasus ini agar kolaborasi tepat sasaran.`);
                    }
                  }}
                  className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    active ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  {role} {active ? '✓' : ''}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={!readyNext}
            onClick={() => {
              if (caseIdx + 1 < hubCases.length) {
                audioEngine.playCorrect();
                setCaseIdx(caseIdx + 1);
                setConnected([]);
              } else {
                solveAndAdvance(70, true);
              }
            }}
            className={`w-full py-3 rounded-xl font-bold text-sm ${
              readyNext ? 'bg-purple-600 text-white cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {caseIdx + 1 < hubCases.length ? 'Lanjut Kasus Berikutnya' : 'Selesaikan Misi Kolaborasi!'}
          </button>
        </CardShell>
      );
    }
  }

  // ---------------- STAGE 7: RUANG KELAS 3D ----------------
  if (stageId === 7) {
    const classIssues: Record<string, { title: string; problem: string; good: string; bad: string }> = {
      s7_desk: {
        title: '🪑 Meja Melintang di Lorong',
        problem: 'Meja menghalangi jalur berjalan siswa dan berisiko membuat teman tersandung.',
        good: 'Geser dan rapikan meja sejajar barisan agar jalur berjalan lega',
        bad: 'Biarkan saja karena bukan mejaku',
      },
      s7_trash: {
        title: '🗑️ Sampah Berserakan',
        problem: 'Sampah mengganggu kebersihan dan kenyamanan belajar.',
        good: 'Kumpulkan dan buang ke tempat sampah sesuai jenisnya',
        bad: 'Sembunyikan ke bawah laci meja',
      },
      s7_chair: {
        title: '⚠️ Kursi Patah di Belakang',
        problem: 'Kursi rusak berbahaya jika diduduki siswa lain.',
        good: 'Beri tanda rusak, sisihkan ke zona aman, dan laporkan ke pihak sekolah',
        bad: 'Biarkan tetap di baris tempat duduk',
      },
      s7_cable: {
        title: '⚡ Kabel Proyektor Terkelupas!',
        problem: 'Bahaya sengatan listrik dan tersandung kabel di lantai!',
        good: 'Jangan sentuh kabel! Tandai area agar aman dan laporkan segera kepada guru',
        bad: 'Tarik dan sambung kabelnya sendiri dengan tangan kosong',
      },
      s7_books: {
        title: '📚 Buku & Alat Belajar Berantakan',
        problem: 'Buku berserakan membuat kelas tampak kacau dan sulit mencari materi.',
        good: 'Susun rapi kembali ke rak buku kelas',
        bad: 'Tumpuk saja di lantai pojok',
      },
    };

    const ci = classIssues[targetId];
    if (ci) {
      const remainingBeforeThis = ['s7_desk', 's7_trash', 's7_chair', 's7_cable', 's7_books'].filter(
        (id) => id !== targetId && !solvedIds.includes(id)
      );
      const isFinalItem = remainingBeforeThis.length === 0;

      return (
        <CardShell title={ci.title} subtitle="Ruang Kelas 3D · Misi Menata Situasi" onClose={onClose}>
          <p className="text-xs text-slate-600 mb-3">{ci.problem}</p>
          {feedback && <FeedbackBox text={feedback} />}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playWrong();
                setFeedback('Tindakan itu kurang aman atau tidak menyelesaikan masalah kelas!');
              }}
              className="w-full text-left p-3 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              {ci.bad}
            </button>
            <button
              type="button"
              onClick={() => {
                if (isFinalItem) {
                  onTriggerClassroomClean?.();
                  solveAndAdvance(40, true);
                } else {
                  solveAndAdvance(25);
                }
              }}
              className="w-full text-left p-3 rounded-xl border border-teal-400 bg-teal-50 text-xs font-bold text-teal-950 cursor-pointer"
            >
              {ci.good}
            </button>
          </div>
        </CardShell>
      );
    }
  }

  return null;
};

const CardShell: React.FC<{
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, onClose, children }) => (
  <div className="fixed inset-0 z-30 bg-slate-950/60 flex items-end sm:items-center justify-center p-3 md:p-6">
    <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-amber-300 overflow-hidden animate-pop-in">
      <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-amber-300 font-semibold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{subtitle}</span>
          </div>
          <h3 className="font-display font-bold text-base md:text-lg leading-tight">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

const FeedbackBox: React.FC<{ text: string }> = ({ text }) => (
  <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-center gap-2">
    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
    <span>{text}</span>
  </div>
);

import React, { useState } from 'react';
import { CheckCircle2, Network } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface Stage6MiniGameProps {
  npcsTalked: string[];
  onAddXp: (amount: number) => void;
  onComplete: (bonusScore: number) => void;
  onClose: () => void;
}

const CASES = [
  {
    id: 1,
    title: 'Kasus 1: Kesulitan Belajar Matematika',
    need: 'Siswa kesulitan memahami materi dan sering lupa mengerjakan latihan di rumah.',
    relevantRoles: ['Siswa', 'Guru Mapel', 'Guru BK', 'Orang Tua'],
    rolesMap: {
      Siswa: 'Menyampaikan kesulitan belajar dan berlatih rutin',
      'Guru Mapel': 'Menyesuaikan strategi pembelajaran & remedial',
      'Guru BK': 'Membantu strategi belajar & motivasi diri',
      'Orang Tua': 'Mendukung rutinitas belajar nyaman di rumah',
    } as Record<string, string>,
  },
  {
    id: 2,
    title: 'Kasus 2: Masalah Pertemanan & Komunikasi',
    need: 'Siswa canggung di kelas baru dan mengalami konflik kecil dengan teman sebangku.',
    relevantRoles: ['Siswa', 'Guru BK', 'Wali Kelas', 'Teman'],
    rolesMap: {
      Siswa: 'Menyampaikan perasaan & berlatih komunikasi empatik',
      'Guru BK': 'Memberikan layanan mediasi & bimbingan sosial',
      'Wali Kelas': 'Memantau dinamika kelas & suasana nyaman',
      Teman: 'Saling mendengarkan dan membangun pertemanan sehat',
    } as Record<string, string>,
  },
  {
    id: 3,
    title: 'Kasus 3: Pengembangan Potensi Lomba Karya',
    need: 'Siswa berbakat desain & presentasi ingin mengikuti lomba karya ilmiah remaja.',
    relevantRoles: ['Siswa', 'Guru Mapel', 'Guru BK', 'Orang Tua'],
    rolesMap: {
      Siswa: 'Aktif berlatih dan menyusun karya',
      'Guru Mapel': 'Membimbing substansi karya lomba',
      'Guru BK': 'Memetakan potensi minat-bakat & kepercayaan diri',
      'Orang Tua': 'Memberi izin dan dukungan moral',
    } as Record<string, string>,
  },
];

const ALL_STAKEHOLDERS = ['Siswa', 'Guru BK', 'Guru Mapel', 'Wali Kelas', 'Orang Tua', 'Teman'];

export const Stage6MiniGame: React.FC<Stage6MiniGameProps> = ({
  npcsTalked,
  onAddXp,
  onComplete,
  onClose,
}) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [connected, setConnected] = useState<string[]>([]);
  const [assignedRoles, setAssignedRoles] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState('Hubungkan hanya pihak yang relevan dengan kasus ini menggunakan Network Connector!');

  const currentCase = CASES[caseIdx];

  const toggleConnect = (member: string) => {
    if (connected.includes(member)) {
      setConnected((prev) => prev.filter((m) => m !== member));
      return;
    }
    if (currentCase.relevantRoles.includes(member)) {
      audioEngine.playPuzzle();
      onAddXp(15);
      setConnected((prev) => [...prev, member]);
      setFeedback(`Terhubung! ${member} relevan untuk membantu ${currentCase.title}.`);
    } else {
      audioEngine.playWrong();
      setFeedback(`Untuk kasus ini, keterlibatan ${member} bukan prioritas utama agar komunikasi & kerahasiaan tetap terjaga.`);
    }
  };

  const toggleRoleConfirm = (member: string) => {
    audioEngine.playCorrect();
    onAddXp(15);
    setAssignedRoles((prev) => ({ ...prev, [member]: true }));
  };

  const allConnected = currentCase.relevantRoles.every((r) => connected.includes(r));
  const allRolesAssigned = currentCase.relevantRoles.every((r) => assignedRoles[r]);

  const handleNextCase = () => {
    if (caseIdx + 1 < CASES.length) {
      audioEngine.playPuzzle();
      setCaseIdx(caseIdx + 1);
      setConnected([]);
      setAssignedRoles({});
      setFeedback('Lanjut ke kasus berikutnya! Perhatikan kebutuhan uniknya.');
    } else {
      audioEngine.playVictory();
      onAddXp(50);
      onComplete(90);
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-purple-100 overflow-hidden flex flex-col max-h-[92vh] animate-pop-in">
        <div className="bg-purple-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-purple-100 font-semibold">
              Stage 6 · Laboratorium Kolaborasi · Tim Ditemui: {npcsTalked.length}/4
            </div>
            <h2 className="font-display font-bold text-xl">Connect The Team Network</h2>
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
          <div className="bg-purple-50 border border-purple-200 rounded-2xl px-4 py-3 text-sm text-purple-950 flex items-start gap-2.5">
            <Network className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
            <span>{feedback}</span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-purple-700">
              {caseIdx + 1} / {CASES.length} · Jaringan Pendukung
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900">{currentCase.title}</h3>
            <p className="text-sm text-slate-700 mt-1">{currentCase.need}</p>
          </div>

          {/* Interactive Visual Network Board with SVG Connectors */}
          <div className="relative bg-slate-900 rounded-2xl p-5 text-white overflow-hidden">
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 220" preserveAspectRatio="none">
              {connected.map((m) => {
                const idx = ALL_STAKEHOLDERS.indexOf(m);
                const targetX = 80 + idx * 88;
                return (
                  <line
                    key={m}
                    x1="300"
                    y1="44"
                    x2={targetX}
                    y2="168"
                    stroke="#A78BFA"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>

            <div className="relative z-10 flex justify-center mb-10">
              <div className="px-5 py-2.5 rounded-xl bg-purple-600 border-2 border-purple-300 font-display font-bold text-sm shadow-lg">
                Pusat Kasus {caseIdx + 1} ({connected.length}/{currentCase.relevantRoles.length} Terhubung)
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ALL_STAKEHOLDERS.map((m) => {
                const isConn = connected.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleConnect(m)}
                    className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                      isConn
                        ? 'bg-emerald-500 border-emerald-300 text-white shadow-md scale-105'
                        : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-purple-400'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Assignment */}
          {allConnected && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-600 uppercase">
                Tetapkan Peran Setiap Anggota Tim Terhubung:
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {currentCase.relevantRoles.map((role) => {
                  const confirmed = assignedRoles[role];
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={confirmed}
                      onClick={() => toggleRoleConfirm(role)}
                      className={`p-3.5 rounded-xl border-2 text-left flex items-start justify-between gap-2 cursor-pointer ${
                        confirmed
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                          : 'bg-white border-purple-200 hover:border-purple-400'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{role}</div>
                        <div className="text-xs text-slate-600 mt-0.5">{currentCase.rolesMap[role]}</div>
                      </div>
                      {confirmed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="text-xs font-bold text-purple-600 shrink-0">Tetapkan</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allConnected || !allRolesAssigned}
              onClick={handleNextCase}
              className={`px-6 py-3 rounded-xl font-display font-bold text-sm ${
                allConnected && allRolesAssigned
                  ? 'bg-orange-500 hover:bg-orange-600 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {caseIdx + 1 < CASES.length ? 'Lanjut ke Kasus Berikutnya' : 'Selesaikan Misi Kolaborasi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

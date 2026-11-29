import React from 'react';
import { Award, CheckCircle2, FileText, Home, RotateCcw, Star, Trophy } from 'lucide-react';
import { STAGE_ORDER, STAGES_DATA, getDifficultyLabel } from '../../data/stagesData';
import { GameState } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface FinalReportScreenProps {
  state: GameState;
  onViewCertificate: () => void;
  onReplayMissions: () => void;
  onBackHQ: () => void;
  onRequestReset: () => void;
}

export const FinalReportScreen: React.FC<FinalReportScreenProps> = ({
  state,
  onViewCertificate,
  onReplayMissions,
  onBackHQ,
  onRequestReset,
}) => {
  const completedCount = STAGE_ORDER.filter((id) => state.stages[id].completed).length;
  const totalStars = STAGE_ORDER.reduce((acc, id) => acc + state.stages[id].stars, 0);
  const completionPct = Math.round((completedCount / 7) * 100);

  const bestStageId = STAGE_ORDER.reduce((best, id) =>
    state.stages[id].bestScore > state.stages[best].bestScore ? id : best
  , 1 as const);

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/88 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-amber-200 p-6 md:p-8 my-auto animate-pop-in">
        <div className="text-center border-b border-slate-200 pb-6 mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mb-3 shadow-inner">
            <Trophy className="w-9 h-9" />
          </div>
          <p className="text-xs font-bold text-sky-700 tracking-wider uppercase mb-1">
            Grand Detective Report
          </p>
          <h1 className="font-display text-2xl md:text-4xl font-extrabold text-slate-900">
            {completedCount === 7
              ? 'SELAMAT! KAMU TELAH MENJADI MASTER DETECTIVE 7 JURUS BK HEBAT!'
              : 'LAPORAN PROGRES DETECTIVE BK'}
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            {state.profile?.name || 'Detektif'} · Kelas {state.profile?.grade || 'VII'} ·{' '}
            {getDifficultyLabel(state.profile?.difficulty || 'easy')}
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4">
            <div className="text-xs font-medium text-sky-700">Total XP</div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 mt-1">{state.xp} XP</div>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
            <div className="text-xs font-medium text-amber-700">Total Bintang</div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 mt-1 flex items-center gap-1.5">
              <span>{totalStars} / 21</span>
              <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
            </div>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
            <div className="text-xs font-medium text-emerald-700">Kasus Selesai</div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 mt-1">
              {completedCount} / 7 ({completionPct}%)
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4">
            <div className="text-xs font-medium text-purple-700">Clue Terkumpul</div>
            <div className="font-mono-num text-2xl font-bold text-slate-900 mt-1">
              {state.unlockedClues.length} Clue
            </div>
          </div>
        </div>

        {/* 7 Jurus Breakdown */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/70">
            <h3 className="font-display font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              <span>Rekap 7 Jurus BK Hebat</span>
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto custom-scroll pr-1">
              {STAGE_ORDER.map((id) => {
                const def = STAGES_DATA[id];
                const prog = state.stages[id];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          prog.completed ? 'text-emerald-500' : 'text-slate-300'
                        }`}
                      />
                      <div className="truncate">
                        <div className="font-bold text-slate-800 truncate">{def.jurus}</div>
                        <div className="text-slate-500 truncate">{def.badgeName}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="font-mono-num font-semibold text-slate-700">
                        {prog.bestScore} XP
                      </span>
                      <span className="font-mono-num text-amber-600 font-bold">
                        {prog.stars}★
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/70">
            <div>
              <h3 className="font-display font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                <span>Jurus Paling Dikuasai &amp; Badge</span>
              </h3>
              <div className="bg-white border border-amber-200 rounded-xl p-3 mb-3">
                <div className="text-xs text-amber-700 font-semibold">Jurus Unggulanmu</div>
                <div className="font-display font-bold text-slate-900 text-base">
                  {STAGES_DATA[bestStageId].jurus}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Skor Terbaik: {state.stages[bestStageId].bestScore} XP · Badge:{' '}
                  {STAGES_DATA[bestStageId].badgeName}
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Badge Aktif ({state.badges.length}/8): </span>
                {state.badges.length > 0 ? state.badges.join(' · ') : 'Belum ada badge'}
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-500 bg-white border border-slate-200 rounded-xl p-3">
              Catatan Refleksi Pribadi tersimpan aman secara lokal di perangkatmu dan hanya dapat dilihat olehmu.
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playBadge();
                onViewCertificate();
              }}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm shadow-md cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Lihat Sertifikat</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onReplayMissions();
              }}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi Misi (Peta)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onBackHQ();
              }}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Markas</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onRequestReset();
            }}
            className="px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
          >
            Reset Game
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, Award, Printer, ShieldCheck, Star } from 'lucide-react';
import { STAGE_ORDER, getDifficultyLabel } from '../../data/stagesData';
import { GameState } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface CertificateScreenProps {
  state: GameState;
  onBack: () => void;
}

export const CertificateScreen: React.FC<CertificateScreenProps> = ({ state, onBack }) => {
  const completedCount = STAGE_ORDER.filter((id) => state.stages[id].completed).length;
  const totalStars = STAGE_ORDER.reduce((acc, id) => acc + state.stages[id].stars, 0);
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-30 bg-slate-900/92 flex flex-col items-center justify-center p-4 overflow-y-auto">
      <div className="no-print w-full max-w-4xl flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-900 text-sm font-semibold shadow cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Rapor</span>
        </button>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            window.print();
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Printable Certificate */}
      <div className="print-area w-full max-w-4xl bg-white rounded-3xl p-4 md:p-6 shadow-2xl">
        <div className="border-8 border-double border-amber-400 rounded-2xl p-6 md:p-10 bg-gradient-to-br from-sky-50 via-white to-amber-50 relative overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-amber-200 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-900 text-amber-400 flex items-center justify-center shadow">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <div className="font-display font-extrabold text-sky-950 text-base">
                  AKADEMI BK HEBAT
                </div>
                <div className="text-xs text-slate-600">
                  Media Pembelajaran Interaktif Bimbingan &amp; Konseling
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold text-amber-700">Gelar Penghargaan</div>
              <div className="font-display font-bold text-slate-900 text-sm">
                {completedCount === 7 ? 'MASTER DETECTIVE' : 'DETECTIVE BK MUDA'}
              </div>
            </div>
          </div>

          <div className="text-center py-4">
            <p className="text-xs font-bold tracking-widest text-sky-700 uppercase mb-2">
              Sertifikat Penghargaan Digital
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              SERTIFIKAT MASTER DETECTIVE
            </h1>
            <p className="text-sm text-slate-600 mb-2">Diberikan dengan bangga kepada:</p>
            <div className="font-display text-3xl md:text-4xl font-extrabold text-sky-700 border-b-2 border-amber-300 inline-block px-8 pb-2 mb-4">
              {state.profile?.name || 'Detektif Hebat'}
            </div>

            <p className="text-sm md:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed mb-6">
              Atas keberhasilan menyelidiki kasus, mempraktikkan keterampilan pengembangan diri, dan menyelesaikan{' '}
              <span className="font-bold text-slate-900">
                DETECTIVE BK — MISI 7 JURUS BK HEBAT
              </span>{' '}
              ({completedCount}/7 Misi Selesai).
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-700 mb-8">
              <div>
                <span className="text-slate-500">Jenjang:</span>{' '}
                <span className="font-bold">Kelas {state.profile?.grade || 'VII'}</span>
              </div>
              <div>·</div>
              <div>
                <span className="text-slate-500">Mode:</span>{' '}
                <span className="font-bold">{getDifficultyLabel(state.profile?.difficulty || 'easy')}</span>
              </div>
              <div>·</div>
              <div className="font-mono-num">
                <span className="text-slate-500">Total Skor:</span>{' '}
                <span className="font-bold text-sky-700">{state.xp} XP</span>
              </div>
              <div>·</div>
              <div className="font-mono-num inline-flex items-center gap-1">
                <span className="font-bold text-amber-600">{totalStars} / 21</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between border-t-2 border-amber-200 pt-5">
            <div className="text-xs text-slate-600">
              <div>Diterbitkan pada {dateStr}</div>
              <div className="font-semibold text-slate-800 mt-0.5">
                Program Bimbingan &amp; Konseling SMP
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg border-4 border-amber-100 mb-1">
                <Award className="w-8 h-8" />
              </div>
              <div className="text-xs font-bold text-slate-800">Profesor BK</div>
              <div className="text-[11px] text-slate-500">Mentor Akademi BK Hebat</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

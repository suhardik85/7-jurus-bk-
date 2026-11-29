import React from 'react';
import { BookOpen, Compass, Play, Settings } from 'lucide-react';
import { audioEngine } from '../../utils/audio';

interface SplashScreenProps {
  hasSavedProfile: boolean;
  onStart: () => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  hasSavedProfile,
  onStart,
  onOpenGuide,
  onOpenSettings,
}) => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10">
      {/* Top subtle emblem */}
      <div className="flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-2.5 bg-slate-900/88 text-white px-4 py-2 rounded-xl border border-white/15 shadow-lg">
          <Compass className="w-5 h-5 text-amber-400" />
          <span className="font-display font-bold text-sm tracking-wide whitespace-nowrap">
            Akademi BK Hebat
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onOpenSettings();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-800 text-sm font-semibold shadow-md border border-slate-200 transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4 text-sky-600" />
          <span>Pengaturan</span>
        </button>
      </div>

      {/* Hero Title + CTA aligned cleanly without blocking 3D Academy center */}
      <div className="max-w-xl mx-auto w-full text-center pointer-events-auto bg-white/94 border border-sky-100 rounded-2xl p-6 md:p-8 shadow-2xl animate-pop-in">
        <p className="text-xs font-semibold text-sky-700 tracking-wide mb-2">
          Media Pembelajaran Interaktif · Petualangan 3D Bimbingan &amp; Konseling
        </p>

        <div className="relative overflow-hidden inline-block mb-2">
          <h1 className="font-display text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            DETECTIVE BK
          </h1>
          <div className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-amber-200/60 to-transparent animate-sweep" />
        </div>

        <h2 className="font-display text-lg md:text-xl font-bold text-sky-600 mb-3">
          Misi 7 Jurus BK Hebat
        </h2>

        <p className="text-sm md:text-base text-slate-600 mb-6 leading-relaxed">
          &ldquo;Selidiki Kasusnya, Temukan Potensimu, Kuasai 7 Jurus Menjadi Pribadi Hebat!&rdquo;
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              audioEngine.startMusic();
              onStart();
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-display font-bold text-base shadow-lg transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{hasSavedProfile ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onOpenGuide();
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-sm border border-sky-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>Petunjuk Game</span>
          </button>
        </div>
      </div>

      <div className="text-center text-xs font-medium text-slate-700 bg-white/85 mx-auto px-4 py-1.5 rounded-lg border border-slate-200">
        Kendalikan karakter detektif 3D langsung dengan WASD, panah, klik lantai, atau joystick sentuh.
      </div>
    </div>
  );
};

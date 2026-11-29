import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Home,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { STAGE_ORDER, STAGES_DATA, getGradeAdaptationNote } from '../../data/stagesData';
import { AudioSettings, GameState, StageDefinition, StageId } from '../../types/game';
import { audioEngine } from '../../utils/audio';

export const BriefingModal: React.FC<{
  stage: StageDefinition;
  grade: 'VII' | 'VIII' | 'XI';
  onStart: () => void;
  onCancel: () => void;
}> = ({ stage, grade, onStart, onCancel }) => (
  <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
    <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-sky-100 p-6 md:p-7 animate-pop-in">
      <div className="text-xs font-bold text-sky-700 mb-1">
        Briefing Profesor BK · {stage.locationName}
      </div>
      <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-1">
        {stage.jurus}: {stage.caseTitle}
      </h2>
      <p className="text-xs text-slate-500 mb-4">{getGradeAdaptationNote(grade)}</p>

      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 mb-4">
        <div className="text-xs font-bold text-sky-800 mb-1">Pesan Profesor BK:</div>
        <p className="text-sm text-slate-800 italic leading-relaxed">
          &ldquo;{stage.briefingQuote}&rdquo;
        </p>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-5 space-y-1.5">
        <div className="text-xs font-bold text-slate-700">Cara Bermain di Lokasi 3D:</div>
        <p className="text-xs text-slate-600">
          1. Gerakkan detektifmu dengan <strong>WASD / Panah / Klik Lantai / Joystick</strong>.
        </p>
        <p className="text-xs text-slate-600">
          2. Dekati objek/NPC berkilau lalu tekan <strong>E</strong> atau klik langsung untuk mengumpulkan clue.
        </p>
        <p className="text-xs text-slate-600">
          3. Selesaikan tantangan mini-game <strong>{stage.miniGameTitle}</strong> dan refleksi!
        </p>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onCancel();
          }}
          className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onStart();
          }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm shadow-md cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Mulai Investigasi 3D</span>
        </button>
      </div>
    </div>
  </div>
);

export const HintModal: React.FC<{
  stage: StageDefinition;
  maxHints: number;
  onClose: () => void;
}> = ({ stage, maxHints, onClose }) => {
  const [revealed, setRevealed] = useState(1);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-amber-200 p-6 animate-pop-in">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <h3 className="font-display font-bold text-lg text-slate-900">Petunjuk Detektif</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 mb-4">
          {stage.hints.slice(0, revealed).map((h, i) => (
            <div key={i} className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-slate-800">
              <span className="font-bold text-amber-700">Hint {i + 1}: </span>
              {h}
            </div>
          ))}
        </div>

        {revealed < Math.min(stage.hints.length, maxHints) ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              setRevealed((r) => r + 1);
            }}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm cursor-pointer"
          >
            Buka Hint Berikutnya ({revealed}/{Math.min(stage.hints.length, maxHints)})
          </button>
        ) : (
          <p className="text-xs text-center text-slate-500">
            Semua hint untuk tingkat kesulitan ini sudah ditampilkan.
          </p>
        )}
      </div>
    </div>
  );
};

export const PauseModal: React.FC<{
  onResume: () => void;
  onRestartStage: () => void;
  onOpenSettings: () => void;
  onExitToHQ: () => void;
}> = ({ onResume, onRestartStage, onOpenSettings, onExitToHQ }) => (
  <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
    <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center animate-pop-in">
      <h3 className="font-display font-bold text-2xl text-slate-900 mb-1">Game Dijeda</h3>
      <p className="text-xs text-slate-500 mb-5">Progresmu tetap tersimpan otomatis.</p>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onResume();
          }}
          className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm cursor-pointer"
        >
          Lanjutkan Bermain
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onRestartStage();
          }}
          className="w-full py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ulangi Stage Ini</span>
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onOpenSettings();
          }}
          className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm cursor-pointer"
        >
          Pengaturan Audio
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onExitToHQ();
          }}
          className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>Kembali ke Markas</span>
        </button>
      </div>
    </div>
  </div>
);

export const SettingsModal: React.FC<{
  audio: AudioSettings;
  hasProfile: boolean;
  onUpdateAudio: (next: AudioSettings) => void;
  onRequestReset: () => void;
  onClose: () => void;
}> = ({ audio, hasProfile, onUpdateAudio, onRequestReset, onClose }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 animate-pop-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-xl text-slate-900">Pengaturan Game</h3>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5">
              {audio.musicEnabled ? (
                <Volume2 className="w-5 h-5 text-sky-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-800">Musik Latar</div>
                <div className="text-xs text-slate-500">Melodi petualangan akademi</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onUpdateAudio({ ...audio, musicEnabled: !audio.musicEnabled });
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                audio.musicEnabled ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {audio.musicEnabled ? 'Aktif' : 'Mati'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-sm font-bold text-slate-800">Efek Suara (SFX)</div>
                <div className="text-xs text-slate-500">Klik, clue, badge, dan langkah kaki</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpdateAudio({ ...audio, sfxEnabled: !audio.sfxEnabled });
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                audio.sfxEnabled ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {audio.sfxEnabled ? 'Aktif' : 'Mati'}
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-2">
              <span>Volume Audio</span>
              <span className="font-mono-num text-sky-700">{Math.round(audio.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio.volume * 100)}
              onChange={(e) => onUpdateAudio({ ...audio, volume: Number(e.target.value) / 100 })}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          {hasProfile && (
            <div className="pt-2 border-t border-slate-200">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Reset Seluruh Progres Game</span>
                </button>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-center">
                  <p className="text-xs text-rose-900 font-semibold mb-2">
                    Yakin hapus seluruh XP, badge, dan catatan?
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRequestReset();
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Ya, Reset Sekarang
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const GuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
    <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 animate-pop-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-sky-600" />
          <h3 className="font-display font-bold text-xl text-slate-900">Petunjuk Bermain</h3>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3 text-sm text-slate-700">
        <div className="bg-sky-50 border border-sky-100 rounded-2xl p-3.5">
          <div className="font-bold text-sky-900 mb-1">1. Kontrol Karakter 3D Langsung</div>
          <p className="text-xs leading-relaxed">
            Gunakan tombol <strong>W A S D</strong> atau <strong>Tombol Panah</strong> (tahan <strong>Shift</strong> untuk berlari),
            klik langsung lantai untuk berjalan ke titik tujuan, atau gunakan <strong>Joystick Sentuh</strong> di layar.
          </p>
        </div>
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3.5">
          <div className="font-bold text-amber-900 mb-1">2. Periksa Clue &amp; Bicara dengan NPC</div>
          <p className="text-xs leading-relaxed">
            Dekati objek berkilau atau NPC lalu tekan <strong>E / Spasi</strong> atau klik langsung objeknya
            untuk mencatat petunjuk ke dalam <strong>Detective Notebook</strong>.
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5">
          <div className="font-bold text-emerald-900 mb-1">3. Selesaikan 7 Misi Unik</div>
          <p className="text-xs leading-relaxed">
            Setiap stage punya mini-game interaktif berbeda (Hidden Object, Emotion Sorting, Rebuild Bridge,
            Daily Routine, Empathy Dialogue, Team Network, dan Classroom Makeover).
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          audioEngine.playClick();
          onClose();
        }}
        className="mt-5 w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
      >
        Siap Berpetualang!
      </button>
    </div>
  </div>
);

export const BadgeCollectionModal: React.FC<{
  state: GameState;
  onClose: () => void;
}> = ({ state, onClose }) => (
  <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
    <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 max-h-[88vh] overflow-y-auto custom-scroll animate-pop-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-500" />
          <div>
            <h3 className="font-display font-bold text-xl text-slate-900">Koleksi Badge Detektif</h3>
            <p className="text-xs text-slate-500">
              Terkumpul {state.badges.length} dari 8 badge penghargaan
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {STAGE_ORDER.map((id: StageId) => {
          const d = STAGES_DATA[id];
          const earned = state.badges.includes(d.badgeName);
          return (
            <div
              key={id}
              className={`flex items-center gap-3 p-4 rounded-2xl border ${
                earned ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  earned ? 'bg-amber-500 text-white shadow' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {earned ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <div className="font-display font-bold text-sm text-slate-900">{d.badgeName}</div>
                <div className="text-xs text-slate-600">{d.jurus}</div>
              </div>
            </div>
          );
        })}

        <div
          className={`sm:col-span-2 flex items-center gap-3 p-4 rounded-2xl border ${
            state.badges.includes('MASTER DETECTIVE — 7 JURUS BK HEBAT')
              ? 'bg-gradient-to-r from-amber-50 to-sky-50 border-amber-400'
              : 'bg-slate-50 border-slate-200 opacity-75'
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              state.badges.includes('MASTER DETECTIVE — 7 JURUS BK HEBAT')
                ? 'bg-sky-700 text-amber-300 shadow'
                : 'bg-slate-200 text-slate-500'
            }`}
          >
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-slate-900">
              MASTER DETECTIVE — 7 JURUS BK HEBAT
            </div>
            <div className="text-xs text-slate-600">
              Gelar utama setelah menuntaskan seluruh 7 misi Akademi BK Hebat
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const ReflectionModal: React.FC<{
  stage: StageDefinition;
  initialAnswers: Record<string, string>;
  onSubmit: (answers: Record<string, string>) => void;
}> = ({ stage, initialAnswers, onSubmit }) => {
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers);
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = stage.reflections.every((r) => (answers[r.id] || '').trim().length >= 3);
    if (!valid) {
      setError('Tuliskan refleksi singkatmu (minimal 3 karakter) untuk menyelesaikan misi.');
      audioEngine.playWrong();
      return;
    }
    audioEngine.playBadge();
    onSubmit(answers);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-sky-100 p-6 md:p-7 max-h-[90vh] overflow-y-auto custom-scroll animate-pop-in"
      >
        <div className="flex items-center gap-2.5 mb-2">
          <BookOpen className="w-5 h-5 text-sky-600" />
          <span className="text-xs font-bold text-sky-700 uppercase tracking-wide">
            Refleksi Pribadi · {stage.jurus}
          </span>
        </div>
        <h3 className="font-display font-extrabold text-2xl text-slate-900 mb-1">
          Waktunya Refleksi Diri
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Catatan ini bersifat pribadi, hanya tersimpan di perangkatmu untuk membantumu bertumbuh (+20 XP).
        </p>

        <div className="space-y-4">
          {stage.reflections.map((r, i) => (
            <div key={r.id}>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                {i + 1}. {r.question}
              </label>
              <textarea
                rows={3}
                value={answers[r.id] || ''}
                onChange={(e) => {
                  setAnswers((prev) => ({ ...prev, [r.id]: e.target.value }));
                  setError('');
                }}
                placeholder={r.placeholder}
                className="w-full rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none p-3 text-sm text-slate-900"
              />
            </div>
          ))}
        </div>

        {error && <p className="text-xs text-rose-600 font-semibold mt-3">{error}</p>}

        <button
          type="submit"
          className="mt-5 w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm shadow-lg cursor-pointer"
        >
          Simpan Refleksi &amp; Klaim Badge (+20 XP)
        </button>
      </form>
    </div>
  );
};

export const RewardModal: React.FC<{
  stage: StageDefinition;
  earnedXp: number;
  stars: number;
  allCompleted: boolean;
  onNextStage: () => void;
  onOpenReport: () => void;
  onBackMap: () => void;
}> = ({ stage, earnedXp, stars, allCompleted, onNextStage, onOpenReport, onBackMap }) => {
  const [shownStars, setShownStars] = useState(0);

  useEffect(() => {
    audioEngine.playVictory();
    const t1 = setTimeout(() => setShownStars(1), 220);
    const t2 = setTimeout(() => setShownStars(stars >= 2 ? 2 : 1), 460);
    const t3 = setTimeout(() => setShownStars(stars), 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [stars]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-amber-300 p-7 text-center animate-pop-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-500 mb-3">
          <Award className="w-9 h-9" />
        </div>
        <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
          Kasus Selesai!
        </div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-1">
          {stage.jurus} Tuntas!
        </h2>
        <p className="text-xs text-slate-600 mb-4">
          Badge Baru Terbuka: <strong className="text-amber-700">{stage.badgeName}</strong>
        </p>

        {/* Animated Stars */}
        <div className="flex items-center justify-center gap-3 mb-5">
          {[1, 2, 3].map((idx) => (
            <Star
              key={idx}
              className={`w-10 h-10 transition-all duration-300 ${
                idx <= shownStars
                  ? 'text-amber-400 fill-amber-400 scale-110'
                  : 'text-slate-200 scale-95'
              }`}
            />
          ))}
        </div>

        <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 mb-5 flex items-center justify-around">
          <div>
            <div className="text-xs text-slate-500">XP Diperoleh</div>
            <div className="font-mono-num text-xl font-extrabold text-sky-700">+{earnedXp} XP</div>
          </div>
          <div className="h-8 w-px bg-sky-200" />
          <div>
            <div className="text-xs text-slate-500">Status Misi</div>
            <div className="text-sm font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terpecahkan</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {allCompleted ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onOpenReport();
              }}
              className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm shadow-lg cursor-pointer"
            >
              Lihat Grand Detective Report &amp; Sertifikat!
            </button>
          ) : (
            stage.id < 7 && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playUnlock();
                  onNextStage();
                }}
                className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-sm shadow-lg cursor-pointer"
              >
                Lanjut ke Jurus {stage.id + 1}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onBackMap();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm cursor-pointer"
          >
            Buka Mission Map
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowRight, Shield, UserCheck } from 'lucide-react';
import { Difficulty, GradeLevel, PlayerProfile } from '../../types/game';
import { getGradeAdaptationNote } from '../../data/stagesData';
import { audioEngine } from '../../utils/audio';

interface ProfileScreenProps {
  initialProfile: PlayerProfile | null;
  onSaveProfile: (profile: PlayerProfile) => void;
  onBack: () => void;
}

const UNIFORM_ACCENTS = [
  { label: 'Navy SMP', value: '#1E3A8A' },
  { label: 'Sky Blue', value: '#0284C7' },
  { label: 'Ungu Misteri', value: '#6D28D9' },
  { label: 'Teal Segar', value: '#0F766E' },
];

const SKIN_TONES = ['#FDE2C8', '#F6C6A5', '#E0A379', '#B97A57'];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  initialProfile,
  onSaveProfile,
  onBack,
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [grade, setGrade] = useState<GradeLevel>(initialProfile?.grade || 'VII');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialProfile?.difficulty || 'easy');
  const [uniformAccent, setUniformAccent] = useState(initialProfile?.uniformAccent || '#1E3A8A');
  const [skinTone, setSkinTone] = useState(initialProfile?.skinTone || '#F6C6A5');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Tuliskan nama panggilan detektifmu terlebih dahulu.');
      audioEngine.playWrong();
      return;
    }
    audioEngine.playBadge();
    onSaveProfile({
      name: trimmed,
      grade,
      difficulty,
      uniformAccent,
      hairColor: '#1E293B',
      skinTone,
    });
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-end p-4 md:p-10 pointer-events-none">
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto w-full max-w-lg bg-white/95 border border-sky-100 rounded-2xl shadow-2xl p-6 md:p-7 max-h-[92vh] overflow-y-auto custom-scroll animate-pop-in"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">Profil Detektif Muda</h2>
              <p className="text-xs text-slate-500">Tanpa login · Progres tersimpan otomatis di perangkat</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onBack();
            }}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            Kembali
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="detective-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Nama Detektif
            </label>
            <input
              id="detective-name"
              type="text"
              maxLength={28}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Raka Pratama"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-slate-900 text-sm bg-white"
            />
            {error && <p className="text-xs text-rose-600 mt-1 font-medium">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Jenjang Kelas</span>
            <div className="grid grid-cols-3 gap-2">
              {(['VII', 'VIII', 'XI'] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setGrade(g);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    grade === g
                      ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  Kelas {g}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-600 mt-1.5 bg-sky-50 border border-sky-100 rounded-lg px-3 py-2">
              {getGradeAdaptationNote(grade)}
            </p>
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">Tingkat Kesulitan</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'easy' as Difficulty, title: 'Easy', sub: 'Detektif Pemula' },
                { id: 'medium' as Difficulty, title: 'Medium', sub: 'Detektif Andal' },
                { id: 'hard' as Difficulty, title: 'Hard', sub: 'Detektif Master' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setDifficulty(d.id);
                  }}
                  className={`py-2 px-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    difficulty === d.id
                      ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-sm font-bold flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-amber-500" />
                    {d.title}
                  </div>
                  <div className="text-[11px] text-slate-500">{d.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">Warna Seragam</span>
              <div className="flex items-center gap-2">
                {UNIFORM_ACCENTS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => {
                      audioEngine.playClick();
                      setUniformAccent(c.value);
                    }}
                    style={{ backgroundColor: c.value }}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                      uniformAccent === c.value ? 'border-amber-400 scale-110 shadow' : 'border-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1.5">Warna Kulit Avatar</span>
              <div className="flex items-center gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      setSkinTone(tone);
                    }}
                    style={{ backgroundColor: tone }}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                      skinTone === tone ? 'border-sky-600 scale-110 shadow' : 'border-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-display font-bold text-base shadow-lg transition-all cursor-pointer"
        >
          <span>Masuk Akademi BK Hebat</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

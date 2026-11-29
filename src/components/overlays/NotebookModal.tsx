import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, FileSearch, Lightbulb, Lock, MessageSquareHeart, TrendingUp, X } from 'lucide-react';
import { STAGE_ORDER, STAGES_DATA } from '../../data/stagesData';
import { GameState, StageId } from '../../types/game';
import { audioEngine } from '../../utils/audio';

interface NotebookModalProps {
  state: GameState;
  activeStageId: StageId;
  onClose: () => void;
}

type TabKey = 'clue' | 'case' | 'materi' | 'solusi' | 'refleksi' | 'progress' | 'badge';

export const NotebookModal: React.FC<NotebookModalProps> = ({
  state,
  activeStageId,
  onClose,
}) => {
  const [tab, setTab] = useState<TabKey>('clue');
  const [selectedStage, setSelectedStage] = useState<StageId>(activeStageId);

  const stageDef = STAGES_DATA[selectedStage];
  const stageProg = state.stages[selectedStage];
  const stageClues = state.unlockedClues.filter((c) => c.stageId === selectedStage);

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'clue', label: 'Clue', icon: <FileSearch className="w-4 h-4" /> },
    { key: 'case', label: 'Case', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'materi', label: 'Materi BK', icon: <Lightbulb className="w-4 h-4" /> },
    { key: 'solusi', label: 'Solusi', icon: <CheckCircle2 className="w-4 h-4" /> },
    { key: 'refleksi', label: 'Refleksi', icon: <MessageSquareHeart className="w-4 h-4" /> },
    { key: 'progress', label: 'Progress', icon: <TrendingUp className="w-4 h-4" /> },
    { key: 'badge', label: 'Badge', icon: <Award className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-3 md:p-6">
      <div className="w-full max-w-4xl bg-amber-50 border-4 border-amber-800/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-pop-in">
        {/* Notebook Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg leading-tight">Detective Notebook</h2>
              <p className="text-xs text-slate-300">
                Catatan Penyelidikan · {state.profile?.name || 'Detektif'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Tutup Notebook"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 7 Tabs */}
        <div className="bg-white border-b border-amber-200 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto custom-scroll">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setTab(t.key);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === t.key
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-amber-100/70'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Stage Selector Bar (for Clue, Case, Materi, Solusi, Refleksi) */}
        {tab !== 'progress' && tab !== 'badge' && (
          <div className="bg-amber-100/50 border-b border-amber-200 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
            {STAGE_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setSelectedStage(id);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedStage === id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                Jurus {id}
              </button>
            ))}
          </div>
        )}

        {/* Tab Body */}
        <div className="p-5 md:p-6 overflow-y-auto custom-scroll flex-1 bg-white">
          {tab === 'clue' && (
            <div>
              <h3 className="font-display font-bold text-slate-900 text-base mb-1">
                Clue Terkumpul — {stageDef.jurus}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Petunjuk otomatis tercatat saat kamu memeriksa objek atau NPC di dunia 3D.
              </p>
              {stageClues.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
                  Belum ada clue tercatat untuk {stageDef.jurus}. Jelajahi lokasi 3D untuk mengumpulkan clue!
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {stageClues.map((c) => (
                    <div
                      key={c.id}
                      className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4"
                    >
                      <div className="font-bold text-sm text-slate-900 mb-1">{c.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{c.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'case' && (
            <div className="space-y-4">
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
                <div className="text-xs font-semibold text-sky-700">{stageDef.locationName}</div>
                <h3 className="font-display font-bold text-xl text-slate-900 mt-0.5">
                  {stageDef.caseTitle}
                </h3>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{stageDef.storyline}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-slate-800 mb-1">Tujuan Bimbingan &amp; Konseling</div>
                <p className="text-sm text-slate-700 leading-relaxed">{stageDef.goalBK}</p>
              </div>
            </div>
          )}

          {tab === 'materi' && (
            <div>
              <h3 className="font-display font-bold text-slate-900 text-lg mb-3">
                Intisari Materi: {stageDef.jurus}
              </h3>
              <div className="space-y-2.5">
                {stageDef.bkMaterialSummary.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 bg-sky-50/70 border border-sky-100 rounded-xl p-3.5"
                  >
                    <span className="w-6 h-6 rounded-lg bg-sky-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'solusi' && (
            <div>
              <h3 className="font-display font-bold text-slate-900 text-lg mb-2">
                Solusi &amp; Status Kasus
              </h3>
              {stageProg.completed ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Kasus Terpecahkan · Skor Terbaik {stageProg.bestScore} XP</span>
                  </div>
                  <p className="text-sm text-emerald-900 leading-relaxed">
                    Kamu telah menyelesaikan mini-game <strong>{stageDef.miniGameTitle}</strong> dan
                    menerapkan prinsip {stageDef.jurus} dengan baik.
                  </p>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm text-slate-600">
                  Selesaikan investigasi dan mini-game pada {stageDef.jurus} untuk membuka ringkasan solusi kasus ini.
                </div>
              )}
            </div>
          )}

          {tab === 'refleksi' && (
            <div>
              <h3 className="font-display font-bold text-slate-900 text-lg mb-1">
                Refleksi Pribadi — {stageDef.jurus}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Tersimpan secara pribadi di perangkatmu.
              </p>
              <div className="space-y-3">
                {stageDef.reflections.map((r) => (
                  <div key={r.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                    <div className="text-xs font-bold text-slate-800 mb-1.5">{r.question}</div>
                    <p className="text-sm text-slate-700 italic">
                      {stageProg.reflectionAnswers[r.id] || '(Belum ada catatan refleksi)'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'progress' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-sky-50 border border-sky-200 rounded-2xl p-4">
                <div>
                  <div className="text-xs text-sky-700 font-semibold">Level Detektif</div>
                  <div className="font-display font-bold text-2xl text-slate-900">
                    Level {state.level} · {state.xp} XP
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <div className="text-xs text-slate-600">Misi Selesai</div>
                  <div className="font-bold text-xl text-emerald-700">
                    {STAGE_ORDER.filter((id) => state.stages[id].completed).length} / 7
                  </div>
                </div>
              </div>

              {STAGE_ORDER.map((id) => {
                const d = STAGES_DATA[id];
                const p = state.stages[id];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between border border-slate-200 rounded-xl px-4 py-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">{d.jurus}</div>
                      <div className="text-xs text-slate-500">{d.caseTitle}</div>
                    </div>
                    <div className="text-right font-mono-num text-xs">
                      {p.completed ? (
                        <span className="font-bold text-emerald-700">
                          Selesai · {p.stars}★ · {p.bestScore} XP
                        </span>
                      ) : p.unlocked ? (
                        <span className="font-semibold text-sky-700">Terbuka</span>
                      ) : (
                        <span className="text-slate-400">Terkunci</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'badge' && (
            <div className="grid sm:grid-cols-2 gap-3">
              {STAGE_ORDER.map((id) => {
                const d = STAGES_DATA[id];
                const earned = state.badges.includes(d.badgeName);
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-3 p-4 rounded-2xl border ${
                      earned
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50 border-slate-200 opacity-70'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        earned ? 'bg-amber-400 text-white shadow' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {earned ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-display font-bold text-sm text-slate-900">
                        {d.badgeName}
                      </div>
                      <div className="text-xs text-slate-600">{d.jurus}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

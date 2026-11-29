import React, { useRef, useState } from 'react';
import { Hand } from 'lucide-react';
import { InteractiveTarget3D } from '../types/game';

interface VirtualJoystickProps {
  onVectorChange: (vec: { x: number; y: number }) => void;
  nearestTarget: InteractiveTarget3D | null;
  onInteract: () => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onVectorChange,
  nearestTarget,
  onInteract,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);

  const maxRadius = 34;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onVectorChange({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    activePointer.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (activePointer.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (activePointer.current !== e.pointerId) return;
    e.stopPropagation();
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    onVectorChange({ x: 0, y: 0 });
  };

  return (
    <>
      {/* Left thumb analog joystick */}
      <div className="fixed bottom-24 left-4 md:bottom-8 md:left-6 z-20 flex flex-col items-center gap-1.5 select-none">
        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Joystick gerak karakter"
          className="relative w-24 h-24 rounded-full bg-slate-900/75 border-2 border-white/25 shadow-lg touch-none flex items-center justify-center cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full border border-white/15" />
          <div
            style={{
              transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
            }}
            className="absolute w-10 h-10 rounded-full bg-amber-400 border-2 border-white shadow-md pointer-events-none"
          />
        </div>
        <span className="text-[11px] font-medium text-slate-900 bg-white/90 px-2 py-0.5 rounded-md shadow-sm">
          WASD / Geser
        </span>
      </div>

      {/* Right context-sensitive interact button */}
      {nearestTarget && (
        <div className="fixed bottom-24 right-4 md:bottom-8 md:right-6 z-20 animate-pop-in">
          <button
            type="button"
            onClick={onInteract}
            className="flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-semibold shadow-xl border-2 border-white transition-transform cursor-pointer"
          >
            <Hand className="w-5 h-5" />
            <div className="text-left leading-tight">
              <div className="text-sm font-bold whitespace-nowrap">{nearestTarget.label}</div>
              <div className="text-[11px] text-orange-100 whitespace-nowrap">Tekan E / Ketuk untuk Periksa</div>
            </div>
          </button>
        </div>
      )}
    </>
  );
};

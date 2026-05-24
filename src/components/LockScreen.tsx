/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Trash2, ArrowRight, CornerDownLeft, Lock } from 'lucide-react';

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const [correctPin, setCorrectPin] = useState<string>(() => {
    return localStorage.getItem('stock_vault_pin') || '12569000';
  });
  const PIN_LENGTH = correctPin.length;

  const [input, setInput] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);

  useEffect(() => {
    // 키보드 입력 대응
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isUnlocking) return;
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Enter') {
        handleConfirm();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [input, isUnlocking]);

  const handleInput = (num: string) => {
    if (isUnlocking) return;
    if (input.length >= PIN_LENGTH) return;
    setError('');
    setInput((prev) => {
      const next = prev + num;
      if (next.length === PIN_LENGTH) {
        // 자동 확인
        setTimeout(() => triggerConfirm(next), 200);
      }
      return next;
    });
  };

  const handleDelete = () => {
    if (isUnlocking) return;
    if (input.length === 0) return;
    setError('');
    setInput((prev) => prev.slice(0, -1));
  };

  const handleConfirm = () => {
    triggerConfirm(input);
  };

  const triggerConfirm = (code: string) => {
    if (isUnlocking) return;
    if (code.length === 0) return;

    if (code === correctPin) {
      setIsUnlocking(true);
      setError('');
      // 1초 후 부모 언락 콜백 실행
      setTimeout(() => {
        onUnlock();
      }, 1200);
    } else {
      setShake(true);
      setError('보안 비밀번호가 올바르지 않습니다.');
      setInput('');
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      {/* 백그라운드 무드 라이트 */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_40%),radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.08),transparent_40%)] pointer-events-none" />

      <div className="w-full max-w-md px-6 flex flex-col items-center select-none z-10">
        {/* 설명 헤더 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Lock size={12} /> Stock Vault Security
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">수익금고 잠금해제</h1>
          <p className="text-xs text-slate-400 mt-1">대시보드 접속을 위해 비밀번호 8자리를 입력하세요</p>
        </motion.div>

        {/* 금고 일러스트레이션 (SVG + Motion) */}
        <motion.div
          className="relative w-44 h-44 mb-6 filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
          animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          <svg className="w-full h-full" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="vaultBody" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="vaultDoor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>

            {/* 외벽 몸체 */}
            <rect x="15" y="15" width="170" height="170" rx="16" fill="url(#vaultBody)" stroke="#334155" strokeWidth="2.5" />

            {/* 문 장식 리벳 */}
            <circle cx="28" cy="28" r="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <circle cx="172" cy="28" r="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <circle cx="28" cy="172" r="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <circle cx="172" cy="172" r="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1" />

            {/* 금고 문 */}
            <rect x="30" y="30" width="140" height="140" rx="10" fill="url(#vaultDoor)" stroke="#475569" strokeWidth="1.5" />
            <rect x="38" y="38" width="124" height="124" rx="6" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="4,3" opacity="0.5" />

            {/* 다이얼 휠 */}
            <motion.g
              transform="translate(100, 100)"
              animate={{ rotate: isUnlocking ? -720 : input.length * 45 }}
              transition={{ type: "spring", stiffness: 80, damping: 12 }}
            >
              <circle cx="0" cy="0" r="34" fill="url(#dialGrad)" stroke="#475569" strokeWidth="2" />
              <circle cx="0" cy="0" r="28" fill="none" stroke="#334155" strokeWidth="1" opacity="0.3" />

              {/* 눈금선들 */}
              {[...Array(8)].map((_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-28"
                  x2="0"
                  y2="-23"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  transform={`rotate(${i * 45})`}
                />
              ))}

              {/* 휠 노브 내부 중심 */}
              <circle cx="0" cy="0" r="10" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="4" fill="#6366f1" />
              <circle cx="0" cy="-25" r="3" fill="#ef4444" />
            </motion.g>

            {/* 핸들 손잡이 바 */}
            <rect x="135" y="88" width="22" height="24" rx="4" fill="#475569" stroke="#64748b" strokeWidth="1" />
            <circle cx="146" cy="100" r="5" fill="#334155" />

            {/* 키홀 */}
            <circle cx="58" cy="100" r="6" fill="#0f172a" />
            <rect x="56" y="100" width="4" height="8" rx="1" fill="#0f172a" />
          </svg>

          {/* 잠금 해제 성공 폭죽용 오버레이 */}
          <AnimatePresence>
            {isUnlocking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-emerald-950/90 rounded-2xl flex flex-col items-center justify-center text-emerald-400 border border-emerald-500/30"
              >
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="flex flex-col items-center"
                >
                  <span className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-1 text-xl font-bold">✓</span>
                  <p className="text-sm font-bold tracking-widest mt-1">열리는 중</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* PIN 디스플레이 */}
        <div className="relative w-64 bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 flex flex-col items-center justify-center">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-2">보안 PIN 설정 번호</span>
          <div className="flex gap-3 justify-center">
            {[...Array(PIN_LENGTH)].map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                  i < input.length
                    ? 'bg-indigo-500 border-indigo-500 scale-110 shadow-[0_0_8px_rgba(99,102,241,0.6)]'
                    : shake
                    ? 'border-red-500 bg-red-500/10'
                    : 'border-slate-700 bg-transparent'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 에러 피드백 */}
        <div className="h-5 mb-3">
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-red-400 flex items-center gap-1 font-medium"
              >
                <ShieldAlert size={12} /> {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* 숫자 패드 */}
        <div className="grid grid-cols-3 gap-3.5 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleInput(num)}
              className="w-16 h-16 rounded-full bg-slate-900 hover:bg-indigo-950/30 border border-slate-800 hover:border-indigo-500/30 text-slate-200 text-lg font-bold font-mono transition-all flex flex-col items-center justify-center active:scale-90"
            >
              {num}
              <span className="text-[8px] text-slate-500 font-sans tracking-wide">
                {num === '2' && 'ABC'}
                {num === '3' && 'DEF'}
                {num === '4' && 'GHI'}
                {num === '5' && 'JKL'}
                {num === '6' && 'MNO'}
                {num === '7' && 'PQRS'}
                {num === '8' && 'TUV'}
                {num === '9' && 'WXYZ'}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={handleDelete}
            className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 hover:bg-red-950/20 hover:border-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center active:scale-95 transition-all"
            title="지우기"
          >
            <Trash2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => handleInput('0')}
            className="w-16 h-16 rounded-full bg-slate-900 hover:bg-indigo-950/30 border border-slate-800 hover:border-indigo-500/30 text-slate-200 text-lg font-bold font-mono transition-all flex items-center justify-center active:scale-90"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="w-16 h-16 rounded-full bg-indigo-950/30 border border-indigo-500/30 hover:bg-indigo-500 hover:border-indigo-500 text-indigo-400 hover:text-white flex items-center justify-center active:scale-95 transition-all"
            title="확인"
          >
            <ArrowRight size={18} />
          </button>
        </div>

        <p className="text-[10px] text-slate-600 font-mono mt-8 uppercase tracking-widest text-center">
          Hint: {correctPin.split('').join(' ')}
        </p>
      </div>
    </div>
  );
}

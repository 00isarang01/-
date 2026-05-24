/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, CheckCircle, Lock, Eye, EyeOff } from 'lucide-react';

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export default function PasswordModal({ isOpen, onClose, onSuccess }: PasswordModalProps) {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      setError('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const savedPin = localStorage.getItem('stock_vault_pin') || '12569000';

    if (currentPin !== savedPin) {
      setError('현재 비밀번호가 일치하지 않습니다.');
      return;
    }

    // 숫자로만 구성되어있는지 확인하는 우수한 정규식 적용 (4~12자리)
    const pinRegex = /^[0-9]{4,12}$/;
    if (!pinRegex.test(newPin)) {
      setError('새 비밀번호는 숫자로 구성된 4자 ~ 12자리이어야 합니다.');
      return;
    }

    if (newPin !== confirmPin) {
      setError('새 비밀번호와 확인 번호가 일치하지 않습니다.');
      return;
    }

    if (newPin === savedPin) {
      setError('새 비밀번호가 이전 비밀번호와 동일합니다.');
      return;
    }

    // 비밀번호 업데이트 저장
    localStorage.setItem('stock_vault_pin', newPin);
    onSuccess('비밀번호가 성공적으로 변경되었습니다!');
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[2000] p-4">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden p-6 sm:p-7 border border-slate-100 dark:border-slate-800 shadow-2xl relative"
        >
          {/* 장식용 상단 인디케이터 바 */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />

          {/* 헤더 */}
          <div className="flex items-center gap-3 mb-6">
            <span className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center shrink-0">
              <Lock size={18} />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                보안 비밀번호 변경
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                수익금고 잠금해제 시 사용하는 PIN 비밀번호를 안전하게 변경합니다
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            {/* 현재 비밀번호 */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 label-required">
                현재 비밀번호
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="현재 PIN 번호 입력"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono tracking-widest text-slate-805 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* 새 비밀번호 */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 label-required">
                새 비밀번호 <span className="text-[10px] font-normal text-slate-400 ml-1">(숫자 4~12자리)</span>
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="새 PIN 번호 입력"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono tracking-widest text-slate-805 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* 새 비밀번호 확인 */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 label-required">
                새 비밀번호 확인
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="새 PIN 번호 한 번 더 입력"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono tracking-widest text-slate-805 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* 에러 피드백 영역 */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 text-xs rounded-xl flex items-center gap-2 border border-rose-100 dark:border-rose-900/30 font-medium"
              >
                <ShieldAlert size={14} className="shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* 액션 버튼 그룹 */}
            <div className="flex gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-850/60 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4.5 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition"
              >
                변경하기
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

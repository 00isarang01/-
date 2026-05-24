/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Trade, Dividend, InvestmentDiary, InvestmentPrincipal, Holding } from '../types';

// ==========================================
// 1. 거래 등록/수정 모달 (TradeModal)
// ==========================================
interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (trade: Omit<Trade, 'id' | 'created_at'> & { id?: string }) => void;
  editingTrade: Trade | null;
  holdings: Holding[];
  prefilledType?: 'buy' | 'sell' | null;
  prefilledStock?: string;
  prefilledBroker?: string;
  prefilledAvgPrice?: number;
  prefilledMaxQty?: number;
}

export function TradeModal({
  isOpen,
  onClose,
  onSubmit,
  editingTrade,
  holdings,
  prefilledType,
  prefilledStock,
  prefilledBroker,
  prefilledAvgPrice,
  prefilledMaxQty
}: TradeModalProps) {
  const [broker, setBroker] = useState('');
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [stockName, setStockName] = useState('');
  const [tradeDate, setTradeDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [price, setPrice] = useState<number | ''>('');
  const [memo, setMemo] = useState('');

  const isSellAllowed = !!editingTrade || (prefilledType === 'sell' && !!prefilledStock);

  useEffect(() => {
    if (editingTrade) {
      setBroker(editingTrade.broker);
      setTradeType(editingTrade.trade_type);
      setStockName(editingTrade.stock_name);
      setTradeDate(editingTrade.trade_date.split('T')[0]);
      setQuantity(editingTrade.quantity);
      setPrice(editingTrade.price);
      setMemo(editingTrade.memo);
    } else if (prefilledStock) {
      // 보유행 빠른 매매 등 prefilled 설정 시
      setBroker(prefilledBroker || '');
      setTradeType(prefilledType || 'buy');
      setStockName(prefilledStock);
      setTradeDate(new Date().toISOString().split('T')[0]);
      setQuantity('');
      setPrice(prefilledAvgPrice || '');
      setMemo('');
    } else {
      setBroker('');
      setTradeType('buy');
      setStockName('');
      setTradeDate(new Date().toISOString().split('T')[0]);
      setQuantity('');
      setPrice('');
      setMemo('');
    }
  }, [editingTrade, isOpen, prefilledStock, prefilledType, prefilledBroker, prefilledAvgPrice]);

  if (!isOpen) return null;

  const totalAmount = (Number(quantity) || 0) * (Number(price) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broker.trim()) return alert('증권사를 기재해 주십시오.');
    if (!stockName.trim()) return alert('종목명을 기재해 주십시오.');
    if (!tradeDate) return alert('거래 날짜를 지정해 주십시오.');
    if (!quantity || Number(quantity) <= 0) return alert('수량은 0보다 커야 합니다.');
    if (!price || Number(price) <= 0) return alert('거래 단가를 기재해 주십시오.');

    // 빠른 매도 시 최대 수량 한계치 유효성 검사
    if (tradeType === 'sell' && prefilledMaxQty && Number(quantity) > prefilledMaxQty) {
      alert(`보유 주식 수(${prefilledMaxQty}주)를 초과하여 매도할 수 없습니다.`);
      return;
    }

    onSubmit({
      id: editingTrade?.id,
      broker: broker.trim(),
      trade_type: tradeType,
      stock_name: stockName.trim(),
      stock_code: '', // 종목코드는 자율기입
      trade_date: new Date(tradeDate).toISOString(),
      quantity: Number(quantity),
      price: Number(price),
      total_amount: totalAmount,
      fee: 0,
      memo: memo.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-800 dark:text-white">
            {editingTrade ? '거래 내역 편집' : prefilledStock ? `${stockName} 빠른 청산 매도` : '신규 거래 등록'}
          </h2>
          <button onClick={onClose} className="text-slate-500 text-sm hover:text-slate-800">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">증권사 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={broker}
                onChange={(e) => setBroker(e.target.value)}
                placeholder="예: NH투자증권"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
            {isSellAllowed ? (
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">거래 유형 <span className="text-red-500">*</span></label>
                <select
                  value={tradeType}
                  onChange={(e) => setTradeType(e.target.value as any)}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm dark:text-white font-semibold"
                  disabled={!!prefilledStock}
                >
                  <option value="buy">매수 (Buy)</option>
                  <option value="sell">매도 (Sell)</option>
                </select>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">거래 유형</label>
                <div className="px-3.5 py-2.5 rounded-xl border border-emerald-200/60 dark:border-emerald-950/30 bg-emerald-50/20 dark:bg-emerald-950/10 text-emerald-600 dark:text-emerald-400 text-sm font-bold flex items-center gap-1.5 h-[42px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  매수 (Buy) 전용
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">종목명 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={stockName}
              onChange={(e) => setStockName(e.target.value)}
              placeholder="예: 삼성전자"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
              required
              disabled={!!prefilledStock && !editingTrade}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">거래 수량 <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder={prefilledMaxQty ? `최대 ${prefilledMaxQty}주 가능` : '0'}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                min="1"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">체결 단가 (원) <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white animate-spin-none"
                min="0"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">거래 일자 <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={tradeDate}
                onChange={(e) => setTradeDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
            {/* 총 원화 액수 가상 계산 피드백 */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-500">평가 금액 (자동 계산)</label>
              <div className="px-3.5 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-extrabold text-sm flex items-center">
                {totalAmount.toLocaleString('ko-KR')}원
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">거래 수수료 또는 거래 메모</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="전략 배치 이유, 특이 사유 등을 편히 적으십시오."
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs dark:text-white"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4.5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-sm"
            >
              저정하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 2. 배당금 등록/수정 모달 (DividendModal)
// ==========================================
interface DividendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dividend: Omit<Dividend, 'id' | 'created_at'> & { id?: string }) => void;
  editingDividend: Dividend | null;
}

export function DividendModal({
  isOpen,
  onClose,
  onSubmit,
  editingDividend
}: DividendModalProps) {
  const [broker, setBroker] = useState('');
  const [dividendName, setDividendName] = useState('');
  const [dividendAmount, setDividendAmount] = useState<number | ''>('');
  const [taxAmount, setTaxAmount] = useState<number | ''>('');
  const [dividendDate, setDividendDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [memo, setMemo] = useState('');

  useEffect(() => {
    if (editingDividend) {
      setBroker(editingDividend.broker);
      setDividendName(editingDividend.stock_name);
      setDividendAmount(editingDividend.dividend_amount);
      setTaxAmount(editingDividend.tax_amount);
      setDividendDate(editingDividend.dividend_date.split('T')[0]);
      setMemo(editingDividend.memo);
    } else {
      setBroker('');
      setDividendName('');
      setDividendAmount('');
      setTaxAmount('');
      setDividendDate(new Date().toISOString().split('T')[0]);
      setMemo('');
    }
  }, [editingDividend, isOpen]);

  if (!isOpen) return null;

  // 배당원금을 세금 자동 계산 없이 수령액(실 수액)에 그대로 반영
  const rawAmount = Number(dividendAmount) || 0;
  const netAmount = rawAmount;

  // 배당금 입력 시 수량액에 그대로 반영 (세금 자동 계산 제거)
  const handleAmountChange = (amountStr: string) => {
    if (amountStr === '') {
      setDividendAmount('');
      setTaxAmount('');
      return;
    }
    const val = Number(amountStr);
    setDividendAmount(val);
    setTaxAmount(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broker.trim()) return alert('증권사를 명시해 주십시오.');
    if (!dividendName.trim()) return alert('배당 지급 종목명을 명시해 주십시오.');
    if (!dividendAmount || Number(dividendAmount) <= 0) return alert('배당금 원금액수를 명시해 주십시오.');

    onSubmit({
      id: editingDividend?.id,
      broker: broker.trim(),
      stock_name: dividendName.trim(),
      dividend_amount: Number(dividendAmount),
      tax_amount: 0,
      net_amount: netAmount,
      dividend_date: new Date(dividendDate).toISOString(),
      memo: memo.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-800 dark:text-white">
            {editingDividend ? '배당 내역 수정' : '배당금 수령 기록'}
          </h2>
          <button onClick={onClose} className="text-slate-500 text-sm hover:text-slate-800">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">증권사 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={broker}
                onChange={(e) => setBroker(e.target.value)}
                placeholder="예: KB증권"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">수령 일자 <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={dividendDate}
                onChange={(e) => setDividendDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">종목명 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={dividendName}
              onChange={(e) => setDividendName(e.target.value)}
              placeholder="예: 맥쿼리인프라"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">배당 원금 <span className="text-red-500">*</span></label>
            <input
              type="number"
              value={dividendAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
              min="1"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">적요 및 관리 메모</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="분기 배당, 특별 배당, 통지서 수령 여부 등을 적고 관리하십시오."
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs dark:text-white"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4.5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-sm"
            >
              저정하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 3. 투자 일지 작성/수정 모달 (DiaryModal)
// ==========================================
interface DiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (diary: Omit<InvestmentDiary, 'id' | 'created_at'> & { id?: string }) => void;
  editingDiary: InvestmentDiary | null;
  prefilledDate?: string | null;
}

export function DiaryModal({
  isOpen,
  onClose,
  onSubmit,
  editingDiary,
  prefilledDate
}: DiaryModalProps) {
  const [diaryDate, setDiaryDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');

  useEffect(() => {
    if (editingDiary) {
      setDiaryDate(editingDiary.diary_date.split('T')[0]);
      setContent(editingDiary.content);
    } else if (prefilledDate) {
      setDiaryDate(prefilledDate);
      setContent('');
    } else {
      setDiaryDate(new Date().toISOString().split('T')[0]);
      setContent('');
    }
  }, [editingDiary, isOpen, prefilledDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryDate) return alert('날짜를 지정해 주십시오.');
    if (!content.trim()) return alert('일지 내용을 적어 주십시오.');

    onSubmit({
      id: editingDiary?.id,
      diary_date: new Date(diaryDate).toISOString(),
      content: content.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-800 dark:text-white">
            {editingDiary ? '투자 일지 수정' : '신규 투자 일지 작성'}
          </h2>
          <button onClick={onClose} className="text-slate-500 text-sm hover:text-slate-800">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-col gap-1.5 flex-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">날짜 <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={diaryDate}
              onChange={(e) => setDiaryDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">내용 <span className="text-red-500">*</span></label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="오늘의 매매 복기, 시장 상황, 감정 상태 등을 솔직하게 기록해 보세요."
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs dark:text-white"
              rows={8}
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4.5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-sm"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 4. 투자 원금 등록/수정 모달 (PrincipalModal)
// ==========================================
interface PrincipalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (principal: Omit<InvestmentPrincipal, 'id' | 'created_at'> & { id?: string }) => void;
  editingPrincipal: InvestmentPrincipal | null;
}

export function PrincipalModal({
  isOpen,
  onClose,
  onSubmit,
  editingPrincipal
}: PrincipalModalProps) {
  const [bankName, setBankName] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [investmentBroker, setInvestmentBroker] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState<number | ''>('');
  const [principalDate, setPrincipalDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (editingPrincipal) {
      setBankName(editingPrincipal.bank_name);
      setAmount(editingPrincipal.amount);
      setDescription(editingPrincipal.description);
      setInvestmentBroker(editingPrincipal.investment_broker);
      setInvestmentAmount(editingPrincipal.investment_amount);
      setPrincipalDate(editingPrincipal.principal_date.split('T')[0]);
    } else {
      setBankName('');
      setAmount('');
      setDescription('');
      setInvestmentBroker('');
      setInvestmentAmount('');
      setPrincipalDate(new Date().toISOString().split('T')[0]);
    }
  }, [editingPrincipal, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) return alert('은행명을 입력해 주십시오.');
    if (!amount || Number(amount) <= 0) return alert('금액을 입력해 주십시오.');
    if (!investmentBroker.trim()) return alert('투자 증권사를 입력해 주십시오.');
    if (!investmentAmount || Number(investmentAmount) <= 0) return alert('투자 금액을 입력해 주십시오.');

    onSubmit({
      id: editingPrincipal?.id,
      bank_name: bankName.trim(),
      amount: Number(amount),
      description: description.trim(),
      investment_broker: investmentBroker.trim(),
      investment_amount: Number(investmentAmount),
      principal_date: new Date(principalDate).toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-800 dark:text-white">
            {editingPrincipal ? '투자 원금 기록 수정' : '투자 원금 등록'}
          </h2>
          <button onClick={onClose} className="text-slate-500 text-sm hover:text-slate-800">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">은행명 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="예: 신한은행"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">금액 <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                min="1"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">투자 증권사 <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={investmentBroker}
                onChange={(e) => setInvestmentBroker(e.target.value)}
                placeholder="예: NH투자증권"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">투자 금액 <span className="text-red-500">*</span></label>
              <input
                type="number"
                value={investmentAmount}
                onChange={(e) => setInvestmentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
                min="1"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">날짜 <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={principalDate}
              onChange={(e) => setPrincipalDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-sm dark:text-white"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">내용</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="투자금 입금 사유, 자금 출처 등을 자유롭게 기록하세요."
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-xs dark:text-white"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4.5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs shadow-sm"
            >
              저장하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

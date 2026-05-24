/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TrendingUp, TrendingDown, DollarSign, PiggyBank, CalendarRange, Landmark } from 'lucide-react';
import { Trade, Dividend, Holding } from '../types';

interface DashboardSummaryProps {
  trades: Trade[];
  dividends: Dividend[];
  holdings: Holding[];
  weeklyPL: number;
  monthlyPL: number;
  onShowHoldings?: () => void;
  onShowAllHistory?: () => void;
  onShowWeeklyHistory?: () => void;
  onShowMonthlyHistory?: () => void;
  onShowDividends?: () => void;
}

export default function DashboardSummary({
  trades,
  dividends,
  holdings,
  weeklyPL,
  monthlyPL,
  onShowHoldings,
  onShowAllHistory,
  onShowWeeklyHistory,
  onShowMonthlyHistory,
  onShowDividends,
}: DashboardSummaryProps) {
  // 1. 총 매수/매도 거래 계산
  const buyTrades = trades.filter((t) => t.trade_type === 'buy');
  const sellTrades = trades.filter((t) => t.trade_type === 'sell');

  const totalBuyAmount = buyTrades.reduce((sum, t) => sum + t.total_amount + t.fee, 0);
  const totalSellAmount = sellTrades.reduce((sum, t) => sum + t.total_amount - t.fee, 0);

  // 2. 실현 손익 (보유 종목의 누적 실현손익 계산 - 오직 매도에 의한 실현 손익으로 가중됨)
  const totalRealizedPL = holdings.reduce((sum, h) => sum + h.realized_pl, 0);

  // 수익률 % (총 매입 원금 기준)
  const totalInvestment = totalBuyAmount; // 역사적 누적 투자원금
  const profitRate = totalInvestment > 0 ? (totalRealizedPL / totalInvestment) * 100 : 0;

  // 3. 누적 배당금 세후 계산
  const totalDividendAmount = dividends.reduce((sum, d) => sum + d.net_amount, 0);

  // 한국 돈 포맷
  const formatKRW = (v: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' })
      .format(Math.round(v))
      .replace('₩', '') + '원';
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      {/* 1. 총 매수금액 */}
      <div 
        onClick={onShowHoldings}
        className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl p-4 sm:p-5 border border-emerald-200/80 dark:border-emerald-900/60 shadow-md transition-all hover:scale-[1.01] cursor-pointer hover:shadow-lg"
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100 truncate">총 매수 금액 (원금)</span>
          <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <TrendingUp size={16} />
          </span>
        </div>
        <p className="text-lg sm:text-xl lg:text-2xl font-black text-emerald-900 dark:text-emerald-50 tracking-tight truncate">
          {formatKRW(totalBuyAmount)}
        </p>
        <div className="flex justify-between text-xs sm:text-sm text-emerald-800/80 dark:text-emerald-200/80 mt-2">
          <span>구매 {buyTrades.length}건</span>
          <span className="font-semibold">원가 기준</span>
        </div>
      </div>

      {/* 2. 누적 실현 손익 */}
      <div 
        onClick={onShowAllHistory}
        className={`rounded-xl p-4 sm:p-5 border shadow-md transition-all hover:scale-[1.01] cursor-pointer hover:shadow-lg ${
          totalRealizedPL >= 0 
            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-900/60' 
            : 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-200/80 dark:border-blue-900/60'
        }`}
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">누적 실현 손익</span>
          <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Landmark size={16} />
          </span>
        </div>
        <p className={`text-lg sm:text-xl lg:text-2xl font-black tracking-tight truncate ${totalRealizedPL >= 0 ? 'text-rose-700 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'}`}>
          {totalRealizedPL >= 0 ? '+' : ''}
          {formatKRW(totalRealizedPL)}
        </p>
        <div className="flex justify-between items-center text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 gap-1">
          <span className={`font-bold shrink-0 px-2 py-0.5 rounded-md ${totalRealizedPL >= 0 ? 'text-rose-700 bg-rose-100/90 dark:bg-rose-950/60' : 'text-blue-700 bg-blue-100/90 dark:bg-blue-950/60'}`}>
            수익률 {totalRealizedPL >= 0 ? '+' : ''}
            {profitRate.toFixed(2)}%
          </span>
          <span className="truncate font-semibold">실익 기준</span>
        </div>
      </div>

      {/* 3. 주간 실현 손익 (월~금) */}
      <div 
        onClick={onShowWeeklyHistory}
        className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:scale-[1.01] cursor-pointer hover:shadow-md"
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 truncate">주간 실현 손익 (월~금)</span>
          <span className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 flex items-center justify-center shrink-0">
            <CalendarRange size={16} />
          </span>
        </div>
        <p className={`text-lg sm:text-xl lg:text-2xl font-bold tracking-tight truncate ${weeklyPL >= 0 ? 'text-rose-500' : 'text-blue-500'}`}>
          {weeklyPL >= 0 ? '+' : ''}
          {formatKRW(weeklyPL)}
        </p>
        <div className="flex justify-between text-xs sm:text-sm text-slate-400 dark:text-slate-500 mt-2">
          <span>이번 주 월~금</span>
          <span>종결 분</span>
        </div>
      </div>

      {/* 4. 월간 실현 손익 (이번 달) */}
      <div 
        onClick={onShowMonthlyHistory}
        className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:scale-[1.01] cursor-pointer hover:shadow-md"
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 truncate">월간 실현 손익 (이번 달)</span>
          <span className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950/20 text-purple-500 flex items-center justify-center shrink-0">
            <CalendarRange size={16} />
          </span>
        </div>
        <p className={`text-lg sm:text-xl lg:text-2xl font-bold tracking-tight truncate ${monthlyPL >= 0 ? 'text-rose-500' : 'text-blue-500'}`}>
          {monthlyPL >= 0 ? '+' : ''}
          {formatKRW(monthlyPL)}
        </p>
        <div className="flex justify-between text-xs sm:text-sm text-slate-400 dark:text-slate-500 mt-2">
          <span>이번 달 1일~말일</span>
          <span>종결 분</span>
        </div>
      </div>

      {/* 5. 수령 세후 배당금 */}
      <div 
        onClick={onShowDividends}
        className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:scale-[1.01] cursor-pointer hover:shadow-md"
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 truncate">수령 세후 배당금</span>
          <span className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center shrink-0">
            <PiggyBank size={16} />
          </span>
        </div>
        <p className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-emerald-500 truncate">
          {formatKRW(totalDividendAmount)}
        </p>
        <div className="flex justify-between text-xs sm:text-sm text-slate-400 dark:text-slate-500 mt-2">
          <span>지급 {dividends.length}건</span>
          <span>세후 기준</span>
        </div>
      </div>
    </div>
  );
}

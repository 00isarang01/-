/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trade, Holding } from '../types';

interface CustomChartsProps {
  trades: Trade[];
  holdings: Holding[];
}

export default function CustomCharts({ trades, holdings }: CustomChartsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoveredChart, setHoveredChart] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [tooltipContent, setTooltipContent] = useState('');

  // 천 단위 포맷팅 (만원 등 축약)
  const formatAmount = (v: number) => {
    if (v >= 10000) {
      return (v / 10000).toFixed(1) + '만원';
    }
    return v.toLocaleString('ko-KR') + '원';
  };

  const formatRawKRW = (v: number) => {
    return Math.round(v).toLocaleString('ko-KR') + '원';
  };

  // ----------------------------------------------------
  // 1. [바 차트 데이터 가공] - 종목별 매수 vs 매도
  // ----------------------------------------------------
  const stockMetricsMap: Record<string, { buy: number; sell: number }> = {};
  trades.forEach((t) => {
    if (!stockMetricsMap[t.stock_name]) {
      stockMetricsMap[t.stock_name] = { buy: 0, sell: 0 };
    }
    if (t.trade_type === 'buy') {
      stockMetricsMap[t.stock_name].buy += t.total_amount + t.fee;
    } else {
      stockMetricsMap[t.stock_name].sell += t.total_amount - t.fee;
    }
  });

  const barChartData = Object.entries(stockMetricsMap).map(([name, val]) => ({
    name,
    buy: val.buy,
    sell: val.sell,
  })).slice(0, 10); // 최대 상위 10개만 표시

  // 바 차트 최대값 구하기
  const maxBarValue = Math.max(...barChartData.map((d) => Math.max(d.buy, d.sell)), 100000);

  // ----------------------------------------------------
  // 2. [도넛 차트 데이터 가공] - 현재 보유 포트폴리오 비중
  // ----------------------------------------------------
  const currentHoldings = holdings.filter((h) => h.quantity > 0);
  const totalHoldingsCost = currentHoldings.reduce((sum, h) => sum + h.total_cost, 0);

  // 고정 색상 팔레트
  const donutColors = [
    '#6366f1', // Indigo
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#06b6d4', // Cyan
    '#14b8a6', // Teal
  ];

  // 각 도넛 조각 누적 각도 계산
  let currentAngle = -90; // Top oriented
  const donutSlices = currentHoldings.map((h, idx) => {
    const percentage = totalHoldingsCost > 0 ? h.total_cost / totalHoldingsCost : 0;
    const angleSpan = percentage * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angleSpan;
    currentAngle = endAngle;

    return {
      name: h.stock_name,
      cost: h.total_cost,
      percentage: percentage * 100,
      startAngle,
      endAngle,
      color: donutColors[idx % donutColors.length],
    };
  });

  // 극좌표 → 직교좌표 변환 함수 (도넛 그리기용)
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  // SVG arc 패스 생성기 (Inner/Outer radius 반영)
  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
  };

  // ----------------------------------------------------
  // 3. [라인 차트 데이터 가공] - 월별 매수 및 매도 추이
  // ----------------------------------------------------
  const monthlyMetricsMap: Record<string, { buy: number; sell: number }> = {};
  trades.forEach((t) => {
    const d = new Date(t.trade_date);
    if (isNaN(d.getTime())) return;
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyMetricsMap[monthKey]) {
      monthlyMetricsMap[monthKey] = { buy: 0, sell: 0 };
    }
    if (t.trade_type === 'buy') {
      monthlyMetricsMap[monthKey].buy += t.total_amount + t.fee;
    } else {
      monthlyMetricsMap[monthKey].sell += t.total_amount - t.fee;
    }
  });

  // 정렬 후 최근 6개월 데이터만 정리
  const sortedMonths = Object.keys(monthlyMetricsMap).sort();
  const recentMonths = sortedMonths.slice(-6);

  const lineChartData = recentMonths.map((m) => ({
    month: m.replace(/^\d{4}-/, '') + '월',
    buy: monthlyMetricsMap[m].buy,
    sell: monthlyMetricsMap[m].sell,
  }));

  // 예외방지용 (데이터 부족 시 6개월 공란 연출)
  while (lineChartData.length < 5) {
    lineChartData.unshift({ month: '이전월', buy: 0, sell: 0 });
  }

  const maxLineValue = Math.max(...lineChartData.map((d) => Math.max(d.buy, d.sell)), 100000);

  const handleMouseMove = (e: React.MouseEvent, chartType: string, index: number, content: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipPos({
      x: e.clientX - rect.left + 15,
      y: e.clientY - rect.top - 20,
    });
    setHoveredChart(chartType);
    setHoveredIndex(index);
    setTooltipContent(content);
  };

  const handleMouseLeave = () => {
    setHoveredChart(null);
    setHoveredIndex(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 종목별 매수 매도 바 차트 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> 종목별 매수 / 매도 비율 현황
          </h3>

          {barChartData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
              📊 매매 거래 내역을 기록하면 통계 차트가 활성화됩니다.
            </div>
          ) : (
            <div className="relative h-64 border-b border-l border-slate-100 dark:border-slate-800/80 pl-2 pb-2">
              {/* 무선 그리드 눈금선 */}
              {[0.25, 0.5, 0.75, 1].map((ratio) => (
                <div
                  key={ratio}
                  className="absolute left-0 right-0 border-t border-slate-100 dark:border-slate-800/50 text-[10px] text-slate-400 pt-1"
                  style={{ bottom: `${ratio * 100}%` }}
                >
                  <span className="absolute -left-2 transform -translate-x-full">
                    {formatAmount(maxBarValue * ratio)}
                  </span>
                </div>
              ))}

              {/* 매수/매도 수직 막대 */}
              <div className="absolute inset-0 flex items-end justify-around pt-6">
                {barChartData.map((data, idx) => {
                  const buyHeight = (data.buy / maxBarValue) * 85;
                  const sellHeight = (data.sell / maxBarValue) * 85;

                  return (
                    <div key={data.name} className="flex flex-col items-center w-12 group cursor-pointer">
                      <div className="w-full flex justify-center gap-1.5 h-48 items-end">
                        {/* 매수 바 */}
                        <div
                          className="w-4 bg-gradient-to-t from-rose-500 to-rose-400 group-hover:from-rose-600 group-hover:to-rose-500 rounded-t-sm transition-all duration-300"
                          style={{ height: `${buyHeight}%` }}
                          onMouseMove={(e) =>
                            handleMouseMove(
                              e,
                              'bar-buy',
                              idx,
                              `${data.name} 매수금액: ${formatRawKRW(data.buy)}`
                            )
                          }
                          onMouseLeave={handleMouseLeave}
                        />
                        {/* 매도 바 */}
                        <div
                          className="w-4 bg-gradient-to-t from-blue-500 to-blue-400 group-hover:from-blue-600 group-hover:to-blue-500 rounded-t-sm transition-all duration-300"
                          style={{ height: `${sellHeight}%` }}
                          onMouseMove={(e) =>
                            handleMouseMove(
                              e,
                              'bar-sell',
                              idx,
                              `${data.name} 매도금액: ${formatRawKRW(data.sell)}`
                            )
                          }
                          onMouseLeave={handleMouseLeave}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate w-full text-center mt-2">
                        {data.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* 커스텀 툴팁 */}
              {hoveredChart?.startsWith('bar') && (
                <div
                  className="absolute bg-slate-900 border border-slate-800 text-white text-xs py-1.5 px-3 rounded-lg pointer-events-none shadow-lg z-20 font-medium flex flex-col gap-0.5"
                  style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
                >
                  {tooltipContent}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-center gap-6 mt-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-500 rounded-sm" /> 매수대금 합</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-500 rounded-sm" /> 매도회수 합</span>
          </div>
        </div>

        {/* 포트폴리오 자산구성비 도넛형 차트 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 보유포트폴리오 비중
          </h3>

          {currentHoldings.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs text-center px-4">
              💼 현재 실질적으로 보유 중인(수량 &gt; 0) 주식이 없습니다.<br />
              보유종목 탭에서 자동 계산된 자산 비중이 여기에 렌더링됩니다.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 h-64 relative">
              <div className="relative w-44 h-44">
                {/* SVG 환상 도넛 차트 */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                  {donutSlices.map((slice, idx) => {
                    // 각 조각 패스 그리기 (두께는 strokeWidth로 대체 가능)
                    const radius = 50;
                    const strokeWidth = 18;
                    const circumference = 2 * Math.PI * radius;
                    const strokeDashoffset = circumference - (slice.percentage / 100) * circumference;

                    // 누적 회적 시작값
                    const rotation = slice.startAngle + 90; // SVG 0도는 우측이므로 -90도 회전 보정

                    return (
                      <circle
                        key={slice.name}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth={hoveredChart === 'donut' && hoveredIndex === idx ? strokeWidth + 4 : strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        transform={`rotate(${rotation} 70 70)`}
                        className="transition-all duration-200 cursor-pointer"
                        onMouseMove={(e) =>
                          handleMouseMove(
                            e,
                            'donut',
                            idx,
                            `${slice.name}: ${slice.percentage.toFixed(1)}% (${formatRawKRW(slice.cost)})`
                          )
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                    );
                  })}
                </svg>

                {/* 중앙 정가운데 자산 총액 표시 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">평가원가 총자산</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {formatAmount(totalHoldingsCost)}
                  </span>
                </div>
              </div>

              {/* 우측 인덱스 리스트 */}
              <div className="flex-1 max-h-56 overflow-y-auto w-full pr-1">
                <div className="flex flex-col gap-2.5">
                  {donutSlices.map((slice, idx) => (
                    <div
                      key={slice.name}
                      className={`flex justify-between items-center text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                        hoveredChart === 'donut' && hoveredIndex === idx
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 shadow-sm font-semibold'
                          : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
                      }`}
                      onMouseEnter={() => {
                        setHoveredChart('donut');
                        setHoveredIndex(idx);
                      }}
                      onMouseLeave={handleMouseLeave}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                        <span className="font-bold text-slate-900 dark:text-slate-100">{slice.name}</span>
                        <span className="text-[10px] text-slate-400">({slice.percentage.toFixed(1)}%)</span>
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{formatAmount(slice.cost)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 도넛 툴팁 */}
              {hoveredChart === 'donut' && (
                <div
                  className="absolute bg-slate-900 border border-slate-800 text-white text-xs py-1.5 px-3 rounded-lg pointer-events-none shadow-lg z-20 font-medium"
                  style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
                >
                  {tooltipContent}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. 월별 거래 금액 추이 선형 차트 (풀사이즈) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> 월별 거래 금액 추이 (최근 6개월)
        </h3>

        {lineChartData.every(d => d.buy === 0 && d.sell === 0) ? (
          <div className="h-44 flex items-center justify-center text-slate-400 text-xs text-center">
            📈 거래내역에 날짜별 데이터가 기입되면, 월별 매입/매출 꺾은선 추이가 엑셀 그래프로 정밀 연출됩니다.
          </div>
        ) : (
          <div className="relative h-44 border-b border-l border-slate-100 dark:border-slate-800/80 pl-2 pb-2">
            {/* 눈금선 */}
            {[0.33, 0.66, 1].map((ratio) => (
              <div
                key={ratio}
                className="absolute left-0 right-0 border-t border-slate-100 dark:border-slate-800/50 text-[10px] text-slate-400 pt-1"
                style={{ bottom: `${ratio * 100}%` }}
              >
                <span className="absolute -left-2 transform -translate-x-full">
                  {formatAmount(maxLineValue * ratio)}
                </span>
              </div>
            ))}

            {/* SVG 스플라인 선 렌더링 영역 */}
            <svg className="absolute inset-0 w-full h-full" overflow="visible">
              {/* 테두리 가상 가이드 */}
              <defs>
                <linearGradient id="lineBuyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(239, 68, 68, 0.15)" />
                  <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
                </linearGradient>
                <linearGradient id="lineSellGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0.15)" />
                  <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                </linearGradient>
              </defs>

              {/* 매수 곡선 */}
              <path
                d={lineChartData.reduce((acc, d, idx) => {
                  const paddingXPercent = 100 / (lineChartData.length - 1);
                  const x = (idx * paddingXPercent) + '%';
                  const y = ((1 - (d.buy / maxLineValue)) * 88 + 12) + '%';
                  return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
                }, '')}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* 매수 섀도우 그라디언트 에어리어 */}
              {lineChartData.length > 1 && (
                <path
                  d={
                    lineChartData.reduce((acc, d, idx) => {
                      const paddingXPercent = 100 / (lineChartData.length - 1);
                      const x = (idx * paddingXPercent) + '%';
                      const y = ((1 - (d.buy / maxLineValue)) * 88 + 12) + '%';
                      return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
                    }, '') +
                    ` L 100% 100% L 0% 100% Z`
                  }
                  fill="url(#lineBuyGrad)"
                />
              )}

              {/* 매도 곡선 */}
              <path
                d={lineChartData.reduce((acc, d, idx) => {
                  const paddingXPercent = 100 / (lineChartData.length - 1);
                  const x = (idx * paddingXPercent) + '%';
                  const y = ((1 - (d.sell / maxLineValue)) * 88 + 12) + '%';
                  return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
                }, '')}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* 매도 섀도우 그라디언트 에어리어 */}
              {lineChartData.length > 1 && (
                <path
                  d={
                    lineChartData.reduce((acc, d, idx) => {
                      const paddingXPercent = 100 / (lineChartData.length - 1);
                      const x = (idx * paddingXPercent) + '%';
                      const y = ((1 - (d.sell / maxLineValue)) * 88 + 12) + '%';
                      return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
                    }, '') +
                    ` L 100% 100% L 0% 100% Z`
                  }
                  fill="url(#lineSellGrad)"
                />
              )}

              {/* 포인터 스팟 노드들 */}
              {lineChartData.map((d, idx) => {
                const paddingXPercent = 100 / (lineChartData.length - 1);
                const x = `${idx * paddingXPercent}%`;
                const buyY = `${(1 - (d.buy / maxLineValue)) * 88 + 12}%`;
                const sellY = `${(1 - (d.sell / maxLineValue)) * 88 + 12}%`;

                return (
                  <g key={idx}>
                    {/* 매수 노드 */}
                    {d.buy > 0 && (
                      <circle
                        cx={x}
                        cy={buyY}
                        r="5"
                        fill="#fff"
                        stroke="#f43f5e"
                        strokeWidth="2"
                        className="cursor-pointer hover:r-7 transition-all"
                        onMouseMove={(e) =>
                          handleMouseMove(
                            e,
                            'line-buy',
                            idx,
                            `${d.month} 매수합계: ${formatRawKRW(d.buy)}`
                          )
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                    )}
                    {/* 매도 노드 */}
                    {d.sell > 0 && (
                      <circle
                        cx={x}
                        cy={sellY}
                        r="5"
                        fill="#fff"
                        stroke="#3b82f6"
                        strokeWidth="2"
                        className="cursor-pointer hover:r-7 transition-all"
                        onMouseMove={(e) =>
                          handleMouseMove(
                            e,
                            'line-sell',
                            idx,
                            `${d.month} 매도합계: ${formatRawKRW(d.sell)}`
                          )
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* 수평 하단 월별 텍스트 */}
            <div className="absolute left-0 right-0 -bottom-6 flex justify-between font-semibold text-[10px] text-slate-500 pl-1">
              {lineChartData.map((d) => (
                <span key={d.month}>{d.month}</span>
              ))}
            </div>

            {/* 라인 툴팁 */}
            {hoveredChart?.startsWith('line') && (
              <div
                className="absolute bg-slate-900 border border-slate-800 text-white text-xs py-1.5 px-3 rounded-lg pointer-events-none shadow-lg z-20 font-medium"
                style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
              >
                {tooltipContent}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center gap-6 mt-8 text-xs font-semibold text-slate-500">
          <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-rose-500 inline-block border-t border-rose-500" /> 매수 월합원화</span>
          <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-blue-500 inline-block border-t border-blue-500" /> 매도 월합원화</span>
        </div>
      </div>
    </div>
  );
}

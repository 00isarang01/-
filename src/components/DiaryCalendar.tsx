/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  List, 
  Plus, 
  Edit2, 
  Trash2, 
  FileText,
  Clock
} from 'lucide-react';
import { InvestmentDiary } from '../types';

interface DiaryCalendarProps {
  diaries: InvestmentDiary[];
  onAddDiary: (dateStr: string) => void;
  onEditDiary: (diary: InvestmentDiary, e: React.MouseEvent) => void;
  onDeleteDiary: (id: string, e: React.MouseEvent) => void;
}

export default function DiaryCalendar({
  diaries,
  onAddDiary,
  onEditDiary,
  onDeleteDiary
}: DiaryCalendarProps) {
  const [viewType, setViewType] = useState<'calendar' | 'list'>('calendar');
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  // 연/월 텍스트
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // YYYY-MM-DD 형식 헬퍼
  const getLocalDateString = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dayVal = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dayVal}`;
  };

  const selectedDateStr = getLocalDateString(selectedDate);

  // 일지를 날짜별로 매핑 (O(N))
  const diariesMapByDate = useMemo(() => {
    const map: { [key: string]: InvestmentDiary[] } = {};
    diaries.forEach((diary) => {
      try {
        const dateStr = getLocalDateString(new Date(diary.diary_date));
        if (!map[dateStr]) {
          map[dateStr] = [];
        }
        map[dateStr].push(diary);
      } catch (err) {
        console.error('Failed to parse date for diary', diary, err);
      }
    });
    return map;
  }, [diaries]);

  // 달력 격자 계산
  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startDayOfWeek = firstDay.getDay(); // 0(일) ~ 6(토)
    const totalDays = lastDay.getDate();

    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const cells = [];

    // 이전 달 날짜들 채우기
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      cells.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    // 이번 달 날짜들 채우기
    for (let i = 1; i <= totalDays; i++) {
      cells.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // 42칸 채우기 위해 다음 달 날짜들 채우기
    const remaining = 42 - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return cells;
  }, [year, month]);

  // 이전달/다음달 이동
  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(today);
  };

  // 선택한 날짜의 일지 목록 개수
  const selectedDiaries = diariesMapByDate[selectedDateStr] || [];

  // 한국어 날짜 형식 포맷
  const formatKoreanDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-5">
      {/* 보기 방식 토글 헤더 */}
      <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-3xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-indigo-500" />
          <span className="text-xs text-slate-500 font-bold dark:text-slate-400">
            투자기록 달력 뷰
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* 토글 버튼 그룹 */}
          <div className="bg-slate-200/60 dark:bg-slate-850 p-1 rounded-xl flex items-center border border-slate-200/10 gap-0.5">
            <button
              onClick={() => setViewType('calendar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewType === 'calendar'
                  ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <Calendar size={13} /> 달력으로 보기
            </button>
            <button
              onClick={() => setViewType('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewType === 'list'
                  ? 'bg-white dark:bg-slate-800 text-indigo-500 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              <List size={13} /> 목록으로 보기
            </button>
          </div>

          <button
            onClick={() => onAddDiary(selectedDateStr)}
            className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.2 transition shadow-xs"
          >
            <Plus size={13} /> 일지 작성
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewType === 'calendar' ? (
          <motion.div
            key="calendar-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* 달력 카드 (Left) */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div>
                {/* 달력 헤더 */}
                <div className="flex justify-between items-center mb-5">
                  <div className="flex items-center gap-2">
                    <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white font-mono">
                      {year}년 {month + 1}월
                    </span>
                    <button
                      onClick={handleToday}
                      className="text-[10px] font-bold px-2 py-1 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700 rounded-lg text-slate-500 dark:text-slate-400 cursor-pointer"
                    >
                      오늘
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handlePrevMonth}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition text-slate-500 dark:text-slate-400"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={handleNextMonth}
                      className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition text-slate-500 dark:text-slate-400"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* 요일 머리글 */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['일', '월', '화', '수', '목', '금', '토'].map((day, idx) => (
                    <span 
                      key={day} 
                      className={`text-xs font-bold text-slate-400 py-1.5 ${
                        idx === 0 ? 'text-rose-450' : idx === 6 ? 'text-blue-450' : ''
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>

                {/* 달력 본체 그리드 */}
                <div className="grid grid-cols-7 gap-1 flex-1">
                  {calendarCells.map((cell, idx) => {
                    const cellDateStr = getLocalDateString(cell.date);
                    const cellDiaries = diariesMapByDate[cellDateStr] || [];
                    const hasDiaries = cellDiaries.length > 0;
                    const isSelected = getLocalDateString(selectedDate) === cellDateStr;
                    const isToday = getLocalDateString(new Date()) === cellDateStr;
                    const isSunday = cell.date.getDay() === 0;
                    const isSaturday = cell.date.getDay() === 6;

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedDate(cell.date)}
                        className={`min-h-[62px] sm:min-h-[72px] p-1.5 rounded-2xl border flex flex-col justify-between cursor-pointer transition-all relative select-none ${
                          isSelected
                            ? 'bg-indigo-500/10 dark:bg-indigo-500/5 border-indigo-500/80 dark:border-indigo-500/50 z-10'
                            : 'bg-transparent border-transparent hover:border-slate-100 dark:hover:border-slate-800/60 hover:bg-slate-50/50 dark:hover:bg-slate-800/10'
                        }`}
                      >
                        {/* 상단 날짜 숫자 */}
                        <div className="flex justify-between items-center">
                          <span 
                            className={`text-xs font-bold font-mono ${
                              cell.isCurrentMonth
                                ? isSunday
                                  ? 'text-rose-500 dark:text-rose-400'
                                  : isSaturday
                                    ? 'text-blue-500 dark:text-blue-400'
                                    : 'text-slate-700 dark:text-slate-200'
                                : 'text-slate-300 dark:text-slate-600'
                            } ${isToday ? 'w-5 h-5 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold text-[10px] sm:text-xs' : ''}`}
                          >
                            {!isToday && cell.date.getDate()}
                            {isToday && cell.date.getDate()}
                          </span>

                          {/* 오늘 마크 피드백 */}
                          {isToday && !isSelected && (
                            <span className="w-1 h-1 rounded-full bg-indigo-500 absolute top-2 right-2 animate-ping" />
                          )}
                        </div>

                        {/* 중단 일지 인디케이터 배지 */}
                        <div className="flex justify-center items-center h-4 mt-auto">
                          {hasDiaries && (
                            <div className="flex items-center gap-1 px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-900/40 rounded-md">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                              <span className="text-[9px] font-extrabold text-indigo-500 dark:text-indigo-400 font-mono">
                                {cellDiaries.length}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 일지 상세 정보 카드 (Right) */}
            <div className="lg:col-span-5 flex flex-col min-h-[400px]">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-5 sm:p-6 shadow-xs flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center pb-4 border-b border-slate-50 dark:border-slate-800/60 mb-4">
                    <div className="flex items-center gap-1.5">
                      <Clock size={14} className="text-slate-400" />
                      <span className="text-xs font-bold text-slate-800 dark:text-white">
                        {formatKoreanDate(selectedDateStr)}
                      </span>
                    </div>
                    {selectedDiaries.length === 0 && (
                      <button
                        onClick={() => onAddDiary(selectedDateStr)}
                        className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-500 font-bold text-[10px] rounded-lg border border-indigo-200/40 dark:border-indigo-900/35 flex items-center gap-1 transition-all"
                      >
                        <Plus size={10} /> 일지 추가
                      </button>
                    )}
                  </div>

                  {selectedDiaries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center select-none">
                      <span className="text-3xl mb-3">📖</span>
                      <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mb-1">
                        이 날짜에 작성된 일지가 없습니다.
                      </p>
                      <p className="text-[10px] text-slate-400">
                        투자 아이디어, 매매 원인 분석, 감정 상태를 남겨보세요!
                      </p>
                      <button
                        onClick={() => onAddDiary(selectedDateStr)}
                        className="mt-4 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-350 rounded-xl flex items-center gap-1.5 transition"
                      >
                        <Plus size={11} /> 첫 기록 작성하기
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                      {selectedDiaries.map((diary) => (
                        <div
                          key={diary.id}
                          className="bg-slate-50/50 dark:bg-slate-950/30 p-4 border border-slate-100 dark:border-slate-800/80 rounded-2xl relative group"
                        >
                          <div className="flex justify-between items-start gap-3 mb-2">
                            <div className="flex items-center gap-1.5 text-xs text-indigo-500 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-md">
                              <FileText size={10} />
                              일지
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={(e) => onEditDiary(diary, e)}
                                className="w-6 h-6 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 flex items-center justify-center rounded-lg transition"
                                title="수정"
                              >
                                <Edit2 size={11} />
                              </button>
                              <button
                                onClick={(e) => onDeleteDiary(diary.id, e)}
                                className="w-6 h-6 hover:bg-rose-50 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 flex items-center justify-center rounded-lg transition"
                                title="삭제"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-medium font-sans">
                            {diary.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-50 dark:border-slate-800/40 text-[10px] text-slate-400 mt-4 leading-normal">
                  💡 달력에서 다른 날짜를 클릭하여 언제든지 작성된 내역을 편리하게 이동하며 복기할 수 있습니다.
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {diaries.length === 0 ? (
              <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl md:col-span-2">
                📖 아직 작성된 투자 일지가 없습니다. 신규 일지를 추가해서 기록을 누적해 보세요.
              </div>
            ) : (
              [...diaries]
                .sort((a, b) => new Date(b.diary_date).getTime() - new Date(a.diary_date).getTime())
                .map((d) => (
                  <div
                    key={d.id}
                    className="p-5 rounded-3xl border text-left bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:shadow-sm transition-all"
                  >
                    <div className="flex justify-between items-center gap-4 mb-2">
                      <span className="text-xs text-indigo-500 font-bold font-mono bg-indigo-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                        📅 {formatKoreanDate(d.diary_date)}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={(e) => onEditDiary(d, e)}
                          className="w-7 h-7 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-500 flex items-center justify-center rounded-lg transition"
                          title="수정"
                        >
                          <Edit2 size={11} />
                        </button>
                        <button
                          onClick={(e) => onDeleteDiary(d.id, e)}
                          className="w-7 h-7 hover:bg-rose-50 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-500 flex items-center justify-center rounded-lg transition"
                          title="삭제"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50/50 dark:bg-slate-950/30 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 mt-2 font-medium">
                      {d.content}
                    </div>
                  </div>
                ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

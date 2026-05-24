/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  ListFilter,
  BarChart4,
  CircleDollarSign,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  TrendingUp,
  RefreshCw,
  Search,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Globe,
  PlusCircle,
  FolderMinus,
  Lock
} from 'lucide-react';

import { Trade, Dividend, InvestmentDiary, InvestmentPrincipal, Holding } from './types';
import LockScreen from './components/LockScreen';
import PasswordModal from './components/PasswordModal';
import DashboardSummary from './components/DashboardSummary';
import CustomCharts from './components/CustomCharts';
import GSheetModal from './components/GSheetModal';
import { TradeModal, DividendModal, DiaryModal, PrincipalModal } from './components/FormModals';
import DiaryCalendar from './components/DiaryCalendar';

// ==========================================
// 1. 사전 탑재용 풍부한 실시간 가상 포트폴리오 데모 투입 데이터
// ==========================================
const DEMO_TRADES: Trade[] = [
  {
    id: 'demo-t1',
    broker: 'NH투자증권',
    stock_name: '삼성전자',
    stock_code: '005930',
    trade_type: 'buy',
    quantity: 120,
    price: 68500,
    total_amount: 120 * 68500,
    fee: 1500,
    trade_date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '반도체 사이클 최저점 판단 분할 매수 1회차'
  },
  {
    id: 'demo-t2',
    broker: 'NH투자증권',
    stock_name: '삼성전자',
    stock_code: '005930',
    trade_type: 'buy',
    quantity: 80,
    price: 71200,
    total_amount: 80 * 71200,
    fee: 1200,
    trade_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '수급 안정성 추가 확보선 판단 불타기 진입'
  },
  {
    id: 'demo-t3',
    broker: 'NH투자증권',
    stock_name: '삼성전자',
    stock_code: '005930',
    trade_type: 'sell',
    quantity: 100,
    price: 79800,
    total_amount: 100 * 79800,
    fee: 2500,
    trade_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '목표 저항선 부근 비중 50% 분할 익절 완료'
  },
  {
    id: 'demo-t4',
    broker: '미래에셋증권',
    stock_name: 'SK하이닉스',
    stock_code: '000660',
    trade_type: 'buy',
    quantity: 45,
    price: 154000,
    total_amount: 45 * 154000,
    fee: 4200,
    trade_date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    memo: 'AI 고성능 낸드 및 HBM 공급 증가 호재 확인 기입'
  },
  {
    id: 'demo-t5',
    broker: 'KB증권',
    stock_name: '현대자동차',
    stock_code: '005380',
    trade_type: 'buy',
    quantity: 35,
    price: 198000,
    total_amount: 35 * 198000,
    fee: 3800,
    trade_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '밸류업 정책 지속에 따른 고배당 메리트 안정선 매수'
  },
  {
    id: 'demo-t6',
    broker: 'KB증권',
    stock_name: '현대자동차',
    stock_code: '005380',
    trade_type: 'sell',
    quantity: 15,
    price: 232000,
    total_amount: 15 * 232000,
    fee: 2100,
    trade_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '1차 보수적 목표 도달물량 자동 분량 출고 체결'
  }
];

const DEMO_DIVIDENDS: Dividend[] = [
  {
    id: 'demo-d1',
    broker: 'NH투자증권',
    stock_name: '삼성전자',
    dividend_amount: 72200,
    tax_amount: 11110,
    net_amount: 61090,
    dividend_date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '2026년 1분기 주주 정기 분기 배당금 수령'
  },
  {
    id: 'demo-d2',
    broker: 'KB증권',
    stock_name: '현대자동차',
    dividend_amount: 165000,
    tax_amount: 25410,
    net_amount: 139590,
    dividend_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    memo: '현대자동차 우선주 결산 우대 특별 배당'
  }
];

const DEMO_DIARIES: InvestmentDiary[] = [
  {
    id: 'demo-diary-1',
    diary_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    content: '금일 주식 시황 정리.\n코스피가 외국인 매도세로 인해 강한 조정을 받았다. 주요 지지선인 2,550포인트를 터치하고 반등을 주었는데, 보유하고 있던 현대차 우선주 배당수령액을 바탕으로 일부 종목의 추가 매수를 고려하고 있다. 성급한 직진 매수보다는 원칙적인 분할 매수가 유효할 것으로 보여 시장을 한걸음 뒤에서 관망하기로 결정했다.'
  },
  {
    id: 'demo-diary-2',
    diary_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    content: '오후 들어 연기금 수급이 유입되며 지수가 다소 회복했다. 장기 투자 목표로 설정한 종목들이 차트상 역헤드앤숄더 돌파 후 견조하게 지지선을 리테스트하며 반등을 주었다. 내일에 있을 미국 필라델피아 지수 발표를 대기하며, 현재 포트폴리오 비중을 유지하며 원리원칙을 지키자!'
  }
];

const DEMO_PRINCIPALS: InvestmentPrincipal[] = [
  {
    id: 'demo-p1',
    bank_name: '신한은행',
    amount: 10000000,
    description: '개인 저축 적금 만기 해지 수령액',
    investment_broker: 'NH투자증권',
    investment_amount: 10000000,
    principal_date: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'demo-p2',
    bank_name: '국민은행',
    amount: 5000000,
    description: '반기 성과급 및 배당 재투자 자금 입금',
    investment_broker: '미래에셋증권',
    investment_amount: 5000000,
    principal_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export default function App() {
  // 1. 보안 진입 상태 (LocalStorage와 연계)
  const [isLocked, setIsLocked] = useState<boolean>(true);

  // 2. 핵심 금융 대시보드 상태
  const [trades, setTrades] = useState<Trade[]>([]);
  const [dividends, setDividends] = useState<Dividend[]>([]);
  const [diaries, setDiaries] = useState<InvestmentDiary[]>([]);
  const [principals, setPrincipals] = useState<InvestmentPrincipal[]>([]);

  // 3. 뷰/탭 관리 및 필터 상태
  const [activeTab, setActiveTab] = useState<'holdings' | 'history' | 'performance' | 'dividends' | 'diary' | 'principal' | 'all_sold'>('holdings');
  const [brokerFilter, setBrokerFilter] = useState<string>('');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('');
  const [historyBrokerFilter, setHistoryBrokerFilter] = useState<string>('');
  const [historyStockFilter, setHistoryStockFilter] = useState<string>('');
  const [historyStartDate, setHistoryStartDate] = useState<string>('');
  const [historyEndDate, setHistoryEndDate] = useState<string>('');

  // 4. 모달 여닫이 및 편집 참조 타겟
  const [isGSheetOpen, setIsGSheetOpen] = useState(false);
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [isDividendOpen, setIsDividendOpen] = useState(false);
  const [isDiaryOpen, setIsDiaryOpen] = useState(false);
  const [diaryPrefilledDate, setDiaryPrefilledDate] = useState<string | null>(null);
  const [isPrincipalOpen, setIsPrincipalOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [editingDividend, setEditingDividend] = useState<Dividend | null>(null);
  const [editingDiary, setEditingDiary] = useState<InvestmentDiary | null>(null);
  const [editingPrincipal, setEditingPrincipal] = useState<InvestmentPrincipal | null>(null);

  // 5. 복수 연동 빠른 매도용 타겟 정의
  const [prefilledType, setPrefilledType] = useState<'buy' | 'sell' | null>(null);
  const [prefilledStock, setPrefilledStock] = useState<string>('');
  const [prefilledBroker, setPrefilledBroker] = useState<string>('');
  const [prefilledAvgPrice, setPrefilledAvgPrice] = useState<number>(0);
  const [prefilledMaxQty, setPrefilledMaxQty] = useState<number>(0);

  // 6. 커스텀 컨펌 다이얼로그용 상태
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    msg: string;
    onOk: () => void;
  }>({ isOpen: false, title: '', msg: '', onOk: () => {} });

  // 7. 토스트 알림 상태
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | '' }>({ msg: '', type: '' });

  // 8. 투자일지 아코디언 상태
  const [selectedDiaryId, setSelectedDiaryId] = useState<string | null>(null);

  // 9. 페이징 상태
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // ==========================================
  // 최초 생명주기: 로컬 보존 데이터 로드 및 데모 가상 자산 주입
  // ==========================================
  useEffect(() => {
    const localTrades = localStorage.getItem('stock_dashboard_trades');
    const localDividends = localStorage.getItem('stock_dashboard_dividends');
    const localDiaries = localStorage.getItem('stock_dashboard_diaries');
    const localPrincipals = localStorage.getItem('stock_dashboard_principals');

    if (localTrades === null) {
      // 최초 1회 실행: 시각적 감탄과 동적 차트 활성화를 위해 최고의 데모 데이터 한 번 기입!
      setTrades(DEMO_TRADES);
      setDividends(DEMO_DIVIDENDS);
      setDiaries(DEMO_DIARIES);
      setPrincipals(DEMO_PRINCIPALS);

      localStorage.setItem('stock_dashboard_trades', JSON.stringify(DEMO_TRADES));
      localStorage.setItem('stock_dashboard_dividends', JSON.stringify(DEMO_DIVIDENDS));
      localStorage.setItem('stock_dashboard_diaries', JSON.stringify(DEMO_DIARIES));
      localStorage.setItem('stock_dashboard_principals', JSON.stringify(DEMO_PRINCIPALS));
    } else {
      setTrades(JSON.parse(localTrades));
      setDividends(localDividends ? JSON.parse(localDividends) : []);
      setDiaries(localDiaries ? JSON.parse(localDiaries) : []);
      setPrincipals(localPrincipals ? JSON.parse(localPrincipals) : []);
    }
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' | '' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast({ msg: '', type: '' });
    }, 3000);
  };

  const triggerConfirm = (title: string, msg: string, onOk: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      msg,
      onOk: () => {
        onOk();
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleResetAll = () => {
    triggerConfirm(
      '전체 데이터 초기화',
      '등록된 모든 거래내역, 배당금 수령기록, 투자일지, 투자원금이 영구 삭제되고 초기화됩니다. 정말로 전체 초기화하시겠습니까?',
      () => {
        setTrades([]);
        setDividends([]);
        setDiaries([]);
        setPrincipals([]);

        localStorage.setItem('stock_dashboard_trades', JSON.stringify([]));
        localStorage.setItem('stock_dashboard_dividends', JSON.stringify([]));
        localStorage.setItem('stock_dashboard_diaries', JSON.stringify([]));
        localStorage.setItem('stock_dashboard_principals', JSON.stringify([]));

        setCurrentPage(1);
        setActiveTab('holdings');
        
        showToast('모든 데이터가 성공적으로 초기화되었습니다.', 'success');
      }
    );
  };

  const handleShowHoldings = () => {
    setActiveTab('holdings');
  };

  const handleShowAllHistory = () => {
    setActiveTab('history');
    setHistoryTypeFilter('');
    setHistoryBrokerFilter('');
    setHistoryStockFilter('');
    setHistoryStartDate('');
    setHistoryEndDate('');
    setCurrentPage(1);
  };

  const handleShowWeeklyHistory = () => {
    setActiveTab('history');
    setHistoryTypeFilter('');
    setHistoryBrokerFilter('');
    setHistoryStockFilter('');
    setCurrentPage(1);

    const now = new Date();
    const currentDay = now.getDay();
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const formatYMD = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    setHistoryStartDate(formatYMD(monday));
    setHistoryEndDate(formatYMD(sunday));
  };

  const handleShowMonthlyHistory = () => {
    setActiveTab('history');
    setHistoryTypeFilter('');
    setHistoryBrokerFilter('');
    setHistoryStockFilter('');
    setCurrentPage(1);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const formatYMD = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    setHistoryStartDate(formatYMD(startOfMonth));
    setHistoryEndDate(formatYMD(endOfMonth));
  };

  const handleShowDividends = () => {
    setActiveTab('dividends');
  };

  // ==========================================
  // 이동평균법 기반 보유종목 (Holdings) 가공 엔진
  // ==========================================
  const { holdings, weeklyPL, monthlyPL } = (() => {
    interface TempHolding extends Holding {
      cum_buy: number;
      cum_sell: number;
    }
    const map: Record<string, TempHolding> = {};

    // 정순(날짜 오름차순) 정렬하여 이동평균 기법 순차 가중 실현손익 계산 진행
    // 날짜가 같으면 매수를 매도보다 먼저 처리하고, 나머지는 created_at 순으로 정확 정렬합니다.
    const sortedTrades = [...trades].sort((a, b) => {
      const dateA = new Date(a.trade_date).getTime();
      const dateB = new Date(b.trade_date).getTime();
      if (dateA !== dateB) {
        return dateA - dateB;
      }
      if (a.trade_type !== b.trade_type) {
        return a.trade_type === 'buy' ? -1 : 1;
      }
      const createA = new Date(a.created_at || 0).getTime();
      const createB = new Date(b.created_at || 0).getTime();
      return createA - createB;
    });

    // 주간 / 월간/ 누적 실현손익 귀속 목적 기준일 계산
    const now = new Date();
    
    // 이번 주 월요일 00:00:00 ~ 금요일 23:59:59.999
    const currentDay = now.getDay(); // 0: 일요일, 1: 월요일, ..., 6: 토요일
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    friday.setHours(23, 59, 59, 999);

    // 이번 달 1일 00:00:00 ~ 말일 23:59:59.999
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    let calculatedWeeklyPL = 0;
    let calculatedMonthlyPL = 0;

    sortedTrades.forEach((t) => {
      // 대소문자 차이 및 공백 오류 방지를 위해 양끝 트리밍 및 내부 공백 제거
      const cleanedBroker = (t.broker || '').trim().replace(/\s+/g, '');
      const cleanedStock = (t.stock_name || '').trim().replace(/\s+/g, '');
      const key = `${cleanedBroker}__${cleanedStock}`;

      if (!map[key]) {
        map[key] = {
          broker: t.broker.trim(),
          stock_name: t.stock_name.trim(),
          stock_code: t.stock_code,
          quantity: 0,
          total_cost: 0,
          realized_pl: 0,
          avg_price: 0,
          cum_buy: 0,
          cum_sell: 0
        };
      }

      const h = map[key];
      const tQty = Number(t.quantity) || 0;
      const tPrice = Number(t.price) || 0;
      const tAmount = Number(t.total_amount) || (tQty * tPrice);
      const tFee = Number(t.fee) || 0;

      if (t.trade_type === 'buy') {
        h.quantity += tQty;
        h.total_cost += tAmount + tFee;
        h.avg_price = h.quantity > 0 ? h.total_cost / h.quantity : 0;
        h.cum_buy += tAmount;
      } else if (t.trade_type === 'sell') {
        // '누적 실현손익'은 오직 매도 결실 시에만 계산하여 증액 반영합니다.
        // 매수 기록은 평단 및 매입 총 잔액(total_cost)에만 영향을 공급하며, 매도 건 실현손익에는 영향 없음.
        const costBasisOfSold = h.avg_price * tQty;
        const profit = tAmount - tFee - costBasisOfSold;
        
        h.realized_pl += profit;

        // 거래 기준일자 매칭
        const tDate = new Date(t.trade_date);
        const tTime = tDate.getTime();
        if (tTime >= monday.getTime() && tTime <= friday.getTime()) {
          calculatedWeeklyPL += profit;
        }
        if (tTime >= startOfMonth.getTime() && tTime <= endOfMonth.getTime()) {
          calculatedMonthlyPL += profit;
        }

        h.total_cost -= costBasisOfSold;
        h.quantity -= tQty;
        h.cum_sell += tAmount;

        if (h.quantity <= 0) {
          h.quantity = 0;
          h.total_cost = 0;
          h.avg_price = 0;
        } else {
          h.avg_price = h.total_cost / h.quantity;
        }
      }
    });

    // 현재 보유 중이거나(수량 > 0) 수량은 없으나 이전 매매로 확정 실현 손익이 남아있는 종목 전체 반환
    return {
      holdings: Object.values(map),
      weeklyPL: calculatedWeeklyPL,
      monthlyPL: calculatedMonthlyPL
    };
  })();

  // ==========================================
  // CRUD Actions
  // ==========================================

  // [1] 거래 내역 CRUD
  const handleTradeSubmit = (data: Omit<Trade, 'id' | 'created_at'> & { id?: string }) => {
    let nextTrades = [...trades];
    if (data.id) {
      // Update
      nextTrades = trades.map((t) =>
        t.id === data.id
          ? { ...t, ...data, total_amount: data.quantity * data.price, created_at: t.created_at }
          : t
      );
      showToast('거래 기록이 성공적으로 업데이트되었습니다.', 'success');
    } else {
      // Create
      const newTrade: Trade = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      nextTrades = [newTrade, ...trades];
      showToast('신규 매매 거래 내역이 영구 기록되었습니다.', 'success');
    }

    setTrades(nextTrades);
    localStorage.setItem('stock_dashboard_trades', JSON.stringify(nextTrades));
    // 빠른 매매 상태 청소
    clearPrefilled();
  };

  const handleEditTrade = (trade: Trade) => {
    setEditingTrade(trade);
    setIsTradeOpen(true);
  };

  const handleDeleteTrade = (id: string) => {
    triggerConfirm(
      '매매 거래 삭제 확인',
      '이 거래 기록을 데이터베이스에서 영구 삭제하시겠습니까? 보유 종목 현황 및 실현 수익률이 실시간 재계산됩니다.',
      () => {
        const nextTrades = trades.filter((t) => t.id !== id);
        setTrades(nextTrades);
        localStorage.setItem('stock_dashboard_trades', JSON.stringify(nextTrades));
        showToast('매매 거래 내역을 성공적으로 복구 및 삭제 완료했습니다.', 'success');
      }
    );
  };

  // [2] 배당금 CRUD
  const handleDividendSubmit = (data: Omit<Dividend, 'id' | 'created_at'> & { id?: string }) => {
    let nextDividends = [...dividends];
    if (data.id) {
      nextDividends = dividends.map((d) =>
        d.id === data.id ? { ...d, ...data, created_at: d.created_at } : d
      );
      showToast('배당 수령 연혁이 변경 보존되었습니다.', 'success');
    } else {
      const newDiv: Dividend = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      nextDividends = [newDiv, ...dividends];
      showToast('새로운 세후 실 배당 청구 연혁이 등록 완료되었습니다.', 'success');
    }

    setDividends(nextDividends);
    localStorage.setItem('stock_dashboard_dividends', JSON.stringify(nextDividends));
  };

  const handleEditDividend = (div: Dividend) => {
    setEditingDividend(div);
    setIsDividendOpen(true);
  };

  const handleDeleteDividend = (id: string) => {
    triggerConfirm(
      '배당 수령 이력 삭제',
      '이 배당 수령 내역을 시스템 상에서 완전히 복구할 수 없도록 삭제 처리하시겠습니까?',
      () => {
        const nextDividends = dividends.filter((d) => d.id !== id);
        setDividends(nextDividends);
        localStorage.setItem('stock_dashboard_dividends', JSON.stringify(nextDividends));
        showToast('배당금 수령 이력이 정상 소멸되었습니다.', 'success');
      }
    );
  };

  // [3] 투자 일지 CRUD
  const handleDiarySubmit = (data: Omit<InvestmentDiary, 'id' | 'created_at'> & { id?: string }) => {
    let nextDiaries = [...diaries];
    if (data.id) {
      nextDiaries = diaries.map((d) =>
        d.id === data.id ? { ...d, ...data, created_at: d.created_at } : d
      );
      showToast('투자 일기가 수정되었습니다.', 'success');
    } else {
      const newDiary: InvestmentDiary = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      nextDiaries = [newDiary, ...diaries];
      showToast('새로운 투자 일기가 기록되었습니다.', 'success');
    }

    setDiaries(nextDiaries);
    localStorage.setItem('stock_dashboard_diaries', JSON.stringify(nextDiaries));
  };

  const handleEditDiary = (d: InvestmentDiary, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingDiary(d);
    setIsDiaryOpen(true);
  };

  const handleDeleteDiary = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerConfirm(
      '일지 삭제 확인',
      '작성해 둔 투자 일지를 영구 삭제하시겠습니까?',
      () => {
        const nextDiaries = diaries.filter((d) => d.id !== id);
        setDiaries(nextDiaries);
        localStorage.setItem('stock_dashboard_diaries', JSON.stringify(nextDiaries));
        showToast('일기가 정상적으로 처리 폐기되었습니다.', 'success');
      }
    );
  };

  // [4] 투자 원금 CRUD
  const handlePrincipalSubmit = (data: Omit<InvestmentPrincipal, 'id' | 'created_at'> & { id?: string }) => {
    let nextPrincipals = [...principals];
    if (data.id) {
      nextPrincipals = principals.map((p) =>
        p.id === data.id ? { ...p, ...data, created_at: p.created_at } : p
      );
      showToast('원금 기록이 수정되었습니다.', 'success');
    } else {
      const newPrincipal: InvestmentPrincipal = {
        ...data,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      nextPrincipals = [newPrincipal, ...principals];
      showToast('투자 원금이 등록 완료되었습니다.', 'success');
    }

    setPrincipals(nextPrincipals);
    localStorage.setItem('stock_dashboard_principals', JSON.stringify(nextPrincipals));
  };

  const handleEditPrincipal = (p: InvestmentPrincipal, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPrincipal(p);
    setIsPrincipalOpen(true);
  };

  const handleDeletePrincipal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerConfirm(
      '원금 기록 삭제',
      '투자 원금 기록을 영구 삭제하시겠습니까?',
      () => {
        const nextPrincipals = principals.filter((p) => p.id !== id);
        setPrincipals(nextPrincipals);
        localStorage.setItem('stock_dashboard_principals', JSON.stringify(nextPrincipals));
        showToast('투자 원금 기록이 정상 삭제되었습니다.', 'success');
      }
    );
  };

  // [5] 빠른 매도 자동 완성 도우미
  const handleOpenQuickSell = (h: Holding, e: React.MouseEvent) => {
    e.stopPropagation();
    setPrefilledType('sell');
    setPrefilledStock(h.stock_name);
    setPrefilledBroker(h.broker);
    setPrefilledAvgPrice(Math.round(h.avg_price));
    setPrefilledMaxQty(h.quantity);

    setEditingTrade(null);
    setIsTradeOpen(true);
  };

  const clearPrefilled = () => {
    setPrefilledType(null);
    setPrefilledStock('');
    setPrefilledBroker('');
    setPrefilledAvgPrice(0);
    setPrefilledMaxQty(0);
  };

  // [6] 구글시트 통신 성공 시 이관 완료 콜백 처리
  const handleImportSuccess = (imported: {
    trades?: Trade[];
    dividends?: Dividend[];
    diaries?: InvestmentDiary[];
  }) => {
    if (imported.trades) {
      setTrades(imported.trades);
      localStorage.setItem('stock_dashboard_trades', JSON.stringify(imported.trades));
    }
    if (imported.dividends) {
      setDividends(imported.dividends);
      localStorage.setItem('stock_dashboard_dividends', JSON.stringify(imported.dividends));
    }
    if (imported.diaries) {
      setDiaries(imported.diaries);
      localStorage.setItem('stock_dashboard_diaries', JSON.stringify(imported.diaries));
    }
  };

  // ==========================================
  // 필터 및 가독성 용 정렬 데이터 뷰 정렬
  // ==========================================

  // 보유 종목 필터링 목록
  const filteredHoldings = holdings
    .filter((h) => {
      // 수량은 잔존하나, 필터링 시 부합되는 대상
      const matchBroker = brokerFilter ? h.broker === brokerFilter : true;
      const isPrimaryHolding = h.quantity > 0;
      return matchBroker && isPrimaryHolding;
    })
    .sort((a, b) => b.total_cost - a.total_cost);

  // 전량 매도 종목 필터링 목록 (보유 수량이 완전히 0인 종목)
  const filteredAllSold = holdings
    .filter((h) => {
      const matchBroker = brokerFilter ? h.broker === brokerFilter : true;
      const isAllSold = h.quantity === 0;
      return matchBroker && isAllSold;
    })
    .sort((a, b) => b.realized_pl - a.realized_pl);

  // 거래 내역 전체 필터링 목록 (역순 정렬로 최근 거래가 위로 오게 처리)
  const filteredTrades = [...trades]
    .sort((a, b) => new Date(b.trade_date).getTime() - new Date(a.trade_date).getTime())
    .filter((t) => {
      const matchType = historyTypeFilter ? t.trade_type === historyTypeFilter : true;
      const matchBroker = historyBrokerFilter ? t.broker === historyBrokerFilter : true;
      const matchStock = historyStockFilter ? t.stock_name === historyStockFilter : true;
      
      const tDateOnly = t.trade_date ? t.trade_date.split('T')[0] : ''; // Extract YYYY-MM-DD representation safely
      const matchStart = historyStartDate ? tDateOnly >= historyStartDate : true;
      const matchEnd = historyEndDate ? tDateOnly <= historyEndDate : true;
      
      return matchType && matchBroker && matchStock && matchStart && matchEnd;
    });

  // 배당금 리스트 정렬 (최신 수령순)
  const sortedDividends = [...dividends].sort(
    (a, b) => new Date(b.dividend_date).getTime() - new Date(a.dividend_date).getTime()
  );

  // 일지 리스트 정렬 (최신순)
  const sortedDiaries = [...diaries].sort(
    (a, b) => new Date(b.diary_date).getTime() - new Date(a.diary_date).getTime()
  );

  // 원금 리스트 정렬 (최신 입금일자순)
  const sortedPrincipals = [...principals].sort(
    (a, b) => new Date(b.principal_date).getTime() - new Date(a.principal_date).getTime()
  );

  // 거래 연혁 페이징 산정
  const totalPages = Math.ceil(filteredTrades.length / itemsPerPage);
  const paginatedTrades = filteredTrades.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatKRW = (v: number) => {
    return Math.round(v).toLocaleString('ko-KR') + '원';
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 락 스크린 분기
  if (isLocked) {
    return <LockScreen onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors duration-200 antialiased pb-12">
      {/* ===== 탑 내비 바 & 헤더 ===== */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <TrendingUp size={20} className="animate-pulse" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-950 dark:text-white leading-tight flex items-center gap-1.5">
                주식 매매 대시보드
                <span className="text-[10px] text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wide">Local db</span>
              </h1>
              <span className="text-[10px] text-slate-400 font-medium">My Local Korean Stock Portfolio Vault</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsGSheetOpen(true)}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl border border-slate-200/50 dark:border-slate-800 flex items-center gap-1.5 transition"
            >
              <Globe size={14} className="text-emerald-500" /> 클라우드 연동
            </button>
            <button
              onClick={handleResetAll}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-xl border border-rose-200/50 dark:border-rose-900/50 flex items-center gap-1.5 transition"
            >
              <Trash2 size={14} /> 전체 초기화
            </button>
            <button
              onClick={() => setIsPasswordOpen(true)}
              className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl border border-slate-200/50 dark:border-slate-800 flex items-center gap-1.5 transition"
            >
              <Lock size={14} className="text-indigo-500" /> 비밀번호 변경
            </button>
            <button
              onClick={() => {
                setEditingTrade(null);
                clearPrefilled();
                setIsTradeOpen(true);
              }}
              className="px-3.5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shadow-sm hover:shadow"
            >
              <Plus size={14} /> 거래 추가
            </button>
          </div>
        </div>
      </header>

      {/* ===== 대시보드 콘텐츠 코어 ===== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 w-full">
        {/* 요약 카드 그리드 탑재 */}
        <DashboardSummary
          trades={trades}
          dividends={dividends}
          holdings={holdings}
          weeklyPL={weeklyPL}
          monthlyPL={monthlyPL}
          onShowHoldings={handleShowHoldings}
          onShowAllHistory={handleShowAllHistory}
          onShowWeeklyHistory={handleShowWeeklyHistory}
          onShowMonthlyHistory={handleShowMonthlyHistory}
          onShowDividends={handleShowDividends}
        />

        {/* 탭 인터페이스 컨트롤러 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm flex flex-col">
          <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 bg-slate-50/50 dark:bg-slate-900/50 overflow-x-auto">
            <button
              onClick={() => setActiveTab('holdings')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'holdings'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Briefcase size={15} /> 실시간 보유종목
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'history'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ListFilter size={15} /> 전체 거래내역
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'performance'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BarChart4 size={15} /> 통계 및 매매현황
            </button>
            <button
              onClick={() => setActiveTab('dividends')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'dividends'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <CircleDollarSign size={15} /> 배당금
            </button>
            <button
              onClick={() => setActiveTab('diary')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'diary'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen size={15} /> 투자 일지
            </button>
            <button
              onClick={() => setActiveTab('principal')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'principal'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <CircleDollarSign size={15} /> 투자 원금
            </button>
            <button
              onClick={() => setActiveTab('all_sold')}
              className={`py-4 px-4 text-sm font-extrabold transition flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeTab === 'all_sold'
                  ? 'border-indigo-500 text-indigo-500'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <CheckCircle size={15} /> 전량 매도
            </button>
          </div>

          {/* ===== 탭 뷰 렌더링 블록 ===== */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {/* [1] 보유종목 탭 */}
              {activeTab === 'holdings' && (
                <motion.div
                  key="holdings"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-500">증권사 필터 :</label>
                      <select
                        value={brokerFilter}
                        onChange={(e) => setBrokerFilter(e.target.value)}
                        className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                      >
                        <option value="">전체 (All)</option>
                        {Array.from(new Set(holdings.filter((h) => h.quantity > 0).map((h) => h.broker))).map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      💡 행 우측 &apos;빠른매도&apos; 클릭 또는 종목 클릭 시 잔고 정보가 연계된 매도창이 생성됩니다.
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                          <th className="p-4">증권사</th>
                          <th className="p-4">종목명</th>
                          <th className="p-4 text-right">보유수량</th>
                          <th className="p-4 text-right">평균단가 (원)</th>
                          <th className="p-4 text-right">총 금액 (원)</th>
                          <th className="p-4 text-center">퀵 매매</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                        {filteredHoldings.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-12 text-center text-slate-400">
                              📭 보유 주식 정보가 비어 있습니다. 거래를 등록하여 평단가를 가감해 보세요!
                            </td>
                          </tr>
                        ) : (
                          filteredHoldings.map((h) => {
                            const avgVal = Math.round(h.avg_price);

                            return (
                              <tr
                                key={`${h.broker}__${h.stock_name}`}
                                onClick={(e) => handleOpenQuickSell(h, e)}
                                className="hover:bg-indigo-50/20 dark:hover:bg-slate-800/20 cursor-pointer transition-all duration-150"
                              >
                                <td className="p-4 font-bold text-indigo-500 font-mono">{h.broker}</td>
                                <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{h.stock_name}</td>
                                <td className="p-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                                  {h.quantity > 0 ? `${h.quantity.toLocaleString()}주` : '전량 청산'}
                                </td>
                                <td className="p-4 text-right font-mono text-slate-500 dark:text-slate-400">
                                  {h.quantity > 0 ? `${avgVal.toLocaleString()}원` : '-'}
                                </td>
                                <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  {h.quantity > 0 ? `${Math.round(h.total_cost).toLocaleString()}원` : '0원'}
                                </td>
                                <td className="p-4 text-center">
                                  {h.quantity > 0 ? (
                                    <button
                                      onClick={(e) => handleOpenQuickSell(h, e)}
                                      className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/40 text-rose-500 text-[10px] font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1 mx-auto"
                                    >
                                      <FolderMinus size={10} /> 퀵 매도
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-semibold">전량 종결</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* [2] 전체 거래내역 탭 */}
              {activeTab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500">유형:</label>
                        <select
                          value={historyTypeFilter}
                          onChange={(e) => {
                            setHistoryTypeFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                        >
                          <option value="">전체 (All)</option>
                          <option value="buy">매수 (Buy)</option>
                          <option value="sell">매도 (Sell)</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500">증권사:</label>
                        <select
                          value={historyBrokerFilter}
                          onChange={(e) => {
                            setHistoryBrokerFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                        >
                          <option value="">전체 (All)</option>
                          {Array.from(new Set(trades.map((t) => t.broker))).map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500">종목:</label>
                        <select
                          value={historyStockFilter}
                          onChange={(e) => {
                            setHistoryStockFilter(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                        >
                          <option value="">전체 (All)</option>
                          {Array.from(new Set(trades.map((t) => t.stock_name).filter(Boolean))).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="text-xs font-bold text-slate-500">기간:</label>
                        <select
                          onChange={(e) => {
                            const val = e.target.value;
                            const todayStr = new Date().toISOString().split('T')[0];
                            if (val === '') {
                              setHistoryStartDate('');
                              setHistoryEndDate('');
                            } else {
                              const d = new Date();
                              if (val === '1w') d.setDate(d.getDate() - 7);
                              else if (val === '1m') d.setMonth(d.getMonth() - 1);
                              else if (val === '3m') d.setMonth(d.getMonth() - 3);
                              else if (val === '6m') d.setMonth(d.getMonth() - 6);
                              else if (val === '1y') d.setFullYear(d.getFullYear() - 1);
                              
                              setHistoryStartDate(d.toISOString().split('T')[0]);
                              setHistoryEndDate(todayStr);
                            }
                            setCurrentPage(1);
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                          defaultValue=""
                        >
                          <option value="">직접입력 / 전체</option>
                          <option value="1w">최근 1주</option>
                          <option value="1m">최근 1달</option>
                          <option value="3m">최근 3달</option>
                          <option value="6m">최근 6달</option>
                          <option value="1y">최근 1년</option>
                        </select>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="date"
                            value={historyStartDate}
                            onChange={(e) => {
                              setHistoryStartDate(e.target.value);
                              setCurrentPage(1);
                            }}
                            className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          <span className="text-xs text-slate-400">~</span>
                          <input
                            type="date"
                            value={historyEndDate}
                            onChange={(e) => {
                              setHistoryEndDate(e.target.value);
                              setCurrentPage(1);
                            }}
                            className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          {(historyStartDate || historyEndDate) && (
                            <button
                              onClick={() => {
                                setHistoryStartDate('');
                                setHistoryEndDate('');
                                setCurrentPage(1);
                              }}
                              className="text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1.5 rounded-xl font-bold transition whitespace-nowrap border border-slate-200 dark:border-slate-800"
                            >
                              초기화
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setEditingTrade(null);
                        clearPrefilled();
                        setIsTradeOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition"
                    >
                      <PlusCircle size={12} /> 매매 등록
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                          <th className="p-4">거래일자</th>
                          <th className="p-4">증권사</th>
                          <th className="p-4">종목명</th>
                          <th className="p-4">유형</th>
                          <th className="p-4 text-right">수량</th>
                          <th className="p-4 text-right">단가 (원)</th>
                          <th className="p-4 text-right">평가금액 (원)</th>
                          <th className="p-4">전략메모 및 수수료</th>
                          <th className="p-4 text-center">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                        {paginatedTrades.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-12 text-center text-slate-400">
                              📭 이 조건에 만족하는 매매 거래 내역이 존재하지 않습니다.
                            </td>
                          </tr>
                        ) : (
                          paginatedTrades.map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/10">
                              <td className="p-4 text-slate-400 font-mono">{formatDate(t.trade_date)}</td>
                              <td className="p-4 font-bold text-indigo-500">{t.broker}</td>
                              <td className="p-4 font-bold text-slate-900 dark:text-white">{t.stock_name}</td>
                              <td className="p-4">
                                <span
                                  className={`px-2 py-0.5 text-[10px] rounded-md font-extrabold ${
                                    t.trade_type === 'buy'
                                      ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20'
                                      : 'bg-blue-50 text-blue-500 dark:bg-blue-950/20'
                                  }`}
                                >
                                  {t.trade_type === 'buy' ? '매수' : '매도'}
                                </span>
                              </td>
                              <td className="p-4 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                                {t.quantity}주
                              </td>
                              <td className="p-4 text-right font-mono text-slate-500 dark:text-slate-400">
                                {t.price.toLocaleString()}원
                              </td>
                              <td className={`p-4 text-right font-mono font-bold ${
                                t.trade_type === 'buy'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}>
                                {t.total_amount.toLocaleString()}원
                              </td>
                              <td className="p-4 text-slate-400 max-w-xs truncate italic">{t.memo || '-'}</td>
                              <td className="p-3 text-center">
                                <div className="flex justify-center gap-1.5">
                                  <button
                                    onClick={() => handleEditTrade(t)}
                                    className="p-1.5 hover:bg-indigo-50 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-500 rounded-lg transition"
                                    title="수정"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTrade(t.id)}
                                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-500 rounded-lg transition"
                                    title="삭제"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* 페이지네이션 인터페이스 */}
                  {totalPages > 1 && (
                    <div className="flex justify-center gap-1.5 pt-4">
                      <button
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
                      >
                        이전
                      </button>
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                            currentPage === i + 1
                              ? 'bg-indigo-500 text-white shadow-sm'
                              : 'border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
                      >
                        다음
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* [3] 매매현황 통계 차트 뷰 */}
              {activeTab === 'performance' && (
                <motion.div
                  key="performance"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <CustomCharts trades={trades} holdings={holdings} />
                </motion.div>
              )}

              {/* [4] 배당금 관리 탭 */}
              {activeTab === 'dividends' && (
                <motion.div
                  key="dividends"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-500 font-semibold">
                      💰 주주가치로 실현된 배당수령 원화 내역입니다. 통계 원가는 실익 손익과 별도로 가산됩니다.
                    </span>
                    <button
                      onClick={() => {
                        setEditingDividend(null);
                        setIsDividendOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition"
                    >
                      <PlusCircle size={12} /> 배당 수령 등록
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                          <th className="p-4">증권사</th>
                          <th className="p-4">수령 일자</th>
                          <th className="p-4 text-right">수령액 (원)</th>
                          <th className="p-4">메모</th>
                          <th className="p-4 text-center">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                        {sortedDividends.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-12 text-center text-slate-400">
                              📭 아직 등록된 주주 배당 내역이 존재하지 않습니다. 배당을 누적하여 수동 현금을 키우십시오!
                            </td>
                          </tr>
                        ) : (
                          sortedDividends.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/10">
                              <td className="p-4 font-bold text-indigo-500">{d.broker}</td>
                              <td className="p-4 text-slate-400 font-mono">{formatDate(d.dividend_date)}</td>
                              <td className="p-4 text-right font-mono font-bold text-emerald-500">
                                {d.net_amount.toLocaleString()}원
                              </td>
                              <td className="p-4 text-slate-400 max-w-xs truncate italic">{d.memo || '-'}</td>
                              <td className="p-3 text-center">
                                <div className="flex justify-center gap-1.5">
                                  <button
                                    onClick={() => handleEditDividend(d)}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-500 rounded-lg transition"
                                    title="수정"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDividend(d.id)}
                                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-500 rounded-lg transition"
                                    title="삭제"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* [5] 투자 일지 탭 - 고전적인 목록 형태 대신에 고안된 달력 우선 뷰 적용 */}
              {activeTab === 'diary' && (
                <motion.div
                  key="diary"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <DiaryCalendar
                    diaries={diaries}
                    onAddDiary={(dateStr) => {
                      setDiaryPrefilledDate(dateStr);
                      setEditingDiary(null);
                      setIsDiaryOpen(true);
                    }}
                    onEditDiary={(diary, e) => {
                      e.stopPropagation();
                      setEditingDiary(diary);
                      setIsDiaryOpen(true);
                    }}
                    onDeleteDiary={(id, e) => {
                      e.stopPropagation();
                      handleDeleteDiary(id, e);
                    }}
                  />
                </motion.div>
              )}

              {/* [6] 투자 원금 탭 */}
              {activeTab === 'principal' && (
                <motion.div
                  key="principal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-xs text-slate-500 font-semibold block">
                        🏦 시드머니 투자 원금 관리 테이블입니다. 은행에서 투입된 자본 원금과 대응 증권사/실제 집행금액을 추적합니다.
                      </span>
                      {sortedPrincipals.length > 0 && (
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1.5 flex gap-4">
                          <span>총 은행 원금: <span className="text-indigo-500 font-mono">{sortedPrincipals.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}원</span></span>
                          <span>총 증권사 원금: <span className="text-emerald-500 font-mono">{sortedPrincipals.reduce((sum, p) => sum + p.investment_amount, 0).toLocaleString()}원</span></span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setEditingPrincipal(null);
                        setIsPrincipalOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition self-start sm:self-center"
                    >
                      <PlusCircle size={12} /> 투자 원금 등록
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                          <th className="p-4">입금 일자</th>
                          <th className="p-4">출처 은행명</th>
                          <th className="p-4 text-right">은행 원입금액 (원)</th>
                          <th className="p-4">세부 내용 / 메모</th>
                          <th className="p-4">투자 증권사</th>
                          <th className="p-4 text-right">증권사 계좌 투입금 (원)</th>
                          <th className="p-4 text-center">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                        {sortedPrincipals.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-12 text-center text-slate-400">
                              📭 아직 등록된 투자 원금(시드머니) 내역이 존재하지 않습니다.
                            </td>
                          </tr>
                        ) : (
                          sortedPrincipals.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/10">
                              <td className="p-4 text-slate-400 font-mono">{formatDate(p.principal_date || new Date().toISOString())}</td>
                              <td className="p-4 font-bold text-slate-900 dark:text-white">{p.bank_name}</td>
                              <td className="p-4 text-right font-mono font-bold text-slate-800 dark:text-slate-100">
                                {p.amount.toLocaleString()}원
                              </td>
                              <td className="p-4 text-slate-450 dark:text-slate-400 italic font-normal max-w-xs truncate">{p.description || '-'}</td>
                              <td className="p-4 font-bold text-indigo-500">{p.investment_broker}</td>
                              <td className="p-4 text-right font-mono font-bold text-emerald-500">
                                {p.investment_amount.toLocaleString()}원
                              </td>
                              <td className="p-3 text-center">
                                <div className="flex justify-center gap-1.5">
                                  <button
                                    onClick={(e) => handleEditPrincipal(p, e)}
                                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-500 rounded-lg transition"
                                    title="수정"
                                  >
                                    <Edit2 size={12} />
                                  </button>
                                  <button
                                    onClick={(e) => handleDeletePrincipal(p.id, e)}
                                    className="p-1.5 hover:bg-rose-50 dark:hover:bg-slate-850 text-slate-500 hover:text-rose-500 rounded-lg transition"
                                    title="삭제"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* [7] 전량 매도 탭 */}
              {activeTab === 'all_sold' && (
                <motion.div
                  key="all_sold"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-xs text-slate-500 font-semibold block">
                        📉 보유 수량이 0인 완결된 투자(전량 매도) 종목들의 역사적 매매 실익 및 수익률 기록 보관소입니다.
                      </span>
                      {filteredAllSold.length > 0 && (
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1.5 flex flex-wrap gap-4">
                          <span>전량 매도 종목 수: <span className="text-indigo-500 font-mono">{filteredAllSold.length}개</span></span>
                          <span>총 실현 손익합계: <span className={`${filteredAllSold.reduce((sum, h) => sum + h.realized_pl, 0) >= 0 ? 'text-rose-500' : 'text-blue-500'} font-mono`}>{filteredAllSold.reduce((sum, h) => sum + h.realized_pl, 0).toLocaleString()}원</span></span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-500">증권사 필터 :</label>
                      <select
                        value={brokerFilter}
                        onChange={(e) => setBrokerFilter(e.target.value)}
                        className="text-xs font-semibold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900"
                      >
                        <option value="">전체 (All)</option>
                        {Array.from(new Set(holdings.map((h) => h.broker))).map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                          <th className="p-4">증권사</th>
                          <th className="p-4">종목명 / 코드</th>
                          <th className="p-4 text-right font-semibold">총 매수대금 (원)</th>
                          <th className="p-4 text-right font-semibold">총 매도대금 (원)</th>
                          <th className="p-4 text-right font-semibold">종결 실현손익 (원)</th>
                          <th className="p-4 text-right font-semibold">최종 수익률 (%)</th>
                          <th className="p-4 text-center">진행 상태</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                        {filteredAllSold.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-12 text-center text-slate-400">
                              📭 매매가 완전히 종결되어 수량이 0인 전량 매도 종목 내역이 없습니다.
                            </td>
                          </tr>
                        ) : (
                          filteredAllSold.map((h) => {
                            const realizedROI = h.cum_buy > 0 ? (h.realized_pl / h.cum_buy) * 100 : 0;
                            const isPositive = h.realized_pl > 0;
                            const isZero = h.realized_pl === 0;

                            return (
                              <tr
                                key={`${h.broker}__${h.stock_name}`}
                                className="hover:bg-slate-50/60 dark:hover:bg-slate-800/10 cursor-default transition-all duration-150"
                              >
                                <td className="p-4 font-bold text-indigo-500 font-mono">{h.broker}</td>
                                <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                                  {h.stock_name}
                                  {h.stock_code && (
                                    <span className="text-[10px] text-slate-400 font-normal font-mono block">
                                      {h.stock_code}
                                    </span>
                                  )}
                                </td>
                                <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  {Math.round(h.cum_buy).toLocaleString()}원
                                </td>
                                <td className="p-4 text-right font-mono text-slate-600 dark:text-slate-400">
                                  {Math.round(h.cum_sell).toLocaleString()}원
                                </td>
                                <td className={`p-4 text-right font-mono font-bold ${
                                  isZero ? 'text-slate-500' : isPositive ? 'text-rose-500' : 'text-blue-500'
                                }`}>
                                  {!isZero && (isPositive ? '+' : '')}
                                  {Math.round(h.realized_pl).toLocaleString()}원
                                </td>
                                <td className={`p-4 text-right font-mono font-bold ${
                                  isZero ? 'text-slate-500' : isPositive ? 'text-rose-500' : 'text-blue-500'
                                }`}>
                                  {!isZero && (isPositive ? '+' : '')}
                                  {realizedROI.toFixed(2)}%
                                </td>
                                <td className="p-4 text-center">
                                  <span className="text-[10px] py-1 px-2.5 rounded-full border bg-slate-50 dark:bg-slate-800 border-slate-200/50 dark:border-slate-800 text-slate-400 font-bold">
                                    청산 완료
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* ===== GOOGLE SHEET MODULE MODAL ===== */}
      <GSheetModal
        isOpen={isGSheetOpen}
        onClose={() => setIsGSheetOpen(false)}
        trades={trades}
        dividends={dividends}
        diaries={diaries}
        onImportSuccess={handleImportSuccess}
        showToast={showToast}
      />

      {/* ===== ACTION FORMS INLINE MODALS ===== */}
      <TradeModal
        isOpen={isTradeOpen}
        onClose={() => {
          setIsTradeOpen(false);
          setEditingTrade(null);
          clearPrefilled();
        }}
        onSubmit={handleTradeSubmit}
        editingTrade={editingTrade}
        holdings={holdings}
        prefilledType={prefilledType}
        prefilledStock={prefilledStock}
        prefilledBroker={prefilledBroker}
        prefilledAvgPrice={prefilledAvgPrice}
        prefilledMaxQty={prefilledMaxQty}
      />

      <DividendModal
        isOpen={isDividendOpen}
        onClose={() => {
          setIsDividendOpen(false);
          setEditingDividend(null);
        }}
        onSubmit={handleDividendSubmit}
        editingDividend={editingDividend}
      />

      <DiaryModal
        isOpen={isDiaryOpen}
        onClose={() => {
          setIsDiaryOpen(false);
          setEditingDiary(null);
          setDiaryPrefilledDate(null);
        }}
        onSubmit={handleDiarySubmit}
        editingDiary={editingDiary}
        prefilledDate={diaryPrefilledDate}
      />

      <PrincipalModal
        isOpen={isPrincipalOpen}
        onClose={() => {
          setIsPrincipalOpen(false);
          setEditingPrincipal(null);
        }}
        onSubmit={handlePrincipalSubmit}
        editingPrincipal={editingPrincipal}
      />

      <PasswordModal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
        onSuccess={(msg) => showToast(msg, 'success')}
      />

      {/* ===== CUSTOM ACCORDION CONFIRM DIALOG ===== */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-[2000] p-4 animate-fadeIn">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm overflow-hidden p-6 border border-slate-100 dark:border-slate-800 shadow-2xl"
            >
              <div className="flex gap-3 items-start mb-3">
                <span className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    {confirmModal.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                    {confirmModal.msg}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={confirmModal.onOk}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl shadow-sm transition"
                >
                  영구삭제
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===== GLOBAL TOAST FEEDBACK ===== */}
      <AnimatePresence>
        {toast.msg && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className={`fixed bottom-6 right-6 px-4.5 py-3.5 rounded-2xl shadow-xl border z-[9999] flex items-center gap-2 text-xs font-bold ${
              toast.type === 'error'
                ? 'bg-rose-50 text-rose-600 border-rose-200/60 dark:bg-slate-900 dark:text-rose-400 dark:border-rose-900/30'
                : 'bg-indigo-900 text-white border-indigo-800 dark:bg-emerald-900 dark:text-white dark:border-emerald-800'
            }`}
          >
            <CheckCircle size={14} className={toast.type === 'error' ? 'text-rose-500' : 'text-indigo-300 dark:text-emerald-300'} />
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

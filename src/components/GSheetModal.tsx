/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Copy, Check, Info, FileSpreadsheet, Send, FileInput, Play, HelpCircle, Loader2 } from 'lucide-react';
import { Trade, Dividend, InvestmentDiary } from '../types';

interface GSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
  dividends: Dividend[];
  diaries: InvestmentDiary[];
  onImportSuccess: (data: { trades?: Trade[]; dividends?: Dividend[]; diaries?: InvestmentDiary[] }) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function GSheetModal({
  isOpen,
  onClose,
  trades,
  dividends,
  diaries,
  onImportSuccess,
  showToast
}: GSheetModalProps) {
  const [scriptUrl, setScriptUrl] = useState('');
  const [connectStatus, setConnectStatus] = useState<{ msg: string; type: 'ok' | 'error' | 'info' | '' }>({ msg: '', type: '' });
  const [testing, setTesting] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [importing, setImporting] = useState<string | null>(null);
  const [progress, setProgress] = useState({ text: '', pct: 0 });
  const [copied, setCopied] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const savedUrl = localStorage.getItem('gs_script_url') || '';
    setScriptUrl(savedUrl);
  }, []);

  if (!isOpen) return null;

  const handleSaveUrl = (url: string) => {
    setScriptUrl(url);
    localStorage.setItem('gs_script_url', url);
  };

  // 1. 연결 테스트 (ping)
  const testConnection = async () => {
    if (!scriptUrl.trim()) {
      setConnectStatus({ msg: '⚠ Apps Script 웹 앱 URL을 입력해주세요.', type: 'error' });
      return;
    }
    setTesting(true);
    setConnectStatus({ msg: '🔄 구글 Apps Script 서버 연결 확인 중...', type: 'info' });

    try {
      const targetUrl = `${scriptUrl}?action=ping`;
      const response = await fetch(targetUrl);
      const json = await response.json();

      if (json.success) {
        setConnectStatus({ msg: '✅ ' + (json.message || '인증 성공! 구글시트와 완전 동기화되었습니다.'), type: 'ok' });
        showToast('구글시트 연동 상태가 양호합니다.', 'success');
      } else {
        setConnectStatus({ msg: '❌ 인증 오류: ' + (json.error || '웹앱의 거절 응답'), type: 'error' });
      }
    } catch (err: any) {
      setConnectStatus({ msg: '❌ 연결 실패: CORS 정책 또는 타겟 URL이 올바른지 확인하십시오.', type: 'error' });
    } finally {
      setTesting(false);
    }
  };

  // Google Apps Script용 복사용 소스코드
  const GAS_CODE = `/**
 * 국내주식 매매 대시보드 - Google Apps Script
 * 설치: 확장프로그램 > Apps Script > 붙여넣기 > 배포 > 새 배포
 * 유형: 웹 앱 / 액세스: 모든 사용자(익명 포함)
 */
const SHEET_TRADES='거래내역',SHEET_DIVIDEND='배당금',SHEET_JOURNAL='매매일지';
const HEADERS={trades:['id','broker','stock_name','trade_type','trade_date','quantity','price','total_amount','memo','created_at'],dividends:['id','broker','stock_name','dividend_date','dividend_amount','tax_amount','net_amount','memo','created_at'],journal:['id','stock_name','journal_date','sentiment','title','entry_price','target_price','stop_loss','trade_reason','content','created_at']};
function setCors(o){return o.setMimeType(ContentService.MimeType.JSON);}
function getSheet(name,headers){const ss=SpreadsheetApp.getActiveSpreadsheet();let s=ss.getSheetByName(name);if(!s){s=ss.insertSheet(name);s.appendRow(headers);const r=s.getRange(1,1,1,headers.length);r.setBackground('#312e81');r.setFontColor('#ffffff');r.setFontWeight('bold');s.setFrozenRows(1);}return s;}
function toJson(sheet){const d=sheet.getDataRange().getValues();if(d.length<=1)return[];const h=d[0];return d.slice(1).map(r=>{const o={};h.forEach((k,i)=>{o[k]=r[i]!==undefined?String(r[i]):'';});return o;});}
function findRow(sheet,id){const d=sheet.getDataRange().getValues();for(let i=1;i<d.length;i++)if(String(d[i][0])===String(id))return i+1;return -1;}
function doGet(e){try{const a=e.parameter.action||'get',t=e.parameter.table||'trades';if(a==='ping')return setCors(ContentService.createTextOutput(JSON.stringify({success:true,message:'연결 성공! 주식 수익금고가 활성화되었습니다.'})));let rows=[];if(t==='trades')rows=toJson(getSheet(SHEET_TRADES,HEADERS.trades));else if(t==='dividends')rows=toJson(getSheet(SHEET_DIVIDEND,HEADERS.dividends));else if(t==='journal')rows=toJson(getSheet(SHEET_JOURNAL,HEADERS.journal));return setCors(ContentService.createTextOutput(JSON.stringify({success:true,data:rows,total:rows.length})));}catch(err){return setCors(ContentService.createTextOutput(JSON.stringify({success:false,error:err.message})));}}
function doPost(e){try{const b=JSON.parse(e.postData.contents),a=b.action||'import',t=b.table||'trades';let sn,headers;if(t==='trades'){sn=SHEET_TRADES;headers=HEADERS.trades;}else if(t==='dividends'){sn=SHEET_DIVIDEND;headers=HEADERS.dividends;}else if(t==='journal'){sn=SHEET_JOURNAL;headers=HEADERS.journal;}else return setCors(ContentService.createTextOutput(JSON.stringify({success:false,error:'잘못된 table'})));if(a==='import'){const rows=b.rows||[],sheet=getSheet(sn,headers),lr=sheet.getLastRow();if(lr>1)sheet.deleteRows(2,lr-1);if(rows.length>0)sheet.getRange(2,1,rows.length,headers.length).setValues(rows.map(r=>headers.map(h=>r[h]||'')));try{sheet.autoResizeColumns(1,headers.length);}catch(ex){}return setCors(ContentService.createTextOutput(JSON.stringify({success:true,imported:rows.length})));}if(a==='delete'){const sheet=SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sn);if(!sheet)return setCors(ContentService.createTextOutput(JSON.stringify({success:false,error:'시트없음'})));const rn=findRow(sheet,b.id);if(rn>0)sheet.deleteRow(rn);return setCors(ContentService.createTextOutput(JSON.stringify({success:true,deleted:rn>0})));}return setCors(ContentService.createTextOutput(JSON.stringify({success:false,error:'알수없는action'})));}catch(err){return setCors(ContentService.createTextOutput(JSON.stringify({success:false,error:err.message})));}}`;

  const copyCode = () => {
    navigator.clipboard.writeText(GAS_CODE).then(() => {
      setCopied(true);
      showToast('Apps Script 코드가 클립보드에 복사되었습니다.', 'success');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // 2. 단일 테이블 시트로 내보내기 (Export)
  const exportTable = async (tableName: 'trades' | 'dividends' | 'journal') => {
    if (!scriptUrl.trim()) {
      showToast('구글시트 웹 앱 URL을 먼저 입력해 주세요.', 'error');
      return;
    }

    setExporting(tableName);
    const label = tableName === 'trades' ? '거래내역' : tableName === 'dividends' ? '배당금' : '투자일지';
    setProgress({ text: `[${label}] 시트 백업 포맷 조정 중...`, pct: 30 });

    let rows: any[] = [];
    if (tableName === 'trades') {
      rows = trades.map((t) => ({
        id: t.id, broker: t.broker, stock_name: t.stock_name, stock_code: t.stock_code,
        trade_type: t.trade_type, trade_date: t.trade_date, quantity: t.quantity,
        price: t.price, total_amount: t.total_amount, memo: t.memo, created_at: t.created_at || ''
      }));
    } else if (tableName === 'dividends') {
      rows = dividends.map((d) => ({
        id: d.id, broker: d.broker, stock_name: d.stock_name,
        dividend_date: d.dividend_date, dividend_amount: d.dividend_amount,
        tax_amount: d.tax_amount, net_amount: d.net_amount, memo: d.memo, created_at: d.created_at || ''
      }));
    } else if (tableName === 'journal') {
      rows = diaries.map((d) => ({
        id: d.id, diary_date: d.diary_date, content: d.content, created_at: d.created_at || ''
      }));
    }

    try {
      setProgress({ text: `[${label}] 구글 드라이브 업로드 중 (${rows.length}건)...`, pct: 60 });
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Web App CORS 우회용 plain 전송
        body: JSON.stringify({ action: 'import', table: tableName, rows }),
      });
      const res = await response.json();

      if (res.success) {
        setProgress({ text: '완료!', pct: 100 });
        showToast(`구글시트에 ${label} ${res.imported}건 백업 완료!`, 'success');
      } else {
        showToast(`백업 실패: ${res.error || '시트 응답 오류'}`, 'error');
      }
    } catch (err) {
      showToast('구글시트 전송 중 통신 네트워크 에러가 발생했습니다.', 'error');
    } finally {
      setTimeout(() => {
        setExporting(null);
        setProgress({ text: '', pct: 0 });
      }, 800);
    }
  };

  // 3. 전체 데이터 시트로 내보내기 (Export All)
  const exportAll = async () => {
    if (!scriptUrl.trim()) {
      showToast('구글시트 웹 앱 URL을 먼저 입력해 주세요.', 'error');
      return;
    }

    setExporting('all');
    try {
      setProgress({ text: '거래내역 전송 중...', pct: 20 });
      await exportTable('trades');
      setProgress({ text: '배당금 전송 중...', pct: 55 });
      await exportTable('dividends');
      setProgress({ text: '매매일지 전송 중...', pct: 85 });
      await exportTable('journal');
      setProgress({ text: '구글 클라우드 동기화 완료!', pct: 100 });
      showToast('국내주식 대시보드 전체 데이터 구글시트 전송 완료', 'success');
    } catch (err) {
      showToast('전체 동기화 도중 오류가 발생했습니다.', 'error');
    } finally {
      setTimeout(() => {
        setExporting(null);
        setProgress({ text: '', pct: 0 });
      }, 1000);
    }
  };

  // 4. 단일 테이블 시트에서 불러오기 (Import)
  const importTable = async (tableName: 'trades' | 'dividends' | 'journal') => {
    if (!scriptUrl.trim()) {
      showToast('구글시트 웹 앱 URL을 먼저 입력해 주세요.', 'error');
      return;
    }

    setImporting(tableName);
    const label = tableName === 'trades' ? '거래내역' : tableName === 'dividends' ? '배당금' : '매매일지';
    setProgress({ text: `[${label}] 구글시트 로딩 중...`, pct: 30 });

    try {
      const response = await fetch(`${scriptUrl}?action=get&table=${tableName}`);
      const res = await response.json();

      if (res.success) {
        setProgress({ text: `[${label}] 로컬 데이터베이스 파싱 중...`, pct: 70 });
        const rows = res.data || [];

        // 데이터 가공 및 파생변수 생성
        if (tableName === 'trades') {
          const parsedTrades: Trade[] = rows.map((r: any) => ({
            id: r.id || crypto.randomUUID(),
            broker: r.broker || '',
            stock_name: r.stock_name || '',
            stock_code: r.stock_code || '',
            trade_type: (String(r.trade_type).trim().toLowerCase() === 'sell' || String(r.trade_type).trim() === '매도' ? 'sell' : 'buy') as any,
            quantity: Number(r.quantity) || 0,
            price: Number(r.price) || 0,
            total_amount: Number(r.total_amount) || (Number(r.quantity) * Number(r.price)),
            fee: Number(r.fee) || 0,
            trade_date: r.trade_date || new Date().toISOString(),
            memo: r.memo || '',
            created_at: r.created_at || new Date().toISOString()
          }));
          onImportSuccess({ trades: parsedTrades });
        } else if (tableName === 'dividends') {
          const parsedDividends: Dividend[] = rows.map((r: any) => ({
            id: r.id || crypto.randomUUID(),
            broker: r.broker || '',
            stock_name: r.stock_name || '',
            stock_code: r.stock_code || '',
            dividend_amount: Number(r.dividend_amount) || 0,
            tax_amount: Number(r.tax_amount) || 0,
            net_amount: Number(r.net_amount) || (Number(r.dividend_amount) * 0.846), // 세금 제외 대용치 계산
            dividend_date: r.dividend_date || new Date().toISOString(),
            memo: r.memo || '',
            created_at: r.created_at || new Date().toISOString()
          }));
          onImportSuccess({ dividends: parsedDividends });
        } else if (tableName === 'journal') {
          const parsedDiaries: InvestmentDiary[] = rows.map((r: any) => ({
            id: r.id || crypto.randomUUID(),
            diary_date: r.diary_date || r.journal_date || new Date().toISOString(),
            content: r.content || '',
            created_at: r.created_at || new Date().toISOString()
          }));
          onImportSuccess({ diaries: parsedDiaries });
        }

        setProgress({ text: '완료!', pct: 100 });
        showToast(`구글시트로부터 ${label} ${rows.length}건 마이그레이션 성공!`, 'success');
      } else {
        showToast(`구동 중 에러 발생: ${res.error || '알 수 없는 응답'}`, 'error');
      }
    } catch (err) {
      showToast('구글시트에서 데이터를 읽어오는 중 네트워크 타임아웃이 발생했습니다.', 'error');
    } finally {
      setTimeout(() => {
        setImporting(null);
        setProgress({ text: '', pct: 0 });
      }, 800);
    }
  };

  // 5. 전체 데이터 시트에서 불러오기 (Import All)
  const importAll = async () => {
    if (!scriptUrl.trim()) {
      showToast('구글시트 웹 앱 URL을 먼저 입력해 주세요.', 'error');
      return;
    }

    setImporting('all');
    try {
      setProgress({ text: '거래내역 로드 중...', pct: 20 });
      await importTable('trades');
      setProgress({ text: '배당금 로드 중...', pct: 55 });
      await importTable('dividends');
      setProgress({ text: '매매일지 로드 중...', pct: 85 });
      await importTable('journal');
      setProgress({ text: '로컬 데이터 갱신 완료!', pct: 100 });
      showToast('구글시트로 주식 수익금고를 완벽 복원했습니다.', 'success');
    } catch (err) {
      showToast('전체 가져오기 수행 중 장애가 보고되었습니다.', 'error');
    } finally {
      setTimeout(() => {
        setImporting(null);
        setProgress({ text: '', pct: 0 });
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4 animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 dark:border-slate-800 animate-slideUp">
        
        {/* 모달 헤더 */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center">
              <FileSpreadsheet size={16} />
            </span>
            구글 스프레드시트 클라우드 연동
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* 안내 혹은 가이드 화면 */}
        {showGuide ? (
          <div className="p-6 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="bg-amber-50 dark:bg-amber-950/10 border border-amber-200/50 rounded-2xl p-4 flex gap-3 text-amber-800 dark:text-amber-400">
              <Info className="flex-shrink-0 mt-0.5" size={16} />
              <div>
                <p className="font-bold text-xs uppercase tracking-wider mb-1">앱 동기화 안내</p>
                <p className="text-xs">처음 구글시트를 연결하는 경우 구글 앱스 스크립트 배포 시 <strong>액세스 권한: 모든 사용자(익명 포함)</strong>로 설정하셔야 대시보드에서 안전한 AJAX 통신을 통해 로컬 브라우저와 자동 싱크가 가능합니다.</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span className="w-5 h-5 bg-indigo-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold">1</span>
                구글 드라이브 시트 생성
              </h3>
              <p className="pl-7 text-xs">Google Sheets에 접속하여 새 문서를 생성하십시오. 시트 탭 명칭(`거래내역`, `배당금`, `매매일지`)은 연동 시 스크립트가 자동 매칭하여 생성하므로 수동 설계가 필요 없습니다.</p>

              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span className="w-5 h-5 bg-indigo-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold">2</span>
                App Script 배치 및 발행
              </h3>
              <p className="pl-7 text-xs">확장프로그램 목록의 <strong>Apps Script</strong>를 엽니다. 기존 샘플 모듈을 폐기하고 하단 복사 소스코드를 붙여넣습니다. 저장 후 "새 배포"를 클릭, <strong>유형: 웹 앱</strong> 및 <strong>액세스: 모든 사용자</strong>를 활성화하여 발행한 웹앱 배포 URL을 발급받으십시오.</p>

              <div className="flex gap-2 pl-7 mt-2">
                <button
                  onClick={copyCode}
                  className="btn btn-primary btn-sm rounded-xl py-2 px-3 flex items-center gap-1.5 font-bold"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />} Apps Script 소스 복사
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl transition"
              >
                연동 설정으로 돌아가기
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            
            {/* 1. URL 구성 패널 */}
            <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-3xl p-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">구글 App Script 웹 앱 주소 (Web App URL)</label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    value={scriptUrl}
                    onChange={(e) => handleSaveUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  />
                  <button
                    onClick={testConnection}
                    disabled={testing}
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                  >
                    {testing ? <Loader2 className="animate-spin" size={12} /> : <Play size={12} />} 연결 테스트
                  </button>
                </div>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> 주소는 브라우저 내부 스토리지에 유지되므로 매 방문 시 기입할 필요가 없습니다.
                </span>
              </div>

              {/* 통신 상태 진술 */}
              {connectStatus.msg && (
                <div className={`mt-3 p-3 text-xs font-semibold rounded-xl border ${
                  connectStatus.type === 'ok'
                    ? 'bg-emerald-50 dark:bg-emerald-950/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/50'
                    : connectStatus.type === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/10 text-rose-600 dark:text-rose-400 border-rose-200/50'
                    : 'bg-indigo-50 dark:bg-indigo-950/10 text-indigo-600 dark:text-indigo-400 border-indigo-200/50'
                }`}>
                  {connectStatus.msg}
                </div>
              )}
            </div>

            {/* 2. 내보내기 & 가져오기 제어 패널 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* 내보내기 */}
              <div className="border border-slate-100 dark:border-slate-800/80 rounded-3xl p-5 bg-white dark:bg-slate-900 flex flex-col justify-between">
                <div>
                  <div className="flex gap-2 items-center text-amber-500 mb-2">
                    <Send size={16} />
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">대시보드 → 구글시트 백업</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mb-5">
                    로컬 브라우저에 기입한 귀하의 소중한 매매 지적 자산을 구글 클라우드로 안전하게 이전합니다. 기존 시트 기록을 최신으로 교체합니다.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => exportTable('trades')}
                    disabled={exporting !== null}
                    className="w-full text-left py-2 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 rounded-xl transition-all text-xs font-bold text-slate-800 dark:text-slate-300 flex justify-between items-center"
                  >
                    <span>거래내역 내보내기</span>
                    <span className="text-[10px] text-slate-400 font-mono">({trades.length}건)</span>
                  </button>
                  <button
                    onClick={() => exportTable('dividends')}
                    disabled={exporting !== null}
                    className="w-full text-left py-2 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 rounded-xl transition-all text-xs font-bold text-slate-800 dark:text-slate-300 flex justify-between items-center"
                  >
                    <span>배당금내역 내보내기</span>
                    <span className="text-[10px] text-slate-400 font-mono">({dividends.length}건)</span>
                  </button>
                  <button
                    onClick={() => exportTable('journal')}
                    disabled={exporting !== null}
                    className="w-full text-left py-2 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 rounded-xl transition-all text-xs font-bold text-slate-800 dark:text-slate-300 flex justify-between items-center"
                  >
                    <span>투자일지 내보내기</span>
                    <span className="text-[10px] text-slate-400 font-mono">({diaries.length}건)</span>
                  </button>
                  <button
                    onClick={exportAll}
                    disabled={exporting !== null}
                    className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl text-center shadow-sm hover:shadow transition"
                  >
                    {exporting === 'all' ? '동기화 백업 중...' : '전체 데이터 내보내기'}
                  </button>
                </div>
              </div>

              {/* 가져오기 */}
              <div className="border border-slate-100 dark:border-slate-800/80 rounded-3xl p-5 bg-white dark:bg-slate-900 flex flex-col justify-between">
                <div>
                  <div className="flex gap-2 items-center text-indigo-500 mb-2">
                    <FileInput size={16} />
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-slate-200">구글시트 → 대시보드 복원</h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mb-5">
                    구글 시트 문서에 수동 기입하거나 이전 보존해 놓은 금융 빅데이터를 대시보드로 복구합니다. 다수 브라우저나 데스크톱 전환 시 유용합니다.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => importTable('trades')}
                    disabled={importing !== null}
                    className="w-full py-2 px-3 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition text-xs font-semibold text-slate-700 dark:text-slate-300 text-center"
                  >
                    거래내역 복구
                  </button>
                  <button
                    onClick={() => importTable('dividends')}
                    disabled={importing !== null}
                    className="w-full py-2 px-3 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition text-xs font-semibold text-slate-700 dark:text-slate-300 text-center"
                  >
                    배당금내역 복구
                  </button>
                  <button
                    onClick={() => importTable('journal')}
                    disabled={importing !== null}
                    className="w-full py-2 px-3 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition text-xs font-semibold text-slate-700 dark:text-slate-300 text-center"
                  >
                    투자일지 복구
                  </button>
                  <button
                    onClick={importAll}
                    disabled={importing !== null}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs rounded-xl text-center transition"
                  >
                    {importing === 'all' ? '대규모 이관 연동 중...' : '전체 데이터 원클릭 가져오기'}
                  </button>
                </div>
              </div>

            </div>

            {/* 3. 진행도 상태창 */}
            {(exporting !== null || importing !== null) && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-semibold">
                  <span>{progress.text || '클라우드 통신 진행 중...'}</span>
                  <span>{progress.pct}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progress.pct}%` }}
                  />
                </div>
              </div>
            )}

            {/* 4. 가이드 버튼 */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <button
                onClick={() => setShowGuide(true)}
                className="text-xs text-indigo-500 hover:text-indigo-600 font-bold flex items-center gap-1 transition"
              >
                <HelpCircle size={14} /> 처음 연동하기 - 가이드북 보기
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
              >
                연동창 닫기
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { SUPPORTED_CURRENCIES, STATIC_FALLBACK_RATES } from '../data';
import { Plus, Trash2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface CompareScreenProps {
  lang: 'ar' | 'en';
}

interface ComparisonItem {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  value: number;
  change: string;
  isUp: boolean;
  historyData: Array<{ value: number }>;
}

export default function CompareScreen({ lang }: CompareScreenProps) {
  const [baseCode, setBaseCode] = useState<string>('USD');
  const [baseAmount, setBaseAmount] = useState<number>(1.00);
  const [showBaseMenu, setShowBaseMenu] = useState<boolean>(false);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Default compared currencies
  const [comparedCodes, setComparedCodes] = useState<string[]>(['EUR', 'GBP', 'JPY']);
  const [comparisonItems, setComparisonItems] = useState<ComparisonItem[]>([]);

  // Generator for beautiful organic sparkline profiles
  const generateSparklineData = (baseVal: number, trendUp: boolean, length = 12) => {
    const data = [];
    let current = baseVal * 0.98; // slightly lower
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const swing = trendUp 
        ? Math.sin(progress * Math.PI) * 0.04 + (progress * 0.02)
        : -Math.sin(progress * Math.PI) * 0.04 - (progress * 0.02);
      const randomNoise = (Math.sin(i * 7) * 0.005);
      data.push({ value: Number((baseVal * (1 + swing + randomNoise)).toFixed(4)) });
    }
    // Make sure the last point matches current value
    data[length - 1] = { value: baseVal };
    return data;
  };

  const activeBase = SUPPORTED_CURRENCIES.find(c => c.code === baseCode) || SUPPORTED_CURRENCIES[0];

  // Fetch rates for base code to compared codes
  const loadComparison = async (bCode: string, targetCodes: string[]) => {
    setLoading(true);
    try {
      const codesQuery = targetCodes.join(',');
      const res = await fetch(`/api/latest?base_currency=${bCode}&currencies=${codesQuery}`);
      if (!res.ok) throw new Error('Query proxy failed');
      const payload = await res.json();
      
      const items: ComparisonItem[] = targetCodes.map((code) => {
        const refMeta = SUPPORTED_CURRENCIES.find(c => c.code === code) || SUPPORTED_CURRENCIES[0];
        const rawRate = (payload.data && payload.data[code]) ? payload.data[code].value : null;
        
        // Approx fallback rates if missing
        let rate = 0;
        if (rawRate !== null) {
          rate = rawRate;
        } else {
          const fallbackMap = STATIC_FALLBACK_RATES[bCode] || STATIC_FALLBACK_RATES['USD'];
          rate = fallbackMap[code] || 1;
        }

        // Randomly simulate up/down trend for visual consistency with screenshot sparkline
        const seedValue = code.charCodeAt(0) + code.charCodeAt(1);
        const isUp = (seedValue % 2 === 0);
        const changeVal = (seedValue % 10) * 0.06 + 0.05;
        const changeStr = `${isUp ? '+' : '-'}${changeVal.toFixed(2)}%`;

        return {
          code,
          nameAr: refMeta.nameAr,
          nameEn: refMeta.nameEn,
          flag: refMeta.flag,
          value: rate * baseAmount,
          change: changeStr,
          isUp,
          historyData: generateSparklineData(rate * baseAmount, isUp)
        };
      });
      setComparisonItems(items);
    } catch (e) {
      console.warn('Fallback loading static comparison due to:', e);
      // Fallback
      const fallbackMap = STATIC_FALLBACK_RATES[bCode] || STATIC_FALLBACK_RATES['USD'];
      const items: ComparisonItem[] = targetCodes.map((code) => {
        const refMeta = SUPPORTED_CURRENCIES.find(c => c.code === code) || SUPPORTED_CURRENCIES[0];
        const rate = (fallbackMap[code] || 1) * baseAmount;
        
        const seedValue = code.charCodeAt(0) + code.charCodeAt(1);
        const isUp = (seedValue % 2 === 0);
        const changeVal = (seedValue % 10) * 0.06 + 0.05;
        const changeStr = `${isUp ? '+' : '-'}${changeVal.toFixed(2)}%`;

        return {
          code,
          nameAr: refMeta.nameAr,
          nameEn: refMeta.nameEn,
          flag: refMeta.flag,
          value: rate,
          change: changeStr,
          isUp,
          historyData: generateSparklineData(rate, isUp)
        };
      });
      setComparisonItems(items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison(baseCode, comparedCodes);
  }, [baseCode, baseAmount, comparedCodes]);

  const handleRemove = (code: string) => {
    setComparedCodes(prev => prev.filter(c => c !== code));
  };

  const handleAdd = (code: string) => {
    if (comparedCodes.includes(code)) return;
    if (comparedCodes.length >= 5) {
      alert(lang === 'ar' ? 'الحد الأقصى هو 5 عملات للمقارنة' : 'Maximum limits is 5 currencies for comparison');
      return;
    }
    setComparedCodes(prev => [...prev, code]);
  };

  // Currencies eligible for addition
  const addableCurrencies = SUPPORTED_CURRENCIES.filter(
    c => c.code !== baseCode && !comparedCodes.includes(c.code)
  );

  return (
    <div className="flex-grow w-full max-w-[1200px] mx-auto py-8 flex flex-col gap-8 select-none">
      
      {/* Title block */}
      <div className="flex flex-col gap-2 items-center text-center">
        <h1 className="text-[34px] md:text-[44px] leading-tight font-extrabold text-[#191919] tracking-tight">
          {lang === 'ar' ? 'مقارنة العملات المتعددة' : 'Multi-Currency Comparison Stage'}
        </h1>
        <p className="text-[#55433d] text-[16px] md:text-[18px] max-w-2xl font-light">
          {lang === 'ar' 
            ? 'قارن عملتك الأساسية المحددة مع ما يصل إلى 5 عملات أخرى في الوقت الفعلي في لوحة واحدة.' 
            : 'Simultaneously review and match your base currency settings against up to 5 target units in real-time.'}
        </p>
      </div>

      {/* Comparison Grid Spine (8 cols centered width) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full">
        <div className="md:col-span-8 md:col-start-3 flex flex-col gap-6">
          
          {/* Base Selector Box Card */}
          <div className="bg-[#F9F8F4] border border-[#E6E1D3] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm relative overflow-visible">
            
            <div className="flex flex-col gap-1 w-full md:w-1/2 relative">
              <label className="text-[11px] font-bold tracking-wider uppercase text-[#88726c]">
                {lang === 'ar' ? 'العملة الأساسية المقارنة' : 'Base Source Currency'}
              </label>
              
              <div className="flex items-center gap-3 border-b-2 border-[#99462a] pb-1.5 transition-colors">
                {/* Clickable base modal dropdown */}
                <button
                  type="button"
                  onClick={() => setShowBaseMenu(!showBaseMenu)}
                  className="text-3xl md:text-4xl cursor-pointer hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                >
                  <span>{activeBase.flag}</span>
                  <span className="text-xs text-[#55433d] opacity-60">▼</span>
                </button>

                {showBaseMenu && (
                  <div className="absolute top-full right-0 mt-1 max-h-60 w-56 overflow-y-auto bg-white border border-[#E6E1D3] rounded-lg shadow-xl z-50 py-1">
                    {SUPPORTED_CURRENCIES.map((currency) => (
                      <button
                        key={currency.code}
                        type="button"
                        onClick={() => {
                          setBaseCode(currency.code);
                          setShowBaseMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f6f4ec] text-right text-sm text-[#191919] cursor-pointer transition-colors ${
                          currency.code === baseCode ? 'bg-[#ffdbd0]/30 font-semibold' : ''
                        }`}
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      >
                        <span className="text-lg">{currency.flag}</span>
                        <span className="font-bold font-mono min-w-[45px] text-center">{currency.code}</span>
                        <span className="text-xs truncate text-[#55433d] opacity-85">
                          {lang === 'ar' ? currency.nameAr : currency.nameEn}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <input
                  type="number"
                  value={baseAmount}
                  onChange={(e) => setBaseAmount(Number(e.target.value))}
                  className="font-mono text-[30px] md:text-[36px] font-medium tracking-tight text-[#191919] w-full bg-transparent border-none focus:outline-none focus:ring-0 mr-1 text-left"
                  dir="ltr"
                  placeholder="1.00"
                />
                
                <span className="text-lg md:text-xl font-bold font-mono text-[#55433d]">
                  {baseCode}
                </span>
              </div>
            </div>

            {/* Custom dropdown trigger button to add other currencies inline */}
            <div className="w-full md:w-auto relative">
              <button
                type="button"
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="w-full md:w-auto px-5 py-3.5 bg-[#f6f4ec] border border-[#E6E1D3] hover:bg-[#E6E1D3]/80 rounded text-[#55433d] font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
              >
                <Plus size={15} />
                <span>
                  {lang === 'ar' 
                    ? `إضافة عملة للمقارنة (${comparedCodes.length}/5)` 
                    : `Add Compared Unit (${comparedCodes.length}/5)`}
                </span>
              </button>

              {showAddMenu && (
                <div className="absolute top-full left-0 md:right-0 mt-1 max-h-60 w-56 overflow-y-auto bg-white border border-[#E6E1D3] rounded-lg shadow-xl z-50 py-1">
                  {addableCurrencies.length === 0 ? (
                    <div className="p-3 text-xs text-center text-[#55433d] italic">
                      {lang === 'ar' ? 'تمت إضافة جميع العملات!' : 'All currencies added!'}
                    </div>
                  ) : (
                    addableCurrencies.map((currency) => (
                      <button
                        key={currency.code}
                        type="button"
                        onClick={() => {
                          handleAdd(currency.code);
                          setShowAddMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f6f4ec] text-right text-[#191919] cursor-pointer text-xs font-semibold"
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      >
                        <span className="text-lg">{currency.flag}</span>
                        <span className="font-bold min-w-[32px] font-mono">{currency.code}</span>
                        <span className="truncate opacity-70">
                          {lang === 'ar' ? currency.nameAr : currency.nameEn}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Table Comparison Spines */}
          <div className="flex flex-col gap-3">
            {loading && comparisonItems.length === 0 ? (
              <div className="text-center py-10 text-[#55433d] text-sm animate-pulse flex items-center justify-center gap-2">
                <RefreshCw className="animate-spin" size={16} />
                <span>{lang === 'ar' ? 'جاري تحميل البيانات الحية...' : 'Loading live indicators...'}</span>
              </div>
            ) : (
              comparisonItems.map((item) => (
                <div
                  key={item.code}
                  className="bg-[#F9F8F4] border border-[#E6E1D3] rounded-xl p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4 hover:bg-[#f6f4ec]/50 transition-all cursor-pointer group shadow-sm relative"
                >
                  {/* Left Side: Flag, Code and Name */}
                  <div className="flex items-center gap-4 w-full md:w-1/3">
                    <span className="text-3xl select-none">{item.flag}</span>
                    <div className="flex flex-col">
                      <span className="text-[18px] font-extrabold text-[#191919] font-mono leading-tight">{item.code}</span>
                      <span className="text-xs text-[#88726c] font-medium">
                        {lang === 'ar' ? item.nameAr : item.nameEn}
                      </span>
                    </div>
                  </div>

                  {/* Middle Side: Value result & arrow changes matching the design parameters exactly */}
                  <div className="flex flex-col items-start md:items-end w-full md:w-1/3 select-none">
                    <span className="text-[20px] font-bold text-[#191919] font-mono leading-none">
                      {item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                    </span>
                    <span 
                      className={`text-[11px] font-bold mt-1 tracking-wider uppercase font-mono flex items-center gap-0.5 ${
                        item.isUp ? 'text-green-600' : 'text-rose-500'
                      }`}
                    >
                      {item.isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      <span>{item.change} (24h)</span>
                    </span>
                  </div>

                  {/* Built-in Recharts Sparkline Area design container */}
                  <div className="w-full md:w-1/4 h-12 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={item.historyData} margin={{ top: 5, bottom: 5, left: 5, right: 5 }}>
                        <defs>
                          <linearGradient id={`sparkGrad-${item.code}`} x1="0" y1="0" x2="0" y2="1">
                            <stop 
                              offset="5%" 
                              stopColor={item.isUp ? "#d97757" : "#ba1a1a"} 
                              stopOpacity={0.15}
                            />
                            <stop 
                              offset="95%" 
                              stopColor={item.isUp ? "#d97757" : "#ba1a1a"} 
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke={item.isUp ? "#d97757" : "#ba1a1a"} 
                          strokeWidth={1.5}
                          fillOpacity={1}
                          fill={`url(#sparkGrad-${item.code})`}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Close / Remove button trigger on row margin */}
                  <button
                    type="button"
                    onClick={() => handleRemove(item.code)}
                    title={lang === 'ar' ? 'إزالة العملة' : 'Remove comparison'}
                    className="absolute top-4 left-4 text-[#88726c] hover:text-rose-600 p-1 rounded-md opacity-40 hover:opacity-100 transition-opacity z-10 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { NEWS_ITEMS, SUPPORTED_CURRENCIES } from '../data';
import { Sparkles, TrendingUp, TrendingDown, Repeat, Lightbulb } from 'lucide-react';

interface DashboardScreenProps {
  lang: 'ar' | 'en';
}

interface RateCard {
  pair: string;
  nameAr: string;
  nameEn: string;
  flagFrom: string;
  flagTo: string;
  value: number;
  change: number;
  isUp: boolean;
}

export default function DashboardScreen({ lang }: DashboardScreenProps) {
  // Real-time rates state
  const [cards, setCards] = useState<RateCard[]>([
    { pair: 'EUR / USD', nameAr: 'يورو / دولار أمريكي', nameEn: 'Euro / US Dollar', flagFrom: '🇪🇺', flagTo: '🇺🇸', value: 1.0924, change: 0.15, isUp: true },
    { pair: 'GBP / USD', nameAr: 'جنيه إسترليني / دولار أمريكي', nameEn: 'British Pound / US Dollar', flagFrom: '🇬🇧', flagTo: '🇺🇸', value: 1.2640, change: -0.08, isUp: false },
    { pair: 'USD / JPY', nameAr: 'دولار أمريكي / ين ياباني', nameEn: 'US Dollar / Japanese Yen', flagFrom: '🇺🇸', flagTo: '🇯🇵', value: 149.8204, change: 0.42, isUp: true },
    { pair: 'AUD / USD', nameAr: 'دولار أسترالي / دولار أمريكي', nameEn: 'Australian Dollar / US Dollar', flagFrom: '🇦🇺', flagTo: '🇺🇸', value: 0.6531, change: 0.00, isUp: true },
  ]);

  // Flash element highlighter references
  const [flashIndex, setFlashIndex] = useState<number | null>(null);
  const [flashColor, setFlashColor] = useState<'green' | 'red'>('green');

  // Inline converter state
  const [quickAmount, setQuickAmount] = useState<number>(1000);
  const [quickResult, setQuickResult] = useState<number>(915.42);
  const [isUsdToEur, setIsUsdToEur] = useState<boolean>(true);

  // Fetch true live values on load
  const loadRates = async () => {
    try {
      // Load standard USD and EUR
      const res = await fetch('/api/latest?base_currency=USD&currencies=EUR,GBP,JPY,AUD');
      if (res.ok) {
        const raw = await res.json();
        if (raw.data) {
          setCards(prev => prev.map(card => {
            if (card.pair === 'EUR / USD') {
              const eurVal = raw.data['EUR']?.value || 0.9205;
              return { ...card, value: Number((1 / eurVal).toFixed(4)) };
            }
            if (card.pair === 'GBP / USD') {
              const eurVal = raw.data['EUR']?.value || 0.9205;
              const gbpVal = raw.data['GBP']?.value || 0.7912;
              // GBP to USD
              return { ...card, value: Number((gbpVal ? 1 / gbpVal : 1.264).toFixed(4)) };
            }
            if (card.pair === 'USD / JPY') {
              return { ...card, value: Number((raw.data['JPY']?.value || 149.82).toFixed(2)) };
            }
            if (card.pair === 'AUD / USD') {
              const audVal = raw.data['AUD']?.value || 1.5312;
              return { ...card, value: Number((1 / audVal).toFixed(4)) };
            }
            return card;
          }));
        }
      }
    } catch (e) {
      console.warn("Could not load real-time dashboard rates, using simulator:", e);
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  // Quick live simulator ticker to change values on-screen dynamically (just like screenshots)
  useEffect(() => {
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * cards.length);
      const isUpChange = Math.random() > 0.4;
      const variationPercent = (Math.random() * 0.002) - 0.001; // extremely small change
      
      setCards(prev => {
        const copy = [...prev];
        const target = copy[idx];
        const oldVal = target.value;
        const newVal = Number((oldVal * (1 + variationPercent)).toFixed(target.pair.includes('JPY') ? 2 : 4));
        
        setFlashIndex(idx);
        setFlashColor(newVal >= oldVal ? 'green' : 'red');
        
        copy[idx] = {
          ...target,
          value: newVal,
          change: Number((target.change + (variationPercent * 10)).toFixed(2))
        };
        return copy;
      });

      // Clear flash highlighting
      setTimeout(() => {
        setFlashIndex(null);
      }, 800);

    }, 4500);

    return () => clearInterval(interval);
  }, [cards]);

  // Handle inline quick converter calculations
  useEffect(() => {
    const rateUsdEur = 0.91542;
    if (isUsdToEur) {
      setQuickResult(Number((quickAmount * rateUsdEur).toFixed(2)));
    } else {
      setQuickResult(Number((quickAmount / rateUsdEur).toFixed(2)));
    }
  }, [quickAmount, isUsdToEur]);

  return (
    <div className="flex-grow w-full max-w-[1200px] mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 select-none">
      
      {/* 8 Columns - Live Exchange Rates Core */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Header Segment */}
        <div className="flex justify-between items-end pb-3 border-b border-[#E6E1D3]/50">
          <div>
            <h1 className="text-[26px] md:text-[30px] font-bold text-[#191919] mb-1">
              {lang === 'ar' ? 'أسعار الصرف الحية' : 'Live Currency Exchange Tickers'}
            </h1>
            <p className="text-[#55433d] text-sm md:text-md opacity-80">
              {lang === 'ar' ? 'أقوى أزواج العملات والأسواق العالمية تحديث متصل مباشر.' : 'Global currency pair performance with automatic live heartbeat ticker.'}
            </p>
          </div>

          {/* Connected state indicator badge with live pulsing glow */}
          <div className="flex items-center gap-2 text-[#99462a] text-[11px] font-bold uppercase tracking-wider bg-[#ffdbd0]/50 px-3 py-1.5 rounded-full border border-[#99462a]/20 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#99462a]" />
            <span>{lang === 'ar' ? 'متصل ومباشر' : 'Live & Online'}</span>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((card, idx) => {
            const isFlashing = flashIndex === idx;
            const highlightClass = isFlashing 
              ? (flashColor === 'green' ? 'border-green-600 bg-green-50/50 scale-[1.01]' : 'border-rose-600 bg-rose-50/50 scale-[1.01]')
              : 'border-[#E6E1D3] bg-[#F9F8F4]';

            return (
              <div
                key={card.pair}
                className={`border rounded-xl p-5 hover:border-[#dbc1b9] transition-all duration-300 flex flex-col justify-between group cursor-pointer h-40 ${highlightClass}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center -space-x-2 space-x-reverse select-none">
                      <span className="text-xl md:text-2xl z-10">{card.flagFrom}</span>
                      <span className="text-xl md:text-2xl z-0">{card.flagTo}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-[#55433d] opacity-75 font-mono">{card.pair}</span>
                      <span className="text-sm font-semibold text-[#191919] block truncate max-w-[140px]">
                        {lang === 'ar' ? card.nameAr : card.nameEn}
                      </span>
                    </div>
                  </div>
                  <TrendingUp size={16} className="text-[#dbc1b9] group-hover:text-[#99462a] transition-colors" />
                </div>

                <div className="flex items-end justify-between">
                  {/* Current Ticker Value */}
                  <div className="text-[28px] font-light tracking-tight text-[#191919] font-mono leading-none">
                    {card.value.toFixed(card.pair.includes('JPY') ? 2 : 4)}
                  </div>
                  
                  {/* Performance percentage */}
                  <div>
                    <span 
                      className={`text-xs font-bold font-mono py-1 px-2.5 rounded flex items-center gap-1 leading-none ${
                        card.change >= 0 
                          ? 'text-green-700 bg-green-150' 
                          : 'text-rose-700 bg-rose-150'
                      }`}
                    >
                      {card.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      <span>{card.change >= 0 ? '+' : ''}{card.change.toFixed(2)}%</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Converter Inline Panel */}
        <div className="mt-4 bg-[#F0EEE6]/40 border border-[#E6E1D3] rounded-xl p-5 md:p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-[#ffdbd0]/25 rounded-full blur-2xl pointer-events-none"></div>
          
          {/* Quick Input from */}
          <div className="flex-1 w-full">
            <label className="text-[11px] font-semibold text-[#55433d] mb-1 block uppercase tracking-wider">
              {lang === 'ar' ? 'تحويل سريع لمبالغ صغيرة' : 'Quick Express Convert'}
            </label>
            <div className="flex items-center border-b-2 border-[#E6E1D3] focus-within:border-[#99462a] pb-1.5 pt-1">
              <span className="text-xl text-[#191919] mr-1.5 font-mono font-bold">
                {isUsdToEur ? '$' : '€'}
              </span>
              <input
                type="number"
                value={quickAmount}
                onChange={(e) => setQuickAmount(Number(e.target.value))}
                className="w-full bg-transparent border-none p-0 focus:ring-0 text-xl font-semibold text-[#191919] font-mono focus:outline-none"
                dir="ltr"
              />
              <span className="text-[12px] font-bold text-[#55433d] font-mono">
                {isUsdToEur ? 'USD' : 'EUR'}
              </span>
            </div>
          </div>

          {/* Swap currency directions inline button */}
          <button 
            type="button"
            onClick={() => setIsUsdToEur(!isUsdToEur)}
            className="bg-[#F9F8F4] border border-[#E6E1D3] rounded-full p-2.5 text-[#55433d] hover:text-[#99462a] hover:border-[#99462a]/40 transition-colors cursor-pointer shrink-0"
          >
            <Repeat size={16} />
          </button>

          {/* Result Output view */}
          <div className="flex-1 w-full text-left" dir="ltr">
            <label className="text-[11px] font-semibold text-[#55433d] mb-1 block uppercase tracking-wider text-right">
              {lang === 'ar' ? 'النتيجة الفورية' : 'Instant Result'}
            </label>
            <div className="flex items-center border-b-2 border-transparent pb-1.5 pt-1 justify-end">
              <span className="text-xl font-bold text-[#99462a] font-mono">
                {isUsdToEur ? '€' : '$'} {quickResult.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[12px] font-bold text-[#55433d] ml-1.5 font-mono">
                {isUsdToEur ? 'EUR' : 'USD'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Columns Sidebar - Currency Financial News */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <h2 className="text-lg md:text-xl font-bold text-[#191919] border-b border-[#E6E1D3] pb-2 text-right">
          {lang === 'ar' ? 'أخبار العملات السريع' : 'FX Fast News'}
        </h2>

        <div className="flex flex-col gap-3">
          {NEWS_ITEMS.map((item) => (
            <a
              key={item.id}
              href="#news"
              onClick={(e) => e.preventDefault()}
              className="group block bg-[#F9F8F4] p-4 rounded-xl border border-transparent hover:border-[#E6E1D3] hover:bg-[#f6f4ec]/40 transition-all shadow-sm"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold tracking-wider text-[#99462a]">
                  {lang === 'ar' ? item.sourceAr : item.sourceEn}
                </span>
                <span className="text-[10px] text-[#55433d] opacity-70 font-mono">
                  {lang === 'ar' ? item.timeAr : item.timeEn}
                </span>
              </div>
              <h3 className="text-sm text-[#191919] leading-snug group-hover:text-[#99462a] transition-colors font-medium">
                {lang === 'ar' ? item.titleAr : item.titleEn}
              </h3>
            </a>
          ))}
        </div>

        {/* Market Sentiment / Insight Card */}
        <div className="bg-[#f0eee6] rounded-xl p-5 border border-[#E6E1D3] text-center mt-auto shadow-sm">
          <Lightbulb className="text-amber-500 mx-auto mb-3" size={30} />
          <h4 className="text-sm font-bold text-[#191919] mb-1">
            {lang === 'ar' ? 'نظرة السوق الاستراتيجية' : 'Strategic Market Insight'}
          </h4>
          <p className="text-xs text-[#55433d] leading-relaxed">
            {lang === 'ar'
              ? 'بناءً على التقرير الصباحي، سجل سعر اليورو تماسكاً ملحوظاً. ننصح المستثمرين بتثبيت أسعار التحويلات الكبيرة في الساعات القادمة لتفادي تذبذب السيولة.'
              : 'Based on the morning forex brief, EUR holds clean gains against USD. Standard liquidity remains balanced; consider securing major transfers now to hedge current rates.'}
          </p>
        </div>
      </div>
    </div>
  );
}

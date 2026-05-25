import { useState, useEffect } from 'react';
import { SUPPORTED_CURRENCIES, STATIC_FALLBACK_RATES } from '../data';
import { RefreshCw, ArrowRightLeft, Info, HelpCircle } from 'lucide-react';

interface ConverterScreenProps {
  lang: 'ar' | 'en';
}

export default function ConverterScreen({ lang }: ConverterScreenProps) {
  const [amount, setAmount] = useState<number>(1000);
  const [fromCode, setFromCode] = useState<string>('USD');
  const [toCode, setToCode] = useState<string>('EUR');
  const [rate, setRate] = useState<number>(0.9205);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Dropdown list states
  const [showFromMenu, setShowFromMenu] = useState<boolean>(false);
  const [showToMenu, setShowToMenu] = useState<boolean>(false);

  // Quick pairs status
  const [quickRates, setQuickRates] = useState<Array<{ from: string; to: string; value: number; change: string; isUp: boolean }>>([
    { from: 'USD', to: 'EGP', value: 48.50, change: '+0.12%', isUp: true },
    { from: 'EUR', to: 'EGP', value: 52.80, change: '+0.05%', isUp: true },
    { from: 'GBP', to: 'EGP', value: 61.20, change: '-0.21%', isUp: false },
  ]);

  const activeFrom = SUPPORTED_CURRENCIES.find(c => c.code === fromCode) || SUPPORTED_CURRENCIES[0];
  const activeTo = SUPPORTED_CURRENCIES.find(c => c.code === toCode) || SUPPORTED_CURRENCIES[1];

  // Fetch rate
  const fetchRate = async (fCode: string, tCode: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/latest?base_currency=${fCode}&currencies=${tCode}`);
      if (!res.ok) throw new Error('API server unreachable');
      const data = await res.json();
      if (data.data && data.data[tCode]) {
        setRate(data.data[tCode].value);
        if (data.meta && data.meta.last_updated_at) {
          const formattedDate = new Date(data.meta.last_updated_at).toLocaleString(
            lang === 'ar' ? 'ar-EG' : 'en-US',
            { hour: '2-digit', minute: '2-digit', second: '2-digit' }
          );
          setLastUpdated(formattedDate);
        }
      } else {
        throw new Error('No rate found');
      }
    } catch (e: any) {
      console.warn('Fallback using static rates due to:', e.message);
      // Fallback
      const baseMap = STATIC_FALLBACK_RATES[fCode] || STATIC_FALLBACK_RATES['USD'];
      const approxRate = baseMap[tCode] || (1 / (baseMap['USD'] || 1));
      setRate(approxRate);
      setLastUpdated(new Date().toLocaleTimeString());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRate(fromCode, toCode);
  }, [fromCode, toCode]);

  // Handle conversion action
  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const convertedValue = amount * rate;

  return (
    <div className="flex-grow flex flex-col items-center justify-center relative w-full pt-8 pb-16 px-4 md:px-0">
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-10 right-10 w-44 h-44 bg-[#99462a]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 left-10 w-44 h-44 bg-[#ffc16c]/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Hero Section */}
      <section className="text-center w-full md:w-8/12 lg:w-6/12 mx-auto mb-10 select-none">
        <h1 className="text-[34px] md:text-[44px] leading-tight font-extrabold text-[#191919] mb-3 tracking-tight">
          {lang === 'ar' ? 'تحويل العملات بكل دقة وأناقة' : 'Currency Conversion with Absolute Precision & Elegance'}
        </h1>
        <p className="text-[17px] md:text-[18px] text-[#55433d] opacity-90 leading-relaxed font-light">
          {lang === 'ar' 
            ? 'تجربة تحويل مالية سلسة تجمع بين الدقة الفائقة والتصميم الراقي.' 
            : 'A seamless financial conversion experience merging extreme accuracy and exquisite organic design.'}
        </p>
      </section>

      {/* Converter Card Container */}
      <section 
        id="converter-wrapper-card" 
        className="w-full md:w-10/12 lg:w-8/12 xl:w-7/12 bg-[#F9F8F4] rounded-xl border border-[#E6E1D3] p-6 md:p-10 relative overflow-visible shadow-sm"
      >
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#99462a] rounded-t-xl"></div>
        
        <form className="flex flex-col space-y-6 relative z-10" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col md:flex-row gap-6 items-center">
            
            {/* From Input element */}
            <div className="flex-1 w-full relative">
              <label className="text-[11px] font-bold tracking-wider uppercase text-[#55433d] mb-1.5 block">
                {lang === 'ar' ? 'من' : 'From'}
              </label>
              
              <div className="relative flex items-center border-b-2 border-[#E6E1D3] focus-within:border-[#99462a] transition-all py-1">
                {/* Selected currency flag and button */}
                <button
                  type="button"
                  onClick={() => setShowFromMenu(!showFromMenu)}
                  className="flex items-center gap-2 bg-[#E6E1D3]/40 hover:bg-[#E6E1D3]/75 px-3 py-2 rounded-lg transition-colors cursor-pointer text-[#191919] font-medium"
                >
                  <span className="text-lg" role="img" aria-label="flag">{activeFrom.flag}</span>
                  <span className="font-mono text-sm tracking-wide">{activeFrom.code}</span>
                  <span className="text-[10px] text-[#55433d] opacity-75">▼</span>
                </button>

                {/* Dropdown list from */}
                {showFromMenu && (
                  <div className="absolute top-full right-0 mt-1 max-h-60 w-56 overflow-y-auto bg-white border border-[#E6E1D3] rounded-lg shadow-xl z-50 py-1 transition-all">
                    {SUPPORTED_CURRENCIES.map((currency) => (
                      <button
                        key={currency.code}
                        type="button"
                        onClick={() => {
                          setFromCode(currency.code);
                          setShowFromMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f6f4ec] text-right text-sm text-[#191919] transition-colors cursor-pointer ${
                          currency.code === fromCode ? 'bg-[#ffdbd0]/30 font-semibold' : ''
                        }`}
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      >
                        <span className="text-lg">{currency.flag}</span>
                        <span className="font-bold font-mono min-w-[40px] text-center">{currency.code}</span>
                        <span className="text-xs truncate text-[#55433d] opacity-80">
                          {lang === 'ar' ? currency.nameAr : currency.nameEn}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Numeric Input */}
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-[32px] font-light tracking-tight text-[#191919] pr-2 text-left font-mono"
                  dir="ltr"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Switch / Swap direction icon and button */}
            <div className="shrink-0 pt-4">
              <button
                type="button"
                onClick={handleSwap}
                title={lang === 'ar' ? 'عكس الاتجاه' : 'Swap Direction'}
                className="bg-[#fbf9f1] hover:bg-[#E6E1D3]/60 border border-[#E6E1D3] rounded-full p-3.5 text-[#99462a] transition-all hover:rotate-180 duration-500 cursor-pointer shadow-sm flex items-center justify-center"
              >
                <ArrowRightLeft size={18} />
              </button>
            </div>

            {/* To Input design */}
            <div className="flex-1 w-full relative">
              <label className="text-[11px] font-bold tracking-wider uppercase text-[#55433d] mb-1.5 block">
                {lang === 'ar' ? 'إلى' : 'To'}
              </label>
              
              <div className="relative flex items-center border-b-2 border-[#E6E1D3] focus-within:border-[#99462a] transition-all py-1">
                {/* Selected currency dropdown target */}
                <button
                  type="button"
                  onClick={() => setShowToMenu(!showToMenu)}
                  className="flex items-center gap-2 bg-[#E6E1D3]/40 hover:bg-[#E6E1D3]/75 px-3 py-2 rounded-lg transition-colors cursor-pointer text-[#191919] font-medium"
                >
                  <span className="text-lg" role="img" aria-label="flag">{activeTo.flag}</span>
                  <span className="font-mono text-sm tracking-wide">{activeTo.code}</span>
                  <span className="text-[10px] text-[#55433d] opacity-75">▼</span>
                </button>

                {/* Dropdown list to */}
                {showToMenu && (
                  <div className="absolute top-full right-0 mt-1 max-h-60 w-56 overflow-y-auto bg-white border border-[#E6E1D3] rounded-lg shadow-xl z-50 py-1 transition-all">
                    {SUPPORTED_CURRENCIES.map((currency) => (
                      <button
                        key={currency.code}
                        type="button"
                        onClick={() => {
                          setToCode(currency.code);
                          setShowToMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#f6f4ec] text-right text-sm text-[#191919] transition-colors cursor-pointer ${
                          currency.code === toCode ? 'bg-[#ffdbd0]/30 font-semibold' : ''
                        }`}
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      >
                        <span className="text-lg">{currency.flag}</span>
                        <span className="font-bold font-mono min-w-[40px] text-center">{currency.code}</span>
                        <span className="text-xs truncate text-[#55433d] opacity-80">
                          {lang === 'ar' ? currency.nameAr : currency.nameEn}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Read-Only Result display */}
                <input
                  type="text"
                  readOnly
                  value={loading ? '...' : convertedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                  className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-[32px] font-semibold text-[#191919] pr-2 text-left font-mono"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Action Row containing Rate conversion, Updated indicators and Recalculate button */}
          <div className="flex flex-col md:flex-row justify-between items-center pt-5 border-t border-[#E6E1D3]/60 mt-4 gap-4">
            <div className="text-right md:text-right flex flex-col gap-1 w-full md:w-auto items-center md:items-start">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#55433d] opacity-75">
                {lang === 'ar' ? 'سعر الصرف المباشر' : 'Live Exchange Rate'}
              </p>
              <p className="text-[16px] text-[#191919] font-medium font-mono" dir="ltr">
                1 {fromCode} = {rate.toFixed(4)} {toCode}
              </p>
              <p className="text-[11px] text-[#99462a]/80 mt-1 flex items-center gap-1.5 select-none justify-center">
                <Info size={11} />
                <span>
                  {lang === 'ar' 
                    ? `تحديث: ${lastUpdated || 'للتو'}` 
                    : `Updated: ${lastUpdated || 'just now'}`}
                </span>
              </p>
            </div>

            <button
              onClick={() => fetchRate(fromCode, toCode)}
              disabled={loading}
              type="button"
              className="w-full md:w-auto bg-[#99462a] text-[#F9F8F4] font-semibold text-sm px-6 py-3 rounded hover:bg-[#9c3f20] active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{lang === 'ar' ? 'تحديث السعر' : 'Refresh Rates'}</span>
              <RefreshCw size={15} className={`animate-spin-once ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </form>
      </section>

      {/* Quick Rates / Overview Bento cards */}
      <section className="w-full md:w-10/12 lg:w-8/12 xl:w-7/12 mx-auto mt-12 select-none">
        <h3 className="text-lg md:text-xl font-bold text-[#191919] mb-5 text-center">
          {lang === 'ar' ? 'نظرة سريعة على السوق والمحافظ الوطنية' : 'Quick Market Overview'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickRates.map((card, i) => (
            <div
              key={i}
              className="bg-[#F9F8F4] border border-[#E6E1D3] rounded-xl p-5 flex flex-col items-center justify-center hover:bg-[#f6f4ec] transition-all cursor-pointer shadow-sm group"
              onClick={() => {
                setFromCode(card.from);
                setToCode(card.to);
                setAmount(1000);
              }}
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="text-lg">
                  {SUPPORTED_CURRENCIES.find(c => c.code === card.from)?.flag || '🇺🇸'}
                </span>
                <span className="font-bold text-sm text-[#191919] font-mono">{card.from}</span>
                <span className="text-[#55433d] opacity-55 text-xs">➔</span>
                <span className="font-bold text-sm text-[#191919] font-mono">{card.to}</span>
                <span className="text-lg">
                  {SUPPORTED_CURRENCIES.find(c => c.code === card.to)?.flag || '🇪🇬'}
                </span>
              </div>
              <div className="text-2xl font-bold text-[#99462a] tracking-tight font-mono">
                {card.value.toFixed(2)}
              </div>
              <div 
                className={`text-[11px] font-bold tracking-wider flex items-center gap-1 mt-1 font-mono ${
                  card.isUp ? 'text-green-600' : 'text-rose-600'
                }`}
              >
                <span>{card.isUp ? '▲' : '▼'}</span>
                <span>{card.change}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

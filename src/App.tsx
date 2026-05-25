import { useState } from 'react';
import { ViewTab } from './types';
import Navbar from './components/Navbar';
import ConverterScreen from './components/ConverterScreen';
import CompareScreen from './components/CompareScreen';
import HistoryScreen from './components/HistoryScreen';
import DashboardScreen from './components/DashboardScreen';
import { RefreshCw, ArrowRightLeft, TrendingUp } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [lang, setLang] = useState<'ar' | 'en'>('ar');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'converter':
        return <ConverterScreen lang={lang} />;
      case 'compare':
        return <CompareScreen lang={lang} />;
      case 'history':
        return <HistoryScreen lang={lang} />;
      case 'dashboard':
        return <DashboardScreen lang={lang} />;
      default:
        return <DashboardScreen lang={lang} />;
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col pt-0 transition-colors duration-200" 
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Navigation Header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        lang={lang} 
        setLang={setLang} 
      />

      {/* Main Content Node */}
      <main className="flex-grow px-4 md:px-16 max-w-[1200px] mx-auto w-full relative pb-28 md:pb-12">
        {/* Subtle Organic Background Patterns */}
        <div className="absolute inset-0 hero-pattern -z-10 pointer-events-none"></div>
        {renderActiveTab()}
      </main>

      {/* Responsive Bottom navigation bar (Mobile Only) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#fbf9f1]/95 backdrop-blur-md border-t border-[#dbc1b9]/40 flex items-center justify-around z-40 md:hidden px-4">
        {[
          { id: 'converter' as ViewTab, ar: 'المحول', en: 'Converter', icon: ArrowRightLeft },
          { id: 'compare' as ViewTab, ar: 'المقارنة', en: 'Compare', icon: ArrowRightLeft },
          { id: 'history' as ViewTab, ar: 'التحليلات', en: 'Trends', icon: TrendingUp },
          { id: 'dashboard' as ViewTab, ar: 'الحية', en: 'Live', icon: RefreshCw },
        ].map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-lg transition-all scale-95 active:scale-90 cursor-pointer ${
                isActive
                  ? 'text-[#99462a] bg-[#ffdbd0]/30 font-bold'
                  : 'text-[#55433d] opacity-75'
              }`}
            >
              <Icon size={18} className="mb-0.5" />
              <span className="text-[10px] font-sans font-medium">
                {lang === 'ar' ? item.ar : item.en}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

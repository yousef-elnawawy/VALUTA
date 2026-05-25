import { ViewTab } from '../types';
import { Bell, Settings, Languages, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  lang: 'ar' | 'en';
  setLang: (lang: 'ar' | 'en') => void;
}

export default function Navbar({ activeTab, setActiveTab, lang, setLang }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Localized navigation items
  const navItems = [
    { id: 'converter' as ViewTab, ar: 'المحول', en: 'Converter' },
    { id: 'compare' as ViewTab, ar: 'المقارنة', en: 'Compare' },
    { id: 'history' as ViewTab, ar: 'التاريخي والتحليلات', en: 'History' },
    { id: 'dashboard' as ViewTab, ar: 'لوحة التحكم', en: 'Dashboard' },
  ];

  const handleTabClick = (tab: ViewTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="bg-[#fbf9f1]/90 backdrop-blur-md sticky top-0 z-50 border-b border-[#dbc1b9]/30 transition-all duration-300 ease-in-out">
        <div className="flex justify-between items-center w-full px-6 md:px-16 h-20 max-w-[1200px] mx-auto">
          {/* Brand Logo */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => handleTabClick('dashboard')} 
              className="font-sans text-4xl font-extrabold tracking-tighter text-[#99462a] cursor-pointer hover:opacity-90 select-none"
            >
              مُحوِّل
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`font-sans font-medium text-[15px] px-4 py-2 rounded-md transition-all cursor-pointer ${
                    isActive
                      ? 'text-[#99462a] bg-[#ffdbd0]/40 font-semibold border-b-2 border-[#99462a]'
                      : 'text-[#55433d] hover:text-[#99462a] hover:bg-[#f6f4ec]'
                  }`}
                >
                  {lang === 'ar' ? item.ar : item.en}
                </button>
              );
            })}
          </nav>

          {/* User Controls and Actions */}
          <div className="flex items-center gap-3">
            {/* Language Switcher Button */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              title={lang === 'ar' ? 'Switch to English' : 'التحويل للعربية'}
              className="flex items-center gap-1 text-[13px] px-2.5 py-1.5 rounded-md hover:bg-[#f6f4ec] text-[#55433d] transition-colors font-medium border border-[#E6E1D3]/60 cursor-pointer"
            >
              <Languages size={15} className="text-[#99462a]" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            {/* Mobile Menu Icon */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded bg-[#f6f4ec] text-[#55433d] cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-20 bg-[#fbf9f1] border-b border-[#dbc1b9] p-4 flex flex-col gap-2 z-40 shadow-md">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`font-sans font-medium text-right text-[15px] p-3 rounded-lg transition-all ${
                  isActive
                    ? 'text-[#99462a] bg-[#ffdbd0]/30 font-semibold'
                    : 'text-[#55433d]'
                }`}
              >
                {lang === 'ar' ? item.ar : item.en}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

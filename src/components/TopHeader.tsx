import { useState } from 'react';
import { Bell, Menu, Search, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { LOGO_PATH } from '../lib/constants';

interface TopHeaderProps {
  onOpenMenu: () => void;
}

export function TopHeader({ onOpenMenu }: TopHeaderProps) {
  const { lang, setPage, page, globalSearch, setGlobalSearch } = useApp();
  const [logoFailed, setLogoFailed] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  const handleSearchChange = (value: string) => {
    setGlobalSearch(value);
    if (value.trim() && page !== 'home' && page !== 'find') {
      setPage('home');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#064e3b] text-white shadow-sm">
      <div className="max-w-5xl mx-auto px-3 pt-2.5 pb-2.5 space-y-2">
        {/* Top: Full single-line centered organization name */}
        <button
          type="button"
          onClick={() => setPage('home')}
          className="block w-full text-center cursor-pointer"
        >
          <h1
            className={`font-extrabold leading-tight text-white whitespace-nowrap tracking-tight ${
              lang === 'bn'
                ? 'text-[clamp(20px,6.2vw,28px)]'
                : 'text-[clamp(18px,5.6vw,27px)]'
            }`}
          >
            {lang === 'bn' ? 'মানবতার নীড় ফাউন্ডেশন' : 'Manobotar Need Foundation'}
          </h1>
        </button>

        {/* Middle: Menu (left) | Logo (perfectly centered) | Notification Bell (right) */}
        <div className="grid grid-cols-[40px_1fr_40px] items-center">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={lang === 'bn' ? 'মেনু খুলুন' : 'Open menu'}
            className="w-10 h-10 rounded-xl hover:bg-white/15 flex items-center justify-center justify-self-start cursor-pointer"
          >
            <Menu className="w-6 h-6 text-white" />
          </button>

          <button
            type="button"
            onClick={() => setPage('home')}
            className="flex flex-col items-center justify-center text-center cursor-pointer"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white p-1 flex items-center justify-center shadow-sm overflow-hidden">
              {!logoFailed ? (
                <img
                  src={LOGO_PATH}
                  alt="MNFBD logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-full h-full object-contain rounded-full"
                />
              ) : (
                <span className="text-sm font-black text-[#064e3b]">MNF</span>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowNotif((prev) => !prev)}
            aria-label={lang === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center justify-self-end cursor-pointer"
          >
            <Bell className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Bottom: MNFBD + Serving Humanity, centered */}
        <div className="text-center leading-tight space-y-0.5 -mt-0.5">
          <p className="text-xs sm:text-[13px] font-extrabold tracking-widest text-white">
            MNFBD
          </p>
          <p className="text-[11px] sm:text-xs text-white/85">
            {lang === 'bn' ? 'মানবতার সেবায়' : 'Serving Humanity'}
          </p>
        </div>

        {/* Full-width Search row */}
        <div className="flex items-center gap-2 bg-white rounded-xl px-3 h-9 sm:h-10">
          <Search className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={
              lang === 'bn' ? 'রক্তদাতা, জেলা বা সেবা খুঁজুন...' : 'Search donors, services...'
            }
            aria-label="Search donors and services"
            className="w-full bg-transparent text-slate-900 placeholder:text-slate-500 text-sm focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {showNotif && (
          <div className="rounded-xl bg-white text-slate-800 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 shadow">
            <span>
              {lang === 'bn' ? 'কোনো নতুন নোটিফিকেশন নেই।' : 'No new notifications.'}
            </span>
            <button
              type="button"
              onClick={() => setShowNotif(false)}
              className="text-slate-500 hover:text-slate-900 font-bold cursor-pointer"
            >
              {lang === 'bn' ? 'বন্ধ' : 'Close'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

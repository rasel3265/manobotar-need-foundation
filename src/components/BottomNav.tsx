import { Globe, Home, User } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { APP_WEBSITE_URL } from '../lib/constants';

export function BottomNav() {
  const { page, setPage, lang } = useApp();

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 pb-safe ${lang === 'bn' ? 'lang-bn' : ''}`}
      aria-label="Bottom navigation"
    >
      <div className="max-w-lg mx-auto grid grid-cols-3 items-center h-[60px]">
        <button
          type="button"
          onClick={() => setPage('home')}
          aria-current={page === 'home' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center h-full cursor-pointer transition-colors ${
            page === 'home' ? 'text-[#064e3b] font-extrabold' : 'text-slate-500 font-semibold'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={page === 'home' ? 2.5 : 1.9} />
          <span className="text-[11px] mt-0.5 leading-none">
            {lang === 'bn' ? 'হোম' : 'HOME'}
          </span>
        </button>

        <a
          href={APP_WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center h-full text-slate-600 hover:text-[#064e3b] font-semibold transition-colors"
        >
          <Globe className="w-5 h-5" strokeWidth={2} />
          <span className="text-[11px] mt-0.5 leading-none">
            {lang === 'bn' ? 'ওয়েবসাইট' : 'WEBSITE'}
          </span>
        </a>

        <button
          type="button"
          onClick={() => setPage('profile')}
          aria-current={page === 'profile' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center h-full cursor-pointer transition-colors ${
            page === 'profile' ? 'text-[#064e3b] font-extrabold' : 'text-slate-500 font-semibold'
          }`}
        >
          <User className="w-5 h-5" strokeWidth={page === 'profile' ? 2.5 : 1.9} />
          <span className="text-[11px] mt-0.5 leading-none">
            {lang === 'bn' ? 'অ্যাকাউন্ট' : 'ACCOUNT'}
          </span>
        </button>
      </div>
    </nav>
  );
}

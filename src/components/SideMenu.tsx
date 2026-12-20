import { Globe, Phone, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { MnfLogo } from './MnfLogo';

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
}

export function SideMenu({ open, onClose }: SideMenuProps) {
  const { lang, setLang, setPage } = useApp();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="MNFBD menu"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        className="fixed inset-0 bg-black/50 cursor-pointer"
      />

      <aside
        className={`relative z-10 w-[82%] max-w-[320px] bg-white h-full overflow-y-auto shadow-2xl ${lang === 'bn' ? 'lang-bn' : ''}`}
      >
        <div className="bg-[#064e3b] text-white px-4 py-4 flex items-center gap-3 relative">
          <MnfLogo size="sm" />
          <div className="min-w-0 pr-8">
            <h2 className="text-lg font-extrabold leading-tight">MNFBD</h2>
            <p className="text-xs text-white/85 truncate">মানবতার নীড় ফাউন্ডেশন</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="absolute right-3 top-3 w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {/* Emergency Help moved from Home Page */}
          <button
            type="button"
            onClick={() => {
              setPage('emergency');
              onClose();
            }}
            className="w-full min-h-[50px] px-4 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-[#B91C1C] font-extrabold text-sm flex items-center gap-2.5 cursor-pointer"
          >
            <Phone className="w-5 h-5 text-[#D32F2F] shrink-0" />
            <span>{lang === 'bn' ? 'জরুরি সাহায্য / Emergency Help' : 'Emergency Help / জরুরি সাহায্য'}</span>
          </button>

          {/* Language Change inside Hamburger Menu */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#064e3b]">
              <Globe className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ভাষা পরিবর্তন' : 'Language'}</span>
            </div>
            <div
              className="grid grid-cols-2 gap-2"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => {
                  setLang('bn');
                  onClose();
                }}
                className={`min-h-[42px] rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-[#064e3b] text-white shadow-sm'
                    : 'bg-white text-slate-800 border border-slate-200 hover:bg-emerald-50'
                }`}
                aria-pressed={lang === 'bn'}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en');
                  onClose();
                }}
                className={`min-h-[42px] rounded-xl font-bold text-sm transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#064e3b] text-white shadow-sm'
                    : 'bg-white text-slate-800 border border-slate-200 hover:bg-emerald-50'
                }`}
                aria-pressed={lang === 'en'}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

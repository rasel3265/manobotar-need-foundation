import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { MnfLogo } from './MnfLogo';

interface SplashScreenProps {
  onDone: () => void;
}

export function SplashScreen({ onDone }: SplashScreenProps) {
  const { t } = useApp();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDone();
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#C8102E] text-white flex flex-col items-center justify-center px-6 text-center"
      role="dialog"
      aria-label="MNF - Manobotar Need Foundation"
    >
      <div className="flex flex-col items-center max-w-md w-full">
        <MnfLogo size="xl" className="mb-5" />
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          MNF - Manobotar Need Foundation
        </h1>
        <p className="lang-bn text-base font-medium text-white/95 mt-1.5">
          মানবতার নীড় ফাউন্ডেশন
        </p>

        <button
          type="button"
          onClick={onDone}
          className="mt-7 inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-white text-[#C8102E] font-bold text-sm hover:bg-red-50 min-h-[46px] cursor-pointer"
        >
          <span>{t.splashContinue}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

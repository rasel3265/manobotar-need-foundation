import { useState } from 'react';
import { Droplet } from 'lucide-react';
import { LOGO_PATH } from '../lib/constants';

interface MnfLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MnfLogoProps['size']>, string> = {
  sm: 'w-11 h-11 p-0.5',
  md: 'w-20 h-20 sm:w-24 sm:h-24 p-0.5',
  lg: 'w-24 h-24 sm:w-28 sm:h-28 p-0.5',
  xl: 'w-40 h-40 sm:w-44 sm:h-44 p-1',
};

export function MnfLogo({ size = 'md', className = '' }: MnfLogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-white shadow-md ring-2 ring-white/95 flex items-center justify-center shrink-0 ${className}`}
    >
      {failed ? (
        <div className="w-full h-full flex items-center justify-center bg-white rounded-full">
          <Droplet className="w-1/2 h-1/2 text-[#C8102E] fill-[#C8102E]" aria-hidden="true" />
        </div>
      ) : (
        <img
          src={LOGO_PATH}
          alt="MNF - Manobotar Need Foundation official logo"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain rounded-full"
        />
      )}
    </div>
  );
}

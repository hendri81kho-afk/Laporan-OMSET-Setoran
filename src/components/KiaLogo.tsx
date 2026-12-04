import React from 'react';

interface KiaLogoProps {
  variant?: 'header' | 'card' | 'print';
  showTagline?: boolean;
}

/**
 * Minimalist & modern vector interpretation of the attached KIA (Kreatif Inovasi Aplikasi) logo:
 * - Sleek geometric rounded app/device frame
 * - Dynamic rising diagonal chart arrow forming the signature A-peak
 * - Crisp navy (#0B2545) and electric sky-cyan (#0284C7) palette
 */
export const KiaLogo: React.FC<KiaLogoProps> = ({
  variant = 'header',
  showTagline = false,
}) => {
  const iconSize = variant === 'card' ? 40 : variant === 'print' ? 36 : 30;

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="kiaArrowGrad" x1="8" y1="30" x2="35" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B2545" />
            <stop offset="55%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="kiaFrameGrad" x1="10" y1="6" x2="26" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0B2545" />
          </linearGradient>
        </defs>

        {/* Minimalist app/device outline */}
        <path
          d="M11 19.5V10.5C11 8.567 12.567 7 14.5 7H22.5C24.433 7 26 8.567 26 10.5V14.2"
          stroke="url(#kiaFrameGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Subtle geometric screen corner accent */}
        <path
          d="M14.5 13V11H16.5"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Right leg of the stylized 'A' */}
        <path
          d="M23.5 22L28.5 31"
          stroke="#0B2545"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M26.2 26.8L28.5 31"
          stroke="#F97316"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Rising growth arrow cutting cleanly through */}
        <path
          d="M9.5 31L18.2 19.2L22.2 24.2L33.5 10.5"
          stroke="url(#kiaArrowGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Arrow head */}
        <path
          d="M27.8 9.8H34.2V16.2"
          stroke="#0284C7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-[#0B2545] whitespace-nowrap ${
            variant === 'card' ? 'text-xl' : variant === 'print' ? 'text-lg' : 'text-[17px]'
          }`}
        >
          KIA
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase mt-0.5 whitespace-nowrap">
            Kreatif Inovasi Aplikasi
          </span>
        )}
      </div>
    </div>
  );
};

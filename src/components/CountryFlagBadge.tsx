import React, { useState, useEffect } from 'react';
import { CountryCode } from '../types';

interface CountryFlagBadgeProps {
  countryCode?: CountryCode;
  flagUrl?: string;
  title?: string;
  className?: string;
}

/**
 * Bandera vectorial (inline SVG) para evitar que sistemas Linux/Windows
 * muestren códigos de dos letras ("CU", "DO", "UY") en lugar de la bandera real.
 * 100% offline y ultra ligera (ideal para conexiones lentas).
 */
export default function CountryFlagBadge({
  countryCode = 'CU',
  flagUrl,
  title,
  className = '',
}: CountryFlagBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [flagUrl]);

  const label = title || `Bandera ${countryCode}`;

  if (flagUrl && flagUrl.trim() && !imgFailed) {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden rounded-[2px] ring-1 ring-black/15 shadow-[0_1px_2px_rgba(0,0,0,0.2)] bg-white select-none ${className}`}
        title={label}
        aria-label={label}
      >
        <img
          src={flagUrl.trim()}
          alt={label}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-[2px] ring-1 ring-black/15 shadow-[0_1px_2px_rgba(0,0,0,0.2)] bg-white select-none ${className}`}
      title={label}
      aria-label={label}
      role="img"
    >
      <svg
        viewBox="0 0 30 20"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {countryCode === 'CU' && (
          <>
            <rect width="30" height="20" fill="#002A8F" />
            <rect y="4" width="30" height="4" fill="#FFFFFF" />
            <rect y="12" width="30" height="4" fill="#FFFFFF" />
            <polygon points="0,0 17.32,10 0,20" fill="#CF142B" />
            <polygon
              fill="#FFFFFF"
              points="5.77,6.7 6.51,8.98 8.91,8.98 6.97,10.39 7.71,12.67 5.77,11.26 3.83,12.67 4.57,10.39 2.63,8.98 5.03,8.98"
            />
          </>
        )}

        {countryCode === 'DO' && (
          <>
            <rect width="30" height="20" fill="#FFFFFF" />
            <rect width="12.5" height="8" fill="#002D62" />
            <rect x="17.5" width="12.5" height="8" fill="#CE1126" />
            <rect y="12" width="12.5" height="8" fill="#CE1126" />
            <rect x="17.5" y="12" width="12.5" height="8" fill="#002D62" />
            <rect x="13.8" y="8.8" width="2.4" height="2.4" rx="0.5" fill="#005A32" />
            <circle cx="15" cy="10" r="0.7" fill="#CE1126" />
          </>
        )}

        {countryCode === 'UY' && (
          <>
            <rect width="30" height="20" fill="#FFFFFF" />
            <rect y="2.22" width="30" height="2.22" fill="#0038A8" />
            <rect y="6.67" width="30" height="2.22" fill="#0038A8" />
            <rect y="11.11" width="30" height="2.22" fill="#0038A8" />
            <rect y="15.56" width="30" height="2.22" fill="#0038A8" />
            <rect width="11.5" height="11.11" fill="#FFFFFF" />
            <circle cx="5.75" cy="5.55" r="2.7" fill="#FCD116" stroke="#8C5A00" strokeWidth="0.35" />
          </>
        )}

        {countryCode === 'MX' && (
          <>
            <rect width="10" height="20" fill="#006847" />
            <rect x="10" width="10" height="20" fill="#FFFFFF" />
            <rect x="20" width="10" height="20" fill="#CE1126" />
            <circle cx="15" cy="10" r="2.1" fill="#8C5A2B" />
            <circle cx="15" cy="10" r="1.2" fill="#D4AF37" />
          </>
        )}

        {countryCode === 'CO' && (
          <>
            <rect width="30" height="10" fill="#FCD116" />
            <rect y="10" width="30" height="5" fill="#003893" />
            <rect y="15" width="30" height="5" fill="#CE1126" />
          </>
        )}

        {countryCode === 'ES' && (
          <>
            <rect width="30" height="20" fill="#AA151B" />
            <rect y="5" width="30" height="10" fill="#F1BF00" />
            <rect x="6.5" y="7.5" width="3.2" height="5" rx="0.6" fill="#AA151B" />
            <rect x="7.3" y="8.3" width="1.6" height="3.4" rx="0.3" fill="#F1BF00" />
          </>
        )}

        {countryCode === 'PA' && (
          <>
            <rect width="30" height="20" fill="#FFFFFF" />
            <rect x="15" width="15" height="10" fill="#D21034" />
            <rect y="10" width="15" height="10" fill="#005293" />
            <polygon
              fill="#005293"
              points="7.5,2.4 8.2,4.5 10.4,4.5 8.6,5.8 9.3,7.9 7.5,6.6 5.7,7.9 6.4,5.8 4.6,4.5 6.8,4.5"
            />
            <polygon
              fill="#D21034"
              points="22.5,12.4 23.2,14.5 25.4,14.5 23.6,15.8 24.3,17.9 22.5,16.6 20.7,17.9 21.4,15.8 19.6,14.5 21.8,14.5"
            />
          </>
        )}

        {countryCode === 'GY' && (
          <>
            <rect width="30" height="20" fill="#009E49" />
            <polygon points="0,0 30,10 0,20" fill="#FFFFFF" />
            <polygon points="0,1.4 26.2,10 0,18.6" fill="#FCD116" />
            <polygon points="0,0 15,10 0,20" fill="#000000" />
            <polygon points="0,1.8 12.6,10 0,18.2" fill="#CE1126" />
          </>
        )}

        {countryCode === 'US' && (
          <>
            <rect width="30" height="20" fill="#FFFFFF" />
            <rect y="0" width="30" height="1.54" fill="#B22234" />
            <rect y="3.08" width="30" height="1.54" fill="#B22234" />
            <rect y="6.15" width="30" height="1.54" fill="#B22234" />
            <rect y="9.23" width="30" height="1.54" fill="#B22234" />
            <rect y="12.31" width="30" height="1.54" fill="#B22234" />
            <rect y="15.38" width="30" height="1.54" fill="#B22234" />
            <rect y="18.46" width="30" height="1.54" fill="#B22234" />
            <rect width="12.5" height="10.77" fill="#3C3B6E" />
            <circle cx="2.5" cy="2.3" r="0.55" fill="#FFFFFF" />
            <circle cx="5.2" cy="2.3" r="0.55" fill="#FFFFFF" />
            <circle cx="7.9" cy="2.3" r="0.55" fill="#FFFFFF" />
            <circle cx="10.5" cy="2.3" r="0.55" fill="#FFFFFF" />
            <circle cx="3.85" cy="4.4" r="0.55" fill="#FFFFFF" />
            <circle cx="6.55" cy="4.4" r="0.55" fill="#FFFFFF" />
            <circle cx="9.2" cy="4.4" r="0.55" fill="#FFFFFF" />
            <circle cx="2.5" cy="6.5" r="0.55" fill="#FFFFFF" />
            <circle cx="5.2" cy="6.5" r="0.55" fill="#FFFFFF" />
            <circle cx="7.9" cy="6.5" r="0.55" fill="#FFFFFF" />
            <circle cx="10.5" cy="6.5" r="0.55" fill="#FFFFFF" />
            <circle cx="3.85" cy="8.6" r="0.55" fill="#FFFFFF" />
            <circle cx="6.55" cy="8.6" r="0.55" fill="#FFFFFF" />
            <circle cx="9.2" cy="8.6" r="0.55" fill="#FFFFFF" />
          </>
        )}

        {countryCode === 'CUSTOM' && (
          <>
            <rect width="30" height="20" fill="#0F172A" />
            <circle cx="15" cy="10" r="6.5" fill="none" stroke="#38BDF8" strokeWidth="1.2" />
            <ellipse cx="15" cy="10" rx="3.2" ry="6.5" fill="none" stroke="#38BDF8" strokeWidth="1" />
            <line x1="8.5" y1="10" x2="21.5" y2="10" stroke="#38BDF8" strokeWidth="1" />
          </>
        )}
      </svg>
    </span>
  );
}

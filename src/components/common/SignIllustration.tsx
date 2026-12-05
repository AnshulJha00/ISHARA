import type { GestureIllustrationKey } from '../../types';

interface SignIllustrationProps {
  gesture: GestureIllustrationKey;
  className?: string;
}

export function SignIllustration({ gesture, className = 'w-14 h-14' }: SignIllustrationProps) {
  switch (gesture) {
    case 'hello':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 32c-2-5-1-11 2-15M64 26c3 4 4 10 2 15"
            stroke="#94A3B8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <path
            d="M27 42V23a3.2 3.2 0 0 1 6.4 0v13V17a3.3 3.3 0 0 1 6.6 0v19V15a3.3 3.3 0 0 1 6.6 0v21V20a3.2 3.2 0 0 1 6.4 0v23l4.5-6.2a3.3 3.3 0 0 1 5.4 3.8l-7.2 13.8A13 13 0 0 1 44.2 62H36a12 12 0 0 1-12-12V31a3 3 0 0 1 3-3z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M34 45c3.5-2 9.5-2 13 0"
            stroke="#C97B48"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'yes':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="36" width="11" height="24" rx="4" fill="#3B82F6" opacity="0.2" />
          <path
            d="M31 37l6.5-15.5a4 4 0 0 1 7.6 1.5V33h11.5a4.4 4.4 0 0 1 4.3 5.2l-2.8 16.5A5.5 5.5 0 0 1 52.7 59H31V37z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 37h7v22h-7a3 3 0 0 1-3-3V40a3 3 0 0 1 3-3z"
            fill="#E29E6B"
            stroke="#C97B48"
            strokeWidth="2"
          />
          <path d="M46 41h9M46 47h8M46 53h6" stroke="#C97B48" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'no':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M31 43l6.5 15.5a4 4 0 0 0 7.6-1.5V47h11.5a4.4 4.4 0 0 0 4.3-5.2l-2.8-16.5A5.5 5.5 0 0 0 52.7 21H31v22z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M24 21h7v22h-7a3 3 0 0 1-3-3V24a3 3 0 0 1 3-3z"
            fill="#E29E6B"
            stroke="#C97B48"
            strokeWidth="2"
          />
          <path d="M46 27h9M46 33h8M46 39h6" stroke="#C97B48" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'thank-you':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="18" r="9" fill="#F4BA8B" stroke="#C97B48" strokeWidth="1.8" />
          <path
            d="M21 66v-18c0-7.5 6-13.5 13.5-13.5h11C53 34.5 59 40.5 59 48v18H21z"
            fill="#1E293B"
          />
          <path
            d="M32 45l14-4.5c2.2-.7 4.2.7 4.4 2.8.2 2-1.2 3.8-3.4 4.3L34 51c-2.5.6-4.5-1.2-4.5-3.4 0-1.3.9-2.2 2.5-2.6z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="1.8"
          />
          <path
            d="M52 46c3 1.5 5.5 4 6.5 6.5"
            stroke="#2F6FED"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="2 3"
          />
        </svg>
      );

    case 'help':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M37 36V16a3.6 3.6 0 0 1 7.2 0v20h3.6a3.5 3.5 0 0 1 3.5 3.5V41h2.7a3.3 3.3 0 0 1 3.3 3.3v9.2A14.5 14.5 0 0 1 42.8 68h-4.6A13.2 13.2 0 0 1 25 54.8V41a4 4 0 0 1 4-4h8z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M30 43h14c2 0 3.5 1.5 3.5 3.5S46 50 44 50h-9"
            fill="#E8A473"
            stroke="#C97B48"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'please':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M32 37l-3.8-18.5a3.4 3.4 0 0 1 6.7-1.4L39.5 35l4.6-17.9a3.4 3.4 0 0 1 6.6 1.7L46.8 37h3.2a4 4 0 0 1 4 4v11.5A14.5 14.5 0 0 1 39.5 67h-1A13.5 13.5 0 0 1 25 53.5V41a4 4 0 0 1 4-4h3z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M31 44h11a3.2 3.2 0 0 1 0 6.4H33"
            fill="#E8A473"
            stroke="#C97B48"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sorry':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M27 38V21a3 3 0 0 1 6 0v14V16a3 3 0 0 1 6 0v19V15a3 3 0 0 1 6 0v20V20a3 3 0 0 1 6 0v21l3.8-4.5a3 3 0 0 1 4.6 3.8l-6.6 11.4A13 13 0 0 1 41.5 63H36a12 12 0 0 1-12-12V38h3z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M35 47a5 5 0 0 0 10 0"
            stroke="#C97B48"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'how-are-you':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <rect x="14" y="24" width="22" height="32" rx="8" fill="#F4BA8B" stroke="#C97B48" strokeWidth="2" />
          <rect x="44" y="24" width="22" height="32" rx="8" fill="#F4BA8B" stroke="#C97B48" strokeWidth="2" />
          <path d="M35 16c3-3 7-3 10 0" stroke="#2F6FED" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="40" cy="21" r="2" fill="#2F6FED" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M40 16c9 12 16 21 16 30a16 16 0 1 1-32 0c0-9 7-18 16-30z"
            fill="#DBEAFE"
            stroke="#2F6FED"
            strokeWidth="2.2"
          />
          <path d="M33 48a7 7 0 0 0 7 7" stroke="#2F6FED" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'good-morning':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="44" r="13" fill="#FDE68A" stroke="#D97706" strokeWidth="2.2" />
          <path
            d="M40 20v6M23 27l4 4M57 27l-4 4M16 44h6M58 44h6"
            stroke="#D97706"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M18 58h44" stroke="#1B8A6B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'stop':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M28 40V20a2.8 2.8 0 0 1 5.6 0v14V16a2.8 2.8 0 0 1 5.6 0v18V16a2.8 2.8 0 0 1 5.6 0v18V20a2.8 2.8 0 0 1 5.6 0v26a13 13 0 0 1-13 13h-3a12 12 0 0 1-12-12V36a3 3 0 0 1 5.6-1.5V40z"
            fill="#F4BA8B"
            stroke="#C97B48"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'friend':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M22 44c0-7 5-12 12-12h4c4 0 7 3 7 7s-3 7-7 7h-5"
            stroke="#2F6FED"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M58 36c0 7-5 12-12 12h-4c-4 0-7-3-7-7s3-7 7-7h5"
            stroke="#1B8A6B"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

interface ShoeLogoProps {
  className?: string;
}

/**
 * Minimalist custom shoe silhouette mark for Mariam Showroom.
 */
export function ShoeLogo({ className = 'w-6 h-6' }: ShoeLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 20.5C5 19.2 5.8 18.2 7 17.6L11.2 15.6C12.8 14.8 14.1 13.4 15.2 11.4L16.3 9.4C16.7 8.7 17.6 8.6 18.1 9.2C19.6 11 21.8 12.6 24.4 13.2L26.2 13.6C27.5 13.9 28.5 15.1 28.5 16.5V19.2C28.5 20.7 27.3 22 25.7 22H6.5C5.7 22 5 21.3 5 20.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 22H27.5"
        stroke="#B89352"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M17.8 13.5L20 15.2"
        stroke="#B89352"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M15.8 15.4L17.8 16.9"
        stroke="#B89352"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

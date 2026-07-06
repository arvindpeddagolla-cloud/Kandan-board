import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 32 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 36 36" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="buildflow-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Background Rounded Square */}
      <rect width="36" height="36" rx="10" fill="url(#buildflow-gradient)" className="shadow-lg" />
      
      {/* Sleek Geometric Ribbon / Logo Marks */}
      <path 
        d="M10 10H20C23 10 25 12 25 14.5C25 16.5 23.5 18 21.5 18.5" 
        stroke="white" 
        strokeWidth="3.2" 
        strokeLinecap="round"
      />
      <path 
        d="M10 18H23C26 18 27 20 27 22.5C27 25 25 26.5 22 26.5H10" 
        stroke="white" 
        strokeWidth="3.2" 
        strokeLinecap="round"
      />
      <path 
        d="M10 10V26.5" 
        stroke="white" 
        strokeWidth="3.2" 
        strokeLinecap="round"
      />
    </svg>
  );
};

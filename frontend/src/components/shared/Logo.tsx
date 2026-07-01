import React from 'react';

interface LogoProps {
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    showText?: boolean;
    subtitle?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = "md", showText = true, subtitle }) => {
    const sizeMap = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-14 w-14",
        xl: "h-24 w-24"
    };

    const textMap = {
        sm: "text-base",
        md: "text-lg",
        lg: "text-2xl",
        xl: "text-5xl"
    };

    return (
        <div className={`flex items-center gap-2.5 ${className}`}>
            <div className={`${sizeMap[size]} flex-shrink-0 relative`}>
                <svg
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full drop-shadow-md"
                >
                    {/* Glowing Sun Background */}
                    <defs>
                        <radialGradient id="sunGlow" cx="50%" cy="40%" r="50%">
                            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <circle cx="50" cy="40" r="30" fill="url(#sunGlow)" />

                    {/* Sun Rays - Top half only */}
                    {[...Array(15)].map((_, i) => (
                        <rect
                            key={i}
                            x="49"
                            y="0"
                            width="2"
                            height="35"
                            fill="#F59E0B"
                            rx="1"
                            transform={`rotate(${(i - 7) * 15} 50 45)`}
                        />
                    ))}

                    {/* Main Cross Body */}
                    <path
                        d="M35 30 H65 V45 H80 V65 H65 V80 H35 V65 H20 V45 H35 V30Z"
                        fill="white"
                        stroke="#2563EB"
                        strokeWidth="5"
                        strokeLinejoin="round"
                    />

                    {/* Green Waves at the Bottom */}
                    <path
                        d="M0 70 C 20 60, 40 85, 60 70 C 80 55, 100 80, 100 80 V 100 H 0 Z"
                        fill="#10B981"
                        opacity="0.9"
                    />
                    <path
                        d="M0 80 C 30 70, 70 90, 100 75 V 100 H 0 Z"
                        fill="#059669"
                    />
                </svg>
            </div>
            {showText && (
                <span className={`font-bold text-gray-900 tracking-tight ${textMap[size]}`}>
                    CAVISTA
                    {subtitle && (
                        <span className="font-normal text-gray-400 text-sm ml-1.5 align-middle">
                            {subtitle}
                        </span>
                    )}
                </span>
            )}
        </div>
    );
};

export default Logo;

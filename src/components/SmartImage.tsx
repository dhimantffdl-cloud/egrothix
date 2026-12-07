import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function SmartImage({ src, alt, className = '', eager = false }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2A0202] via-[#1C1411] to-[#032805] text-[#D4AB6E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-editorial text-xl tracking-tight">EGrothix</span>
        <span className="mt-1 text-xs text-[#F4EFE6]/70 max-w-xs">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

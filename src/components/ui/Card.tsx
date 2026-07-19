import type { HTMLAttributes, ReactNode } from 'react';

export function Card({
  children,
  className = '',
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`rounded-[2rem] border border-white/80 bg-white/90 shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

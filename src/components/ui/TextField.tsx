import { forwardRef, type InputHTMLAttributes } from 'react';

export const TextField = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function TextField({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`min-h-14 w-full rounded-2xl border border-moss-900/15 bg-white px-4 py-3 text-base text-ink outline-none placeholder:text-slate-400 focus:border-moss-500 focus:ring-4 focus:ring-moss-500/15 ${className}`}
      {...props}
    />
  );
});

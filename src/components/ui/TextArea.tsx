import { forwardRef, type TextareaHTMLAttributes } from 'react';

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextArea({ className = '', ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`w-full resize-none rounded-2xl border border-moss-900/15 bg-white px-4 py-3 text-base leading-relaxed text-ink outline-none placeholder:text-slate-400 focus:border-moss-500 focus:ring-4 focus:ring-moss-500/15 ${className}`}
      {...props}
    />
  );
});

import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

type OptionCardProps = {
  checked: boolean;
  children: ReactNode;
  description?: string;
  input: ReactNode;
};

export function OptionCard({ checked, children, description, input }: OptionCardProps) {
  return (
    <label
      className={`group flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors focus-within:ring-4 focus-within:ring-moss-500/20 ${
        checked
          ? 'border-moss-600 bg-moss-50 text-moss-900'
          : 'border-moss-900/10 bg-white hover:border-moss-500/40'
      }`}
    >
      <span className="sr-only">{input}</span>
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border ${
          checked ? 'border-moss-600 bg-moss-600 text-white' : 'border-slate-300 bg-white'
        }`}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </span>
      <span className="block">
        <span className="block text-sm font-semibold leading-5">{children}</span>
        {description && (
          <span className="mt-1 block text-sm leading-5 text-slate-600">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

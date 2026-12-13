import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface HelpHintProps {
  term: string;
  explanation: string;
}

export const HelpHint: React.FC<HelpHintProps> = ({ term, explanation }) => {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center align-middle ml-1.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label={`What is ${term}?`}
        title={explanation}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#DDD8D0] bg-white text-[#57534E] hover:border-[#D94E28] hover:text-[#D94E28] focus:outline-none focus:ring-2 focus:ring-[#D94E28]"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-6 z-30 w-64 rounded-sm border border-[#DDD8D0] bg-[#1A1A1A] p-2.5 text-xs font-normal leading-relaxed text-white shadow-lg"
        >
          <strong className="block font-semibold text-[#FAF8F5]">{term}</strong>
          <span className="mt-0.5 block text-stone-200">{explanation}</span>
        </span>
      )}
    </span>
  );
};

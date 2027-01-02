import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { publicApi } from '../services/api';

const FAQS = [
  {
    q: 'How long does it take to build a 2,000 sq.ft independent house?',
    a: 'A standard G+1 residential home of around 2,000 sq.ft typically takes 8 to 10 months from foundation to key handover, depending on soil conditions, design complexity, and weather.',
  },
  {
    q: 'Are there any hidden charges after signing the contract?',
    a: 'No. Every item, brand, and quantity is locked in your itemized quotation before work begins. Any optional changes you request later are documented as a separate variation with your approval.',
  },
  {
    q: 'How do stage-wise payments work?',
    a: 'You never pay the full amount upfront. Payments are split into clear construction milestones—such as Foundation, Roof Slab, Brickwork, Plastering, Flooring, and Handover—so you pay only as work is completed.',
  },
  {
    q: 'Do you help with building plan approvals and soil testing?',
    a: 'Yes. Our engineering team coordinates soil testing, 2D/3D architectural drawings, structural design, and assists with local municipal or CMDA/DTCP plan approvals.',
  },
  {
    q: 'Can I track my house construction if I live in another city or abroad?',
    a: 'Yes. Every client gets portal access with daily site photos, stage progress updates, material logs, and digital invoices/receipts so you can monitor your home from anywhere.',
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const { data: liveFaqs } = useQuery({
    queryKey: ['public-faqs'],
    queryFn: publicApi.getFaqs,
    retry: false,
  });
  const items = liveFaqs && liveFaqs.length > 0 ? liveFaqs : FAQS;

  return (
    <section className="bg-white py-10 sm:py-16 border-t border-stone-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B86628]">
            Common Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-stone-600 mt-2">
            Clear answers about timelines, payments, approvals, and quality checks.
          </p>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border transition-colors ${
                  isOpen ? 'bg-[#FAF7F0] border-[#B86628]/40' : 'bg-white border-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-semibold text-sm sm:text-base text-[#222222]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#B86628] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 text-sm text-stone-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

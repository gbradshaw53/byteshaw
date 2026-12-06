import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { FAQS } from '../../data/siteContent';

export default function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div id="faq">
      <div className="mb-7">
        <h2 className="mt-2 mb-2.5 text-[clamp(28px,3.4vw,40px)] leading-[1.05] tracking-tight">Common questions</h2>
      </div>
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="mb-2.5 overflow-hidden rounded-[14px] border border-line bg-card">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-3 bg-transparent px-4.5 py-4 text-left text-base font-bold"
            >
              {f.q}
              {isOpen ? <Minus size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="m-0 px-4.5 pb-4 text-muted">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

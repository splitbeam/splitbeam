'use client';

import { useEffect, useState } from 'react';
import { ExperimentsCard, ResultsStepCard, SplitCard } from '@/components/auth/showcase-cards';

const STEPS = [
  { title: '1 · Create an experiment', Card: ExperimentsCard },
  { title: '2 · Split your traffic', Card: SplitCard },
  { title: '3 · Read the results', Card: ResultsStepCard },
];
const STEP_MS = 5500;

/** Signup's left panel: three product steps that crossfade every few seconds */
export function ProductTour() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Follow the visitor's "reduce motion" setting, also if it changes while the page is open
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(query.matches);
    const onChange = () => setReduceMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Rotate, unless the mouse is over the card or the visitor asked for less motion.
  // `step` is a dependency so a click on a dot restarts the full 5.5 s.
  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % STEPS.length), STEP_MS);
    return () => clearInterval(timer);
  }, [paused, reduceMotion, step]);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="max-w-[460px]">
      {/* Announced to screen readers when the step changes; the dots show it visually */}
      <p aria-live="polite" className="sr-only">
        {STEPS[step].title}
      </p>

      <div className="relative h-[236px]">
        {STEPS.map(({ title, Card }, i) => (
          <div
            key={title}
            aria-hidden={i !== step}
            className={`absolute inset-0 transition-opacity duration-[600ms] motion-reduce:transition-none ${
              i === step ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <Card />
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-1">
        {STEPS.map(({ title }, i) => (
          <button
            key={title}
            type="button"
            onClick={() => setStep(i)}
            aria-label={`Show step ${title}`}
            aria-pressed={i === step}
            className="flex h-8 w-8 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <span
              className={`block h-1.5 rounded-[3px] transition-all duration-300 motion-reduce:transition-none ${
                i === step ? 'w-6 bg-link' : 'w-2 bg-[#3A4570]'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

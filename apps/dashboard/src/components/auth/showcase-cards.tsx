// Small, made-up product previews for the login and signup pages.
// Their numbers are illustrations only, not real experiment data.

const CARD =
  'rounded-[14px] border border-[#262F4D] bg-card px-[22px] py-5 shadow-[0_24px_48px_rgba(0,0,0,0.35)]';
const GRID_LINES =
  'repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), hsl(var(--border)) calc(25% - 1px), hsl(var(--border)) 25%)';

function StatusPill({ status }: { status: 'running' | 'draft' }) {
  const style =
    status === 'running' ? 'bg-[rgba(52,211,153,0.14)] text-[#6EE7B7]' : 'bg-[rgba(251,191,36,0.14)] text-[#FCD34D]';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-[9px] py-[3px] text-[12px] ${style}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

type CiRow = { label: string; color: string; left: number; width: number; point: number; rate: string };

function CiRows({ rows, animate }: { rows: CiRow[]; animate: boolean }) {
  return (
    <div className="mt-[22px] flex flex-col gap-[14px]">
      {rows.map((row, i) => (
        <div key={row.label} className="flex items-center gap-3">
          <span className="flex w-[76px] items-center gap-1.5 text-[13px]">
            <span className="h-2 w-2 rounded-[2px]" style={{ background: row.color }} />
            {row.label}
          </span>
          <div className="relative h-5 flex-1" style={{ background: GRID_LINES }}>
            <div
              className={`absolute top-2 h-1 rounded-[2px] ${animate ? (i === 0 ? 'sb-grow' : 'sb-grow sb-delay-1') : ''}`}
              style={{ left: `${row.left}%`, width: `${row.width}%`, background: row.color }}
            />
            <div
              className={`absolute top-1 h-3 w-3 rounded-full shadow-[0_0_0_3px_hsl(var(--card))] ${
                animate ? (i === 0 ? 'sb-pop' : 'sb-pop sb-delay-1') : ''
              }`}
              style={{ left: `calc(${row.point}% - 6px)`, background: row.color }}
            />
          </div>
          <span className="w-[52px] text-right text-[13px] font-semibold tabular-nums">{row.rate}</span>
        </div>
      ))}
    </div>
  );
}

const RESULT_ROWS: CiRow[] = [
  { label: 'Control', color: '#818CF8', left: 38, width: 14, point: 45, rate: '9.0%' },
  { label: 'Variant B', color: '#2DD4BF', left: 54, width: 18, point: 63, rate: '12.6%' },
];

/** Experiment results: two confidence intervals and the verdict */
export function ResultsCard({ animate = false }: { animate?: boolean }) {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[14px] font-semibold">Checkout headline</p>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Primary goal · Purchase</p>
        </div>
        <StatusPill status="running" />
      </div>
      <CiRows rows={RESULT_ROWS} animate={animate} />
      <div className="mt-[18px] flex items-center justify-between gap-3 border-t border-border pt-[14px] text-[12px] text-muted-foreground">
        <span className="tabular-nums">4,820 visitors · p = 0.001</span>
        <span className="rounded-md bg-[rgba(45,212,191,0.14)] px-[9px] py-[3px] font-medium text-[#5EEAD4]">
          +40% · Significant win
        </span>
      </div>
    </div>
  );
}

/** A small floating card that hints at the sample ratio check */
export function TrafficSplitChip() {
  return (
    <div className="rounded-[10px] border border-[#2E3870] bg-[#182046] px-[14px] py-[10px] shadow-[0_12px_28px_rgba(0,0,0,0.4)]">
      <p className="text-[11px] text-[#A9B1C6]">Traffic split</p>
      <div className="mt-1.5 flex h-1.5 w-[120px] gap-0.5 overflow-hidden rounded-[3px]">
        <div className="w-1/2 bg-[#818CF8]" />
        <div className="flex-1 bg-[#2DD4BF]" />
      </div>
      <p className="mt-1.5 text-[11px] tabular-nums text-[#C3CAD9]">50 / 50 · no mismatch</p>
    </div>
  );
}

const EXPERIMENTS = [
  { name: 'Checkout headline', key: 'checkout-headline', status: 'draft' as const },
  { name: 'Pricing page CTA', key: 'pricing-cta', status: 'running' as const },
  { name: 'Onboarding steps', key: 'onboarding-steps', status: 'running' as const },
];

/** Step 1 of the signup tour: a short experiments list */
export function ExperimentsCard() {
  return (
    <div className={`${CARD} h-full`}>
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-semibold">Experiments</p>
        <span className="rounded-md bg-primary px-2.5 py-[5px] text-[12px] font-medium text-primary-foreground">
          New experiment
        </span>
      </div>
      <div className="mt-[14px] flex flex-col">
        {EXPERIMENTS.map((exp) => (
          <div key={exp.key} className="flex items-center justify-between border-t border-border py-[11px]">
            <div>
              <p className="text-[13px] font-medium">{exp.name}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{exp.key}</p>
            </div>
            <StatusPill status={exp.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step 2 of the signup tour: traffic split between the variants */
export function SplitCard() {
  const variants = [
    { label: 'Control · 50%', color: '#818CF8', visitors: '2,412' },
    { label: 'Variant B · 50%', color: '#2DD4BF', visitors: '2,408' },
  ];
  return (
    <div className={`${CARD} h-full`}>
      <p className="text-[14px] font-semibold">Checkout headline</p>
      <p className="mt-0.5 text-[12px] text-muted-foreground">Every visitor gets one variant, and always the same one</p>
      <div className="mt-[22px] flex h-2.5 gap-[3px] overflow-hidden rounded-[5px]">
        <div className="w-1/2 bg-[#818CF8]" />
        <div className="flex-1 bg-[#2DD4BF]" />
      </div>
      <div className="mt-[18px] grid grid-cols-2 gap-3">
        {variants.map((v) => (
          <div key={v.label} className="rounded-[10px] border border-border bg-sidebar px-[14px] py-3">
            <p className="flex items-center gap-1.5 text-[12px] text-[#C3CAD9]">
              <span className="h-2 w-2 rounded-[2px]" style={{ background: v.color }} />
              {v.label}
            </p>
            <p className="mt-1.5 text-[20px] font-semibold tabular-nums">{v.visitors}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Step 3 of the signup tour: the results card, filling the tour's fixed height */
export function ResultsStepCard() {
  return (
    <div className="h-full [&>div]:h-full">
      <ResultsCard />
    </div>
  );
}

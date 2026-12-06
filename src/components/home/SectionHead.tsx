import type { ReactNode } from 'react';

interface Props {
  kicker?: string;
  title: string;
  children?: ReactNode;
}

export default function SectionHead({ kicker, title, children }: Props) {
  return (
    <div className="mb-7 max-w-[720px]">
      {kicker && <span className="kicker">{kicker}</span>}
      <h2 className="mt-2 mb-2.5 text-[clamp(28px,3.4vw,40px)] leading-[1.05] tracking-tight">{title}</h2>
      {children && <p className="m-0 text-[17px] text-muted">{children}</p>}
    </div>
  );
}

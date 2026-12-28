/**
 * Ilustracija posude u stvarnim proporcijama (milimetri).
 * Sve posude u istom kontejneru dijele skalu preko CSS varijable --mm,
 * pa se 2 ml dekant i 100 ml bočica mogu porediti "na istom podu".
 */
import { useId } from 'react';

type Dim = { w: number; h: number; cap: number; capW: number };

const VIALS: Record<number, Dim> = {
  2: { w: 12, h: 44, cap: 13, capW: 8 },
  3: { w: 13, h: 50, cap: 13, capW: 8 },
  5: { w: 15, h: 58, cap: 14, capW: 9 },
  10: { w: 18, h: 74, cap: 16, capW: 10 },
};

function vialDim(ml: number): Dim {
  if (VIALS[ml]) return VIALS[ml];
  // Za militraže koje nisu u tabeli: interpolacija po visini.
  const h = Math.min(90, 36 + ml * 4);
  return { w: Math.min(22, 11 + ml * 0.7), h, cap: 14, capW: 9 };
}

export function vesselHeightMm(ml: number, type: 'dekant' | 'original') {
  if (type === 'original') return 124;
  const d = vialDim(ml);
  return d.h + d.cap + 3;
}

interface VesselProps {
  ml: number;
  type: 'dekant' | 'original';
  /** 0–1, koliko je posuda napunjena */
  fill?: number;
  className?: string;
  title?: string;
}

export function Vessel({ ml, type, fill = 0.82, className = '', title }: VesselProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const label = title ?? (type === 'original' ? `Bočica ${ml} ml` : `Dekant ${ml} ml`);

  if (type === 'original') {
    const W = 76;
    const H = 124;
    const body = { x: 2, y: 36, w: 72, h: 86 };
    const liquidTop = body.y + body.h * (1 - fill);
    return (
      <svg
        className={`vessel ${className}`}
        viewBox={`0 0 ${W} ${H}`}
        style={{ height: `calc(${H} * var(--mm, 2px))` }}
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        {/* čep */}
        <rect x={23} y={1} width={30} height={25} rx={2} className="vessel-cap" />
        {/* vrat */}
        <rect x={31} y={26} width={14} height={11} className="vessel-neck" />
        {/* tečnost */}
        <clipPath id={`clip-orig-${uid}`}>
          <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={7} />
        </clipPath>
        <rect
          x={body.x}
          y={liquidTop}
          width={body.w}
          height={body.y + body.h - liquidTop}
          className="vessel-juice"
          clipPath={`url(#clip-orig-${uid})`}
        />
        {/* staklo */}
        <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={7} className="vessel-glass" />
        {/* etiketa */}
        <rect x={18} y={68} width={40} height={26} rx={1} className="vessel-label" />
        <line x1={24} y1={78} x2={52} y2={78} className="vessel-label-line" />
        <line x1={28} y1={85} x2={48} y2={85} className="vessel-label-line" />
      </svg>
    );
  }

  const d = vialDim(ml);
  const W = d.w + 2;
  const H = d.h + d.cap + 3;
  const bodyX = 1;
  const bodyY = d.cap + 2;
  const capX = (W - d.capW) / 2;
  const liquidTop = bodyY + d.h * (1 - fill);
  const clipId = `clip-vial-${uid}`;

  return (
    <svg
      className={`vessel ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      style={{ height: `calc(${H} * var(--mm, 2px))` }}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      {/* raspršivač */}
      <rect x={capX} y={0.5} width={d.capW} height={d.cap} rx={1.5} className="vessel-cap" />
      <rect x={capX - 1} y={d.cap - 1} width={d.capW + 2} height={3} rx={0.8} className="vessel-collar" />
      <clipPath id={clipId}>
        <rect x={bodyX} y={bodyY} width={d.w} height={d.h} rx={2.5} />
      </clipPath>
      <rect
        x={bodyX}
        y={liquidTop}
        width={d.w}
        height={bodyY + d.h - liquidTop}
        className="vessel-juice"
        clipPath={`url(#${clipId})`}
      />
      <rect x={bodyX} y={bodyY} width={d.w} height={d.h} rx={2.5} className="vessel-glass" />
      <line x1={bodyX + 3} y1={bodyY + 4} x2={bodyX + 3} y2={bodyY + d.h - 6} className="vessel-shine" />
    </svg>
  );
}

'use client';

import type { ReactElement } from 'react';

function QrSvg({ code }: { code: string }) {
  const size = 11;
  const cell = 4;
  const cells: ReactElement[] = [];

  // Deterministic 2D matrix seeded by code string
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i)) % 1000003;
  }

  const isFinder = (r: number, c: number) =>
    (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let filled = false;
      if (isFinder(r, c)) {
        filled =
          r === 0 ||
          c === 0 ||
          r === 2 ||
          c === 2 ||
          r === size - 1 ||
          c === size - 1 ||
          r === size - 3 ||
          c === size - 3 ||
          (r === 1 && c === 1) ||
          (r === 1 && c === size - 2) ||
          (r === size - 2 && c === 1);
      } else {
        const hash = (seed + r * 17 + c * 37 + r * c * 13) % 7;
        filled = hash < 3;
      }

      if (filled) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * cell + 2}
            y={r * cell + 2}
            width={cell}
            height={cell}
            fill="#0f172a"
          />,
        );
      }
    }
  }

  const dim = size * cell + 4;
  return (
    <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
      {cells}
    </svg>
  );
}

export function CodeBadge({
  code,
  codeType = 'BARCODE',
}: {
  code: string;
  codeType?: 'BARCODE' | 'QR';
}) {
  if (codeType === 'QR') {
    return (
      <div className="inline-flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
        <QrSvg code={code} />
        <span className="mt-1 font-mono text-[10px] font-semibold text-slate-700">{code}</span>
      </div>
    );
  }

  const bars = code.split('').map((ch, idx) => {
    const val = ch.charCodeAt(0) + idx * 3;
    const width = (val % 3) + 1;
    const gap = (val % 2) + 1;
    return { width, gap };
  });

  let cursor = 4;
  const rects = bars.map((b, i) => {
    const x = cursor;
    cursor += b.width + b.gap;
    return <rect key={i} x={x} y={2} width={b.width} height={24} fill="#0f172a" />;
  });

  return (
    <div className="inline-flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
      <svg
        width={Math.max(84, cursor + 4)}
        height="28"
        viewBox={`0 0 ${Math.max(84, cursor + 4)} 28`}
      >
        {rects}
      </svg>
      <span className="mt-0.5 font-mono text-[10px] tracking-widest text-slate-700">{code}</span>
    </div>
  );
}

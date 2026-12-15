'use client';

const L_CODES = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
];
const G_CODES = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
];
const R_CODES = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
];
const PARITY_PATTERNS = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
];

function encodeEan13Bits(code: string): string {
  const digits = code.replace(/\D/g, '').padStart(13, '0').slice(0, 13);
  const first = Number(digits[0]);
  const parity = PARITY_PATTERNS[first];

  let bits = '101'; // Left guard
  for (let i = 1; i <= 6; i++) {
    const d = Number(digits[i]);
    bits += parity[i - 1] === 'L' ? L_CODES[d] : G_CODES[d];
  }
  bits += '01010'; // Center guard
  for (let i = 7; i <= 12; i++) {
    const d = Number(digits[i]);
    bits += R_CODES[d];
  }
  bits += '101'; // Right guard
  return bits;
}

export function BarcodeBadge({ code }: { code: string }) {
  const bits = encodeEan13Bits(code);
  const quietZone = 8;
  const totalWidth = bits.length + quietZone * 2;

  return (
    <div className="inline-flex flex-col items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
      <svg
        width={totalWidth * 1.4}
        height="34"
        viewBox={`0 0 ${totalWidth} 34`}
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width={totalWidth} height="34" fill="#ffffff" />
        {bits.split('').map((bit, idx) =>
          bit === '1' ? (
            <rect key={idx} x={quietZone + idx} y="2" width="1" height="30" fill="#0f172a" />
          ) : null,
        )}
      </svg>
      <span className="mt-0.5 font-mono text-[10px] tracking-widest text-slate-700">{code}</span>
    </div>
  );
}

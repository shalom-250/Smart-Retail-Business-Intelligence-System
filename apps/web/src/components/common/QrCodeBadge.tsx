'use client';

// Pure TypeScript QR Code Version 1-L (21x21, up to 17 ASCII bytes) SVG generator
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

// Generator polynomial for 7 EC codewords (Version 1-L)
const EC_GEN = [1, 127, 122, 154, 164, 11, 68, 117];

function computeRsEc(data: number[]): number[] {
  const res = new Array(data.length + 7).fill(0);
  for (let i = 0; i < data.length; i++) res[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < EC_GEN.length; j++) {
        res[i + j] ^= gfMul(EC_GEN[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function buildQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text.slice(0, 17)));
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  // Byte mode (0100) + 8-bit length
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, 4); // Terminator
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    dataBytes.push(val);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataBytes.length < 19) {
    dataBytes.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  const allCodewords = [...dataBytes, ...computeRsEc(dataBytes)];
  const stream: number[] = [];
  for (const cw of allCodewords) {
    for (let i = 7; i >= 0; i--) stream.push((cw >> i) & 1);
  }

  const size = 21;
  const grid: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        grid[rr][cc] = inOuter ? inBorder || inCenter : false;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }
  grid[size - 8][8] = true; // Dark module

  // Format info for ECC L + Mask 0: 111011111000100
  const fmt = '111011111000100';
  for (let i = 0; i < 6; i++) {
    grid[8][i] = fmt[i] === '1';
    grid[size - 1 - i][8] = fmt[i] === '1';
  }
  grid[8][7] = fmt[6] === '1';
  grid[8][8] = fmt[7] === '1';
  grid[7][8] = fmt[8] === '1';
  grid[size - 7][8] = fmt[6] === '1';
  for (let i = 0; i < 8; i++) {
    grid[8][size - 8 + i] = fmt[7 + i] === '1';
  }
  for (let i = 0; i < 6; i++) {
    grid[5 - i][8] = fmt[9 + i] === '1';
  }

  // Zigzag placement + Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const r = up ? size - 1 - i : i;
      for (const c of [col, col - 1]) {
        if (grid[r][c] === null) {
          const rawBit = bitIdx < stream.length ? stream[bitIdx++] === 1 : false;
          grid[r][c] = (r + c) % 2 === 0 ? !rawBit : rawBit;
        }
      }
    }
    up = !up;
  }

  return grid.map((row) => row.map((cell) => Boolean(cell)));
}

export function QrCodeBadge({ code, sizePx = 68 }: { code: string; sizePx?: number }) {
  const matrix = buildQrMatrix(code);
  const quiet = 2;
  const dim = matrix.length + quiet * 2;

  return (
    <div className="inline-flex flex-col items-center rounded-lg border border-slate-200 bg-white p-2">
      <svg
        width={sizePx}
        height={sizePx}
        viewBox={`0 0 ${dim} ${dim}`}
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width={dim} height={dim} fill="#ffffff" />
        {matrix.map((row, r) =>
          row.map((dark, c) =>
            dark ? <rect key={`${r}-${c}`} x={c + quiet} y={r + quiet} width="1" height="1" fill="#0f172a" /> : null,
          ),
        )}
      </svg>
      <span className="mt-1 font-mono text-[10px] text-slate-700">{code}</span>
    </div>
  );
}

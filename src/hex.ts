const HEX_CHARS = "0123456789abcdef";

// Per-byte hex strings, precomputed for speed.
const BYTE_TO_HEX = /* @__PURE__ */ (() => {
  const table = new Array<string>(256);
  for (let i = 0; i < 256; i++) table[i] = HEX_CHARS[i >> 4]! + HEX_CHARS[i & 15]!;
  return table;
})();

function hexNibble(code: number): number {
  if (code >= 48 && code <= 57) return code - 48; // 0-9
  if (code >= 97 && code <= 102) return code - 87; // a-f
  if (code >= 65 && code <= 70) return code - 55; // A-F
  return -1;
}

/**
 * Encode bytes to a lowercase hex string.
 *
 * ```ts
 * bytesToHex(new Uint8Array([255, 16, 0])); // "ff1000"
 * ```
 */
export function bytesToHex(bytes: Uint8Array): string {
  let result = "";
  for (let i = 0; i < bytes.length; i++) result += BYTE_TO_HEX[bytes[i]!];
  return result;
}

/**
 * Decode a hex string to bytes. Case-insensitive; ignores a leading `0x` and
 * embedded whitespace.
 *
 * ```ts
 * hexToBytes("ff1000");   // Uint8Array [255, 16, 0]
 * hexToBytes("0xDE AD");  // Uint8Array [222, 173]
 * ```
 */
export function hexToBytes(input: string): Uint8Array {
  let hex = input.replace(/\s+/g, "");
  if (hex.startsWith("0x") || hex.startsWith("0X")) hex = hex.slice(2);
  if (hex.length % 2 !== 0) throw new SyntaxError("hexToBytes: odd-length string");

  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    const hi = hexNibble(hex.charCodeAt(i * 2));
    const lo = hexNibble(hex.charCodeAt(i * 2 + 1));
    if (hi === -1 || lo === -1) {
      throw new SyntaxError(`hexToBytes: invalid hex around index ${i * 2}`);
    }
    out[i] = (hi << 4) | lo;
  }
  return out;
}

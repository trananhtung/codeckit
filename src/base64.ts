const STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

// Reverse lookup shared by both alphabets (- _ + / all map to their values).
const LOOKUP = /* @__PURE__ */ (() => {
  const table = new Int16Array(256).fill(-1);
  for (let i = 0; i < STD.length; i++) table[STD.charCodeAt(i)] = i;
  table["-".charCodeAt(0)] = 62;
  table["_".charCodeAt(0)] = 63;
  return table;
})();

export interface Base64Options {
  /** Emit URL-safe output (`-`/`_` instead of `+`/`/`). Default `false`. */
  url?: boolean;
  /** Emit `=` padding. Default `true`. */
  pad?: boolean;
}

/**
 * Encode bytes to a Base64 string. Works the same in Node and the browser — no
 * `Buffer`, no `btoa`.
 *
 * ```ts
 * bytesToBase64(new Uint8Array([1, 2, 3]));               // "AQID"
 * bytesToBase64(bytes, { url: true, pad: false });        // URL-safe, unpadded
 * ```
 */
export function bytesToBase64(bytes: Uint8Array, options: Base64Options = {}): string {
  const alphabet = options.url ? URL : STD;
  const pad = options.pad ?? true;
  let result = "";

  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]!;
    const has1 = i + 1 < bytes.length;
    const has2 = i + 2 < bytes.length;
    const triple = (b0 << 16) | ((has1 ? bytes[i + 1]! : 0) << 8) | (has2 ? bytes[i + 2]! : 0);
    result += alphabet[(triple >> 18) & 63];
    result += alphabet[(triple >> 12) & 63];
    result += has1 ? alphabet[(triple >> 6) & 63] : pad ? "=" : "";
    result += has2 ? alphabet[triple & 63] : pad ? "=" : "";
  }
  return result;
}

/**
 * Decode a Base64 string to bytes. Accepts standard **and** URL-safe input, with
 * or without padding, and ignores embedded whitespace.
 *
 * ```ts
 * base64ToBytes("AQID"); // Uint8Array [1, 2, 3]
 * ```
 */
export function base64ToBytes(input: string): Uint8Array {
  let acc = 0;
  let bits = 0;
  let p = 0;
  // Worst case: every char yields up to 6 bits.
  const out = new Uint8Array(Math.floor((input.length * 3) / 4) + 1);

  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code === 61) break; // '=' padding terminates the data
    const value = LOOKUP[code]!;
    if (value === -1) {
      // Skip whitespace; reject anything else.
      if (code === 32 || code === 9 || code === 10 || code === 13 || code === 12) continue;
      throw new SyntaxError(`base64ToBytes: invalid character "${input[i]}"`);
    }
    acc = (acc << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[p++] = (acc >> bits) & 0xff;
    }
  }
  return out.subarray(0, p);
}

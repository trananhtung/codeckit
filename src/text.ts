import { bytesToBase64, base64ToBytes, type Base64Options } from "./base64.js";
import { bytesToHex, hexToBytes } from "./hex.js";

const encoder = /* @__PURE__ */ new TextEncoder();
const decoder = /* @__PURE__ */ new TextDecoder();

/** Encode a string to UTF-8 bytes. */
export function utf8Encode(text: string): Uint8Array {
  return encoder.encode(text);
}

/** Decode UTF-8 bytes back to a string. */
export function utf8Decode(bytes: Uint8Array): string {
  return decoder.decode(bytes);
}

/**
 * Base64-encode a (UTF-8) string. Handles any Unicode safely, unlike `btoa`.
 *
 * ```ts
 * base64Encode("héllo");                  // "aMOpbGxv"
 * base64Encode("héllo", { url: true });   // URL-safe
 * ```
 */
export function base64Encode(text: string, options?: Base64Options): string {
  return bytesToBase64(utf8Encode(text), options);
}

/** Decode a Base64 string to a UTF-8 string (standard or URL-safe input). */
export function base64Decode(base64: string): string {
  return utf8Decode(base64ToBytes(base64));
}

/** Hex-encode a (UTF-8) string. */
export function hexEncode(text: string): string {
  return bytesToHex(utf8Encode(text));
}

/** Decode a hex string to a UTF-8 string. */
export function hexDecode(hex: string): string {
  return utf8Decode(hexToBytes(hex));
}

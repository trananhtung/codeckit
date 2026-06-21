import { describe, it, expect } from "vitest";
import { bytesToHex, hexToBytes } from "../src/index.js";

const bytes = (...n: number[]) => new Uint8Array(n);

describe("bytesToHex", () => {
  it("encodes to lowercase, zero-padded hex", () => {
    expect(bytesToHex(bytes(255, 16, 0))).toBe("ff1000");
    expect(bytesToHex(bytes(0, 1, 2))).toBe("000102");
    expect(bytesToHex(bytes())).toBe("");
  });

  it("matches Node Buffer", () => {
    const arr = new Uint8Array(256);
    for (let i = 0; i < 256; i++) arr[i] = i;
    expect(bytesToHex(arr)).toBe(Buffer.from(arr).toString("hex"));
  });
});

describe("hexToBytes", () => {
  it("decodes case-insensitively", () => {
    expect(Array.from(hexToBytes("ff1000"))).toEqual([255, 16, 0]);
    expect(Array.from(hexToBytes("FF1000"))).toEqual([255, 16, 0]);
  });

  it("ignores 0x prefix and whitespace", () => {
    expect(Array.from(hexToBytes("0xDEAD"))).toEqual([222, 173]);
    expect(Array.from(hexToBytes("de ad be ef"))).toEqual([222, 173, 190, 239]);
  });

  it("throws on odd length or invalid chars", () => {
    expect(() => hexToBytes("abc")).toThrow(SyntaxError);
    expect(() => hexToBytes("zz")).toThrow(SyntaxError);
  });

  it("round-trips", () => {
    const arr = new Uint8Array(64);
    for (let i = 0; i < 64; i++) arr[i] = (i * 17 + 3) & 0xff;
    expect(Array.from(hexToBytes(bytesToHex(arr)))).toEqual(Array.from(arr));
  });
});

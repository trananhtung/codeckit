import { describe, it, expect } from "vitest";
import { bytesToBase64, base64ToBytes } from "../src/index.js";

const bytes = (...n: number[]) => new Uint8Array(n);

describe("bytesToBase64", () => {
  it("encodes known vectors with correct padding", () => {
    expect(bytesToBase64(bytes(1, 2, 3))).toBe("AQID");
    expect(bytesToBase64(new TextEncoder().encode("f"))).toBe("Zg==");
    expect(bytesToBase64(new TextEncoder().encode("fo"))).toBe("Zm8=");
    expect(bytesToBase64(new TextEncoder().encode("foo"))).toBe("Zm9v");
    expect(bytesToBase64(bytes())).toBe("");
  });

  it("matches Node Buffer across random inputs", () => {
    for (let len = 0; len < 50; len++) {
      const arr = new Uint8Array(len);
      for (let i = 0; i < len; i++) arr[i] = (i * 37 + 11) & 0xff;
      expect(bytesToBase64(arr)).toBe(Buffer.from(arr).toString("base64"));
    }
  });

  it("supports url-safe and unpadded output", () => {
    const arr = bytes(251, 255, 191); // produces + and / in std
    const std = bytesToBase64(arr);
    const url = bytesToBase64(arr, { url: true });
    expect(std).toContain("/");
    expect(url).not.toContain("/");
    expect(url).not.toContain("+");
    expect(bytesToBase64(bytes(1), { pad: false })).not.toContain("=");
  });
});

describe("base64ToBytes", () => {
  it("decodes standard and url-safe, padded or not", () => {
    expect(Array.from(base64ToBytes("AQID"))).toEqual([1, 2, 3]);
    expect(Array.from(base64ToBytes("Zg=="))).toEqual([102]);
    expect(Array.from(base64ToBytes("Zg"))).toEqual([102]); // unpadded
    expect(base64ToBytes("")).toEqual(new Uint8Array());
  });

  it("ignores embedded whitespace", () => {
    expect(Array.from(base64ToBytes("AQ\nID"))).toEqual([1, 2, 3]);
  });

  it("throws on invalid characters", () => {
    expect(() => base64ToBytes("@@@@")).toThrow(SyntaxError);
  });

  it("round-trips with the encoder (std + url)", () => {
    for (let len = 0; len < 40; len++) {
      const arr = new Uint8Array(len);
      for (let i = 0; i < len; i++) arr[i] = (i * 53 + 7) & 0xff;
      expect(Array.from(base64ToBytes(bytesToBase64(arr)))).toEqual(Array.from(arr));
      expect(
        Array.from(base64ToBytes(bytesToBase64(arr, { url: true, pad: false }))),
      ).toEqual(Array.from(arr));
    }
  });
});

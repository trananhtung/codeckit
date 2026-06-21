import { describe, it, expect } from "vitest";
import {
  base64Encode,
  base64Decode,
  hexEncode,
  hexDecode,
  utf8Encode,
  utf8Decode,
} from "../src/index.js";

describe("utf8", () => {
  it("round-trips Unicode text", () => {
    for (const s of ["hello", "héllo", "Tiếng Việt", "日本語", "😀🎉", ""]) {
      expect(utf8Decode(utf8Encode(s))).toBe(s);
    }
  });
});

describe("base64 text", () => {
  it("encodes ASCII like Buffer", () => {
    expect(base64Encode("foobar")).toBe(Buffer.from("foobar").toString("base64"));
  });

  it("handles Unicode safely (where btoa would throw)", () => {
    const s = "héllo 😀 Việt";
    expect(base64Decode(base64Encode(s))).toBe(s);
    // matches Node's UTF-8 base64
    expect(base64Encode(s)).toBe(Buffer.from(s, "utf8").toString("base64"));
  });

  it("round-trips through url-safe", () => {
    const s = "subjects?_d=querystring&x=1";
    expect(base64Decode(base64Encode(s, { url: true, pad: false }))).toBe(s);
  });
});

describe("hex text", () => {
  it("round-trips Unicode", () => {
    const s = "Tiếng Việt 🎉";
    expect(hexDecode(hexEncode(s))).toBe(s);
    expect(hexEncode("abc")).toBe(Buffer.from("abc").toString("hex"));
  });
});

# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-22

### Added

- `bytesToBase64` / `base64ToBytes` — isomorphic Base64 with `url` (Base64URL)
  and `pad` options; decoder accepts standard or URL-safe input, padded or not,
  and ignores whitespace.
- `bytesToHex` / `hexToBytes` — lowercase hex; decoder is case-insensitive and
  tolerates a `0x` prefix and whitespace.
- `utf8Encode` / `utf8Decode` — UTF-8 string ↔ bytes.
- Text convenience: `base64Encode`, `base64Decode`, `hexEncode`, `hexDecode`.
- Output verified byte-for-byte against Node's `Buffer`.
- ESM + CJS builds, types, and CI across Node 18 / 20 / 22.

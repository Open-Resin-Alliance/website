---
spec: "lumen"
title: "Comparison with existing formats"
description: "The chunked, zstd-compressed print format for resin printers: layer data as REE streams in independently compressed blocks, JSON metadata in typed chunks, and optional authenticated encryption."
status: "v1.1, draft 2026-12-19"
maturity: "draft"
license: "MIT"
shortName: "LUMEN"
order: 18
isIndex: false
sourceRepo: "LumenFormat"
sourcePath: "spec/18-comparison.md"
sourceRef: "5b4cc78"
syncedAt: "2026-12-19"
---

<!-- Part of the LUMEN Format Specification. Section numbers (`§3.1`) are stable anchors across the parts. -->

## 12. Comparison with Existing Formats

| Feature | CTB v5 | GOO v3.0 | Anycubic ZIP | NanoDLP | **LUMEN v1.1** |
|---------|--------|----------|--------------|---------|-------------|
| Container | Flat binary; pointer tables | Flat binary; ~195 KB header | ZIP; JSON + RLE layers | ZIP; JSON + PNG layers | Chunk directory at EOF |
| Endianness | LE | BE | LE RLE; N/A JSON/PNG | N/A JSON/PNG | LE |
| Metadata | Fixed binary | Fixed binary | JSON + binary in ZIP | JSON in ZIP | JSON in typed chunks |
| Layer encoding | 7-bit grayscale RLE | 0x55-framed RLE | PW0 RLE; PWSZ contours | PNG per layer | REE tags `0x00`-`0x03` |
| Compression | RLE | RLE | DEFLATE per entry | DEFLATE per PNG | zstd + dictionary |
| Cross-layer compression | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — shared dictionary |
| Encryption | XOR mask; AES-256-CBC variant | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | Optional AEAD |
| Encryption purpose | Vendor obfuscation | — | — | — | User security — opt-in |
| Per-layer overrides | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — fixed fields | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — fixed fields | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — exposure, lift | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — cure, thickness | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — sparse `LROV` |
| Embedded print profile | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — JSON | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — `profile.json` | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — `PROF` |
| Embedded source scene | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — `plate.stl` | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — `VOXL` |
| Multi-material | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> — flags only | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — sectors |
| Extensibility | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — `EXTD` |
| Max resolution | 32-bit | 65,535 px | 32-bit JSON | 32-bit JSON | 2²⁸ − 1 px |
| Preview images | 2× RGB15 | 2× RGB565 | 3× PNG | 1× PNG | 1+N PNG |
| AA support | 7-bit RLE | 4/8-bit RLE | PW0; PWSZ | 8-bit PNG | 8-bit REE |
| Temperature control | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | Profile only | Profile only | Chamber + vat targets |
| Resin cure curve | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> | <span class="mark mark--no" aria-hidden="true">✗</span><span class="visually-hidden">No</span> | <span class="mark mark--yes" aria-hidden="true">✓</span><span class="visually-hidden">Yes</span> — experimental |
| Per-layer integrity | None | 8-bit sum complement | ZIP CRC-32 | ZIP CRC-32 | SHA-256 Merkle + CRC-32C |
| Validation | Encrypted signature only | Checksum + magic | ZIP CRC-32 | ZIP CRC-32 + manifests | Integrity plus structural checks |

**Method and scope**

- Competitor columns follow UVTools' format implementations: `ChituboxFile`/`CTBEncryptedFile`, `GooFile`, `AnycubicZipFile`, `NanoDLPFile`.
- GOO v5 adds index and extension tables, partitioned VUF layer images and an MD5 file checksum.
- Anycubic ZIP covers UVTools' `.pm4u`, `.pm7`, `.pm7m`, `.pwsz`, `.pp1` and `.pp1m` files; earlier drafts called it AFZ.

These columns give context, not specifications of those formats.
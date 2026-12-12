import { describe, it, expect } from 'vitest';
import { checkUpload, sniff } from '../lib/validate';
import { qrToken, sha256 } from '../lib/tokens';
describe('upload validation', () => {
  it('accepts a PDF', () => expect(checkUpload('a.pdf', 10, Buffer.from('%PDF-1.4')).ok).toBe(true));
  it('rejects spoofed extension', () => expect(checkUpload('a.png', 10, Buffer.from('%PDF-1.4')).ok).toBe(false));
  it('rejects unknown content', () => expect(sniff(Buffer.from('hello'))).toBeNull());
  it('rejects oversize', () => expect(checkUpload('a.pdf', 6 * 1024 * 1024, Buffer.from('%PDF')).ok).toBe(false));
});
describe('qr token', () => {
  it('is deterministic, opaque and versioned', () => {
    expect(qrToken('X', 1)).toBe(qrToken('X', 1));
    expect(qrToken('X', 1)).not.toBe(qrToken('X', 2));
    expect(sha256(qrToken('X', 1))).toHaveLength(64);
  });
});

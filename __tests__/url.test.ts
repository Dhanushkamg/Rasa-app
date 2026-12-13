import { isSafeHttpUrl } from '@/utils/url';

describe('isSafeHttpUrl', () => {
  it('accepts valid https and http URLs', () => {
    expect(isSafeHttpUrl('https://www.youtube.com/watch?v=123')).toBe(true);
    expect(isSafeHttpUrl('http://example.com/recipe')).toBe(true);
  });

  it('rejects unsafe schemes and invalid URLs', () => {
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeHttpUrl('not-a-url')).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
    expect(isSafeHttpUrl(undefined)).toBe(false);
  });
});

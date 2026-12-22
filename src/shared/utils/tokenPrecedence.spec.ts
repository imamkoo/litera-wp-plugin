import { pickEffectiveTokenId } from './tokenPrecedence';

describe('pickEffectiveTokenId', () => {
  it('backend resolver menang atas on-chain (alias mengunci URL ke token benar)', () => {
    expect(pickEffectiveTokenId({ backendTokenId: 26, primaryTokenId: 99, altTokenId: 0 })).toBe(26);
  });

  it('memakai token on-chain utama bila backend belum tersedia', () => {
    expect(pickEffectiveTokenId({ backendTokenId: null, primaryTokenId: 99, altTokenId: 3 })).toBe(99);
  });

  it('memakai token on-chain alternatif bila URL utama kosong', () => {
    expect(pickEffectiveTokenId({ primaryTokenId: 0, altTokenId: 3 })).toBe(3);
  });

  it('mengembalikan 0 bila tidak ada sumber mana pun', () => {
    expect(pickEffectiveTokenId({ backendTokenId: 0, primaryTokenId: 0, altTokenId: 0 })).toBe(0);
  });

  it('mengabaikan nilai negatif atau NaN', () => {
    expect(pickEffectiveTokenId({ backendTokenId: NaN, primaryTokenId: -1, altTokenId: 7 })).toBe(7);
  });
});

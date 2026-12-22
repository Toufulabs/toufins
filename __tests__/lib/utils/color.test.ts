import { describe, expect, it } from '@jest/globals';
import { ChartColors, getIconColors } from '@/lib/theme';
import { autoColorFor, hexToRgba, readableTextColor } from '@/lib/utils/color';

describe('hexToRgba', () => {
  it('mengubah hex 6 digit', () => {
    expect(hexToRgba('#FF8A36', 0.5)).toBe('rgba(255, 138, 54, 0.5)');
    expect(hexToRgba('FF8A36')).toBe('rgba(255, 138, 54, 1)');
  });

  it('mengubah hex 3 digit', () => {
    expect(hexToRgba('#abc', 0.2)).toBe('rgba(170, 187, 204, 0.2)');
  });

  it('membuang dua digit pertama pada hex 8 digit', () => {
    expect(hexToRgba('#FFFF8A36')).toBe('rgba(255, 138, 54, 1)');
  });

  it('melempar warna default untuk hex tidak valid', () => {
    expect(hexToRgba('#12345')).toBe('rgba(136, 136, 136, 1)');
    expect(hexToRgba('zzzzzz')).toBe('rgba(NaN, NaN, NaN, 1)');
  });
});

describe('readableTextColor', () => {
  it('memilih teks gelap untuk warna terang', () => {
    expect(readableTextColor('#FFFFFF')).toBe('#172B4D');
    expect(readableTextColor('#FBC338')).toBe('#172B4D');
  });

  it('memilih teks putih untuk warna gelap', () => {
    expect(readableTextColor('#172B4D')).toBe('#FFFFFF');
    expect(readableTextColor('#0A265F')).toBe('#FFFFFF');
  });

  it('menangani hex 8 digit dan tidak valid', () => {
    expect(readableTextColor('#FF172B4D')).toBe('#FFFFFF');
    expect(readableTextColor('xyz')).toBe('#FFFFFF');
  });
});

describe('autoColorFor', () => {
  it('menghasilkan warna chart yang deterministik', () => {
    const color = autoColorFor('Makanan');
    expect(ChartColors).toContain(color);
    expect(autoColorFor('Makanan')).toBe(color);
  });

  it('membedakan nama berbeda', () => {
    expect(autoColorFor('Kopi')).not.toBe(autoColorFor('Transportasi'));
  });
});

describe('getIconColors', () => {
  it('mengembalikan warna ikon terang dan gelap', () => {
    expect(getIconColors(false)).toEqual(expect.objectContaining({ active: '#172B4D' }));
    expect(getIconColors(true)).toEqual(expect.objectContaining({ active: '#FF8A36' }));
  });
});

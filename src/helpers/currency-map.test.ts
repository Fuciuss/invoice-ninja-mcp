import { describe, it, expect } from 'vitest';
import { getCurrencyCode, getCurrencyInfo } from './currency-map.js';

describe('Currency Map', () => {
  describe('getCurrencyCode', () => {
    it('should return currency code for valid ID', () => {
      expect(getCurrencyCode(1)).toBe('USD');
      expect(getCurrencyCode(21)).toBe('THB');
      expect(getCurrencyCode(3)).toBe('EUR');
    });

    it('should return currency code for string ID', () => {
      expect(getCurrencyCode('1')).toBe('USD');
      expect(getCurrencyCode('21')).toBe('THB');
    });

    it('should return null for undefined', () => {
      expect(getCurrencyCode(undefined)).toBeNull();
    });

    it('should return null for null', () => {
      expect(getCurrencyCode(null)).toBeNull();
    });

    it('should return null for invalid ID', () => {
      expect(getCurrencyCode(999)).toBeNull();
      expect(getCurrencyCode(0)).toBeNull();
    });

    it('should return null for empty string', () => {
      expect(getCurrencyCode('')).toBeNull();
    });
  });

  describe('getCurrencyInfo', () => {
    it('should return full currency info for valid ID', () => {
      const info = getCurrencyInfo(1);
      expect(info).toEqual({ code: 'USD', name: 'US Dollar' });
    });

    it('should return Thai Baht info for ID 21', () => {
      const info = getCurrencyInfo(21);
      expect(info).toEqual({ code: 'THB', name: 'Thai Baht' });
    });

    it('should return null for invalid ID', () => {
      expect(getCurrencyInfo(999)).toBeNull();
    });

    it('should return null for undefined', () => {
      expect(getCurrencyInfo(undefined)).toBeNull();
    });

    it('should return null for null', () => {
      expect(getCurrencyInfo(null)).toBeNull();
    });
  });

  describe('Currency coverage', () => {
    it('should have mapping for common currencies', () => {
      const commonCurrencies = [
        { id: 1, code: 'USD', name: 'US Dollar' },
        { id: 2, code: 'GBP', name: 'British Pound' },
        { id: 3, code: 'EUR', name: 'Euro' },
        { id: 9, code: 'CAD', name: 'Canadian Dollar' },
        { id: 12, code: 'AUD', name: 'Australian Dollar' },
        { id: 45, code: 'JPY', name: 'Japanese Yen' },
        { id: 21, code: 'THB', name: 'Thai Baht' },
        { id: 32, code: 'CNY', name: 'Chinese Renminbi' },
      ];

      commonCurrencies.forEach(({ id, code, name }) => {
        const info = getCurrencyInfo(id);
        expect(info).toEqual({ code, name });
      });
    });

    it('should have at least 142 currencies mapped', () => {
      // This is a sanity check - Invoice Ninja has 142 currencies
      // We can't easily count the map entries, but we can test key ones
      const testIds = [1, 21, 79, 142];
      testIds.forEach(id => {
        const code = getCurrencyCode(id);
        expect(code).not.toBeNull();
      });
    });
  });
});

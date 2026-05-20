import { describe, it, expect } from 'vitest';
import { getStatusLabel } from './status-map.js';

describe('Status Map', () => {
  describe('Invoice Status', () => {
    it('should return correct labels for invoice statuses', () => {
      expect(getStatusLabel(1, 'invoice')).toBe('Draft');
      expect(getStatusLabel(2, 'invoice')).toBe('Sent');
      expect(getStatusLabel(3, 'invoice')).toBe('Partial');
      expect(getStatusLabel(4, 'invoice')).toBe('Paid');
      expect(getStatusLabel(5, 'invoice')).toBe('Cancelled');
      expect(getStatusLabel(6, 'invoice')).toBe('Reversed');
    });

    it('should return correct labels for negative invoice statuses', () => {
      expect(getStatusLabel(-1, 'invoice')).toBe('Overdue');
      expect(getStatusLabel(-2, 'invoice')).toBe('Unpaid');
    });
  });

  describe('Quote Status', () => {
    it('should return correct labels for quote statuses', () => {
      expect(getStatusLabel(1, 'quote')).toBe('Draft');
      expect(getStatusLabel(2, 'quote')).toBe('Sent');
      expect(getStatusLabel(3, 'quote')).toBe('Approved');
      expect(getStatusLabel(4, 'quote')).toBe('Converted');
    });

    it('should return correct labels for negative quote statuses', () => {
      expect(getStatusLabel(-1, 'quote')).toBe('Expired');
    });
  });

  describe('Payment Status', () => {
    it('should return correct labels for payment statuses', () => {
      expect(getStatusLabel(1, 'payment')).toBe('Pending');
      expect(getStatusLabel(2, 'payment')).toBe('Cancelled');
      expect(getStatusLabel(3, 'payment')).toBe('Failed');
      expect(getStatusLabel(4, 'payment')).toBe('Completed');
      expect(getStatusLabel(5, 'payment')).toBe('Partially Refunded');
      expect(getStatusLabel(6, 'payment')).toBe('Refunded');
    });
  });

  describe('Credit Status', () => {
    it('should return correct labels for credit statuses', () => {
      expect(getStatusLabel(1, 'credit')).toBe('Draft');
      expect(getStatusLabel(2, 'credit')).toBe('Applied');
      expect(getStatusLabel(3, 'credit')).toBe('Allocated');
      expect(getStatusLabel(4, 'credit')).toBe('Refunded');
    });
  });

  describe('Edge Cases', () => {
    it('should return "Unknown" for undefined status', () => {
      expect(getStatusLabel(undefined, 'invoice')).toBe('Unknown');
    });

    it('should return "Unknown" for null status', () => {
      expect(getStatusLabel(null, 'invoice')).toBe('Unknown');
    });

    it('should return "Unknown (X)" for invalid status ID', () => {
      expect(getStatusLabel(999, 'invoice')).toBe('Unknown (999)');
      expect(getStatusLabel(100, 'quote')).toBe('Unknown (100)');
    });

    it('should default to invoice status when entity type not provided', () => {
      expect(getStatusLabel(1)).toBe('Draft');
      expect(getStatusLabel(4)).toBe('Paid');
    });

    it('should handle string status IDs', () => {
      expect(getStatusLabel('1', 'invoice')).toBe('Draft');
      expect(getStatusLabel('4', 'invoice')).toBe('Paid');
      expect(getStatusLabel('-1', 'invoice')).toBe('Overdue');
    });
  });

  describe('Real-world scenarios', () => {
    it('should handle common invoice statuses correctly', () => {
      // Typical invoice lifecycle
      expect(getStatusLabel(1, 'invoice')).toBe('Draft');
      expect(getStatusLabel(2, 'invoice')).toBe('Sent');
      expect(getStatusLabel(4, 'invoice')).toBe('Paid');
    });

    it('should handle common quote statuses correctly', () => {
      // Typical quote lifecycle
      expect(getStatusLabel(1, 'quote')).toBe('Draft');
      expect(getStatusLabel(3, 'quote')).toBe('Approved');
      expect(getStatusLabel(4, 'quote')).toBe('Converted');
    });
  });
});

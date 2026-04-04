import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ListInvoicesToolFactory from './list-invoices.tool';

// Mock the entire API client module
const mockApiGet = vi.fn();
vi.mock('../../client/api-client.js', () => ({
  apiGet: (...args: unknown[]) => mockApiGet(...args),
}));

// Get the actual tool instance
const ListInvoicesTool = ListInvoicesToolFactory();

describe('ListInvoicesTool - Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Currency and Status Display', () => {
    it('should display currency codes (USD, EUR, THB) not IDs for all invoices', async () => {
      // Mock realistic API response with multiple currencies
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv_usd',
              number: 'INV-001',
              amount: 1000.00,
              balance: 0,
              status_id: 4, // Paid
              date: '2025-01-01',
              due_date: '2025-01-31',
              client_id: 'client1',
              client: {
                display_name: 'US Client',
                settings: { currency_id: '1' }, // USD
              },
            },
            {
              id: 'inv_thb',
              number: 'INV-002',
              amount: 50000.00,
              balance: 50000.00,
              status_id: 2, // Sent
              date: '2025-01-15',
              due_date: '2025-02-15',
              client_id: 'client2',
              client: {
                display_name: 'Thai Client',
                settings: { currency_id: '21' }, // THB
              },
            },
            {
              id: 'inv_eur',
              number: 'INV-003',
              amount: 850.00,
              balance: 850.00,
              status_id: 1, // Draft
              date: '2025-01-20',
              client_id: 'client3',
              client: {
                display_name: 'German Client',
                settings: { currency_id: '3' }, // EUR
              },
            },
            {
              id: 'inv_gbp',
              number: 'INV-004',
              amount: 500.00,
              balance: 250.00,
              status_id: 3, // Partial
              date: '2025-01-10',
              due_date: '2025-02-10',
              client_id: 'client4',
              client: {
                display_name: 'UK Client',
                settings: { currency_id: '2' }, // GBP
              },
            },
          ],
          meta: {
            current_page: 1,
            last_page: 1,
            total: 4,
          },
        },
      });

      const result = await ListInvoicesTool.handler({
        page: 1,
        per_page: 20,
      });

      // Verify no errors
      expect(result.isError).toBeUndefined();
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');

      const output = result.content[0].text;

      // CRITICAL: Verify currency CODES are displayed, not IDs
      expect(output).toContain('Currency: USD');
      expect(output).toContain('Currency: THB');
      expect(output).toContain('Currency: EUR');
      expect(output).toContain('Currency: GBP');

      // CRITICAL: Verify currency IDs are NOT displayed
      expect(output).not.toMatch(/Currency: 1[^\d]/);
      expect(output).not.toMatch(/Currency: 21[^\d]/);
      expect(output).not.toMatch(/Currency: 3[^\d]/);
      expect(output).not.toMatch(/Currency: 2[^\d]/);

      // CRITICAL: Verify status LABELS are displayed, not IDs
      expect(output).toContain('Status: Paid');
      expect(output).toContain('Status: Sent');
      expect(output).toContain('Status: Draft');
      expect(output).toContain('Status: Partial');

      // CRITICAL: Verify status IDs are NOT displayed
      expect(output).not.toMatch(/Status ID: \d+/);

      // Verify all invoice data is present
      expect(output).toContain('ID: inv_usd');
      expect(output).toContain('Number: INV-001');
      expect(output).toContain('Client: US Client');
      expect(output).toContain('Amount: 1000');

      expect(output).toContain('ID: inv_thb');
      expect(output).toContain('Number: INV-002');
      expect(output).toContain('Client: Thai Client');

      // Verify pagination info
      expect(output).toContain('Showing page 1 of 1 (4 total)');
    });

    it('should display special status labels (Overdue, Unpaid, Expired)', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv_overdue',
              number: 'INV-OVERDUE',
              amount: 1000,
              balance: 1000,
              status_id: -1, // Overdue
              date: '2024-01-01',
              due_date: '2024-01-31',
              client: {
                display_name: 'Overdue Client',
                settings: { currency_id: '1' },
              },
            },
            {
              id: 'inv_unpaid',
              number: 'INV-UNPAID',
              amount: 2000,
              balance: 2000,
              status_id: -2, // Unpaid
              date: '2024-06-01',
              due_date: '2024-06-30',
              client: {
                display_name: 'Unpaid Client',
                settings: { currency_id: '1' },
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      expect(output).toContain('Status: Overdue');
      expect(output).toContain('Status: Unpaid');
      expect(output).not.toMatch(/Status ID: -[12]/);
    });

    it('should handle missing currency settings gracefully', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv_no_currency',
              number: 'INV-NOCURR',
              amount: 1000,
              status_id: 1,
              date: '2025-01-01',
              client: {
                display_name: 'Client No Currency',
                settings: {}, // No currency_id
              },
            },
            {
              id: 'inv_no_settings',
              number: 'INV-NOSET',
              amount: 2000,
              status_id: 2,
              date: '2025-01-02',
              client: {
                display_name: 'Client No Settings',
                // No settings at all
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      // Should show N/A for missing currency
      expect(output).toContain('Currency: N/A');
    });

    it('should handle unknown currency IDs gracefully', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv_unknown',
              number: 'INV-UNKNOWN',
              amount: 1000,
              status_id: 1,
              date: '2025-01-01',
              client: {
                display_name: 'Unknown Currency Client',
                settings: { currency_id: '999' }, // Invalid currency ID
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      expect(output).toContain('Currency: N/A');
    });
  });

  describe('Error Handling', () => {
    it('should handle API connection errors', async () => {
      mockApiGet.mockResolvedValue({
        isError: true,
        error: 'Connection refused to Invoice Ninja API',
      });

      const result = await ListInvoicesTool.handler({});

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error listing invoices');
      expect(result.content[0].text).toContain('Connection refused');
    });

    it('should handle empty results', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {
            current_page: 1,
            last_page: 0,
            total: 0,
          },
        },
      });

      const result = await ListInvoicesTool.handler({});

      expect(result.content[0].text).toBe('No invoices found.');
    });

    it('should handle missing pagination metadata', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv1',
              number: 'INV-001',
              amount: 1000,
              status_id: 1,
              date: '2025-01-01',
              client: {
                display_name: 'Test',
                settings: { currency_id: '1' },
              },
            },
          ],
          meta: undefined, // No meta
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      // Should show fallback message
      expect(output).toContain('Found 1 invoices');
    });
  });

  describe('API Parameters', () => {
    it('should pass correct include parameter to API', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({
        page: 1,
        per_page: 20,
      });

      // Verify API was called with correct include
      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          include: 'client',
        })
      );
    });

    it('should pass client_id filter when provided', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({
        client_id: 'test_client_123',
      });

      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          client_id: 'test_client_123',
        })
      );
    });

    it('should pass status filter when provided', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({
        status: 'paid',
      });

      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          client_status: 'paid',
        })
      );
    });

    it('should pass search filter when provided', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({
        search: 'INV-001',
      });

      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          filter: 'INV-001',
        })
      );
    });

    it('should use default pagination values', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({});

      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          page: '1',
          per_page: '20',
        })
      );
    });

    it('should use custom pagination values', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      await ListInvoicesTool.handler({
        page: 2,
        per_page: 50,
      });

      expect(mockApiGet).toHaveBeenCalledWith(
        '/invoices',
        expect.objectContaining({
          page: '2',
          per_page: '50',
        })
      );
    });
  });

  describe('Output Format', () => {
    it('should format each invoice line with all required fields', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv1',
              number: 'INV-001',
              amount: 1234.56,
              balance: 0,
              status_id: 4,
              date: '2025-01-15',
              due_date: '2025-02-15',
              client: {
                display_name: 'Test Client',
                settings: { currency_id: '1' },
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      // Verify field format (pipe-separated)
      const lines = output.split('\n').filter(l => l.includes('|'));
      expect(lines).toHaveLength(1);

      const invoiceLine = lines[0];
      expect(invoiceLine).toContain('ID: inv1');
      expect(invoiceLine).toContain('Number: INV-001');
      expect(invoiceLine).toContain('Client: Test Client');
      expect(invoiceLine).toContain('Currency: USD');
      expect(invoiceLine).toContain('Amount: 1234.56');
      expect(invoiceLine).toContain('Balance: 0');
      expect(invoiceLine).toContain('Status: Paid');
      expect(invoiceLine).toContain('Date: 2025-01-15');
      expect(invoiceLine).toContain('Due Date: 2025-02-15');
    });

    it('should handle missing optional fields', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'inv1',
              number: null,
              amount: 1000,
              balance: 1000,
              status_id: 1,
              date: '2025-01-01',
              due_date: null,
              client: {
                display_name: null,
                settings: { currency_id: '1' },
              },
              client_id: 'client123',
            },
          ],
          meta: {},
        },
      });

      const result = await ListInvoicesTool.handler({});
      const output = result.content[0].text;

      expect(output).toContain('Number: N/A');
      expect(output).toContain('Client: client123'); // Falls back to client_id
      expect(output).toContain('Due Date: N/A');
    });
  });
});

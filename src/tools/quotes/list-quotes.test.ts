import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { RequestHandlerExtra } from '@modelcontextprotocol/sdk/shared/protocol.js';
import type { ServerNotification, ServerRequest } from '@modelcontextprotocol/sdk/types.js';
import ListQuotesToolFactory from './list-quotes.tool.js';

type ListQuotesArgs = {
  page: number | undefined;
  per_page: number | undefined;
  client_id: string | undefined;
  search: string | undefined;
};

const mockApiGet = vi.fn();
vi.mock('../../client/api-client.js', () => ({
  apiGet: (...args: unknown[]) => mockApiGet(...args),
}));

const ListQuotesTool = ListQuotesToolFactory();

// Mock extra args for tool handler - satisfies SDK's RequestHandlerExtra structure
const extraArgs: RequestHandlerExtra<ServerRequest, ServerNotification> = {
  signal: new AbortController().signal,
  requestId: 1,
  sendNotification: async () => {},
  sendRequest: async () => {
    throw new Error('Unexpected sendRequest call');
  },
};

// Helper to create complete args for quotes tool (all fields must be present for ShapeOutput)
const createArgs = (overrides: Partial<ListQuotesArgs> = {}): ListQuotesArgs => ({
  page: undefined,
  per_page: undefined,
  client_id: undefined,
  search: undefined,
  ...overrides,
});

const getText = (result: Awaited<ReturnType<typeof ListQuotesTool.handler>>): string => {
  const content = result.content[0];
  expect(content.type).toBe('text');
  if (content.type !== 'text') {
    throw new Error(`Expected text content, received ${content.type}`);
  }
  return content.text;
};

describe('ListQuotesTool - Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Currency and Status Display', () => {
    it('should display currency codes and status labels for all quotes', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'quote_draft',
              number: 'QUOTE-001',
              amount: 5000.00,
              status_id: 1, // Draft
              date: '2025-01-10',
              due_date: '2025-02-10',
              client: {
                display_name: 'Draft Client',
                settings: { currency_id: '1' }, // USD
              },
            },
            {
              id: 'quote_sent',
              number: 'QUOTE-002',
              amount: 3000.00,
              status_id: 2, // Sent
              date: '2025-01-15',
              due_date: '2025-02-15',
              client: {
                display_name: 'Sent Client',
                settings: { currency_id: '21' }, // THB
              },
            },
            {
              id: 'quote_approved',
              number: 'QUOTE-003',
              amount: 7500.00,
              status_id: 3, // Approved
              date: '2025-01-20',
              due_date: '2025-02-20',
              client: {
                display_name: 'Approved Client',
                settings: { currency_id: '3' }, // EUR
              },
            },
            {
              id: 'quote_converted',
              number: 'QUOTE-004',
              amount: 2000.00,
              status_id: 4, // Converted
              date: '2025-01-05',
              due_date: '2025-02-05',
              client: {
                display_name: 'Converted Client',
                settings: { currency_id: '2' }, // GBP
              },
            },
          ],
          meta: {
            pagination: {
              current_page: 1,
              total_pages: 1,
              total: 4,
            },
          },
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      const output = getText(result);

      // Verify currency CODES (not IDs)
      expect(output).toContain('Currency: USD');
      expect(output).toContain('Currency: THB');
      expect(output).toContain('Currency: EUR');
      expect(output).toContain('Currency: GBP');

      // Verify currency IDs are NOT present
      expect(output).not.toMatch(/Currency: 1[^\d]/);
      expect(output).not.toMatch(/Currency: 21[^\d]/);
      expect(output).not.toMatch(/Currency: 3[^\d]/);
      expect(output).not.toMatch(/Currency: 2[^\d]/);

      // Verify status LABELS (not IDs)
      expect(output).toContain('Status: Draft');
      expect(output).toContain('Status: Sent');
      expect(output).toContain('Status: Approved');
      expect(output).toContain('Status: Converted');

      // Verify status IDs are NOT present
      expect(output).not.toMatch(/Status ID: \d+/);

      // Verify all quote data
      expect(output).toContain('ID: quote_draft');
      expect(output).toContain('Number: QUOTE-001');
      expect(output).toContain('Valid Until: 2025-02-10');

      expect(output).toContain('ID: quote_approved');
      expect(output).toContain('Amount: 7500');
    });

    it('should handle expired quotes correctly', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'quote_expired',
              number: 'QUOTE-EXP',
              amount: 1000,
              status_id: -1, // Expired
              date: '2024-01-01',
              due_date: '2024-01-31',
              client: {
                display_name: 'Expired Client',
                settings: { currency_id: '45' }, // JPY
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      const output = getText(result);

      expect(output).toContain('Status: Expired');
      expect(output).toContain('Currency: JPY');
      expect(output).not.toMatch(/Status ID: -1/);
    });

    it('should handle missing currency gracefully', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [
            {
              id: 'quote_no_curr',
              number: 'QUOTE-NOCURR',
              amount: 500,
              status_id: 1,
              date: '2025-01-01',
              client: {
                display_name: 'No Currency Client',
                settings: {},
              },
            },
          ],
          meta: {},
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      expect(getText(result)).toContain('Currency: N/A');
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors', async () => {
      mockApiGet.mockResolvedValue({
        isError: true,
        error: 'API timeout',
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);

      expect(result.isError).toBe(true);
      expect(getText(result)).toContain('Error listing quotes');
      expect(getText(result)).toContain('API timeout');
    });

    it('should handle empty results', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [],
          meta: {},
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      expect(getText(result)).toBe('No quotes found.');
    });

    it('should handle missing pagination metadata', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [{
            id: 'q1',
            number: 'Q-001',
            amount: 100,
            status_id: 1,
            date: '2025-01-01',
            client: { display_name: 'Test', settings: { currency_id: '1' } },
          }],
          meta: undefined,
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      expect(getText(result)).toContain('Found 1 quotes');
    });
  });

  describe('API Parameters', () => {
    it('should pass correct include parameter', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: { data: [], meta: {} },
      });

      await ListQuotesTool.handler(createArgs(), extraArgs);

      expect(mockApiGet).toHaveBeenCalledWith(
        '/quotes',
        expect.objectContaining({
          include: 'client',
          page: '1',
          per_page: '20',
        })
      );
    });

    it('should pass client_id filter', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: { data: [], meta: {} },
      });

      await ListQuotesTool.handler(createArgs({ client_id: 'client_123' }), extraArgs);

      expect(mockApiGet).toHaveBeenCalledWith(
        '/quotes',
        expect.objectContaining({
          client_id: 'client_123',
        })
      );
    });

    it('should pass search filter', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: { data: [], meta: {} },
      });

      await ListQuotesTool.handler(createArgs({ search: 'QUOTE-001' }), extraArgs);

      expect(mockApiGet).toHaveBeenCalledWith(
        '/quotes',
        expect.objectContaining({
          filter: 'QUOTE-001',
        })
      );
    });

    it('should use custom pagination', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: { data: [], meta: {} },
      });

      await ListQuotesTool.handler(createArgs({ page: 3, per_page: 10 }), extraArgs);

      expect(mockApiGet).toHaveBeenCalledWith(
        '/quotes',
        expect.objectContaining({
          page: '3',
          per_page: '10',
        })
      );
    });
  });

  describe('Output Format', () => {
    it('should format quote lines correctly', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [{
            id: 'q1',
            number: 'Q-001',
            amount: 999.99,
            status_id: 3,
            date: '2025-03-15',
            due_date: '2025-04-15',
            client: {
              display_name: 'Test Client',
              settings: { currency_id: '1' },
            },
          }],
          meta: {},
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      const output = getText(result);

      const lines = output.split('\n').filter((l: string) => l.includes('|'));
      expect(lines).toHaveLength(1);

      const line = lines[0];
      expect(line).toContain('ID: q1');
      expect(line).toContain('Number: Q-001');
      expect(line).toContain('Client: Test Client');
      expect(line).toContain('Currency: USD');
      expect(line).toContain('Amount: 999.99');
      expect(line).toContain('Status: Approved');
      expect(line).toContain('Date: 2025-03-15');
      expect(line).toContain('Valid Until: 2025-04-15');
    });

    it('should handle missing optional fields', async () => {
      mockApiGet.mockResolvedValue({
        isError: false,
        result: {
          data: [{
            id: 'q1',
            number: null,
            amount: 100,
            status_id: 1,
            date: '2025-01-01',
            due_date: null,
            client: { display_name: null, settings: { currency_id: '1' } },
            client_id: 'c1',
          }],
          meta: {},
        },
      });

      const result = await ListQuotesTool.handler(createArgs(), extraArgs);
      const output = getText(result);

      expect(output).toContain('Number: N/A');
      expect(output).toContain('Client: c1');
      expect(output).toContain('Valid Until: N/A');
    });
  });
});

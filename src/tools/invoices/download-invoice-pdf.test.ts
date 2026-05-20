import { promises as fs } from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { RequestHandlerExtra } from '@modelcontextprotocol/sdk/shared/protocol.js';
import type { ServerNotification, ServerRequest } from '@modelcontextprotocol/sdk/types.js';
import DownloadInvoicePdfToolFactory from './download-invoice-pdf.tool.js';

type DownloadInvoicePdfArgs = {
  id: string;
  output_path: string;
  overwrite: boolean | undefined;
};

const mockApiDownload = vi.fn();
const mockApiGet = vi.fn();
vi.mock('../../client/api-client.js', () => ({
  apiDownload: (...args: unknown[]) => mockApiDownload(...args),
  apiGet: (...args: unknown[]) => mockApiGet(...args),
}));

const DownloadInvoicePdfTool = DownloadInvoicePdfToolFactory();
const testRoot = path.join(process.cwd(), 'tmp', 'download-invoice-pdf-tests');

const extraArgs: RequestHandlerExtra<ServerRequest, ServerNotification> = {
  signal: new AbortController().signal,
  requestId: 1,
  sendNotification: async () => {},
  sendRequest: async () => {
    throw new Error('Unexpected sendRequest call');
  },
};

const createArgs = (overrides: Partial<DownloadInvoicePdfArgs> = {}): DownloadInvoicePdfArgs => ({
  id: 'invoice_hash',
  output_path: path.join(testRoot, 'invoice.pdf'),
  overwrite: undefined,
  ...overrides,
});

const getText = (result: Awaited<ReturnType<typeof DownloadInvoicePdfTool.handler>>): string => {
  const content = result.content[0];
  expect(content.type).toBe('text');
  if (content.type !== 'text') {
    throw new Error(`Expected text content, received ${content.type}`);
  }
  return content.text;
};

describe('DownloadInvoicePdfTool', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await fs.rm(testRoot, { recursive: true, force: true });
  });

  afterEach(async () => {
    vi.resetAllMocks();
    await fs.rm(testRoot, { recursive: true, force: true });
  });

  it('downloads an invoice PDF to the requested path', async () => {
    const pdf = Buffer.from('%PDF-1.4 test pdf');
    mockApiDownload.mockResolvedValue({
      isError: false,
      result: {
        data: pdf,
        contentType: 'application/pdf',
        contentLength: pdf.length,
        filename: 'invoice.pdf',
      },
    });

    const outputPath = path.join(testRoot, 'nested', 'invoice.pdf');
    const result = await DownloadInvoicePdfTool.handler(createArgs({ output_path: outputPath }), extraArgs);

    expect(result.isError).toBeUndefined();
    expect(mockApiDownload).toHaveBeenCalledWith('/invoices/invoice_hash/download');
    await expect(fs.readFile(outputPath)).resolves.toEqual(pdf);
    expect(getText(result)).toContain('Invoice PDF downloaded successfully');
    expect(getText(result)).toContain(`Path: ${outputPath}`);
  });

  it('does not overwrite an existing file unless requested', async () => {
    const outputPath = path.join(testRoot, 'invoice.pdf');
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, 'existing');

    const result = await DownloadInvoicePdfTool.handler(createArgs({ output_path: outputPath }), extraArgs);

    expect(result.isError).toBe(true);
    expect(mockApiDownload).not.toHaveBeenCalled();
    expect(getText(result)).toContain('output_path already exists');
  });

  it('falls back to invitation-key download when invoice-id download is not a PDF', async () => {
    const pdf = Buffer.from('%PDF-1.4 fallback pdf');
    mockApiDownload
      .mockResolvedValueOnce({
        isError: false,
        result: {
          data: Buffer.from('{"data":[]}'),
          contentType: 'application/json',
          contentLength: 11,
          filename: null,
        },
      })
      .mockResolvedValueOnce({
        isError: false,
        result: {
          data: pdf,
          contentType: 'application/pdf',
          contentLength: pdf.length,
          filename: null,
        },
      });
    mockApiGet.mockResolvedValue({
      isError: false,
      result: {
        data: {
          invitations: [{ key: 'invitation_key' }],
        },
      },
    });

    const outputPath = path.join(testRoot, 'fallback.pdf');
    const result = await DownloadInvoicePdfTool.handler(createArgs({ output_path: outputPath }), extraArgs);

    expect(result.isError).toBeUndefined();
    expect(mockApiGet).toHaveBeenCalledWith('/invoices/invoice_hash', { include: 'invitations' });
    expect(mockApiDownload).toHaveBeenNthCalledWith(2, '/invoice/invitation_key/download');
    await expect(fs.readFile(outputPath)).resolves.toEqual(pdf);
  });

  it('requires an absolute PDF output path', async () => {
    const relativeResult = await DownloadInvoicePdfTool.handler(createArgs({ output_path: 'invoice.pdf' }), extraArgs);
    expect(relativeResult.isError).toBe(true);
    expect(getText(relativeResult)).toContain('output_path must be absolute');

    const nonPdfResult = await DownloadInvoicePdfTool.handler(
      createArgs({ output_path: path.join(testRoot, 'invoice.txt') }),
      extraArgs,
    );
    expect(nonPdfResult.isError).toBe(true);
    expect(getText(nonPdfResult)).toContain('output_path must end in .pdf');
  });
});

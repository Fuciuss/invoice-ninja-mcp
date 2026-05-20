import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { apiDownload, apiGet, DownloadedFile } from "../../client/api-client.js";
import { createTool } from "../../helpers/create-tool.js";
import { ApiResponse } from "../../helpers/types.js";

function looksLikePdf(file: DownloadedFile): boolean {
  const contentType = file.contentType?.toLowerCase() ?? "";
  return contentType.includes("pdf") || file.data.subarray(0, 4).toString("utf8") === "%PDF";
}

function getInvitationKey(invoice: Record<string, unknown>): string | null {
  const invitations = invoice.invitations as Array<Record<string, unknown>> | undefined;
  const firstInvitation = invitations?.[0];
  const key = firstInvitation?.key;
  if (typeof key === "string" && key) return key;

  const link = firstInvitation?.link;
  if (typeof link !== "string" || !link) return null;

  try {
    const url = new URL(link);
    return url.pathname.split("/").filter(Boolean).at(-1) ?? null;
  } catch {
    return link.split("/").filter(Boolean).at(-1) ?? null;
  }
}

async function downloadInvoicePdf(id: string): Promise<ApiResponse<DownloadedFile>> {
  const byInvoiceId = await apiDownload(`/invoices/${encodeURIComponent(id)}/download`);
  if (!byInvoiceId.isError && looksLikePdf(byInvoiceId.result)) return byInvoiceId;

  const invoiceResponse = await apiGet<{ data: Record<string, unknown> }>(
    `/invoices/${encodeURIComponent(id)}`,
    { include: "invitations" },
  );
  if (invoiceResponse.isError) {
    return byInvoiceId.isError ? byInvoiceId : invoiceResponse;
  }

  const invitationKey = getInvitationKey(invoiceResponse.result.data);
  if (!invitationKey) {
    return byInvoiceId.isError
      ? byInvoiceId
      : {
          result: null,
          isError: true,
          error: "Invoice download response was not a PDF and no invitation key was available for fallback download.",
        };
  }

  return apiDownload(`/invoice/${encodeURIComponent(invitationKey)}/download`);
}

const DownloadInvoicePdfTool = createTool(
  "download-invoice-pdf",
  "Download an Invoice Ninja invoice PDF to a local file path. Requires an absolute output_path ending in .pdf and will not overwrite existing files unless overwrite is true.",
  {
    id: z.string().describe("The hashed invoice ID"),
    output_path: z.string().describe("Absolute destination path for the PDF, including the .pdf filename"),
    overwrite: z.boolean().optional().describe("Overwrite output_path if it already exists (default: false)"),
  },
  async ({ id, output_path, overwrite }) => {
    if (!path.isAbsolute(output_path)) {
      return {
        content: [{ type: "text" as const, text: "Error downloading invoice PDF: output_path must be absolute." }],
        isError: true,
      };
    }

    if (path.extname(output_path).toLowerCase() !== ".pdf") {
      return {
        content: [{ type: "text" as const, text: "Error downloading invoice PDF: output_path must end in .pdf." }],
        isError: true,
      };
    }

    try {
      if (!overwrite) {
        await fs.access(output_path);
        return {
          content: [
            {
              type: "text" as const,
              text: "Error downloading invoice PDF: output_path already exists. Set overwrite to true to replace it.",
            },
          ],
          isError: true,
        };
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error checking output path: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    }

    const response = await downloadInvoicePdf(id);
    if (response.isError) {
      return {
        content: [{ type: "text" as const, text: `Error downloading invoice PDF: ${response.error}` }],
        isError: true,
      };
    }

    if (!looksLikePdf(response.result)) {
      return {
        content: [{ type: "text" as const, text: "Error downloading invoice PDF: Invoice Ninja did not return a PDF file." }],
        isError: true,
      };
    }

    await fs.mkdir(path.dirname(output_path), { recursive: true });
    await fs.writeFile(output_path, response.result.data);

    const lines = [
      "Invoice PDF downloaded successfully:",
      `Invoice ID: ${id}`,
      `Path: ${output_path}`,
      `Bytes: ${response.result.contentLength}`,
      `Content-Type: ${response.result.contentType ?? "N/A"}`,
      response.result.filename ? `Source Filename: ${response.result.filename}` : null,
    ].filter(Boolean);

    return {
      content: [{ type: "text" as const, text: lines.join("\n") }],
    };
  },
);

export default DownloadInvoicePdfTool;

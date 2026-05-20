import ListInvoicesTool from "./list-invoices.tool.js";
import GetInvoiceTool from "./get-invoice.tool.js";
import CreateInvoiceTool from "./create-invoice.tool.js";
import UpdateInvoiceTool from "./update-invoice.tool.js";
import DeleteInvoiceTool from "./delete-invoice.tool.js";
import SendInvoiceEmailTool from "./send-invoice-email.tool.js";
import BulkInvoiceActionTool from "./bulk-invoice-action.tool.js";
import DownloadInvoicePdfTool from "./download-invoice-pdf.tool.js";

export const InvoiceTools = [
  ListInvoicesTool,
  GetInvoiceTool,
  CreateInvoiceTool,
  UpdateInvoiceTool,
  DeleteInvoiceTool,
  SendInvoiceEmailTool,
  BulkInvoiceActionTool,
  DownloadInvoicePdfTool,
];

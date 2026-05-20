import { ApiResponse } from "../helpers/types.js";
import { formatError } from "../helpers/format-error.js";

interface ApiClientConfig {
  baseUrl: string;
  apiToken: string;
}

export interface DownloadedFile {
  data: Buffer;
  contentType: string | null;
  contentLength: number;
  filename: string | null;
}

function getConfig(): ApiClientConfig {
  const baseUrl = process.env.INVOICE_NINJA_URL;
  const apiToken = process.env.INVOICE_NINJA_API_TOKEN;
  if (!baseUrl || !apiToken) {
    throw new Error(
      "INVOICE_NINJA_URL and INVOICE_NINJA_API_TOKEN environment variables must be set. Check your MCP configuration.",
    );
  }
  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    apiToken,
  };
}

function buildApiUrl(
  config: ApiClientConfig,
  path: string,
  params?: Record<string, string>,
): string {
  let url = `${config.baseUrl}/api/v1${path}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        searchParams.set(key, value);
      }
    }
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  return url;
}

function getResponseFilename(contentDisposition: string | null): string | null {
  if (!contentDisposition) return null;

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) return decodeURIComponent(utf8Match[1]);

  const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return filenameMatch?.[1] ?? null;
}

async function parseErrorBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return await response.text();
  }
}

async function apiRequest<T>(
  method: string,
  path: string,
  params?: Record<string, string>,
  body?: unknown,
): Promise<ApiResponse<T>> {
  try {
    const config = getConfig();
    const url = buildApiUrl(config, path, params);

    const response = await fetch(url, {
      method,
      headers: {
        "X-API-Token": config.apiToken,
        "X-Requested-With": "XMLHttpRequest",
        "Content-Type": "application/json",
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    if (!response.ok) {
      const errorBody = await parseErrorBody(response);
      return {
        result: null,
        isError: true,
        error: formatError(response.status, errorBody),
      };
    }

    const data = (await response.json()) as T;
    return { result: data, isError: false, error: null };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("environment variables must be set")
    ) {
      return { result: null, isError: true, error: error.message };
    }
    return {
      result: null,
      isError: true,
      error: `Failed to connect to Invoice Ninja: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export function apiGet<T>(
  path: string,
  params?: Record<string, string>,
): Promise<ApiResponse<T>> {
  return apiRequest<T>("GET", path, params);
}

export function apiPost<T>(
  path: string,
  body: unknown,
): Promise<ApiResponse<T>> {
  return apiRequest<T>("POST", path, undefined, body);
}

export function apiPut<T>(
  path: string,
  body: unknown,
): Promise<ApiResponse<T>> {
  return apiRequest<T>("PUT", path, undefined, body);
}

export function apiDelete<T>(path: string): Promise<ApiResponse<T>> {
  return apiRequest<T>("DELETE", path);
}

export async function apiDownload(
  path: string,
  params?: Record<string, string>,
): Promise<ApiResponse<DownloadedFile>> {
  try {
    const config = getConfig();
    const url = buildApiUrl(config, path, params);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-API-Token": config.apiToken,
        "X-Requested-With": "XMLHttpRequest",
        Accept: "application/pdf",
      },
    });

    if (!response.ok) {
      const errorBody = await parseErrorBody(response);
      return {
        result: null,
        isError: true,
        error: formatError(response.status, errorBody),
      };
    }

    const data = Buffer.from(await response.arrayBuffer());
    return {
      result: {
        data,
        contentType: response.headers.get("content-type"),
        contentLength: data.length,
        filename: getResponseFilename(response.headers.get("content-disposition")),
      },
      isError: false,
      error: null,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("environment variables must be set")
    ) {
      return { result: null, isError: true, error: error.message };
    }
    return {
      result: null,
      isError: true,
      error: `Failed to download from Invoice Ninja: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

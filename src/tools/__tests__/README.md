# Tool Tests

This directory contains tests for MCP tools.

## Test Structure

Create test files following this pattern:
- `list-invoices.test.ts` - Tests for list-invoices tool
- `get-invoice.test.ts` - Tests for get-invoice tool
- `create-invoice.test.ts` - Tests for create-invoice tool

## Example Test Pattern

```typescript
import { describe, it, expect, vi } from 'vitest';
import ListInvoicesTool from '../invoices/list-invoices.tool';

describe('ListInvoicesTool', () => {
  it('should list invoices with currency and status', async () => {
    // Mock API response
    // Test tool output includes currency codes and status labels
  });
});
```

## What to Test

1. **Tool outputs** - Verify currency codes and status labels appear correctly
2. **Error handling** - Test API error responses
3. **Edge cases** - Empty results, missing fields, etc.
4. **Integration** - Tool + API client interaction (with mocking)

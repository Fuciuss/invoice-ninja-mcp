/**
 * Status ID to human-readable label mapping for Invoice Ninja entities.
 * Source: app/Models/*.php status constants
 */

export type EntityType = 'invoice' | 'quote' | 'payment' | 'credit';

/**
 * Get human-readable status label for an entity.
 * 
 * @param statusId - The status ID from Invoice Ninja
 * @param entityType - The type of entity (invoice, quote, payment, credit)
 * @returns Human-readable status label or "Unknown" if not found
 */
export function getStatusLabel(statusId: string | number | undefined | null, entityType: EntityType = 'invoice'): string {
  if (statusId === undefined || statusId === null) {
    return 'Unknown';
  }

  const id = typeof statusId === 'string' ? parseInt(statusId, 10) : statusId;
  
  const statusMap = STATUS_MAPS[entityType] || STATUS_MAPS.invoice;
  return statusMap[String(id)] || `Unknown (${id})`;
}

/**
 * Status mappings for different entity types.
 * Positive IDs are explicit statuses, negative IDs are calculated/virtual statuses.
 */
const STATUS_MAPS: Record<EntityType, Record<string, string>> = {
  invoice: {
    '1': 'Draft',
    '2': 'Sent',
    '3': 'Partial',
    '4': 'Paid',
    '5': 'Cancelled',
    '6': 'Reversed',
    '-1': 'Overdue',
    '-2': 'Unpaid',
  },
  quote: {
    '1': 'Draft',
    '2': 'Sent',
    '3': 'Approved',
    '4': 'Converted',
    '-1': 'Expired',
  },
  payment: {
    '1': 'Pending',
    '2': 'Cancelled',
    '3': 'Failed',
    '4': 'Completed',
    '5': 'Partially Refunded',
    '6': 'Refunded',
  },
  credit: {
    '1': 'Draft',
    '2': 'Applied',
    '3': 'Allocated',
    '4': 'Refunded',
  },
};

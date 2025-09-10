import { log } from '../utils/logger.js';

export async function writeAudit(data) {
  // stub: just log the exact document we would have written
  const doc = {
    channel: 'email',
    provider: 'gmail',
    direction: data.direction,
    from: data.from,
    to: data.to,
    subject: data.subject,
    textPreview: data.textPreview || data.subject.slice(0, 200),
    contactId: data.contactId || null,
    threadId: data.threadId,
    messageId: data.messageId,
    connectionId: data.connectionId,
    headers: data.headers || {},
    status: data.status,
    errorCode: data.errorCode || null,
    errorMessage: data.errorMessage || null,
    idempotencyKey: data.idempotencyKey || null,
    createdAt: new Date().toISOString(),
    sentAt: data.direction === 'outbound' ? new Date().toISOString() : null,
    receivedAt: data.direction === 'inbound' ? new Date().toISOString() : null,
  };
  log(`[AUDIT] ${data.direction} ${data.status} – ${JSON.stringify(doc)}`);
}
import { MimeBuilder } from '../gmail/mime-builder.js';
import { sendRawMessage } from '../gmail/client.js';
import { getGmailClient } from '../gmail/client.js';
import { checkIdempotency } from './idempotency.js';
import { ensureLabels } from '../gmail/labels.js';




export async function sendEmail(args) {
  const { orgId, connectionId, to, subject, text, html, attachments, headers, idempotencyKey } = args;

  if (await checkIdempotency(orgId, idempotencyKey)) {
    const err = new Error('DUPLICATE_IDEMPOTENCY_KEY');
    err.code = 'DUPLICATE_IDEMPOTENCY_KEY';
    throw err;
  }

  // 1. pick connection (reuse existing helper)
  const client = await getGmailClient({ orgId, connectionId });

  const outboundLabel = client.connDoc.labelMapping?.outbound || 'MISHE/Outbound';
  const labelIds = await ensureLabels(client, [outboundLabel]);


  // 2. build MIME
  const mime = new MimeBuilder({
    from: client.connDoc.defaultFrom,
    to,
    subject,
    text,
    html,
    attachments: attachments || [],
    headers,
  });
  const raw = mime.build();

  // 3. audit extras
  const auditExtra = {
    orgId,
    direction: 'outbound',
    from: client.connDoc.defaultFrom.email,
    to: Array.isArray(to) ? to : [to],
    subject,
    contactId: args.contactId || null,
    connectionId: client.connectionId,
    headers: args.headers || {},
    idempotencyKey: args.idempotencyKey || null,
  };

  // 4. send (single call)
  const { messageId, threadId } = await sendRawMessage(raw, auditExtra, labelIds);

  // 5. return public shape
  return { messageId, threadId, connectionId: client.connectionId };
}
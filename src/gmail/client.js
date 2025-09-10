// ---------- imports ----------
import { google } from 'googleapis';
import { oauth2Client } from '../auth/oauth.js';
import { FirestoreStub } from '../db/firestore-stub.js';
import { writeAudit } from '../audit/writer.js';
// ---------- GmailClient class ----------
export class GmailClient {
  constructor(orgId, connectionId, connDoc) {
    this.orgId = orgId;
    this.connectionId = connectionId;
    this.connDoc = connDoc;
  }
}

// ---------- shared Gmail instance ----------
const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

// ---------- raw send ----------

export async function sendRawMessage(raw, auditExtra = {}) {
  let messageId, threadId, status, errorCode, errorMessage;
  try {
    const res = await gmail.users.messages.send({ userId: 'me', requestBody: { raw } });
    messageId = res.data.id;
    threadId = res.data.threadId;
    status = 'SENT';
  } catch (err) {
    status = 'FAILED';
    errorCode = err.code || 'GMAIL_SEND_ERROR';
    errorMessage = err.message;
    // we still want to audit the failure
    messageId = 'FAILED_ID';
    threadId = 'FAILED_THREAD';
  }
  await writeAudit({
    ...auditExtra,
    messageId,
    threadId,
    status,
    errorCode,
    errorMessage,
  });
  if (status === 'FAILED') throw new Error(errorMessage); // re-throw so caller knows
  return { messageId, threadId };
}
// ---------- connection loader ----------
const firestore = new FirestoreStub();
export async function getGmailClient({ orgId, connectionId }) {
  let snap;
  if (connectionId) {
    snap = await firestore.doc(`organizations/${orgId}/connections/${connectionId}`).get();
  } else {
    const q = await firestore
      .collection(`organizations/${orgId}/connections`)
      .where('type', '==', 'gmail')
      .where('status', '==', 'ACTIVE')
      .limit(1)
      .get();
    snap = q.empty ? null : q.docs[0];
  }
  if (!snap || !snap.exists) {
    const error = new Error('NO_ACTIVE_CONNECTION');
    error.code = 'NO_ACTIVE_CONNECTION';
    throw error;
  }
  return new GmailClient(orgId, snap.id, snap.data());
}

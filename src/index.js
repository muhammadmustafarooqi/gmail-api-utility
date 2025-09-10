import { sendEmail } from './api/send-email.js';
import { log } from './utils/logger.js';

const req = {
  orgId: 'dummy_org',
  to: 'friend@example.com',
  subject: 'Idempotency test',
  text: 'First send',
  idempotencyKey: 'TEST-KEY-123',
};

// first call
try {
  await sendEmail(req);
} catch (err) {
  log(`1st: ${err.message}`);
}

// second call (duplicate key)
try {
  await sendEmail(req);
} catch (err) {
  log(`2nd: ${err.message}`);
}
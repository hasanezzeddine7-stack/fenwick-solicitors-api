import express, { type Express } from 'express';
import type { Database } from './db/client';
import { apiKeyAuth } from './middleware/apiKeyAuth';
import { auditLog } from './middleware/auditLog';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { rateLimit } from './middleware/rateLimit';
import { requestLogger } from './middleware/requestLogger';
import { createApiKeyRouter } from './modules/apikeys/apiKey.routes';
import { createAuditRouter } from './modules/audit/audit.routes';
import { createAuthRouter } from './modules/auth/auth.routes';
import { createBillRouter } from './modules/bills/bill.routes';
import { createClientRouter } from './modules/clients/client.routes';
import { createLetterRouter, createMatterLetterRouter } from './modules/correspondence/letter.routes';
import { createDeadlineRouter, createMatterDeadlineRouter } from './modules/deadlines/deadline.routes';
import {
  createDisbursementRouter,
  createMatterDisbursementRouter,
} from './modules/disbursements/disbursement.routes';
import { createDocumentRouter, createMatterDocumentRouter } from './modules/documents/document.routes';
import {
  createFeeEarnerRouter,
  createOfficeFeeEarnerRouter,
} from './modules/feeearners/feeEarner.routes';
import { createHearingRouter, createMatterHearingRouter } from './modules/hearings/hearing.routes';
import { createClientMatterRouter, createMatterRouter } from './modules/matters/matter.routes';
import { createOfficeRouter } from './modules/offices/office.routes';
import { createPaymentRouter } from './modules/payments/payment.routes';
import {
  createMatterTimeEntryRouter,
  createTimeEntryRouter,
} from './modules/timeentries/timeEntry.routes';
import {
  createMatterUndertakingRouter,
  createUndertakingRouter,
} from './modules/undertakings/undertaking.routes';

export function createApp(db: Database): Express {
  const app = express();
  app.use(express.json());
  app.use(requestLogger);
  app.use(rateLimit(db));
  app.use(auditLog(db));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const { router: authRouter } = createAuthRouter(db);
  app.use('/auth', authRouter);

  const requireApiKey = apiKeyAuth(db);
  app.use('/api-keys', requireApiKey, createApiKeyRouter(db));
  app.use('/audit', requireApiKey, createAuditRouter(db));
  app.use('/offices', requireApiKey, createOfficeRouter(db));
  app.use('/offices', requireApiKey, createOfficeFeeEarnerRouter(db));
  app.use('/fee-earners', requireApiKey, createFeeEarnerRouter(db));
  app.use('/clients', requireApiKey, createClientRouter(db));
  app.use('/clients', requireApiKey, createClientMatterRouter(db));
  app.use('/matters', requireApiKey, createMatterRouter(db));
  app.use('/matters', requireApiKey, createMatterTimeEntryRouter(db));
  app.use('/time-entries', requireApiKey, createTimeEntryRouter(db));
  app.use('/matters', requireApiKey, createMatterDisbursementRouter(db));
  app.use('/disbursements', requireApiKey, createDisbursementRouter(db));
  app.use('/matters', requireApiKey, createMatterHearingRouter(db));
  app.use('/hearings', requireApiKey, createHearingRouter(db));
  app.use('/matters', requireApiKey, createMatterDeadlineRouter(db));
  app.use('/deadlines', requireApiKey, createDeadlineRouter(db));
  app.use('/matters', requireApiKey, createMatterDocumentRouter(db));
  app.use('/documents', requireApiKey, createDocumentRouter(db));
  app.use('/matters', requireApiKey, createMatterLetterRouter(db));
  app.use('/correspondence', requireApiKey, createLetterRouter(db));
  app.use('/matters', requireApiKey, createMatterUndertakingRouter(db));
  app.use('/undertakings', requireApiKey, createUndertakingRouter(db));
  app.use('/bills', requireApiKey, createBillRouter(db));
  app.use('/payments', requireApiKey, createPaymentRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

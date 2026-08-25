import type { Express } from 'express';
import { api } from './apiClient';

/**
 * Makers for the tests.
 *
 * Each one creates the least it can get away with and hands back an id, so a
 * test that cares about charges does not have to know how a site is spelt.
 * Counters keep every generated code unique inside one run.
 */
let seq = 0;

function next(): number {
  seq += 1;
  return seq;
}

export async function makeOffice(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const res = await api(app)
    .post('/offices')
    .send({
      code: `FEN${n}`,
      name: 'Fenwick & Co, Chambers Street',
      town: 'Fenwick',
      openedOn: '2009-10-01',
      ...fields,
    });
  if (res.status !== 201) {
    throw new Error(`makeOffice: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeFeeEarner(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { officeId: parent, ...rest } = fields as { officeId?: number };
  const officeId = parent ?? (await makeOffice(app));
  const res = await api(app)
    .post(`/offices/${officeId}/fee-earners`)
    .send({
      sraNumber: `SRA-644120${n}`,
      name: 'Tunde Oyelaran',
      grade: 'associate',
      hourlyRatePence: 24000,
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeFeeEarner: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeClient(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const res = await api(app)
    .post('/clients')
    .send({
      clientRef: `CL-8420${n}`,
      name: 'Harbourside Developments Ltd',
      onboardedOn: '2024-01-15',
      ...fields,
    });
  if (res.status !== 201) {
    throw new Error(`makeClient: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeMatter(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const { clientId: parent, ...rest } = fields as { clientId?: number };
  const clientId = parent ?? (await makeClient(app));
  const res = await api(app)
    .post(`/clients/${clientId}/matters`)
    .send({
      reference: `FEN/2025/0412${n}`,
      area: 'conveyancing',
      openedOn: '2025-02-03',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeMatter: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeTimeEntry(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const feeEarnerId = await makeFeeEarner(app);
  const res = await api(app)
    .post(`/matters/${matterId}/time-entries`)
    .send({
      feeEarnerId: feeEarnerId,
      workedOn: '2025-02-10',
      units: 11,
      narrative: 'Reviewing contract pack',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeTimeEntry: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeDisbursement(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/disbursements`)
    .send({
      incurredOn: '2025-02-11',
      description: 'Land Registry official copies',
      amountPence: 300,
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeDisbursement: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeHearing(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/hearings`)
    .send({
      listedFor: '2025-05-14',
      court: 'Bristol County Court',
      note: 'Directions hearing',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeHearing: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeDeadline(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/deadlines`)
    .send({
      dueOn: '2025-06-30',
      description: 'Serve particulars of claim',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeDeadline: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeDocument(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/documents`)
    .send({
      filedOn: '2025-02-20',
      title: 'Draft contract of sale',
      kind: 'contract',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeDocument: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeLetter(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/correspondence`)
    .send({
      sentOn: '2025-02-12',
      direction: 'outbound',
      summary: 'Letter to other side enclosing draft contract',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeLetter: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeUndertaking(
  app: Express,
  fields: Record<string, unknown> = {},
): Promise<number> {
  const n = next();
  const { matterId: parent, ...rest } = fields as { matterId?: number };
  const matterId = parent ?? (await makeMatter(app));
  const res = await api(app)
    .post(`/matters/${matterId}/undertakings`)
    .send({
      givenOn: '2025-03-01',
      wording: 'To hold the deposit to the order of the other side pending completion',
      ...rest,
    });
  if (res.status !== 201) {
    throw new Error(`makeUndertaking: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makeBill(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const matterId = await makeMatter(app);
  const officeId = await makeOffice(app);
  const fe = await api(app)
    .post(`/offices/${officeId}/fee-earners`)
    .send({
      sraNumber: `SRA-B-${Date.now()}`,
      name: 'A',
      grade: 'associate',
      hourlyRatePence: 24000,
    });
  await api(app)
    .post(`/matters/${matterId}/time-entries`)
    .send({ feeEarnerId: fe.body.id, workedOn: '2025-02-10', units: 10, narrative: 'Work' });
  const res = await api(app)
    .post('/bills')
    .send({
      matterId: matterId,
      number: `FBILL-1000${n}`,
      raisedOn: '2025-03-01',
      ...fields,
    });
  if (res.status !== 201) {
    throw new Error(`makeBill: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

export async function makePayment(app: Express, fields: Record<string, unknown> = {}): Promise<number> {
  const n = next();
  const billId = await makeBill(app);
  const res = await api(app)
    .post('/payments')
    .send({
      billId: billId,
      paidOn: '2025-08-21',
      method: 'card',
      amountPence: 1000,
      ...fields,
    });
  if (res.status !== 201) {
    throw new Error(`makePayment: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.id as number;
}

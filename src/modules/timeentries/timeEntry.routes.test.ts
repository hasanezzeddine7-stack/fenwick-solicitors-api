import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeFeeEarner, makeMatter, makeOffice, makeTimeEntry } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('timeentries over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const feeEarnerId = await makeFeeEarner(app);

    const made = await api(app)
      .post(`/matters/${matterId}/time-entries`)
      .send({
        feeEarnerId: feeEarnerId,
        workedOn: '2025-02-10',
        units: 11,
        narrative: 'Reviewing contract pack',
      });
    expect(made.status).toBe(201);

    const listed = await api(app).get(`/matters/${matterId}/time-entries`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const feeEarnerId = await makeFeeEarner(app);

    const made = await api(app)
      .post(`/matters/${matterId}/time-entries`)
      .send({
        feeEarnerId: feeEarnerId,
        workedOn: '2025-02-10',
        units: 11,
        narrative: 'Reviewing contract pack',
      });
    expect(Object.keys(made.body).sort()).toEqual([
      'amountPence',
      'createdAt',
      'feeEarnerId',
      'id',
      'matterId',
      'narrative',
      'units',
      'updatedAt',
      'workedOn',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const feeEarnerId = await makeFeeEarner(app);

    const made = await api(app)
      .post(`/matters/${matterId}/time-entries`)
      .send({
        feeEarnerId: feeEarnerId,
        workedOn: '2025-02-10',
        units: 11,
        narrative: 'Reviewing contract pack',
      });
    const read = await api(app).get(`/time-entries/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/time-entries/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const feeEarnerId = await makeFeeEarner(app);

    const res = await api(app)
      .post(`/matters/${matterId}/time-entries`)
      .send({
        feeEarnerId: feeEarnerId,
        workedOn: '2025-02-10',
        units: 11,
        narrative: 'Reviewing contract pack',
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/time-entries?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/time-entries')
      .send({
        feeEarnerId: 1,
        workedOn: '2025-02-10',
        units: 11,
        narrative: 'Reviewing contract pack',
      });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeTimeEntry(app, { matterId });
    await makeTimeEntry(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/time-entries`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/time-entries?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/time-entries/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/time-entries?limit=0`);
    expect(res.status).toBe(400);
  });

  it('charges the units at the fee earner rate, ten units to the hour', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const officeId = await makeOffice(app);
    const feeEarner = await api(app).post(`/offices/${officeId}/fee-earners`).send({
      sraNumber: 'SRA-T1',
      name: 'A. Associate',
      grade: 'associate',
      hourlyRatePence: 24000,
    });

    // 11 units = 1.1 hours at 24000 = 26400
    const entry = await api(app).post(`/matters/${matterId}/time-entries`).send({
      feeEarnerId: feeEarner.body.id,
      workedOn: '2025-02-10',
      units: 11,
      narrative: 'Reviewing contract pack',
    });
    expect(entry.status).toBe(201);
    expect(entry.body.amountPence).toBe(26400);
  });

  it('will not record time on a closed matter', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const feeEarnerId = await makeFeeEarner(app);
    await api(app).post(`/matters/${matterId}/close`).send({ status: 'closed' });

    const res = await api(app).post(`/matters/${matterId}/time-entries`).send({
      feeEarnerId,
      workedOn: '2025-02-10',
      units: 5,
      narrative: 'Late attendance note',
    });
    expect(res.status).toBe(409);
  });
});

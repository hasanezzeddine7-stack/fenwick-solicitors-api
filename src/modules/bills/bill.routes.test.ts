import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeBill, makeMatter, makeOffice } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('bills over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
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

    const made = await api(app)
      .post('/bills')
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01' });
    expect(made.status).toBe(201);

    const listed = await api(app).get('/bills');
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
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

    const made = await api(app)
      .post('/bills')
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01' });
    expect(Object.keys(made.body).sort()).toEqual([
      'createdAt',
      'disbursementsPence',
      'id',
      'matterId',
      'number',
      'profitCostsPence',
      'raisedOn',
      'totalPence',
      'updatedAt',
      'vatPence',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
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

    const made = await api(app)
      .post('/bills')
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01' });
    const read = await api(app).get(`/bills/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/bills/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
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
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01', nonesuch: 1 });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();

    const res = await api(app).get('/bills?nonesuch=1');
    expect(res.status).toBe(400);
  });

  it('refuses a second one with the same number', async () => {
    const app = buildApp();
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

    const first = await api(app)
      .post('/bills')
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01' });
    expect(first.status).toBe(201);

    const again = await api(app)
      .post('/bills')
      .send({ matterId: matterId, number: 'FBILL-1000', raisedOn: '2025-03-01' });
    expect(again.status).toBe(409);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    await makeBill(app);
    await makeBill(app);

    const all = await api(app).get('/bills');
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get('/bills?limit=1');
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/bills/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();

    const res = await api(app).get('/bills?limit=0');
    expect(res.status).toBe(400);
  });

  it('bills profit costs with VAT and disbursements at cost', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    const officeId = await makeOffice(app);
    const fe = await api(app).post(`/offices/${officeId}/fee-earners`).send({
      sraNumber: 'SRA-BILL',
      name: 'A',
      grade: 'associate',
      hourlyRatePence: 24000,
    });

    // 10 units = 1 hour at 24000 = 24000 profit costs
    await api(app)
      .post(`/matters/${matterId}/time-entries`)
      .send({ feeEarnerId: fe.body.id, workedOn: '2025-02-10', units: 10, narrative: 'Work' });
    await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({ incurredOn: '2025-02-11', description: 'Search fee', amountPence: 300 });

    const raised = await api(app)
      .post('/bills')
      .send({ matterId, number: 'FBILL-1', raisedOn: '2025-03-01' });

    expect(raised.status).toBe(201);
    expect(raised.body.profitCostsPence).toBe(24000);
    expect(raised.body.vatPence).toBe(4800);
    expect(raised.body.disbursementsPence).toBe(300);
    // 24000 + 4800 + 300 = 29100
    expect(raised.body.totalPence).toBe(29100);
  });

  it('bills a matter once', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const first = await api(app)
      .post('/bills')
      .send({ matterId, number: 'FBILL-2', raisedOn: '2025-03-01' });
    expect(first.status).toBe(201);

    const again = await api(app)
      .post('/bills')
      .send({ matterId, number: 'FBILL-3', raisedOn: '2025-03-01' });
    expect(again.status).toBe(409);
  });

  it('404s for a matter that is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/bills')
      .send({ matterId: 999999, number: 'FBILL-4', raisedOn: '2025-03-01' });
    expect(res.status).toBe(404);
  });
});

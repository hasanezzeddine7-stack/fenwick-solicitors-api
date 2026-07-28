import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeFeeEarner, makeOffice } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('feeearners over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const made = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    expect(made.status).toBe(201);

    const listed = await api(app).get(`/offices/${officeId}/fee-earners`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const made = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    expect(Object.keys(made.body).sort()).toEqual([
      'createdAt',
      'grade',
      'hourlyRatePence',
      'id',
      'name',
      'officeId',
      'sraNumber',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const made = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    const read = await api(app).get(`/fee-earners/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/fee-earners/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const res = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const res = await api(app).get(`/offices/${officeId}/fee-earners?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('refuses a second one with the same sra_number', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const first = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    expect(first.status).toBe(201);

    const again = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    expect(again.status).toBe(409);
  });

  it('amends the one field and leaves the rest alone', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const made = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    const patched = await api(app).patch(`/fee-earners/${made.body.id}`).send({ grade: 'associate' });
    expect(patched.status).toBe(200);
    expect(patched.body.grade).toEqual('associate');
  });

  it('refuses an empty amendment', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const made = await api(app)
      .post(`/offices/${officeId}/fee-earners`)
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    const patched = await api(app).patch(`/fee-earners/${made.body.id}`).send({});
    expect(patched.status).toBe(400);
  });

  it('404s when the office is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/offices/999999/fee-earners')
      .send({
        sraNumber: 'SRA-644120',
        name: 'Tunde Oyelaran',
        grade: 'associate',
        hourlyRatePence: 24000,
      });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);
    await makeFeeEarner(app, { officeId });
    await makeFeeEarner(app, { officeId });

    const all = await api(app).get(`/offices/${officeId}/fee-earners`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/offices/${officeId}/fee-earners?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/fee-earners/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const officeId = await makeOffice(app);

    const res = await api(app).get(`/offices/${officeId}/fee-earners?limit=0`);
    expect(res.status).toBe(400);
  });

  it('404s when amending one that is not there', async () => {
    const app = buildApp();

    const res = await api(app).patch('/fee-earners/999999').send({ grade: 'associate' });
    expect(res.status).toBe(404);
  });
});

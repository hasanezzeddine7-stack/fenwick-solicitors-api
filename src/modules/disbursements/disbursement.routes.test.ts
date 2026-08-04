import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeDisbursement, makeMatter } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('disbursements over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({
        incurredOn: '2025-02-11',
        description: 'Land Registry official copies',
        amountPence: 300,
      });
    expect(made.status).toBe(201);

    const listed = await api(app).get(`/matters/${matterId}/disbursements`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({
        incurredOn: '2025-02-11',
        description: 'Land Registry official copies',
        amountPence: 300,
      });
    expect(Object.keys(made.body).sort()).toEqual([
      'amountPence',
      'createdAt',
      'description',
      'id',
      'incurredOn',
      'matterId',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({
        incurredOn: '2025-02-11',
        description: 'Land Registry official copies',
        amountPence: 300,
      });
    const read = await api(app).get(`/disbursements/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/disbursements/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({
        incurredOn: '2025-02-11',
        description: 'Land Registry official copies',
        amountPence: 300,
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/disbursements?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/disbursements')
      .send({
        incurredOn: '2025-02-11',
        description: 'Land Registry official copies',
        amountPence: 300,
      });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeDisbursement(app, { matterId });
    await makeDisbursement(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/disbursements`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/disbursements?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/disbursements/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/disbursements?limit=0`);
    expect(res.status).toBe(400);
  });

  it('will not add a disbursement to a closed matter', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await api(app).post(`/matters/${matterId}/close`).send({ status: 'closed' });

    const res = await api(app)
      .post(`/matters/${matterId}/disbursements`)
      .send({ incurredOn: '2025-02-11', description: 'Land Registry search', amountPence: 300 });
    expect(res.status).toBe(409);
  });
});

import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeDeadline, makeMatter } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('deadlines over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/deadlines`)
      .send({ dueOn: '2025-06-30', description: 'Serve particulars of claim' });
    expect(made.status).toBe(201);
    expect(made.body.status).toBe('open');

    const listed = await api(app).get(`/matters/${matterId}/deadlines`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/deadlines`)
      .send({ dueOn: '2025-06-30', description: 'Serve particulars of claim' });
    expect(Object.keys(made.body).sort()).toEqual([
      'createdAt',
      'description',
      'dueOn',
      'id',
      'matterId',
      'status',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/deadlines`)
      .send({ dueOn: '2025-06-30', description: 'Serve particulars of claim' });
    const read = await api(app).get(`/deadlines/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/deadlines/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app)
      .post(`/matters/${matterId}/deadlines`)
      .send({ dueOn: '2025-06-30', description: 'Serve particulars of claim', nonesuch: 1 });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/deadlines?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/deadlines')
      .send({ dueOn: '2025-06-30', description: 'Serve particulars of claim' });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeDeadline(app, { matterId });
    await makeDeadline(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/deadlines`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/deadlines?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/deadlines/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/deadlines?limit=0`);
    expect(res.status).toBe(400);
  });

  it('settles a deadline once and refuses to change it again', async () => {
    const app = buildApp();
    const deadlineId = await makeDeadline(app);

    const met = await api(app).post(`/deadlines/${deadlineId}/outcome`).send({ status: 'met' });
    expect(met.status).toBe(200);

    const again = await api(app).post(`/deadlines/${deadlineId}/outcome`).send({ status: 'missed' });
    expect(again.status).toBe(409);
  });
});

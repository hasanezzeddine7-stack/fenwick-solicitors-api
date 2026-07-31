import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeClient, makeMatter } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('matters over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const made = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    expect(made.status).toBe(201);
    expect(made.body.status).toBe('open');

    const listed = await api(app).get(`/clients/${clientId}/matters`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const made = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    expect(Object.keys(made.body).sort()).toEqual([
      'area',
      'clientId',
      'createdAt',
      'id',
      'openedOn',
      'reference',
      'status',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const made = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    const read = await api(app).get(`/matters/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/matters/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const res = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03', nonesuch: 1 });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const res = await api(app).get(`/clients/${clientId}/matters?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('refuses a second one with the same reference', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const first = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    expect(first.status).toBe(201);

    const again = await api(app)
      .post(`/clients/${clientId}/matters`)
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    expect(again.status).toBe(409);
  });

  it('404s when the client is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/clients/999999/matters')
      .send({ reference: 'FEN/2025/0412', area: 'conveyancing', openedOn: '2025-02-03' });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);
    await makeMatter(app, { clientId });
    await makeMatter(app, { clientId });

    const all = await api(app).get(`/clients/${clientId}/matters`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/clients/${clientId}/matters?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/matters/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const clientId = await makeClient(app);

    const res = await api(app).get(`/clients/${clientId}/matters?limit=0`);
    expect(res.status).toBe(400);
  });

  it('closes a matter once and refuses to close it again', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const closed = await api(app).post(`/matters/${matterId}/close`).send({ status: 'closed' });
    expect(closed.status).toBe(200);

    const again = await api(app).post(`/matters/${matterId}/close`).send({ status: 'closed' });
    expect(again.status).toBe(409);
  });
});

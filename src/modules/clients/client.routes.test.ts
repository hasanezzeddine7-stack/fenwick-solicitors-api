import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeClient } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('clients over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();

    const made = await api(app)
      .post('/clients')
      .send({ clientRef: 'CL-8420', name: 'Harbourside Developments Ltd', onboardedOn: '2024-01-15' });
    expect(made.status).toBe(201);

    const listed = await api(app).get('/clients');
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();

    const made = await api(app)
      .post('/clients')
      .send({ clientRef: 'CL-8420', name: 'Harbourside Developments Ltd', onboardedOn: '2024-01-15' });
    expect(Object.keys(made.body).sort()).toEqual([
      'clientRef',
      'createdAt',
      'id',
      'name',
      'onboardedOn',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();

    const made = await api(app)
      .post('/clients')
      .send({ clientRef: 'CL-8420', name: 'Harbourside Developments Ltd', onboardedOn: '2024-01-15' });
    const read = await api(app).get(`/clients/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/clients/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/clients')
      .send({
        clientRef: 'CL-8420',
        name: 'Harbourside Developments Ltd',
        onboardedOn: '2024-01-15',
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();

    const res = await api(app).get('/clients?nonesuch=1');
    expect(res.status).toBe(400);
  });

  it('refuses a second one with the same client_ref', async () => {
    const app = buildApp();

    const first = await api(app)
      .post('/clients')
      .send({ clientRef: 'CL-8420', name: 'Harbourside Developments Ltd', onboardedOn: '2024-01-15' });
    expect(first.status).toBe(201);

    const again = await api(app)
      .post('/clients')
      .send({ clientRef: 'CL-8420', name: 'Harbourside Developments Ltd', onboardedOn: '2024-01-15' });
    expect(again.status).toBe(409);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    await makeClient(app);
    await makeClient(app);

    const all = await api(app).get('/clients');
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get('/clients?limit=1');
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/clients/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();

    const res = await api(app).get('/clients?limit=0');
    expect(res.status).toBe(400);
  });
});

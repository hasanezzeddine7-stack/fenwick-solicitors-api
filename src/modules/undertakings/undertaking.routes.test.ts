import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeMatter, makeUndertaking } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('undertakings over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/undertakings`)
      .send({
        givenOn: '2025-03-01',
        wording: 'To hold the deposit to the order of the other side pending completion',
      });
    expect(made.status).toBe(201);
    expect(made.body.status).toBe('outstanding');

    const listed = await api(app).get(`/matters/${matterId}/undertakings`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/undertakings`)
      .send({
        givenOn: '2025-03-01',
        wording: 'To hold the deposit to the order of the other side pending completion',
      });
    expect(Object.keys(made.body).sort()).toEqual([
      'createdAt',
      'givenOn',
      'id',
      'matterId',
      'status',
      'updatedAt',
      'wording',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/undertakings`)
      .send({
        givenOn: '2025-03-01',
        wording: 'To hold the deposit to the order of the other side pending completion',
      });
    const read = await api(app).get(`/undertakings/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/undertakings/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app)
      .post(`/matters/${matterId}/undertakings`)
      .send({
        givenOn: '2025-03-01',
        wording: 'To hold the deposit to the order of the other side pending completion',
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/undertakings?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/undertakings')
      .send({
        givenOn: '2025-03-01',
        wording: 'To hold the deposit to the order of the other side pending completion',
      });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeUndertaking(app, { matterId });
    await makeUndertaking(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/undertakings`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/undertakings?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/undertakings/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/undertakings?limit=0`);
    expect(res.status).toBe(400);
  });

  it('discharges an undertaking once and refuses to discharge it again', async () => {
    const app = buildApp();
    const undertakingId = await makeUndertaking(app);

    const discharged = await api(app)
      .post(`/undertakings/${undertakingId}/discharge`)
      .send({ status: 'discharged' });
    expect(discharged.status).toBe(200);

    const again = await api(app)
      .post(`/undertakings/${undertakingId}/discharge`)
      .send({ status: 'discharged' });
    expect(again.status).toBe(409);
  });
});

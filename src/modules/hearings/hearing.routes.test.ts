import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeHearing, makeMatter } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('hearings over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/hearings`)
      .send({ listedFor: '2025-05-14', court: 'Bristol County Court', note: 'Directions hearing' });
    expect(made.status).toBe(201);
    expect(made.body.status).toBe('listed');

    const listed = await api(app).get(`/matters/${matterId}/hearings`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/hearings`)
      .send({ listedFor: '2025-05-14', court: 'Bristol County Court', note: 'Directions hearing' });
    expect(Object.keys(made.body).sort()).toEqual([
      'court',
      'createdAt',
      'id',
      'listedFor',
      'matterId',
      'note',
      'status',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/hearings`)
      .send({ listedFor: '2025-05-14', court: 'Bristol County Court', note: 'Directions hearing' });
    const read = await api(app).get(`/hearings/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/hearings/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app)
      .post(`/matters/${matterId}/hearings`)
      .send({
        listedFor: '2025-05-14',
        court: 'Bristol County Court',
        note: 'Directions hearing',
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/hearings?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/hearings')
      .send({ listedFor: '2025-05-14', court: 'Bristol County Court', note: 'Directions hearing' });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeHearing(app, { matterId });
    await makeHearing(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/hearings`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/hearings?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/hearings/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/hearings?limit=0`);
    expect(res.status).toBe(400);
  });

  it('records an outcome once and refuses another', async () => {
    const app = buildApp();
    const hearingId = await makeHearing(app);

    const attended = await api(app).post(`/hearings/${hearingId}/outcome`).send({ status: 'attended' });
    expect(attended.status).toBe(200);

    const again = await api(app).post(`/hearings/${hearingId}/outcome`).send({ status: 'vacated' });
    expect(again.status).toBe(409);
  });
});

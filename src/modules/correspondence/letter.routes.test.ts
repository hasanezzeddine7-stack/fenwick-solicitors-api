import type { Express } from 'express';
import { createApp } from '../../app';
import { api } from '../../../tests/apiClient';
import { createTestDb } from '../../../tests/testDb';
import { makeLetter, makeMatter } from '../../../tests/factories';

function buildApp(): Express {
  return createApp(createTestDb());
}

describe('correspondence over the wire', () => {
  it('takes a new one and lists it back', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/correspondence`)
      .send({
        sentOn: '2025-02-12',
        direction: 'outbound',
        summary: 'Letter to other side enclosing draft contract',
      });
    expect(made.status).toBe(201);

    const listed = await api(app).get(`/matters/${matterId}/correspondence`);
    expect(listed.status).toBe(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it('answers one with exactly the fields it promises', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/correspondence`)
      .send({
        sentOn: '2025-02-12',
        direction: 'outbound',
        summary: 'Letter to other side enclosing draft contract',
      });
    expect(Object.keys(made.body).sort()).toEqual([
      'createdAt',
      'direction',
      'id',
      'matterId',
      'sentOn',
      'summary',
      'updatedAt',
    ]);
  });

  it('reads one back by its id, and 404s for one that is not there', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const made = await api(app)
      .post(`/matters/${matterId}/correspondence`)
      .send({
        sentOn: '2025-02-12',
        direction: 'outbound',
        summary: 'Letter to other side enclosing draft contract',
      });
    const read = await api(app).get(`/correspondence/${made.body.id}`);
    expect(read.status).toBe(200);
    expect(read.body.id).toBe(made.body.id);

    const missing = await api(app).get('/correspondence/999999');
    expect(missing.status).toBe(404);
  });

  it('turns down a body carrying a field it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app)
      .post(`/matters/${matterId}/correspondence`)
      .send({
        sentOn: '2025-02-12',
        direction: 'outbound',
        summary: 'Letter to other side enclosing draft contract',
        nonesuch: 1,
      });
    expect(res.status).toBe(400);
  });

  it('turns down a query it does not know', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/correspondence?nonesuch=1`);
    expect(res.status).toBe(400);
  });

  it('404s when the matter is not there', async () => {
    const app = buildApp();

    const res = await api(app)
      .post('/matters/999999/correspondence')
      .send({
        sentOn: '2025-02-12',
        direction: 'outbound',
        summary: 'Letter to other side enclosing draft contract',
      });
    expect(res.status).toBe(404);
  });

  it('gives back only as many as were asked for', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);
    await makeLetter(app, { matterId });
    await makeLetter(app, { matterId });

    const all = await api(app).get(`/matters/${matterId}/correspondence`);
    expect(all.body.items).toHaveLength(2);

    const one = await api(app).get(`/matters/${matterId}/correspondence?limit=1`);
    expect(one.body.items).toHaveLength(1);
  });

  it('turns down an id that is not a number', async () => {
    const app = buildApp();

    const res = await api(app).get('/correspondence/not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns down a page size of nothing', async () => {
    const app = buildApp();
    const matterId = await makeMatter(app);

    const res = await api(app).get(`/matters/${matterId}/correspondence?limit=0`);
    expect(res.status).toBe(400);
  });
});

'use strict';

const { test, expect } = require('@playwright/test');

const SEEDED_TASK = {
  id: 1,
  title: 'Sample task',
  description: 'Seeded task',
  status: 'todo',
};

const NEW_TASK = {
  title: 'Write API tests',
  description: 'Cover the task endpoints',
  status: 'todo',
};

const UPDATED_TASK = {
  title: 'Updated title',
  description: 'Updated description',
  status: 'done',
};

test.describe('POST /tasks', () => {
  test('positive: creates a task and returns 201', async ({ request }) => {
    const response = await request.post('/tasks', { data: NEW_TASK });

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual({ id: 1, ...NEW_TASK });
  });

  test('negative: returns 400 when the title is missing', async ({
    request,
  }) => {
    const response = await request.post('/tasks', {
      data: { description: 'A task without a title' },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: 'Title is required' });
  });
});

test.describe('GET /tasks/{id}', () => {
  test('positive: returns the task for id 1', async ({ request }) => {
    const response = await request.get('/tasks/1');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual(SEEDED_TASK);
  });

  test('negative: returns 404 for id 2', async ({ request }) => {
    const response = await request.get('/tasks/2');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Task not found' });
  });
});

test.describe('PUT /tasks/{id}', () => {
  test('positive: updates the task for id 1 and returns 200', async ({
    request,
  }) => {
    const response = await request.put('/tasks/1', { data: UPDATED_TASK });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual({ id: 1, ...UPDATED_TASK });
  });

  test('negative: returns 404 for id 2', async ({ request }) => {
    const response = await request.put('/tasks/2', {
      data: UPDATED_TASK,
    });

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Task not found' });
  });
});

test.describe('DELETE /tasks/{id}', () => {
  test('positive: deletes the task for id 1 and returns 204', async ({
    request,
  }) => {
    const response = await request.delete('/tasks/1');

    expect(response.status()).toBe(204);
    expect(response.headers()['content-type']).toBeUndefined();
    expect(await response.text()).toBe('');
  });

  test('negative: returns 404 for id 2', async ({ request }) => {
    const response = await request.delete('/tasks/2');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Task not found' });
  });
});

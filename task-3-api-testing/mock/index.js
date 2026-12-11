'use strict';

const express = require('express');
const app = express();
const port = 9999;

app.use(express.json());

// Deterministic mock data: id 1 is the success case, every other id is 404.
const seededTask = {
  id: 1,
  title: 'Sample task',
  description: 'Seeded task',
  status: 'todo',
};

function sendNotFound(res) {
  return res.status(404).json({ error: 'Task not found' });
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Working...' });
});

app.post('/tasks', (req, res) => {
  const body = req.body ?? {};

  if (typeof body.title !== 'string' || body.title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  return res.status(201).json({
    id: 1,
    title: body.title.trim(),
    description: typeof body.description === 'string' ? body.description : '',
    status: typeof body.status === 'string' ? body.status : 'todo',
  });
});

app.get('/tasks/:id', (req, res) => {
  if (req.params.id !== '1') {
    return sendNotFound(res);
  }
  return res.json(seededTask);
});

app.put('/tasks/:id', (req, res) => {
  if (req.params.id !== '1') {
    return sendNotFound(res);
  }

  const body = req.body ?? {};
  const updated = { ...seededTask };

  if (typeof body.title === 'string') updated.title = body.title;
  if (typeof body.description === 'string') updated.description = body.description;
  if (typeof body.status === 'string') updated.status = body.status;

  return res.json(updated);
});

app.delete('/tasks/:id', (req, res) => {
  if (req.params.id !== '1') {
    return sendNotFound(res);
  }
  return res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({ error: `Not found: ${req.url}` });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

app.listen(port, () => {
  console.log(`Mock API server listening on port ${port}`);
});

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get('/tasks', async (_, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, completed, user_id, created_at FROM tasks ORDER BY created_at DESC',
    );
    res.json(result.rows);
  } catch (error) {
    console.error('GET /tasks failed:', error.message);
    res.status(500).json({ error: 'Не удалось получить задачи' });
  }
});

app.post('/tasks', async (req, res) => {
  const { title, user_id: userId } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Поле "title" обязательно' });
  }

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ error: 'Поле "user_id" должно быть целым числом' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, user_id) VALUES ($1, $2) RETURNING id, title, completed, user_id, created_at',
      [title.trim(), userId],
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('POST /tasks failed:', error.message);
    return res.status(500).json({ error: 'Не удалось создать задачу' });
  }
});

app.put('/tasks/:id', async (req, res) => {
  const taskId = Number(req.params.id);
  const { completed } = req.body;

  if (!Number.isInteger(taskId)) {
    return res.status(400).json({ error: 'Некорректный id задачи' });
  }

  if (typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'Поле "completed" должно быть boolean' });
  }

  try {
    const result = await pool.query(
      'UPDATE tasks SET completed = $1 WHERE id = $2 RETURNING id, title, completed, user_id, created_at',
      [completed, taskId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error(`PUT /tasks/${taskId} failed:`, error.message);
    return res.status(500).json({ error: 'Не удалось обновить задачу' });
  }
});

app.delete('/tasks/:id', async (req, res) => {
  const taskId = Number(req.params.id);

  if (!Number.isInteger(taskId)) {
    return res.status(400).json({ error: 'Некорректный id задачи' });
  }

  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [taskId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(`DELETE /tasks/${taskId} failed:`, error.message);
    return res.status(500).json({ error: 'Не удалось удалить задачу' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend API started on http://localhost:${PORT}`);
});

import { useCallback, useEffect, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/tasks`);
      if (!response.ok) {
        throw new Error('Ошибка загрузки задач');
      }
      const data = await response.json();
      setTasks(data);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError('Введите название задачи');
      return;
    }

    if (!userId || Number.isNaN(Number(userId))) {
      setError('Введите корректный ID сотрудника');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          user_id: Number(userId),
        }),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || 'Не удалось создать задачу');
      }

      setTitle('');
      setUserId('');
      setError('');
      fetchTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (!response.ok) {
        throw new Error('Не удалось изменить статус');
      }

      fetchTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Не удалось удалить задачу');
      }

      fetchTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="app">
      <h1>Учет задач сотрудников</h1>

      <form className="task-form" onSubmit={createTask}>
        <input
          type="text"
          placeholder="Название задачи"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <input
          type="number"
          placeholder="ID сотрудника"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        />
        <button type="submit">Добавить</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Загрузка...</p>
      ) : (
        <ul className="task-list">
          {tasks.length === 0 ? (
            <li className="empty">Задач пока нет</li>
          ) : (
            tasks.map((task) => (
              <li key={task.id} className={task.completed ? 'completed' : ''}>
                <div>
                  <strong>{task.title}</strong>
                  <span>ID сотрудника: {task.user_id}</span>
                  <small>{new Date(task.created_at).toLocaleString('ru-RU')}</small>
                </div>
                <div className="actions">
                  <button type="button" onClick={() => toggleTask(task)}>
                    {task.completed ? 'Вернуть' : 'Выполнено'}
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteTask(task.id)}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </main>
  );
}

export default App;

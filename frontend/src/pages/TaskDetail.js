import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

function TaskDetail() {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTask();
  }, [id]);

  const fetchTask = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const taskData = await response.json();
        setTask(taskData);
      } else {
        setError('Task not found');
      }
    } catch (err) {
      setError('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...task,
          completed: !task.completed
        })
      });

      if (response.ok) {
        setTask(prev => ({ ...prev, completed: !prev.completed }));
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          navigate('/');
        }
      } catch (err) {
        console.error('Failed to delete task:', err);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isOverdue = (dateString) => {
    if (!dateString || task?.completed) return false;
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  if (loading) {
    return <div className="loading">Loading task details...</div>;
  }

  if (error) {
    return (
      <div className="error-message">
        {error}
        <button onClick={() => navigate('/')} className="btn btn-primary" style={{marginLeft: '1rem'}}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!task) {
    return <div className="error-message">Task not found</div>;
  }

  return (
    <div className="task-form-container">
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-secondary btn-small">
          ← Back to Dashboard
        </Link>
      </div>

      <div>
        <h1 className={`task-form-title ${task.completed ? 'task-completed' : ''}`}>
          {task.title}
        </h1>

        <div style={{ marginBottom: '2rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <strong>Status:</strong>{' '}
            <span style={{ 
              color: task.completed ? '#10b981' : '#f59e0b',
              fontWeight: '500'
            }}>
              {task.completed ? 'Completed' : 'Pending'}
            </span>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <strong>Due Date:</strong>{' '}
            <span className={isOverdue(task.dueDate) ? 'task-due overdue' : ''}>
              {formatDate(task.dueDate)}
              {isOverdue(task.dueDate) && ' (Overdue)'}
            </span>
          </div>

          {task.createdAt && (
            <div style={{ marginBottom: '1rem', color: '#6b7280' }}>
              <strong>Created:</strong> {formatDate(task.createdAt)}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button 
            onClick={handleToggleComplete}
            className={`btn ${task.completed ? 'btn-secondary' : 'btn-success'}`}
          >
            {task.completed ? 'Mark as Pending' : 'Mark as Complete'}
          </button>
          
          <Link 
            to={`/tasks/${task.id}/edit`}
            className="btn btn-secondary"
          >
            Edit Task
          </Link>
          
          <button 
            onClick={handleDelete}
            className="btn btn-danger"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskDetail;
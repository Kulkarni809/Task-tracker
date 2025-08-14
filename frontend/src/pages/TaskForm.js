import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function TaskForm() {
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    completed: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

useEffect(() => {
  if (isEditing) {
    const fetchTask = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const task = await response.json();
          setFormData({
            title: task.title,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
            completed: task.completed
          });
        } else {
          setError('Failed to load task');
        }
      } catch (err) {
        setError('Failed to load task');
      }
    };
    fetchTask();
  }
}, [id, isEditing]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const url = isEditing ? `http://localhost:5000/api/tasks/${id}` : 'http://localhost:5000/api/tasks';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        navigate('/');
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to save task');
      }
    } catch (err) {
      setError('Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form-container">
      <h1 className="task-form-title">
        {isEditing ? 'Edit Task' : 'Create New Task'}
      </h1>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title" className="form-label">Task Title</label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-input"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="dueDate" className="form-label">Due Date (Optional)</label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            className="form-input"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>

        {isEditing && (
          <div className="checkbox-group">
            <input
              type="checkbox"
              id="completed"
              name="completed"
              className="checkbox"
              checked={formData.completed}
              onChange={handleChange}
            />
            <label htmlFor="completed" className="form-label">
              Mark as completed
            </label>
          </div>
        )}

        <div className="form-actions">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : (isEditing ? 'Update Task' : 'Create Task')}
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default TaskForm;
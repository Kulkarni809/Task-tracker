import React from 'react';
import { Link } from 'react-router-dom';

function TaskCard({ task, onUpdate, onDelete }) {
  const handleToggleComplete = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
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
        onUpdate();
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          onDelete(task.id);
        }
      } catch (err) {
        console.error('Failed to delete task:', err);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const isOverdue = (dateString) => {
    if (!dateString || task.completed) return false;
    const dueDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <h3 className={`task-title ${task.completed ? 'task-completed' : ''}`}>
          {task.title}
        </h3>
        <div className="task-actions">
          <button 
            onClick={handleToggleComplete}
            className={`btn btn-small ${task.completed ? 'btn-secondary' : 'btn-success'}`}
          >
            {task.completed ? 'Undo' : 'Complete'}
          </button>
          <Link 
            to={`/tasks/${task.id}/edit`}
            className="btn btn-small btn-secondary"
          >
            Edit
          </Link>
          <button 
            onClick={handleDelete}
            className="btn btn-small btn-danger"
          >
            Delete
          </button>
        </div>
      </div>
      
      <div className="task-meta">
        {task.dueDate && (
          <span className={`task-due ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
            Due: {formatDate(task.dueDate)}
            {isOverdue(task.dueDate) && ' (Overdue)'}
          </span>
        )}
        <Link to={`/tasks/${task.id}`} className="btn btn-small btn-secondary">
          View Details
        </Link>
      </div>
    </div>
  );
}

export default TaskCard;
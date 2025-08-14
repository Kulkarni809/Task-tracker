const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getTasks, saveTasks } = require('../utils/fileStorage');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all tasks for user
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await getTasks();
    const userTasks = tasks.filter(task => task.userId === req.user.id);
    res.json(userTasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single task
router.get('/:id', auth, async (req, res) => {
  try {
    const tasks = await getTasks();
    const task = tasks.find(t => t.id === req.params.id && t.userId === req.user.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { title, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const tasks = await getTasks();
    
    const newTask = {
      id: uuidv4(),
      title,
      dueDate: dueDate || null,
      completed: false,
      userId: req.user.id,
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await saveTasks(tasks);

    res.status(201).json(newTask);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, dueDate, completed } = req.body;
    const tasks = await getTasks();
    
    const taskIndex = tasks.findIndex(t => t.id === req.params.id && t.userId === req.user.id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Update task
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: title !== undefined ? title : tasks[taskIndex].title,
      dueDate: dueDate !== undefined ? dueDate : tasks[taskIndex].dueDate,
      completed: completed !== undefined ? completed : tasks[taskIndex].completed,
      updatedAt: new Date().toISOString()
    };

    await saveTasks(tasks);
    res.json(tasks[taskIndex]);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const tasks = await getTasks();
    const taskIndex = tasks.findIndex(t => t.id === req.params.id && t.userId === req.user.id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ message: 'Task not found' });
    }

    tasks.splice(taskIndex, 1);
    await saveTasks(tasks);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const dataFolder = path.join(__dirname, '../data');
const usersFile = path.join(dataFolder, 'users.json');
const tasksFile = path.join(dataFolder, 'tasks.json');

async function makeDataFolder() {
  await fs.mkdir(dataFolder, { recursive: true });
}

async function ensureDataDir() {
  await makeDataFolder();
}

async function createFile(filePath, defaultData) {
  let fileExists = true;
  try {
    await fs.stat(filePath);
  } catch (err) {
    fileExists = false;
  }
  if (!fileExists) {
    await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2));
  }
}

async function initializeData() {
  await makeDataFolder();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);
  const defaultUser = [{
    id: uuidv4(),
    name: 'John Doe',
    email: 'john@example.com',
    password: hashedPassword,
    createdAt: new Date().toISOString()
  }];
  await createFile(usersFile, defaultUser);
  await createFile(tasksFile, []);
}

const readJson = async (file) => {
  try {
    await initializeData();
    const data = await fs.readFile(file, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writeJson = async (file, data) => {
  await ensureDataDir();
  await fs.writeFile(file, JSON.stringify(data, null, 2));
};

module.exports = {
  getUsers: () => readJson(usersFile),
  saveUsers: (users) => writeJson(usersFile, users),
  getTasks: () => readJson(tasksFile),
  saveTasks: (tasks) => writeJson(tasksFile, tasks)
};
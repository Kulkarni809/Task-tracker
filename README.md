Installation

Step 1. Install dependencies for both frontend and backend:

npm run install-all

OR 

Individually install by going into

cd /backend
npm i

cd /frontend
npm i

Step 2. Running the Application

cd ..
npm run dev

## API Endpoints

# Authentication
POST /api/auth/signup - Register new user
POST /api/auth/login - Login user

# Tasks (Protected)
GET /api/tasks - Get user tasks
POST /api/tasks - Create new task
GET /api/tasks/:id - Get single task
PUT /api/tasks/:id - Update task
DELETE /api/tasks/:id - Delete task

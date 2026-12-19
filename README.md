# Student Money Tracker

A full-stack AI-powered money tracking application for students.

## Tech Stack
- Frontend: React (Vite), HTML, CSS
- Backend: Node.js, Express
- Database: MongoDB
- AI/ML: Python, Flask, Scikit-learn

## Features
- User authentication (register/login)
- Expense and income tracking
- Dashboard with balance and charts
- AI-powered insights and predictions
- Budget alerts and suggestions

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- MongoDB
- npm and pip

### 1. Clone the repository
```bash
git clone <repository-url>
cd money-tracker
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```
MONGODB_URI=mongodb://localhost:27017/money-tracker
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. AI Service Setup
```bash
cd ../ai-service
pip install -r requirements.txt
```

### 5. Database
Make sure MongoDB is running on your system.

### 6. Run the Application
Open three terminals:

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

Terminal 3 (AI Service):
```bash
cd ai-service
python app.py
```

### 7. Access the Application
Open your browser and go to `http://localhost:5173` (Vite default port).

## API Endpoints
- POST /api/auth/register - Register user
- POST /api/auth/login - Login user
- GET /api/transactions - Get user transactions
- POST /api/transactions - Add transaction
- PUT /api/transactions/:id - Update transaction
- DELETE /api/transactions/:id - Delete transaction
- GET /api/transactions/dashboard - Get dashboard data
- GET /api/ai/insights - Get AI insights

## Environment Variables
- MONGODB_URI: MongoDB connection string
- JWT_SECRET: Secret key for JWT tokens
- PORT: Backend server port (default 5000)

## Sample Data
Sample transaction data is available in `ai-service/sample_data.py` for testing the AI model.
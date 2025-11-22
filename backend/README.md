# Crowdfunding Backend API

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Server Details**
   - Runs on: `http://localhost:3001`
   - Database: SQLite (`crowdfund.db` created automatically)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Projects
- `GET /api/projects` - Get all active projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create new project (requires auth)
- `GET /api/projects/user` - Get user's projects (requires auth)

### Donations
- `POST /api/donations` - Create donation (requires auth)
- `GET /api/donations/project/:projectId` - Get project donations

### Refunds
- `POST /api/projects/:id/refund` - Process refund (requires auth)

## Database Schema

### Users Table
- id, name, email, password, walletAddress, createdAt

### Projects Table
- id, title, description, goalAmount, currentAmount, deadline, walletAddress, creatorId, status, createdAt

### Donations Table
- id, projectId, donorId, amount, txHash, status, createdAt

## Security Notes

⚠️ **IMPORTANT**: Change the JWT_SECRET in server.js before deploying to production!

## Testing

You can test the API with tools like:
- Postman
- Thunder Client (VS Code extension)
- curl commands

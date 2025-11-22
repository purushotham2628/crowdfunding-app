# BlockFund - Blockchain Crowdfunding Platform

A complete full-stack crowdfunding platform with MetaMask integration for Ethereum transactions.

## 🚀 Features

- **User Authentication** - Register and login with secure JWT tokens
- **MetaMask Integration** - Connect wallet and make blockchain transactions
- **Create Projects** - Launch crowdfunding campaigns with goals and deadlines
- **Fund Projects** - Donate using Ethereum through MetaMask
- **Auto Refunds** - Automatic refunds if funding goal not met by deadline
- **Real-time Progress** - Track project funding status and time remaining
- **Clean Modern UI** - Beautiful Web3/fintech design with responsive layout

## 📋 Tech Stack

### Frontend (This Lovable Project)
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- MetaMask Web3 Integration
- Shadcn UI Components

### Backend (Separate Server)
- Node.js
- Express.js
- SQLite Database
- JWT Authentication
- Bcrypt Password Hashing

## 🛠️ Setup Instructions

### 1. Frontend Setup (Already Done!)

The frontend is running here in Lovable. Just make sure MetaMask is installed:

1. Install [MetaMask Browser Extension](https://metamask.io/)
2. Create or import a wallet
3. Switch to a test network (Sepolia, Goerli, etc.)
4. Get test ETH from a faucet

### 2. Backend Setup (Run Locally)

1. **Navigate to backend folder**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   The server will run on `http://localhost:3001`

4. **Database**
   - SQLite database (`crowdfund.db`) will be created automatically
   - Tables are initialized on first run

### 3. Configure API URL

The frontend is configured to connect to `http://localhost:3001/api`

If you deploy the backend elsewhere, update the URL in `src/lib/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3001/api'; // Change this
```

## 📱 How to Use

### For Users/Backers:

1. **Register/Login**
   - Create an account or login
   - Connect your MetaMask wallet

2. **Browse Projects**
   - View all active projects on the dashboard
   - See funding progress, time remaining, and backers

3. **Fund a Project**
   - Click on a project to view details
   - Enter donation amount in ETH
   - MetaMask will open for transaction confirmation
   - Transaction is recorded on blockchain

4. **Request Refunds**
   - If a project doesn't meet its goal by deadline
   - Click "Request Refund" to get your funds back

### For Project Creators:

1. **Create Project**
   - Login and click "Create Project"
   - Fill in project details:
     - Title and description
     - Funding goal (in ETH)
     - Deadline date
     - Your wallet address (where funds go)

2. **Track Progress**
   - View your projects from your profile
   - Monitor funding status and donations
   - Receive funds if goal is met

## 🔒 Security Notes

⚠️ **IMPORTANT FOR PRODUCTION**:

1. Change `JWT_SECRET` in `backend/server.js`
2. Use environment variables for sensitive data
3. Enable HTTPS for both frontend and backend
4. Use a production-grade database (PostgreSQL, MySQL)
5. Implement rate limiting and input validation
6. Test thoroughly on testnet before mainnet

## 📊 Database Schema

### Users Table
```sql
- id (INTEGER PRIMARY KEY)
- name (TEXT)
- email (TEXT UNIQUE)
- password (TEXT HASHED)
- walletAddress (TEXT)
- createdAt (DATETIME)
```

### Projects Table
```sql
- id (INTEGER PRIMARY KEY)
- title (TEXT)
- description (TEXT)
- goalAmount (REAL)
- currentAmount (REAL)
- deadline (TEXT)
- walletAddress (TEXT)
- creatorId (INTEGER)
- status (TEXT: active/funded/refunded)
- createdAt (DATETIME)
```

### Donations Table
```sql
- id (INTEGER PRIMARY KEY)
- projectId (INTEGER)
- donorId (INTEGER)
- amount (REAL)
- txHash (TEXT)
- status (TEXT)
- createdAt (DATETIME)
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Projects
- `GET /api/projects` - Get all active projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create new project (auth required)
- `GET /api/projects/user` - Get user's projects (auth required)

### Donations
- `POST /api/donations` - Create donation (auth required)
- `GET /api/donations/project/:projectId` - Get project donations

### Refunds
- `POST /api/projects/:id/refund` - Process refund (auth required)

## 🎨 Design System

The platform uses a modern Web3/fintech aesthetic:
- **Primary**: Deep blue (#0080FF)
- **Secondary**: Teal (#00BFA5)
- **Success**: Green for funded projects
- **Destructive**: Red for expired/refund states
- Clean gradients and subtle animations
- Fully responsive mobile-first design

## 🔧 Development

### Frontend Development
- Already running in Lovable
- Hot reload enabled
- Edit components in `src/` folder

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

## 📦 Deployment

### Frontend
- Deploy via Lovable's built-in deployment
- Or build and deploy to Vercel/Netlify:
  ```bash
  npm run build
  ```

### Backend
- Deploy to Heroku, Railway, or DigitalOcean
- Use PM2 for process management
- Configure environment variables
- Use production database

## 🤝 Contributing

This is a demo project. Feel free to:
- Add more features
- Improve the UI
- Enhance security
- Add tests
- Integrate with real smart contracts

## 📄 License

MIT License - Feel free to use for learning and projects!

## 🆘 Troubleshooting

### MetaMask not connecting?
- Make sure extension is installed
- Check if you're on the correct network
- Refresh the page

### Backend not responding?
- Verify server is running on port 3001
- Check console for errors
- Ensure CORS is enabled

### Transactions failing?
- Check you have enough test ETH
- Verify wallet address is correct
- Check MetaMask network settings

## 📞 Support

For issues or questions, check:
- MetaMask documentation
- React Router documentation
- Express.js documentation
- SQLite documentation

// Node.js + Express + SQLite Backend
// Run this separately: node backend/server.js

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-change-this-in-production';

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database('./crowdfund.db', (err) => {
  if (err) {
    console.error('Error opening database', err);
  } else {
    console.log('Database connected');
    initializeDatabase();
  }
});

// Create tables
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      walletAddress TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      goalAmount REAL NOT NULL,
      currentAmount REAL DEFAULT 0,
      deadline TEXT NOT NULL,
      walletAddress TEXT NOT NULL,
      creatorId INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (creatorId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS donations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projectId INTEGER NOT NULL,
      donorId INTEGER NOT NULL,
      amount REAL NOT NULL,
      txHash TEXT NOT NULL,
      status TEXT DEFAULT 'completed',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projectId) REFERENCES projects(id),
      FOREIGN KEY (donorId) REFERENCES users(id)
    )
  `);
}

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.status(400).json({ message: 'Email already exists' });
          }
          return res.status(500).json({ message: 'Error creating user' });
        }

        const token = jwt.sign({ id: this.lastID, email }, JWT_SECRET);
        res.json({
          token,
          user: { id: this.lastID, name, email }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  });
});

// Project Routes
app.get('/api/projects', (req, res) => {
  db.all(`
    SELECT p.*, u.name as creatorName 
    FROM projects p 
    JOIN users u ON p.creatorId = u.id 
    WHERE p.status = 'active'
    ORDER BY p.createdAt DESC
  `, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching projects' });
    }
    res.json(rows);
  });
});

app.get('/api/projects/:id', (req, res) => {
  db.get(`
    SELECT p.*, u.name as creatorName 
    FROM projects p 
    JOIN users u ON p.creatorId = u.id 
    WHERE p.id = ?
  `, [req.params.id], (err, row) => {
    if (err || !row) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(row);
  });
});

app.post('/api/projects', authenticateToken, (req, res) => {
  const { title, description, goalAmount, deadline, walletAddress } = req.body;
  const creatorId = req.user.id;

  db.run(
    `INSERT INTO projects (title, description, goalAmount, deadline, walletAddress, creatorId) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, description, goalAmount, deadline, walletAddress, creatorId],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error creating project' });
      }
      res.json({ id: this.lastID, message: 'Project created successfully' });
    }
  );
});

app.get('/api/projects/user', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM projects WHERE creatorId = ? ORDER BY createdAt DESC',
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Error fetching projects' });
      }
      res.json(rows);
    }
  );
});

// Donation Routes
app.post('/api/donations', authenticateToken, (req, res) => {
  const { projectId, amount, txHash } = req.body;
  const donorId = req.user.id;

  db.run('BEGIN TRANSACTION');

  db.run(
    'INSERT INTO donations (projectId, donorId, amount, txHash) VALUES (?, ?, ?, ?)',
    [projectId, donorId, amount, txHash],
    function(err) {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ message: 'Error creating donation' });
      }

      db.run(
        'UPDATE projects SET currentAmount = currentAmount + ? WHERE id = ?',
        [amount, projectId],
        (err) => {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ message: 'Error updating project' });
          }
          db.run('COMMIT');
          res.json({ message: 'Donation successful', id: this.lastID });
        }
      );
    }
  );
});

app.get('/api/donations/project/:projectId', (req, res) => {
  db.all(`
    SELECT d.*, u.name as donorName 
    FROM donations d 
    JOIN users u ON d.donorId = u.id 
    WHERE d.projectId = ? 
    ORDER BY d.createdAt DESC
  `, [req.params.projectId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching donations' });
    }
    res.json(rows);
  });
});

// Refund Route
app.post('/api/projects/:id/refund', authenticateToken, (req, res) => {
  const projectId = req.params.id;

  db.get('SELECT * FROM projects WHERE id = ?', [projectId], (err, project) => {
    if (err || !project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const now = new Date();
    const deadline = new Date(project.deadline);
    
    if (now < deadline || project.currentAmount >= project.goalAmount) {
      return res.status(400).json({ message: 'Project cannot be refunded' });
    }

    db.run(
      'UPDATE projects SET status = ? WHERE id = ?',
      ['refunded', projectId],
      (err) => {
        if (err) {
          return res.status(500).json({ message: 'Error processing refund' });
        }
        res.json({ message: 'Refund processed successfully' });
      }
    );
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

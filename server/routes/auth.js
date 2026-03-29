import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../database/index.js';
import { generateToken } from '../middleware/auth.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, organizationName, fullName } = req.body;

    // Check if user exists
    if (db.getUserByEmail(email)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create organization
    const orgId = uuidv4();
    db.organizations.push({
      id: orgId,
      name: organizationName,
      createdAt: new Date().toISOString(),
    });

    // Create user
    const user = db.createUser({
      email,
      password: hashedPassword,
      fullName,
      organizationId: orgId,
      role: 'admin',
    });

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        organizationId: user.organizationId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error); res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        organizationId: user.organizationId,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error); res.status(500).json({ error: 'Login failed' });
  }
});

export default router;

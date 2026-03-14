const express = require('express');
const router = express.Router();
const db = require('../db');

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

    db.get("SELECT * FROM users WHERE email = ? AND password = ?", [email, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: 'Invalid credentials' });
        
        // Check if user account is deactivated
        if (row.active === 0) {
            return res.status(403).json({ error: 'Your account has been disabled. Please contact the administrator.' });
        }

        // For demo purposes, simply return the user object (excluding password)
        const user = { id: row.id, name: row.name, email: row.email, role: row.role, department: row.department };
        res.json({ message: 'Login successful', user });
    });
});

// Register minimal
router.post('/register', (req, res) => {
    const { name, email, password } = req.body;
    db.run("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'User')", [name, email, password], function (err) {
        if (err) return res.status(400).json({ error: 'Email already exists' });
        res.json({ id: this.lastID, name, email, role: 'User' });
    });
});

module.exports = router;

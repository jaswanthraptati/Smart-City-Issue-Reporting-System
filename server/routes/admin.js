const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all complaints
router.get('/complaints', (req, res) => {
    db.all(`
    SELECT c.*, u.name as user_name, a.worker_id, w.name as worker_name
    FROM complaints c
    LEFT JOIN users u ON c.user_id = u.id
    LEFT JOIN assignments a ON c.id = a.complaint_id
    LEFT JOIN users w ON w.id = a.worker_id
    ORDER BY c.created_at DESC
  `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Assign worker to complaint
router.post('/assign', (req, res) => {
    const { complaint_id, worker_id } = req.body;

    // First, mark as assigned/in-progress
    db.run("INSERT INTO assignments (complaint_id, worker_id) VALUES (?, ?)", [complaint_id, worker_id], function (err) {
        if (err) return res.status(500).json({ error: err.message });

        db.run("UPDATE complaints SET status = 'In Progress' WHERE id = ?", [complaint_id], (updateErr) => {
            if (updateErr) return res.status(500).json({ error: updateErr.message });

            // Look up user_id of complaint to send notification
            db.get("SELECT user_id, complaint_id as cmp_code FROM complaints WHERE id = ?", [complaint_id], (err, row) => {
                if (row) {
                    db.run("INSERT INTO notifications (user_id, message) VALUES (?, ?)",
                        [row.user_id, `Your complaint ${row.cmp_code} is now In Progress.`]);
                }
            });
            res.json({ message: 'Worker assigned successfully' });
        });
    });
});

// Get Workers
router.get('/workers', (req, res) => {
    db.all("SELECT id, name, email, department FROM users WHERE role = 'Worker'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Manage Worker (Add)
router.post('/workers', (req, res) => {
    const { name, email, password, department } = req.body;
    db.run("INSERT INTO users (name, email, password, role, department, active) VALUES (?, ?, ?, 'Worker', ?, 1)",
        [name, email, password, department], function (err) {
            if (err) return res.status(400).json({ error: 'Email exists or invalid' });
            res.json({ id: this.lastID, name, email, department });
        });
});

// Remove Worker (Soft Delete)
router.delete('/workers/:id', (req, res) => {
    const workerId = req.params.id;
    // 1. Mark worker as inactive
    db.run("UPDATE users SET active = 0 WHERE id = ? AND role = 'Worker'", [workerId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Worker not found' });
        
        // 2. Unassign their active tasks and set them back to pending
        // Get all complaints currently in progress for this worker to return them to the admin pool
        db.all("SELECT complaint_id FROM assignments WHERE worker_id = ?", [workerId], (err, rows) => {
            if (err) return; // Silent fail unassigns, we still deactivate them which is main priority
            
            rows.forEach(row => {
               // Verify it isn't resolved and return it to 'Pending'
               db.run("UPDATE complaints SET status = 'Pending' WHERE id = ? AND status != 'Resolved'", [row.complaint_id]);
               // Drop assignment
               db.run("DELETE FROM assignments WHERE complaint_id = ? AND worker_id = ?", [row.complaint_id, workerId]);
            });
            res.json({ message: 'Worker removed successfully and tasks unassigned' });
        });
    });
});

// Worker Dashboard & Performance
router.get('/worker-performance', (req, res) => {
    db.all(`
    SELECT w.id, w.name, w.department, 
      COUNT(a.id) as assigned,
      SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) as resolved
    FROM users w
    LEFT JOIN assignments a ON w.id = a.worker_id
    LEFT JOIN complaints c ON a.complaint_id = c.id
    WHERE w.role = 'Worker'
    GROUP BY w.id
  `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Analytical Stats
router.get('/stats', (req, res) => {
    const stats = {};
    db.all("SELECT status, COUNT(*) as count FROM complaints GROUP BY status", [], (err, statusRows) => {
        stats.status = statusRows;
        db.all("SELECT category, COUNT(*) as count FROM complaints GROUP BY category", [], (err, catRows) => {
            stats.category = catRows;
            db.get(`
        SELECT COUNT(*) as total,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending
        FROM complaints
      `, [], (err, summary) => {
                stats.summary = summary;
                res.json(stats);
            });
        });
    });
});

module.exports = router;

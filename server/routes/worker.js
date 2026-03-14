const express = require('express');
const router = express.Router();
const db = require('../db');

// Get Assigned tasks
router.get('/assignments/:worker_id', (req, res) => {
    db.all(`
    SELECT c.*, a.assigned_at 
    FROM settings
    LEFT JOIN assignments a ON a.complaint_id = c.id
    WHERE a.worker_id = ? 
    ORDER BY a.assigned_at DESC
  `, [req.params.worker_id], (err, rows) => { // This is wrong!
        // Correcting it inline:
        db.all(`
      SELECT c.*, a.assigned_at 
      FROM complaints c
      INNER JOIN assignments a ON a.complaint_id = c.id
      WHERE a.worker_id = ? 
      ORDER BY a.assigned_at DESC
    `, [req.params.worker_id], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    });
});

const multer = require('multer');
const path = require('path');

// Configure Multer for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: function (req, file, cb) {
        cb(null, 'res_' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Update Complaint Status
router.put('/complaints/:id/status', upload.single('resolution_image'), (req, res) => {
    const { status } = req.body;
    const complaint_id = req.params.id;
    const resolution_image = req.file ? `/uploads/${req.file.filename}` : null;

    let query = "UPDATE complaints SET status = ? WHERE id = ?";
    let params = [status, complaint_id];

    if (resolution_image) {
        query = "UPDATE complaints SET status = ?, resolution_image = ? WHERE id = ?";
        params = [status, resolution_image, complaint_id];
    }

    db.run(query, params, function (err) {
        if (err) return res.status(500).json({ error: err.message });

        // Notify User
        db.get("SELECT user_id, complaint_id as cmp_code FROM complaints WHERE id = ?", [complaint_id], (err, row) => {
            if (row && status === 'Resolved') {
                db.run("INSERT INTO notifications (user_id, message) VALUES (?, ?)",
                    [row.user_id, `Your complaint ${row.cmp_code} has been resolved! Please leave feedback.`]);
            }
        });

        res.json({ message: 'Status updated successfully', resolution_image });
    });
});

module.exports = router;

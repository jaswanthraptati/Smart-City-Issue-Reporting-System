const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');

// Configure Multer for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Create Complaint (Handles multipart form-data)
router.post('/', upload.single('image'), (req, res) => {
    const { user_id, category, description, location, priority, latitude, longitude } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const lat = latitude ? parseFloat(latitude) : null;
    const lng = longitude ? parseFloat(longitude) : null;

    db.get("SELECT COUNT(*) as count FROM complaints", [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        const count = row.count + 1;
        const complaint_id = `CMP${count.toString().padStart(3, '0')}`; // e.g., CMP001

        db.run(
            `INSERT INTO complaints (complaint_id, user_id, category, description, location, latitude, longitude, image_url, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [complaint_id, user_id, category, description, location, lat, lng, image_url, priority || 'Medium'],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });

                // Ensure Admin sees this logic via dashboard (no notification needed yet unless specified)
                res.json({ id: this.lastID, complaint_id, message: 'Complaint submitted successfully' });
            }
        );
    });
});

// Get user complaints
router.get('/user/:user_id', (req, res) => {
    db.all("SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC", [req.params.user_id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Submit Feedback
router.post('/:complaint_id/feedback', (req, res) => {
    const { user_id, rating, comments } = req.body;
    const { complaint_id } = req.params;

    db.run("INSERT INTO feedback (complaint_id, user_id, rating, comments) VALUES (?, ?, ?, ?)",
        [complaint_id, user_id, rating, comments], function (err) {
            if (err) return res.status(400).json({ error: 'Feedback already submitted or invalid' });
            res.json({ message: 'Feedback added successfully' });
        });
});

module.exports = router;

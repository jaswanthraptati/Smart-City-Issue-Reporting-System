const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database " + err.message);
  } else {
    db.run('PRAGMA foreign_keys = ON;', (err) => {
      if(err) console.error("Pragma error", err);
    });

    db.serialize(() => {
      // Users Table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'User', -- 'Admin', 'Worker', 'User'
        department TEXT,
        active INTEGER DEFAULT 1 -- 1 for active, 0 for removed
      )`, (err) => {
        if (!err) {
          // Add active column for existing databases
          db.run('ALTER TABLE users ADD COLUMN active INTEGER DEFAULT 1', (alterErr) => {
            // Wait for alter to finish (or fail if column exists) before inserting
            try {
              const stmt = db.prepare("INSERT OR IGNORE INTO users (name, email, password, role, department) VALUES (?, ?, ?, ?, ?)");
              stmt.run("System Admin", "admin@civicconnect.com", "password", "Admin", null);
              stmt.run("City Worker 1", "worker@civicconnect.com", "password", "Worker", "General");
              stmt.run("Citizen John", "user@civicconnect.com", "password", "User", null);
              stmt.finalize();
            } catch (e) {
              console.error("Error inserting demo accounts", e);
            }
          });
        }
      });

      // Complaints Table
      db.run(`CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id TEXT UNIQUE, -- e.g. CMP001
        user_id INTEGER,
        category TEXT,
        description TEXT,
        location TEXT,
        latitude REAL,
        longitude REAL,
        image_url TEXT,
        resolution_image TEXT,
        priority TEXT DEFAULT 'Medium', -- Low, Medium, High, Emergency
        status TEXT DEFAULT 'Pending', -- Pending, In Progress, Resolved
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`, () => {
        // Add columns for existing databases
        db.run('ALTER TABLE complaints ADD COLUMN latitude REAL', () => {});
        db.run('ALTER TABLE complaints ADD COLUMN longitude REAL', () => {});
        db.run('ALTER TABLE complaints ADD COLUMN resolution_image TEXT', () => {});
      });

      // Assignments Table
      db.run(`CREATE TABLE IF NOT EXISTS assignments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER,
        worker_id INTEGER,
        assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (complaint_id) REFERENCES complaints(id),
        FOREIGN KEY (worker_id) REFERENCES users(id)
      )`);

      // Feedback Table
      db.run(`CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER UNIQUE,
        user_id INTEGER,
        rating INTEGER, -- 1 to 5
        comments TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (complaint_id) REFERENCES complaints(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);

      // Notifications Table
      db.run(`CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        message TEXT,
        is_read INTEGER DEFAULT 0, -- 0 for unread, 1 for read
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
    });
  }
});

module.exports = db;

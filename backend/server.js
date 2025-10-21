// backend/server.js
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// DB connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'elearning_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Helper: query promise
const db = pool.promise();

/**
 * Routes:
 * GET /courses                 -> list (with optional ?q=search)
 * GET /courses/:id             -> single
 * POST /courses                -> create
 * PUT /courses/:id             -> update
 * DELETE /courses/:id          -> delete
 */

// List courses (optional search q, optional page & limit)
app.get('/courses', async (req, res) => {
  try {
    const q = req.query.q ? `%${req.query.q}%` : '%';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      `SELECT * FROM courses
       WHERE title LIKE ? OR instructor LIKE ? OR category LIKE ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [q, q, q, limit, offset]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Get single course
app.get('/courses/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Create course
app.post('/courses', async (req, res) => {
  try {
    const { title, instructor, category, duration_weeks, students_count = 0, description } = req.body;
    const [result] = await db.query(
      `INSERT INTO courses (title, instructor, category, duration_weeks, students_count, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, instructor, category, duration_weeks, students_count, description]
    );
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Update course
app.put('/courses/:id', async (req, res) => {
  try {
    const { title, instructor, category, duration_weeks, students_count, description } = req.body;
    await db.query(
      `UPDATE courses SET title=?, instructor=?, category=?, duration_weeks=?, students_count=?, description=? WHERE id=?`,
      [title, instructor, category, duration_weeks, students_count, description, req.params.id]
    );
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete course
app.delete('/courses/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Backend listening on http://localhost:${port}`));

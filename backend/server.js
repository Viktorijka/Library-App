require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const authenticateToken = require('./auth.middleware');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const secret = process.env.JWT_SECRET || 'supersecret';

const handleDbError = (e, res) => {
    console.error("DB Error:", e.code, e.message);

    // Порушення унікальності (UNIQUE)
    if (e.code === '23505') {
        if (e.message.includes('email')) return res.status(400).json({ message: "This Email is already registered." });
        if (e.message.includes('authors_unique_name')) return res.status(400).json({ message: "An author with this name already exists in your list." });
        if (e.message.includes('unique_book_per_author')) return res.status(400).json({ message: "You already have this book by this author." });
    }

    // Порушення перевірки (CHECK constraint)
    if (e.code === '23514') {
        if (e.message.includes('check_email_gmail')) return res.status(400).json({ message: "Please use @gmail.com emails only." });
        if (e.message.includes('check_pages_min')) return res.status(400).json({ message: "The book must have at least 20 pages." });
        if (e.message.includes('check_book_year_range')) return res.status(400).json({ message: "Incorrect publication year." });
    }

    // Помилка за замовчуванням
    res.status(500).json({ message: "Internal server error." });
};

// --- Ендпоінти логіну та реєстрації ---
app.post('/api/register', async (req, res) => {
    const { email, password, full_name } = req.body;
    const hashedPw = await bcrypt.hash(password, 10);
    try {
        const result = await pool.query(
            'INSERT INTO users (email, password, full_name) VALUES ($1, $2, $3) RETURNING id, email, full_name',
            [email, hashedPw, full_name]
        );
        const token = jwt.sign({ id: result.rows[0].id }, secret);
        res.json({ user: result.rows[0], token });
    } catch (e) {
        handleDbError(e, res);
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length > 0) {
            const user = result.rows[0];
            const valid = await bcrypt.compare(password, user.password);
            if (valid) {
                const token = jwt.sign({ id: user.id }, secret);
                delete user.password;
                res.json({ user, token });
            } else res.status(401).json({ message: "Невірний пароль" });
        } else res.status(404).json({ message: "Користувача не знайдено" });
    } catch (e) {
        handleDbError(e, res);
    }
});

// --- Книги ---
app.get('/api/books', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT b.*, a.name as author_name 
            FROM books b 
            LEFT JOIN authors a ON b.author_id = a.id 
            WHERE b.user_id = $1
            ORDER BY b.id DESC
        `;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
    } catch (e) {
        handleDbError(e, res);
    }
});

app.post('/api/books', authenticateToken, async (req, res) => {
    const { title, author_id, status, pages, year } = req.body;

    // Перевірка на пусті поля
    if (!title || !author_id) {
        return res.status(400).json({ message: "Назва та автор обов'язкові" });
    }

    try {
        const userId = req.user.id;
        const result = await pool.query(
            'INSERT INTO books (title, author_id, status, pages, year, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [title, author_id, status, parseInt(pages), year, userId]
        );
        res.json(result.rows[0]);
    } catch (e) {
        handleDbError(e, res);
    }
});

app.put('/api/books/:id', authenticateToken, async (req, res) => {
    try {
        const { title, author_id, status, pages, year } = req.body;
        const userId = req.user.id;
        const result = await pool.query(
            'UPDATE books SET title=$1, author_id=$2, status=$3, pages=$4, year=$5 WHERE id=$6 AND user_id=$7',
            [title, author_id, status, parseInt(pages), year, req.params.id, userId]
        );
        if (result.rowCount === 0) return res.status(404).json({ message: "Книгу не знайдено" });
        res.json({ success: true });
    } catch (e) {
        handleDbError(e, res);
    }
});

app.delete('/api/books/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        await pool.query('DELETE FROM books WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
        res.json({ success: true });
    } catch (e) {
        handleDbError(e, res);
    }
});

// --- Автори ---
app.get('/api/authors', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT a.id, a.name, a.year, a.country, COUNT(b.id) as book_count
            FROM authors a
            LEFT JOIN books b ON a.id = b.author_id
            WHERE a.user_id = $1
            GROUP BY a.id, a.name, a.year, a.country
            ORDER BY a.name ASC
        `;
        const result = await pool.query(query, [userId]);
        res.json(result.rows);
        console.log("Знайдено авторів у БД:", result.rows.length);
    } catch (e) {
        handleDbError(e, res);
    }
});

app.post('/api/authors', authenticateToken, async (req, res) => {
    try {
        const { name, year, country } = req.body;
        const userId = req.user.id;
        const result = await pool.query(
            'INSERT INTO authors (name, year, country, user_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, year ? parseInt(year) : null, country || 'Україна', userId]
        );
        res.json(result.rows[0]);
    } catch (e) {
        handleDbError(e, res);
    }
});

app.delete('/api/authors/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        await pool.query('DELETE FROM authors WHERE id = $1 AND user_id = $2', [req.params.id, userId]);
        res.json({ success: true });
    } catch (e) {
        handleDbError(e, res);
    }
});

// --- Профіль ---
app.put('/api/profile/:id', authenticateToken, async (req, res) => {
    const { full_name, bio, email } = req.body;
    const { id } = req.params;

    if (!email || !email.endsWith('@gmail.com')) {
        return res.status(400).json({ message: "Пошта повинна бути в домені @gmail.com" });
    }

    try {
        const result = await pool.query(
            'UPDATE users SET full_name=$1, bio=$2, email=$3 WHERE id=$4',
            [full_name, bio, email, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Користувача не знайдено" });
        }

        res.json({ success: true });
    } catch (e) {
        handleDbError(e, res);
    }
});

app.listen(3000, () => console.log('Backend running on port 3000'));
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS authors;
DROP TABLE IF EXISTS users;

-- Створення таблиці користувачів
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    bio TEXT,
    CONSTRAINT check_email_gmail CHECK (email ~* '^[A-Za-z0-9._%+-]+@gmail\.com$'),
    CONSTRAINT check_full_name_not_empty CHECK (length(trim(full_name)) >= 2)
);

-- Створення таблиці авторів 
CREATE TABLE authors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    year INTEGER,
    country VARCHAR(255) DEFAULT 'Ukraine',
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, 
    CONSTRAINT check_author_year_limit CHECK (year <= EXTRACT(YEAR FROM CURRENT_DATE)),
    CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0)
);
-- Унікальність імені тільки для конкретного користувача
CREATE UNIQUE INDEX idx_authors_user_unique ON authors (LOWER(trim(name)), user_id);

-- Створення таблиці книг 
CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author_id INTEGER NOT NULL REFERENCES authors(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, 
    pages INTEGER NOT NULL DEFAULT 20,
    status VARCHAR(50) CHECK (status IN ('New', 'Reading', 'Completed')) DEFAULT 'New',
    year INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_pages_min CHECK (pages >= 20),
    CONSTRAINT unique_book_per_author_user UNIQUE (title, author_id, user_id),
    CONSTRAINT check_book_year_range CHECK (year >= 1450 AND year <= EXTRACT(YEAR FROM CURRENT_DATE) + 1),
    CONSTRAINT title_not_empty CHECK (length(trim(title)) > 0)
);

-- --- Тестові дані ---
-- Додавання користувачів (Для обох пароль: 123456)
INSERT INTO users (email, password, full_name, bio) VALUES 
('sydorenko@gmail.com', '$2b$10$9hsc76VS7AsRBJkYQPedC.RvMXl4tLqBbN5tWmqbxEiuZR85wUAbO', 'Natalie Sydorenko', 'Lover of classics and detective stories.'),
('petrenko@gmail.com', '$2b$10$9hsc76VS7AsRBJkYQPedC.RvMXl4tLqBbN5tWmqbxEiuZR85wUAbO', 'John Petrenko', 'Interested in psychology and modern prose.');

-- --- Автори для Сидоренко (10 авторів) ---
INSERT INTO authors (name, year, country, user_id) 
SELECT m.name, m.year, m.country, u.id FROM (VALUES 
('Taras Shevchenko', 1814, 'Ukraine'), ('Ivan Franko', 1856, 'Ukraine'), 
('Lesya Ukrainka', 1871, 'Ukraine'), ('Agatha Christie', 1890, 'United Kingdom'),
('Arthur Conan Doyle', 1859, 'United Kingdom'), ('Erich Maria Remarque', 1898, 'Germany'),
('George Orwell', 1903, 'United Kingdom'), ('Stephen King', 1947, 'USA'),
('J.K. Rowling', 1965, 'United Kingdom'), ('Nikolai Gogol', 1809, 'Ukraine')
) AS m(name, year, country) CROSS JOIN users u WHERE u.email = 'sydorenko@gmail.com';

-- --- Автори для Петренко (10 авторів) ---
INSERT INTO authors (name, year, country, user_id) 
SELECT m.name, m.year, m.country, u.id FROM (VALUES 
('Mark Manson', 1984, 'USA'), ('Yuval Noah Harari', 1976, 'Israel'),
('Lina Kostenko', 1930, 'Ukraine'), ('Serhiy Zhadan', 1974, 'Ukraine'),
('Fredrik Backman', 1981, 'Sweden'), ('Haruki Murakami', 1949, 'Japan'),
('Daniel Kahneman', 1934, 'USA'), ('Maye Musk', 1948, 'Canada'),
('George R.R. Martin', 1948, 'USA'), ('Oksana Zabuzhko', 1960, 'Ukraine')
) AS m(name, year, country) CROSS JOIN users u WHERE u.email = 'petrenko@gmail.com';

-- --- Книги для Сидоренко (20 книг) ---
INSERT INTO books (title, author_id, user_id, status, pages, year)
SELECT m.title, a.id, u.id, m.status, m.pages, m.year
FROM (VALUES 
('Kobzar', 'Taras Shevchenko', 'Completed', 400, 1840), ('Haidamaky', 'Taras Shevchenko', 'Completed', 150, 1841),
('Zakhar Berkut', 'Ivan Franko', 'Completed', 320, 1883), ('Stolen Happiness', 'Ivan Franko', 'New', 120, 1893),
('The Forest Song', 'Lesya Ukrainka', 'Reading', 160, 1911), ('The Stone Host', 'Lesya Ukrainka', 'New', 140, 1912),
('Murder on the Orient Express', 'Agatha Christie', 'Completed', 256, 1934), ('And Then There Were None', 'Agatha Christie', 'Completed', 220, 1939),
('A Study in Scarlet', 'Arthur Conan Doyle', 'Completed', 180, 1887), ('The Hound of the Baskervilles', 'Arthur Conan Doyle', 'New', 240, 1902),
('Three Comrades', 'Erich Maria Remarque', 'Completed', 480, 1936), ('All Quiet on the Western Front', 'Erich Maria Remarque', 'Completed', 280, 1929),
('1984', 'George Orwell', 'Completed', 328, 1949), ('Animal Farm', 'George Orwell', 'Completed', 120, 1945),
('The Shining', 'Stephen King', 'New', 447, 1977), ('Misery', 'Stephen King', 'Reading', 420, 1987),
('Harry Potter and the Philosopher''s Stone', 'J.K. Rowling', 'Completed', 320, 1997), ('Harry Potter and the Chamber of Secrets', 'J.K. Rowling', 'Completed', 340, 1998),
('Dead Souls', 'Nikolai Gogol', 'New', 350, 1842), ('Evenings on a Farm Near Dikanka', 'Nikolai Gogol', 'Completed', 280, 1831)
) AS m(title, author_name, status, pages, year)
JOIN users u ON u.email = 'sydorenko@gmail.com'
JOIN authors a ON a.name = m.author_name AND a.user_id = u.id;

-- --- Книги для Петренко (20 книг) ---
INSERT INTO books (title, author_id, user_id, status, pages, year)
SELECT m.title, a.id, u.id, m.status, m.pages, m.year
FROM (VALUES 
('The Subtle Art of Not Giving a F*ck', 'Mark Manson', 'Completed', 250, 2016), ('Everything Is F*cked', 'Mark Manson', 'New', 320, 2019),
('Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'Completed', 512, 2011), ('Homo Deus', 'Yuval Noah Harari', 'Reading', 460, 2015),
('Marusia Churai', 'Lina Kostenko', 'Completed', 190, 1979), ('Notes of a Ukrainian Madman', 'Lina Kostenko', 'Completed', 416, 2010),
('The Orphanage', 'Serhiy Zhadan', 'Completed', 330, 2017), ('Voroshilovgrad', 'Serhiy Zhadan', 'New', 440, 2010),
('A Man Called Ove', 'Fredrik Backman', 'Completed', 350, 2012), ('Anxious People', 'Fredrik Backman', 'Reading', 400, 2019),
('Norwegian Wood', 'Haruki Murakami', 'Completed', 380, 1987), ('Kafka on the Shore', 'Haruki Murakami', 'New', 500, 2002),
('Thinking, Fast and Slow', 'Daniel Kahneman', 'Completed', 600, 2011), ('A Woman Makes a Plan', 'Maye Musk', 'Completed', 240, 2019),
('A Game of Thrones', 'George R.R. Martin', 'Reading', 800, 1996), ('A Clash of Kings', 'George R.R. Martin', 'New', 850, 1998),
('Fieldwork in Ukrainian Sex', 'Oksana Zabuzhko', 'Completed', 180, 1996), ('The Museum of Abandoned Secrets', 'Oksana Zabuzhko', 'New', 800, 2009),
('Mesopotamia', 'Serhiy Zhadan', 'Completed', 360, 2014), ('A Storm of Swords', 'George R.R. Martin', 'New', 900, 2000)
) AS m(title, author_name, status, pages, year)
JOIN users u ON u.email = 'petrenko@gmail.com'
JOIN authors a ON a.name = m.author_name AND a.user_id = u.id;
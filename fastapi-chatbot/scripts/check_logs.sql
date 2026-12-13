-- SQLite checks for chatbot tables
SELECT name FROM sqlite_master WHERE type='table';
SELECT COUNT(*) AS users FROM users;
SELECT COUNT(*) AS chats FROM chats;
SELECT COUNT(*) AS sessions FROM sessions;

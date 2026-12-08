# Notes API

A REST API for managing personal notes, built with Node.js, Express and PostgreSQL. Users register and log in, then create, read, update and delete their own notes. Access is protected with JWT authentication and role-based access control.

## Tech Stack

- Node.js and Express (REST API)
- PostgreSQL (relational database, accessed with the `pg` library)
- JWT (`jsonwebtoken`) for authentication
- bcrypt (`bcryptjs`) for password hashing
- dotenv for configuration

## Features

- User registration and login with hashed passwords
- JWT-based authentication with a 1-hour token lifetime
- Role-based access control (`user` and `admin`)
- Full CRUD for notes, where each user can only access their own notes
- Input validation and consistent HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 500)
- Centralised error handling

## Setup

1. Clone the repository and install dependencies:
   ```
   git clone https://github.com/sneharoshan/notes-api.git
   cd notes-api
   npm install
   ```
2. Create a PostgreSQL database named `notesdb` and run:
   ```sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     email VARCHAR(255) UNIQUE NOT NULL,
     password_hash TEXT NOT NULL,
     role VARCHAR(20) NOT NULL DEFAULT 'user',
     created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE notes (
     id SERIAL PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     title VARCHAR(200) NOT NULL,
     content TEXT,
     created_at TIMESTAMP DEFAULT NOW()
   );
   ```
3. Copy `.env.example` to `.env` and fill in your database password and a JWT secret.
4. Start the server:
   ```
   npm run dev
   ```
   The API runs on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/notes` | Yes | List your notes |
| POST | `/api/notes` | Yes | Create a note |
| GET | `/api/notes/:id` | Yes | Get one of your notes |
| PUT | `/api/notes/:id` | Yes | Update one of your notes |
| DELETE | `/api/notes/:id` | Yes | Delete one of your notes |
| GET | `/api/admin/users` | Admin | List all users |

Send the token in the `Authorization` header as `Bearer <token>`.

## Example

```
POST /api/auth/register
{ "email": "user@example.com", "password": "secret123" }

POST /api/auth/login
{ "email": "user@example.com", "password": "secret123" }
-> { "token": "<jwt>" }

POST /api/notes   (Authorization: Bearer <jwt>)
{ "title": "First note", "content": "Hello" }
```
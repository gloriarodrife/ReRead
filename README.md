# ReRead
Web application for buying and selling secondhand college textbooks.

## Overview

ReRead is a web-based platform designed to help college students list, browse, and exchange used textbooks in a simple and organized way.

## Database Setup (Local Development)

1. Copy `api/.env.example` to `api/.env` and fill in your database credentials.
2. To connect to the Tophat database from your local machine, open an SSH tunnel first:

```bash
ssh -N -L 13306:127.0.0.1:3306 username@tophat.sunywcc.edu
```

Keep this tunnel running in the background while developing locally (with `DB_HOST=127.0.0.1` and `DB_PORT=13306` in `api/.env`).

## Running Locally

1. **Start the PHP API** from the project root (not inside `api/`):

```bash
php api/env.php && php -S localhost:8000
```

2. **Start the React frontend** in a separate terminal:

```bash
cd client
npm install
npm run dev
```

Vite will proxy `/api/*` requests to `http://localhost:8000`.

## Authors

- [Jose Lopez](https://github.com/astirlink)
- [Gloria Rodriguez Fernandez](https://github.com/gloriarodrife)

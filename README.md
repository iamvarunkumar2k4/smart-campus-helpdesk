# Accounts and Users CRUD API

Node.js API using Express 5 and Mongoose 8. Backend code and its Node.js project files are in `backend/`. Accounts are top-level resources. Users belong to an account and are addressed through that account.

## Run locally

Requirements: Node.js 20+ and MongoDB.

```sh
cd backend
npm install
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET (at least 32 random bytes), and bootstrap credentials in .env
npm run seed
npm run dev
```

The seed command creates a default account and one login user. Use it only for a fresh database; it creates new records each time. The API listens at `http://localhost:3000`. `GET /health` is a liveness endpoint and does not require a token.

Run the frontend in a second terminal:

```sh
cd frontend
npm install
npm run dev
```

The frontend connects directly to the backend on port 3000. CORS allows the Vite origins on ports 5173 and 5174 at `localhost` and `127.0.0.1`; set `FRONTEND_ORIGIN` in `.env` to add any other frontend origins. Sign in with the `BOOTSTRAP_EMAIL` and `BOOTSTRAP_PASSWORD` values from `.env`; the role is determined by the account, not selected in the form. Students and faculty can raise issues. Admins assign them to staff, who accept, reject, and resolve assigned issues. Admins manage buildings, categories, and devices from the Campus Setup page.

Admins can add staff, student, and faculty accounts from User Management by providing a name, email, password, and role; staff accounts become available for complaint assignment.

Live issue updates use Socket.IO. The client sends its JWT during the socket handshake; the server verifies the user and joins them to `account:<accountId>`. After an issue change, the server emits a generic `issues:changed` notification without issue details. Clients refresh their role-scoped issue list through the REST API. REST polling remains as a fallback while the socket is disconnected.

If upgrading a database created before issue titles were allowed to repeat, run `npm run migrate:issue-heading-index` once from the `backend/` directory after setting `MONGODB_URI` in `backend/.env`. This removes only the obsolete unique index on issue headings.

To align the sample student and related South Campus records with the sample Admin/Staff account, run `npm run migrate:demo-account` once from the `backend/` directory. Then sign out and sign back in as the student so the new account is reflected in the token.

## Authentication

`POST /api/v1/auth/login` is the only unauthenticated API route. Send JSON:

```json
{"username":"your-bootstrap-email","password":"your-bootstrap-password"}
```

The `username` request field is matched against the user's email. On success, the API returns `userId`, `accountId`, `role`, `token`, and `expiresIn` (5400 seconds). Send the token on subsequent `/api/v1/*` requests:

```http
Authorization: Bearer <accessToken>
```

The authentication middleware verifies the signature, HS256 algorithm, issuer, audience, and expiry, then sets `req.user = { id, accountId }` from the verified claims. Tokens expire after 15 minutes. Generate `JWT_SECRET` with a cryptographically secure random generator, keep it outside source control, and rotate it securely. Passwords are stored as bcrypt hashes, never returned from the API, and constrained to bcrypt's 72-byte input limit.

The middleware authenticates the user and verifies the account claim. Students and faculty can create issues; admins can assign them to staff; staff can update only issues assigned to them. Issue lists are scoped by role, and nested account routes verify account membership. Other endpoints should receive operation-specific authorization before production use. Tokens expire after 90 minutes, and a deleted user may retain access until expiry. Protect login from brute-force attempts and serve the API over TLS in production.

## Routes

All routes below require a Bearer token except login and health.

| Method | Path | Result |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | Validate username/password and issue JWT |
| POST | `/api/v1/auth/password` | Change the signed-in student's or faculty member's password (requires current password) |
| POST | `/api/v1/accounts` | Create account (`name`, optional `description`) |
| GET | `/api/v1/accounts?limit=20` | List accounts (limit capped at 100) |
| GET | `/api/v1/accounts/:accountId` | Read account |
| PATCH | `/api/v1/accounts/:accountId` | Update account fields |
| DELETE | `/api/v1/accounts/:accountId` | Delete account and its users |
| POST | `/api/v1/accounts/:accountId/users` | Create user (`name`, `username`, `email`, `password`, optional `role`) |
| GET | `/api/v1/accounts/:accountId/users?limit=20` | List users belonging to account |
| GET | `/api/v1/accounts/:accountId/users/:userId` | Read user in account scope |
| PATCH | `/api/v1/accounts/:accountId/users/:userId` | Update user in account scope |
| DELETE | `/api/v1/accounts/:accountId/users/:userId` | Delete user in account scope |

Usernames are globally unique and normalized to lowercase, so login is unambiguous across accounts. User emails are unique within an account. Responses use `{ "data": ... }`; lists also include `meta.limit`. Errors use `{ "error": { "code": ..., "message": ... } }`. Deleting an account deletes its users.

## Design and security references

- Express, [Production Best Practices: Security](https://expressjs.com/en/advanced/best-practice-security/): validate untrusted input, use Helmet, reduce fingerprinting, keep dependencies secure, and use TLS.
- OWASP, [JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html): signing key strength and management, token handling, and JWT security tradeoffs.
- OWASP, [API1:2023 Broken Object Level Authorization](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/): enforce authorization for each requested object; authentication alone does not prevent cross-account access.
- Auth0, [node-jsonwebtoken documentation](https://github.com/auth0/node-jsonwebtoken): explicit algorithm verification, standard claims, and expiration.
- bcrypt, [node.bcrypt.js documentation](https://github.com/kelektiv/node.bcrypt.js): use async hash and compare APIs for password storage and verification.
- Mongoose, [Validation](https://mongoosejs.com/docs/validation.html) and [Schemas](https://mongoosejs.com/docs/guide.html): schema validation, timestamps, and indexes."# smart-campus-helpdesk" 

# VV Login — React, Express, and MongoDB Atlas

A simple example project for students. You will build a web page where a user can:

1. **Sign up** (create an account) — the details are saved in **MongoDB Atlas** (a free cloud database)
2. **Log in** with their email and password
3. See a **dashboard** page and **log out**
4. **Delete their account** from the dashboard after confirming their password

**What you'll use:** **React**, **TypeScript**, **Vite**, **Bun**, **Express**, **MongoDB Atlas**, **Mongoose**

> 🟦 **What is TypeScript?** TypeScript is JavaScript with **types**. You write what kind of value something is (`name: string`, `age: number`), and your editor warns you about mistakes *before* you run the code, such as a typo in a field name or a missing value.

> 🥟 **What is Bun?** Bun is a fast JavaScript runtime (like Node.js) that also installs packages (like npm). It **runs TypeScript files directly**, with no extra compile step. It also has handy features built in, such as reading `.env` files and hashing passwords, so we need fewer packages.

---

## 📁 Project structure

```
vv-login/
├── backend/
│   └── src/
│       ├── models/User.ts
│       ├── routes/auth.ts
│       └── server.ts
├── frontend/
│   ├── src/App.tsx     ← React login, signup, and dashboard
│   ├── src/styles.css
│   └── vite.config.ts  ← Proxies /api requests to the backend
├── shared/types.ts    ← Types shared by both apps
├── .env               ← MongoDB connection string (not committed)
└── package.json       ← Bun workspace scripts
```

---

## 🖥️ Local server setup (run it on your PC)

Run the frontend and API as separate development servers. The frontend is at `http://localhost:5173`, and the API runs at `http://localhost:3001`. The data is stored online in MongoDB Atlas.

```
  Your PC                                            Internet
 ┌──────────────────────────────────────────┐      ┌──────────────────┐
 │  Browser  ──▶  http://localhost:5173      │      │                  │
 │                    │ /api                 │      │  MongoDB Atlas   │
 │                    ▼                      │      │  (your database) │
 │  Express API: localhost:3001 ─────────────┼─────▶│                  │
 └──────────────────────────────────────────┘      └──────────────────┘
```

### Setup checklist

Follow the steps below in order. Tick them off as you go:

| ✔ | Step | What you do | Time |
|---|------|-------------|------|
| ☐ | [Step 1](#-step-1--install-the-tools) | Install **Bun** and **VS Code** | 5 min |
| ☐ | [Step 2](#️-step-2--create-a-free-mongodb-atlas-database) | Create a free **MongoDB Atlas** database and user | 10 min |
| ☐ | [Step 3](#-step-3--get-the-project-onto-your-pc) | Get the **vv-login** folder onto your PC | 2 min |
| ☐ | [Step 4](#-step-4--install-the-projects-packages) | Run `bun install` | 1 min |
| ☐ | [Step 5](#-step-5--add-your-connection-string-env-file) | Create the **`.env`** file with your connection string | 3 min |
| ☐ | [Step 6](#️-step-6--start-the-apps) | Start both apps and open **http://localhost:5173** | 1 min |
| ☐ | [Step 7](#-step-7--try-it-out) | Sign up, log in and check your data in Atlas | 3 min |

> ⏱️ **First time:** about 25 minutes. **Every time after that:** open two terminals and start the frontend and backend (Step 6).

---

## ✅ Step 1 — Install the tools

| Tool | Why | Get it |
|------|-----|--------|
| **Bun** | Runs JavaScript and installs packages | https://bun.sh |
| **VS Code** | Code editor | https://code.visualstudio.com |

Install Bun from a terminal:

**macOS / Linux:**

```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows (PowerShell):**

```bash
powershell -c "irm bun.sh/install.ps1 | iex"
```

Close and reopen the terminal, then check it works:

```bash
bun --version
```

It should print a version number (for example `1.2.0` or newer).

---

## ☁️ Step 2 — Create a free MongoDB Atlas database

1. Go to **https://www.mongodb.com/cloud/atlas/register** and create a free account.
2. Click **Create** → choose the **Free (M0)** cluster → pick a region close to you → click **Create Deployment**.
3. **Create a database user** (Atlas asks you right away):
   - Username: e.g. `student`
   - Password: click **Autogenerate** and **copy it somewhere safe**
   - Click **Create Database User**
4. **Allow network access**:
   - Left menu → **Network Access** → **Add IP Address**
   - Click **Allow Access from Anywhere** (`0.0.0.0/0`) → **Confirm**
   - *(Fine for learning. In a real app, only allow your own server's IP.)*
5. **Get your connection string**:
   - Left menu → **Database** (or **Clusters**) → click **Connect** → **Drivers**
   - Copy the string. It looks like:
     ```
     mongodb+srv://student:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```

### 🔐 Forgot your database password?

The database password is **not** your Atlas website login password. It belongs to the **database user** you created in step 3 above. Atlas never shows it again, so if you lost it, set a new one:

1. Go to **https://cloud.mongodb.com** and log in.
2. Left menu → **Security** → **Database Access**.
3. Find your user (e.g. `student`) → click **Edit** → **Edit Password**.
4. Click **Autogenerate Secure Password** → **Copy** (or type your own; letters and numbers only).
5. Click **Update User** and wait about 30 seconds.
6. Put the new password in your `.env` file (Step 5).

> No database user yet? On the same page click **Add New Database User** → **Password** → enter a username and password → role **Read and write to any database** → **Add User**.

---

## 📂 Step 3 — Get the project onto your PC

Get the `vv-login` folder in **one** of these ways:

- **From a ZIP file** (shared by your teacher): unzip it somewhere easy to find, like `Documents/vv-login`.
- **From Git** (if the project is in a Git repository):
  ```bash
  git clone <repository-url> vv-login
  ```

Then open it in VS Code:

1. **File → Open Folder…** → choose the `vv-login` folder.
2. Open the terminal inside VS Code: **View → Terminal** (or press <kbd>Ctrl</kbd> + <kbd>`</kbd>).
3. Check you're in the right folder. You should see `package.json` when you list the files:
   - macOS / Linux: `ls`
   - Windows: `dir`

> 💡 If the folder you received has a `node_modules` folder inside, you can delete it. `bun install` creates a fresh one in the next step.

---

## 📦 Step 4 — Install the project's packages

In the VS Code terminal (inside the `vv-login` folder), run:

```bash
bun install
```

This reads `package.json` and downloads the packages we need:

| Package | Purpose |
|---------|---------|
| `react` and `react-dom` | Build the frontend as React components |
| `vite` | Runs and builds the frontend app |
| `express` | Creates the backend API routes |
| `mongoose` | Connects the backend to MongoDB |

These **dev dependencies** are only used while coding, to check types:

| Package | Purpose |
|---------|---------|
| `typescript` | Gives us the `tsc` type checker |
| `@types/express` | Type information for Express (what `req` and `res` contain) |
| `@types/bun` | Type information for Bun password hashing |

And these come **built into Bun**, so there's nothing extra to install:

| Bun feature | Purpose |
|-------------|---------|
| Runs `.ts` files | No need to compile TypeScript before running |
| `Bun.password` | Scrambles (hashes) passwords so we never store the real password |
| Automatic `.env` loading | Reads secret settings from the `.env` file |

> 💡 Starting a project from scratch? You'd run `bun init`, then `bun add express mongoose`, then `bun add -d typescript @types/express @types/bun`.

---

## 🔑 Step 5 — Add your connection string (`.env` file)

1. Create a file named **`.env`** in the repository root.
2. Paste your Atlas connection string into `MONGODB_URI`:
   - Replace `<db_password>` with your database user's password
   - Add the database name **`vvlogin`** right after `.net/`

```env
MONGODB_URI=mongodb+srv://student:MyPass123@cluster0.abcde.mongodb.net/vvlogin?retryWrites=true&w=majority
API_PORT=3001
```

If the backend reports `queryTxt EREFUSED`, optionally add a comma-separated DNS resolver list, for example `DNS_SERVERS=1.1.1.1`. Leave this unset to use your system's default DNS.

> 💡 The frontend runs at port `5173`; the backend defaults to port `3001` (`API_PORT`).

> ⚠️ **Never share or upload your `.env` file.** It contains your password. `.gitignore` already keeps it out of Git.

---

## ▶️ Step 6 — Start the apps

Run `bun install` once from the repository root. Add your MongoDB connection string to the root `.env` file as described above.

Open two terminals in the repository root. Start the API in the first:

```bash
bun run dev:backend
```

Start the React frontend in the second:

```bash
bun run dev:frontend
```

Open **http://localhost:5173**. Vite forwards `/api` requests to the Express API on port `3001`.

| Command | What it does |
|---------|--------------|
| `bun run dev:backend` | Start the API with watch mode |
| `bun run dev:frontend` | Start the Vite development server |
| `bun run build` | Build the frontend for production |
| `bun run typecheck:backend` | Check backend TypeScript |
| `bun run typecheck:frontend` | Check frontend TypeScript |

---

## 🧪 Step 7 — Try it out

1. Click **Create account**, enter your name, email, department, and password.
2. Sign in with the new account details.
3. Check the dashboard and log out, or confirm your password to delete the account.

**See your data in Atlas:** Atlas → **Database** → **Browse Collections** → `vvlogin` → `users`.
You'll see your user, and the password will look like `$argon2id$v=19$m=65536...` — that's the **hash**, not the real password. 🔒

✅ **Setup complete!** Your React app and API are running separately and saving data to MongoDB Atlas.

---

## 🏫 Tips for classrooms and labs

- **One Atlas cluster for the whole class?** That works. Give each student their own database name in the connection string so their users don't mix:
  `...mongodb.net/vvlogin_ravi?retryWrites=true...`, `...mongodb.net/vvlogin_asha?...`
- **College Wi-Fi blocks MongoDB?** You'll see `timed out` or `ECONNREFUSED`. Try a mobile hotspot, or ask the lab admin to allow outgoing port **27017**.
- **Lab PCs without admin rights?** The Bun installer installs into your user folder, so it usually doesn't need admin rights.
- **Port conflicts?** Change `API_PORT` in `.env` and update the `/api` proxy target in `frontend/vite.config.ts` to match.
- **Never share `.env`** in chat groups or upload it to GitHub. It contains the database password.

---

## 🧠 How it works (the flow)

```
React app (Vite) ── /api requests ──▶ Express API ── Mongoose ──▶ MongoDB Atlas
  localhost:5173      Vite proxy       localhost:3001
```

### Key ideas to understand

- **API route** — a URL the browser sends data to (`/api/signup`, `/api/login`). The server replies with JSON.
- **Schema / Model** — `backend/src/models/User.ts` defines the fields every user has: `name`, `email`, `password`.
- **Password hashing** — `Bun.password.hash()` turns `MyPass123` into a scrambled string. On login, `Bun.password.verify()` checks if the typed password matches the hash. Even if someone sees the database, they can't read the passwords.
- **`unique: true`** on email — two people cannot register with the same email.
- **Same error for wrong email or wrong password** — "Invalid email or password". This way, attackers can't find out which emails are registered.
- **Shared contracts** — `shared/types.ts` keeps API request and response types consistent between the frontend and backend.
- **`.env`** — stores the MongoDB connection string outside source control. The backend loads the root `.env` file when started with its workspace script.

---

## 🛠️ Common problems

| Problem | Fix |
|---------|-----|
| `bun: command not found` | Bun isn't installed, or the terminal was opened before installing. Close and reopen the terminal (see Step 1). |
| `MONGODB_URI is missing` | Create the root `.env` file, check that it is named `.env` (not `.env.txt`), and start the backend from the repository root. |
| `Bun is not defined` / `Unknown file extension ".ts"` | You ran the backend with `node` instead of `bun`. Use `bun run dev:backend`. |
| Red squiggles in VS Code but the app runs fine | Run `bun run typecheck:backend` or `bun run typecheck:frontend` to check the relevant app. |
| VS Code says `Cannot find name 'Bun'` | Run `bun install` so `@types/bun` is installed, then reload VS Code (**Cmd/Ctrl+Shift+P → Reload Window**). |
| Page works but API actions fail | Make sure both `bun run dev:backend` and `bun run dev:frontend` are running; check the browser console (**F12 → Console**). |
| `bad auth : authentication failed` | Wrong username/password in the connection string. Reset the password (see [Forgot your database password?](#-forgot-your-database-password)). |
| `Could not connect ... timed out` / `ECONNREFUSED` | Your IP isn't allowed. Atlas → **Network Access** → add `0.0.0.0/0`. Some college/office Wi-Fi blocks MongoDB — try a mobile hotspot. |
| Password contains `@`, `#`, `/` etc. | These break the URL. Use a password with only letters and numbers, or URL-encode it (`@` → `%40`). |
| `Cannot find module 'express'` | Run `bun install` inside the `vv-login` folder. |
| `EADDRINUSE` | Another process is using the backend port. Change `API_PORT` in `.env` or stop that process. |
| The frontend or API can't be reached | Check that both dev commands are still running in their terminals. |
| `package.json not found` / script not found | Open the repository root in VS Code and run the commands there. |

---

## 🚀 Challenges (try these next!)

1. Add a **"Confirm password"** field to the signup form and check both match.
2. Show the user's **signup date** (`createdAt`) on the dashboard.
3. Add a **phone number** field to the User model and the form. *(Hint: add it to `IUser`, the schema, `SignupBody` and `PublicUser`, then run both workspace type-check commands.)*
4. Use **JWT (JSON Web Tokens)** or **express-session** so the server — not just `localStorage` — knows who is logged in.
5. Add a **"Show password"** 👁️ toggle button.

> ℹ️ **Note for learners:** This project keeps the login state in `localStorage` to stay simple. Real apps use sessions or tokens so the server can protect private pages — that's Challenge 4!

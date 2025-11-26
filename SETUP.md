# Lingo Backend Setup

You are 3 steps away from a fully working AI app!

## 0. Install Node.js (Required)
It looks like you don't have the "Engine" installed yet.
1.  Go to [nodejs.org](https://nodejs.org).
2.  Download the **LTS Version** (Recommended for Most Users).
3.  Install it like any other app.
4.  **Close and reopen your terminal** for it to work.

## 1. Install Dependencies
Open your terminal, navigate to the `server` folder, and run:
```bash
cd server
npm install
```

## 2. Add Your API Key
1.  Open the file `server/.env.example`.
2.  Paste your OpenAI API Key where it says `sk-YOUR_API_KEY_HERE`.
3.  **Rename** the file from `.env.example` to `.env`.

## 3. Run the Server
In the terminal (inside the `server` folder), run:
```bash
npm start
```

You will see: `Lingo Server listening at http://localhost:3000`

---
**That's it!** Now open `index.html` in your browser. The app will automatically try to talk to this server. If the server is off, it will just pretend (simulate) like before.

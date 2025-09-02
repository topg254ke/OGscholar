
# OG Scholar

🚀 **OG Scholar** is a decentralized research tool that transforms research papers into **AI-powered Knowledge Capsule NFTs** stored permanently on the **0G Network**.

## 📌 Features

* 📄 Upload research papers (PDF, DOCX, TXT).
* 🤖 AI-powered summarization & keyword extraction.
* 🪙 Mint **Knowledge Capsule NFTs** on the 0G Network.
* 💾 Permanent decentralized storage (0G Storage).
* 🔗 Secure login with wallet authentication.
* 📊 Personalized dashboard for managing your capsules.

---

## 🛠️ Tech Stack

* **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
* **Backend**: Node.js + Express (API layer)
* **Database**: MongoDB (user data & capsule metadata)
* **Blockchain**: 0G Network (NFT minting + storage)
* **AI**: 0G Compute (for summarization & analysis)

---

## 🚀 Getting Started

### 1️⃣ Clone the repo

```bash
git clone ....git link here
cd og-scholar
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure environment variables

Create a `.env` file in the project root:

```
VITE_API_URL=http://localhost:5000

JWT_SECRET=your_secret_key
WALLET_PROVIDER_URL=https://rpc.0g.network




### 4️⃣ Run the development server

Frontend (React):

```bash
npm run dev
```

Backend (Express):

```bash
npm run server
```

---

## 📂 Project Structure

```
og-scholar/
│── public/              # Static assets
│── src/
│   ├── assets/          # Images (logos, icons)
│   ├── components/      # Reusable UI components
│   ├── hooks/           # Custom hooks (auth, wallet)
│   ├── pages/           # Page-level components (Dashboard, Auth, etc.)
│   ├── lib/             # Utility functions
│   ├── index.css        # Tailwind CSS config
│   └── main.tsx         # App entry point
│── server/              # Express backend
│── .env                 # Environment variables (ignored in git)
│── .gitignore
│── package.json
│── tailwind.config.ts
│── README.md

## 🔒 Security

* Sensitive keys are stored in `.env`
* Authentication is JWT-based
* Wallet login handled securely



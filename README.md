# 🧠 Mira — AI Chat Assistant with Long-Term Memory

Mira is an AI chat assistant that remembers things about you. Unlike a typical chatbot, Mira automatically extracts durable facts, preferences, and rules from your conversations, stores them, and quietly uses them to personalize every future response — no need to repeat yourself.

Built with **Next.js**, **MongoDB**, and **NextAuth**, powered by **Qwen (qwen-max)** for chat and memory extraction.

---

## ✨ Features

- **💬 Persistent chat** — conversations are saved and organized in a sidebar, just like ChatGPT.
- **🧠 Automatic memory extraction** — after every message, an LLM pass scans for new, permanent facts about the user (preferences, technical details, personal info, project rules) and saves them.
- **⚡ Conflict detection** — if a new fact contradicts something already stored (e.g. "I use vanilla CSS" → "I use Tailwind now"), Mira surfaces a dialog letting you choose to update, keep the old memory, or keep both.
- **👤 User profiles** — name and bio are fed into every conversation's system prompt so responses stay personalized.
- **🔐 Authentication** — email/password auth via NextAuth, with hashed passwords (bcrypt).
- **⚙️ Settings dashboard** — manage profile info and (soon) clear chat history or wipe memory.

---

## 🛠 Tech Stack

| Layer          | Technology                          |
|----------------|--------------------------------------|
| Framework      | Next.js (App Router)                 |
| Language       | TypeScript                           |
| Database       | MongoDB + Mongoose                   |
| Auth           | NextAuth.js                          |
| AI Model       | Qwen (`qwen-max`) via DashScope API   |
| UI             | Tailwind CSS + shadcn/ui components   |

---

## 📁 Project Structure

```
app/
  (auth)/          → login & register pages
  (main)/          → chat, settings, memory dashboard
  actions/         → server actions (chat, memory, profile)
  api/auth/        → NextAuth route handlers
components/
  chat/            → chat workspace UI
  memory/          → memory conflict resolution dialog
  layout/          → sidebar
  settings/        → settings page
  ui/              → shared UI primitives (shadcn-style)
lib/
  model/           → Mongoose schemas (User, Chat, Memory)
  connectDB.ts     → cached MongoDB connection helper
types/             → shared TypeScript interfaces
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB connection string
- A Qwen / DashScope API key

### Installation

```bash
git clone https://github.com/UmairAsim180/qwen-chatbot
cd mira
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
QWEN_API_KEY=your_dashscope_api_key
AUTH_SECRET=your_nextauth_secret
```

### Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

---

## 🧩 How the Memory System Works

1. You send a message and get a response from Mira.
2. In the background, a second LLM call (`extractMemory`) compares your message against your existing stored memories.
3. New durable facts are saved to MongoDB with a category (`preference`, `technical`, `personal`, `project_rule`).
4. If a new fact conflicts with an old one, you're prompted to resolve it.
5. On your next message, all active memories + your profile bio are injected into the system prompt — so Mira "remembers" without you repeating context.

---

## 📌 Roadmap

- [ ] Clear chat history / wipe memory actions (UI exists, logic pending)
- [ ] "Keep both" conflict resolution logic
- [ ] Streaming responses
- [ ] Memory search & manual editing

---

## 📄 License

MIT
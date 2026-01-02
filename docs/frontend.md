# 💻 Frontend Documentation (SecureFlowX)

**Application**: Next.js Dashboard
**Location**: `apps/web`
**Status**: Production Ready (Phase 5 + Hardened)

---

## 🏗️ Architecture & Stack

*   **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Authentication**: [NextAuth.js](https://next-auth.js.org/)
*   **State Management**: React Server Components + Client Hooks

### Key Design Principles
1.  **Server-First**: API calls for data fetching happen on the server where possible (e.g., initial list load).
2.  **Client-Interactive**: Execution handling and polling happen on the client (`useClient`).
3.  **Secure by Default**: All sensitive routes are protected by `middleware.ts` (Next.js Middleware) or Server Checks.

---

## 📂 Project Structure

```bash
apps/web/
├── app/
│   ├── api/auth/       # NextAuth Routes
│   ├── workflows/      # Workflow Marketplace Page
│   ├── layout.js       # Root Layout (Navbar, Providers)
│   └── page.js         # Landing Page
├── components/
│   ├── Navbar.js       # Navigation & Auth Status
│   ├── WorkflowCard.js # Individual Workflow UI
│   └── ui/             # Shared Shadcn-like components
├── lib/
│   └── utils.js        # Helper functions
└── middleware.js       # Route protection (Auth)
```

---

## 🌟 Key Features

### 1. Workflow Marketplace
*   **Route**: `/workflows`
*   **Description**: Displays a grid of available workflows.
*   **Data Fetching**: Fetches from `API_URL/api/workflows`.
*   **Interaction**: Shows "Run" button for each card.

### 2. Secure Execution
*   **Action**: Clicking "Run" triggers `POST /api/execute/:id`.
*   **Security**: Attaches the user's JWT (Session Token) automatically via NextAuth.
*   **Feedback**: Displays a toast/modal with the status:
    *   `Pending`: Request sent.
    *   `Running`: Execution started (Execution ID received).
    *   `Completed`: Result received (Polling success).

### 3. Authentication Flow
*   **Provider**: Credentials (Mock/Demo).
*   **Login**: `/api/auth/signin`
*   **Session**: JWT stored in HTTP-only cookie.
*   **Logout**: Clears session.

---

## 🛠️ Integration with Backend

### CORS & Connectivity
The Frontend runs on `:3000` but communicates with the API on `:3001` (or via NGINX on `:8000`).
*   **Dev Mode**: Direct calls to `http://localhost:3001`.
*   **CORS**: API is configured to allow `localhost:3000` with Credentials.

### Error Handling
The UI gracefully handles backend errors:
*   `401 Unauthorized`: Redirects to Login.
*   `403 Forbidden`: Shows "Access Denied" toast (e.g., trying to run someone else's workflow).
*   `429 Too Many Requests`: Shows "Rate Limit Exceeded" warning.

---

## 🚀 Development

### Running Locally
```bash
# From root
npm run dev --workspace=apps/web
```

### Environment Variables
Required in `.env.local`:
```bash
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=super-secret-key-change-in-prod
NEXT_PUBLIC_API_URL=http://localhost:3001
```

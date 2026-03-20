# Expense Tracker — SvelteKit Frontend

Built with **SvelteKit 2** (Svelte 5) + **Tailwind CSS v4** + **Chart.js v4**.  
Connects to the C# ExpenseTrackerAPI backend.

## Setup

```bash
npm install
npm run dev        # → http://localhost:5173
```

## Configuration

Edit `.env`:
```env
PUBLIC_API_URL=https://localhost:5001
```

Change to your deployed API URL for production.

## Structure

```
src/
  app.html                        # Root HTML shell
  app.css                         # Tailwind v4 + tokens
  routes/
    +layout.svelte                # Root layout — CSS import, auth init
    +page.js                      # Redirects → /login
    login/+page.svelte            # Login
    register/+page.svelte         # Register
    dashboard/
      +layout.svelte              # Auth guard + Sidebar
      +page.svelte                # Stats + Chart.js charts + recent list
    expenses/
      +layout.svelte              # Auth guard + Sidebar
      +page.svelte                # Full CRUD table with search/filter/sort
  lib/
    api.js                        # All API calls + auto token refresh
    categories.js                 # Category colours and Tailwind classes
    format.js                     # NGN currency formatter
    stores/auth.js                # Svelte store for token state
    components/
      Sidebar.svelte              # Navigation sidebar
      ExpenseModal.svelte         # Create / edit modal
```

## API Endpoints Used

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/authentication` | Register |
| POST | `/api/authentication/login` | Login → `{ accessToken, refreshToken }` |
| POST | `/api/token/refresh` | Silent token refresh |
| GET | `/api/expenses` | List all expenses |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |

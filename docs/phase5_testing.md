# Phase 5: Frontend & Marketplace - Testing Strategy

## 1. Unit Testing
- **Components**:
  - `WorkflowCard`: Test that clicking the button calls `fetch` with correct ID.
  - `WorkflowCard`: Test that loading state disables button.

## 2. Integration Testing
- **Page Load**:
  - `GET /workflows` fetches from API.
  - Mock API response with 3 items -> Verify 3 Cards Rendered.
- **Execution Flow**:
  - Click Execute -> API returns 200 -> UI Status updates.
  - Click Execute -> API returns 500 -> UI shows "Error".

## 3. Blackbox Testing (E2E)
- **Navigation**: Click "Marketplace" on Home -> URL changes to `/workflows`.
- **Latency**: Verify page load time < 2s (fetching from local API).

## 4. Whitebox Testing
- **Server Components**: Verify `getWorkflows` runs on server (logs in server console, not browser).
- **Client Components**: Verify `WorkflowCard` hydrates and is interactive.

## 5. QA & Manual Verification
- **Browser**: Open Chrome/Edge.
- **Responsiveness**: Resize window to mobile width. Grid should become 1 column.
- **Visuals**: Check Gradient background and Font rendering.

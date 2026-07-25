# Offline-First Order Management App

A professional offline-first order management mobile application built with **React Native (Expo SDK 57)**. Features clean architecture, Zustand state management, robust offline capabilities with a sync queue, and polished UI with dark mode support.

> **Built for [Digital Heroes](https://digitalheroesco.com) Training Task**

---

## 📋 Project Overview

This application allows users to manage customer orders with full offline support. Users can browse orders, view details, and update statuses even without an internet connection. All offline changes are automatically synchronized when connectivity is restored using a **Last Write Wins (LWW)** conflict resolution strategy.

### Key Features

- 📱 **4 Screens** — Orders List, Order Details, Update Status, Settings/Profile
- 🔍 **Search & Filter** — Search orders by name or ID, filter by status (All, Pending, Processing, Delivered, Cancelled)
- 🌐 **Offline-First Architecture** — Full functionality without internet
- 🔄 **Sync Queue** — Queued offline changes sync automatically on reconnection
- ⚖️ **Conflict Resolution** — Last Write Wins (LWW) deduplication strategy
- 💾 **Local Persistence** — AsyncStorage for orders, sync queue, and user preferences
- 🧠 **Zustand State Management** — 2 modular stores (`orderStore`, `appStore`)
- 🌙 **Dark Mode** — Complete dark theme with persisted toggle
- 📡 **Connectivity Detection** — Real-time online/offline banners
- 💀 **Skeleton Loading** — Animated loading placeholders
- ♻️ **Pull to Refresh** — Standard mobile UX pattern
- 🧪 **32 Unit Tests** — Covering sync logic, state management, and API service

---

## 📱 Screens

| # | Screen | Description |
|---|---|---|
| 1 | **Orders List** | Displays all orders with search, status filtering (All/Pending/Processing/Delivered/Cancelled), pull-to-refresh, skeleton loading, and empty/error states. Each order card shows ID, customer name, price, date, and status badge. |
| 2 | **Order Details** | Full order information: order ID with status badge, customer name, phone, address, itemized product list with quantities and prices, total price, and an "Update Status" button. |
| 3 | **Update Status** | Radio-style status selection cards. Displays current status, allows selecting a new status, shows an offline warning when disconnected, and confirms the update with an alert. |
| 4 | **Settings/Profile** | User profile section, dark mode toggle (persisted), app version, about info, logout with confirmation, and footer: "Built for Digital Heroes Training Task". |

---

## 🏗️ Architecture

### Clean Architecture Pattern

```
src/
├── api/           → API layer (Axios HTTP client)
├── components/    → 11 reusable UI components
├── constants/     → Colors, status configuration
├── hooks/         → Custom React hooks (useTheme, useConnectivity)
├── navigation/    → React Navigation (Bottom Tabs + Stack)
├── screens/       → 4 app screens
├── services/      → Business logic (storage, sync)
├── store/         → Zustand state management (2 stores)
└── utils/         → Helper functions (date, price formatting)
```

### Data Flow

```
User Action → Zustand Store → AsyncStorage (persist)
                    ↓
              Online? ──Yes──→ API (Express Backend)
                    │
                    No
                    ↓
              Sync Queue → AsyncStorage (persist)
                    ↓
              Reconnect → Auto-process queue → API
```

---

## 📁 Folder Structure

```
order-management-app/
├── backend/                        # Mock API server
│   ├── data/orders.js              # 25 mock orders
│   ├── routes/orders.js            # REST endpoints
│   ├── server.js                   # Express entry point
│   └── package.json
│
├── src/
│   ├── api/
│   │   └── ordersApi.js            # Axios instance + API calls
│   ├── components/
│   │   ├── Badge.jsx               # Status color badge
│   │   ├── Card.jsx                # Rounded card wrapper
│   │   ├── EmptyState.jsx          # Empty list placeholder
│   │   ├── ErrorState.jsx          # Error with retry button
│   │   ├── FilterTabs.jsx          # Horizontal status filter chips
│   │   ├── OfflineBanner.jsx       # "No Internet Connection" banner
│   │   ├── OrderCard.jsx           # Order list item card
│   │   ├── OrderItemRow.jsx        # Order detail line item
│   │   ├── SearchBar.jsx           # Search input with clear button
│   │   ├── SkeletonCard.jsx        # Animated loading skeleton
│   │   └── SyncBanner.jsx          # "Synchronizing..." banner
│   ├── constants/
│   │   ├── colors.js               # Light & dark color palettes
│   │   └── statusConfig.js         # Status config mapping
│   ├── hooks/
│   │   ├── useConnectivity.js      # NetInfo connectivity listener
│   │   └── useTheme.js             # Theme hook (colors + dark mode)
│   ├── navigation/
│   │   └── AppNavigator.jsx        # Bottom Tabs + Stack Navigator
│   ├── screens/
│   │   ├── OrdersListScreen.jsx    # Screen 1: Orders List
│   │   ├── OrderDetailsScreen.jsx  # Screen 2: Order Details
│   │   ├── UpdateStatusScreen.jsx  # Screen 3: Update Status
│   │   └── SettingsScreen.jsx      # Screen 4: Settings/Profile
│   ├── services/
│   │   ├── storageService.js       # AsyncStorage CRUD wrapper
│   │   └── syncService.js          # Queue processing + LWW dedup
│   ├── store/
│   │   ├── orderStore.js           # Orders, sync queue, CRUD actions
│   │   └── appStore.js             # Connectivity, dark mode (persisted)
│   └── utils/
│       └── helpers.js              # formatDate, formatPrice, formatOrderId
│
├── __tests__/
│   ├── syncService.test.js         # Sync logic + LWW deduplication tests
│   ├── orderStore.test.js          # Store state management tests
│   └── ordersApi.test.js           # API service tests
│
├── App.jsx                         # Root component
├── app.json                        # Expo configuration
├── eas.json                        # EAS Build configuration
├── babel.config.js                 # Babel configuration
├── jest.config.js                  # Jest test configuration
├── jest.setup.js                   # Jest setup file
├── .eslintrc.js                    # ESLint rules
├── .prettierrc                     # Prettier formatting config
├── index.js                        # App entry point
└── package.json                    # Dependencies and scripts
```

---

## 🧠 State Management

### Why Zustand?

| Criteria | Zustand | Redux Toolkit | Context API |
|---|---|---|---|
| Boilerplate | Minimal | Moderate | Low but verbose |
| Performance | Selector-based re-renders | Memoized selectors | Full tree re-renders |
| Persistence | Built-in `persist` middleware | Requires redux-persist | Manual |
| Bundle Size | ~1KB | ~11KB | 0 (built-in) |
| Learning Curve | Low | Medium | Low |

**Zustand** was chosen for its:

- **Minimal boilerplate** — No providers, reducers, or action creators needed
- **Selector-based subscriptions** — Components only re-render when their selected state changes
- **Built-in persistence** — `persist` middleware integrates directly with AsyncStorage
- **Simplicity** — Easy to understand and explain in a technical interview

### Store Architecture (2 Stores)

| Store | Responsibilities |
|---|---|
| `orderStore` | Orders data, CRUD operations, sync queue, syncing state |
| `appStore` | Network connectivity status, dark mode preference (persisted via AsyncStorage) |

---

## 📡 Offline-First Strategy

### Core Principle: Local-First

The app treats **AsyncStorage as the source of truth** for the UI. Network requests are used to fetch fresh data and sync changes, but never block the user.

### Flow

1. **App Launch (Online):**
   Fetch orders from API → Save to AsyncStorage → Display
2. **App Launch (Offline):**
   Load orders from AsyncStorage → Display
3. **Status Update (Online):**
   Update Zustand store immediately → Update AsyncStorage → PATCH to API
4. **Status Update (Offline):**
   Update Zustand store immediately → Update AsyncStorage → Add to sync queue
5. **Reconnection:**
   NetInfo detects connectivity → Process sync queue → Retry failures

### Key Design Decisions

- **Optimistic Updates** — UI updates instantly, never waits for API confirmation
- **Never Block the User** — All operations work regardless of connectivity
- **Persistent Queue** — Sync queue is stored in AsyncStorage and survives app restarts
- **Automatic Sync** — `useConnectivity` hook triggers queue processing on reconnection

---

## 🔄 Sync Queue

### Queue Item Structure

```javascript
{
  id: "1721858400000-a3f9k2m",   // Unique ID
  orderId: 5,                     // Target order
  newStatus: "Delivered",         // New status value
  timestamp: 1721858400000,       // When the update was made
  retryCount: 0                   // Number of failed sync attempts
}
```

### Processing Rules

1. **Deduplication** — Before processing, the queue is deduplicated by `orderId`. Only the latest update (highest timestamp) for each order is sent.
2. **Sequential Processing** — Items are processed one at a time to avoid race conditions.
3. **Retry Logic** — Failed items stay in the queue with `retryCount` incremented.
4. **Max Retries** — Items exceeding 3 retries are dropped to prevent infinite loops.
5. **Persistence** — Queue is saved to AsyncStorage after every change.

---

## ⚖️ Conflict Resolution — Last Write Wins (LWW)

When multiple status updates exist for the same order in the sync queue:

- **The update with the latest `timestamp` wins.**
- Earlier updates for the same order are discarded during deduplication.
- The server's `PATCH` endpoint accepts updates unconditionally.

### Why LWW?

- **Simple to implement** and understand
- **Deterministic** — Same queue always produces the same result
- **Appropriate for this use case** — Single-user app where the latest action is always the intended one
- **Documented trade-off** — In a multi-user scenario, CRDTs or server-side versioning would be more appropriate

### Example

```
Queue: [
  { orderId: 5, newStatus: "Processing", timestamp: 1000 },
  { orderId: 5, newStatus: "Delivered",  timestamp: 2000 },  ← WINS
  { orderId: 5, newStatus: "Cancelled",  timestamp: 1500 },
]

After deduplication: [
  { orderId: 5, newStatus: "Delivered", timestamp: 2000 }
]
```

---

## 🔌 API

### Mock Backend (Node.js + Express)

**Local development:** `http://localhost:3001`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/orders` | List all orders (25 items) |
| `GET` | `/orders/:id` | Get single order by ID |
| `PATCH` | `/orders/:id` | Update order status |

### Order Schema

```javascript
{
  id: 1,
  customerName: "Sarah Johnson",
  phone: "+1 (555) 234-5678",
  address: "742 Evergreen Terrace, Springfield, IL 62704",
  items: [
    { name: "Wireless Bluetooth Headphones", quantity: 1, price: 79.99 },
    { name: "USB-C Charging Cable (2-pack)", quantity: 2, price: 12.99 }
  ],
  price: 105.97,
  status: "Processing",       // Pending | Processing | Delivered | Cancelled
  createdAt: "2026-07-20T14:30:00.000Z"
}
```

### Live Backend (Render)

After deploying the backend to Render, replace the local API URL with your deployed URL:

```
https://order-management-app-vda9.onrender.com
```

Update the `BASE_URL` in `src/api/ordersApi.js` to point to the deployed Render backend URL instead of `localhost`.

---

## 🚀 Installation

### Prerequisites

- Node.js >= 18
- npm
- Expo CLI (`npx expo`)
- Android Studio (for emulator) or Expo Go app (for physical device)

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/order-management-app.git
cd order-management-app

# 2. Install frontend dependencies
npm install

# 3. Install backend dependencies
cd backend
npm install
cd ..
```

---

## ▶️ Running the App

### 1. Start the Backend

```bash
cd backend
npm start
# Server runs on http://localhost:3001
```

### 2. Start the Expo Dev Server

```bash
# From the project root
npm start

# Or run directly on a specific platform:
npm run android    # Android emulator
npm run ios        # iOS simulator
```

### 3. Connecting to the Backend

| Environment | API URL | Notes |
|---|---|---|
| Android Emulator | `http://10.0.2.2:3001` | Auto-configured in `ordersApi.js` |
| iOS Simulator | `http://localhost:3001` | Auto-configured in `ordersApi.js` |
| Physical Device (dev) | `http://<your-local-ip>:3001` | Replace `BASE_URL` in `src/api/ordersApi.js` with your computer's local IP (e.g., `192.168.1.x`) |
| Production / Submission | `https://order-management-app-vda9.onrender.com` | Replace `BASE_URL` in `src/api/ordersApi.js` with your deployed Render backend URL |

> **Note:** To find your local IP on Windows, run `ipconfig` in a terminal and look for your IPv4 address.

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with verbose output
npx jest --verbose

# Run with coverage
npx jest --coverage

# Run a specific test file
npx jest __tests__/syncService.test.js
```

### Test Summary (32 Tests)

| Test File | Tests | What It Covers |
|---|---|---|
| `syncService.test.js` | 10 | Queue deduplication (LWW), queue processing, API failure handling, mixed success/failure scenarios |
| `orderStore.test.js` | 15 | Fetch orders (online/offline), optimistic status updates, sync queue management, retry logic, max retry drop |
| `ordersApi.test.js` | 7 | API calls, 404/400 error responses, network timeout handling |

---

## 📦 Build Instructions

### Generate APK (Android)

The project includes a pre-configured `eas.json` with a `preview` profile for APK builds.

```bash
# Install EAS CLI (if not already installed)
npm install -g eas-cli

# Login to Expo
eas login

# Build APK
eas build --platform android --profile preview
```

### Generate AAB (Play Store)

```bash
eas build --platform android --profile production
```

---

## 📸 Screenshots

| Home (All Orders) | Search |
| :---: | :---: |
| ![Home](screenshots/01-all-orders.jpeg) | ![Search](screenshots/02-search-orders.jpeg) |

| Pending | Processing |
| :---: | :---: |
| ![Pending](screenshots/03-pending-orders.jpeg) | ![Processing](screenshots/04-processing-orders.jpeg) |

| Delivered | Cancelled |
| :---: | :---: |
| ![Delivered](screenshots/05-delivered-orders.jpeg) | ![Cancelled](screenshots/07-cancelled-orders.jpeg) |

| Settings (Light) | Settings (Dark) |
| :---: | :---: |
| ![Settings Light](screenshots/08-settings-light.jpeg) | ![Settings Dark](screenshots/09-settings-dark.jpeg) |

---

## 🛠️ Tech Stack

| Technology          | Version | Purpose                                 |
|---------------------|---------|-----------------------------------------|
| React Native (Expo) | SDK 57  | Mobile framework                        |
| Zustand             | 5.x     | State management                        |
| AsyncStorage        | 2.2.0   | Local persistence                       |
| NetInfo             | 12.0.1  | Connectivity detection                  |
| Axios               | 1.x     | HTTP client                             |
| React Navigation    | 7.x     | Screen navigation (Bottom Tabs + Stack) |
| Express.js          | 4.x     | Mock API backend                        |
| Jest                | 29.x    | Testing framework                       |

---

## 🔮 Future Improvements

- [ ] **Authentication** — Real login/signup with JWT
- [ ] **Push Notifications** — Notify users of status changes
- [ ] **MMKV Storage** — Replace AsyncStorage with react-native-mmkv for faster persistence
- [ ] **Pagination** — Infinite scroll for large order lists
- [ ] **Order Creation** — Create new orders from the app
- [ ] **Real-time Updates** — WebSocket integration for live order status
- [ ] **E2E Tests** — Detox or Maestro for full integration testing

---

## 🤖 AI Usage Disclosure

This project used AI tools during development:

- **Claude and ChatGPT** were used for brainstorming architecture decisions, reviewing implementation patterns, debugging assistance, and documentation drafting.
- The project was **manually configured, coded, tested, debugged, and verified** before submission.
- All final decisions regarding architecture, code structure, and testing were made by me.

---

## 📄 License

MIT License — See [LICENSE](./LICENSE) for details.

---

<p align="center">
  <strong>Built for <a href="https://digitalheroesco.com">Digital Heroes</a> Training Task</strong>
</p>

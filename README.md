# 🚀 BuildFlow Kanban – Modern Task Management Platform

BuildFlow Kanban is a production-ready, trello-inspired task management workspace. It is built with a premium glassmorphic SaaS design, smooth animations, visual analytics dashboards, drag-and-drop support, Pomodoro timers, monthly calendars, and local storage data persistence.

> "Organize. Track. Achieve."

---

## 🎨 Tech Stack & Libraries
- **Core Framework**: React 19 (TypeScript)
- **Styling & Theme**: Tailwind CSS v4 (Glassmorphic utilities, custom font pairings, class-based light/dark theme selectors)
- **Animations**: Framer Motion (Spring page, card hover, modal entry, and sidebar toggle transitions)
- **Drag & Drop**: `@dnd-kit/core` and `@dnd-kit/sortable` (Threshold pointer constraints to avoid button tap intercepts)
- **Visual Charts**: `chart.js` and `react-chartjs-2` (Pie, Bar, Line, and Area charts mapping active workspace metrics)
- **Icons**: Lucide React
- **Storage**: Client-side Local Storage (Zero server database dependencies required)

---

## ✨ Features
1. **🔐 Authentication System**: Complete Login and Signup pages featuring password strength meters, "Remember Me" session retention, and seed-based avataaar vector configurations.
2. **🏠 Central Dashboard**: Dynamic productivity widgets compiling total task lists ratios, overdue warnings, and live audit timeline feeds.
3. **📋 Multiple Boards Workspace**: Drag-and-drop task boards. Columns map typical agile states: Backlog, To Do, In Progress, Review, and Completed. Switch, create, or delete boards instantly.
4. **📊 Analytics Dashboard**: 4 visual charts demonstrating status distribution ratios, priority densities, weekly completions, and cumulative trend velocities.
5. **📅 Calendar Scheduler**: Monthly date grid demonstrating tasks grouped by their due dates with toggle modification windows.
6. **⏳ Pomodoro Focus Timer**: Customizable study clock with Focus, Short Break, and Long Break configurations, progress rings, and notification audio alarms.
7. **📜 Activity Audit Logs**: Chronological timeline of task updates showing what details were modified, when, and by whom.
8. **💾 Data Backups & CSV Exports**: backup restoration imports, JSON backup downloads, and board lists CSV exports.

---

## ⌨️ Keyboard Shortcuts
Keyboard shortcuts are monitored globally (deactivated automatically when typing inside input elements):
* <kbd>N</kbd> — Open **New Task** Modal
* <kbd>B</kbd> — Open **New Board** Creator Modal
* <kbd>F</kbd> — Focus the **Search Bar**

---

## 🚀 Installation & Getting Started

### Prerequisites
Make sure you have Node.js and npm installed:
- **Node.js**: `v24.x` or later
- **npm**: `v11.x` or later

### Steps
1. **Clone the repository**:
   ```bash
   git clone <your-repository-url>
   cd kanban-board
   ```
2. **Install dependencies**:
   ```bash
   npm install --legacy-peer-deps
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5174` in your browser.

4. **Compile production build**:
   ```bash
   npm run build
   ```

---

## 📁 File Structure
```
src/
├── assets/         # App stylesheet indices
├── components/     # Reusable components (TaskCard, TaskModal, Logo, layouts, route guards)
├── context/        # React Context providers (Auth, Board, Theme, Toast)
├── pages/          # Layout page views (Landing, Dashboard, Kanban, Analytics, Calendar, Pomodoro, Profile, Settings)
├── types/          # Global TypeScript interfaces
└── utils/          # Core helper functions (Activity log dispatchers)
```

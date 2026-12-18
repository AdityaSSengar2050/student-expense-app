# Student Expense Tracker

A free, open-source student expense tracking web application built with Next.js and Tailwind CSS.

## Features

- 📊 Track expenses with categories (Food, Transport, Books, Entertainment, Other)
- 💰 Real-time calculations and summaries
- 🔍 Filter expenses by date range
- 📱 Responsive design for all devices
- 🌙 Dark/Light theme support
- 💾 Local storage - all data stays on your device
- 📥 Export expenses to CSV
- 🗑️ Delete expenses anytime

## Tech Stack (All Free!)

- **Next.js 14** - React framework
- **React 18** - UI library
- **Tailwind CSS** - Styling
- **GitHub Pages** - Free hosting
- **Local Storage** - No backend needed

## Getting Started

### Prerequisites

- Node.js 18+ or npm 9+
- Git

### Installation

```bash
git clone https://github.com/yourusername/student-expense-tracker.git
cd student-expense-tracker
npm install
```

### Development

```bash
npm run dev
```

The app will be available at http://localhost:3000

### Build for Production

```bash
npm run build
npm run start
```

## Deployment

This app is designed to be deployed entirely free on GitHub Pages!

1. Push to a GitHub repository (public for free GitHub Pages hosting)
2. Go to Settings > Pages
3. Select "GitHub Actions" as the source
4. Configure the `gh-pages` branch

## Project Structure

```
student-expense-app/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (localStorage operations)
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── add-expense-form.tsx
│   ├── expense-card.tsx
│   ├── expense-dashboard.tsx
│   ├── expense-list.tsx
│   ├── filter-bar.tsx
│   ├── summary-cards.tsx
│   ├── theme-provider.tsx
│   └── theme-toggle.tsx
├── lib/                   # Utility functions
│   └── utils.ts
├── public/                # Static assets
│   └── favicon.ico
└── ...config files
```

## License

MIT - Free to use, modify, and distribute

## Contributing

Contributions are welcome! Feel free to submit a Pull Request.

---

*Made with ❤️ for students - 100% free, no hidden fees*
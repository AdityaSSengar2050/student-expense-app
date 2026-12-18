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
git clone https://github.com/AdityaSSengar2050/student-expense-app.git
cd student-expense-app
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

### Option 1: Vercel (Recommended)

Vercel provides the best developer experience for Next.js apps:

1. Push to a GitHub repository
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New Project"
4. Import your GitHub repository
5. Vercel will automatically detect Next.js and deploy
6. Your app will be available at `https://student-expense-tracker.vercel.app` (or your custom domain)

**Or use the Vercel CLI:**
```bash
npm i -g vercel
vercel
```

### Option 2: GitHub Pages (Free)

This app uses static export (`output: 'export'`) so it can be deployed to GitHub Pages:

1. Push to a GitHub repository
2. Go to Settings > Pages
3. Select "GitHub Actions" as the source
4. The workflow in `.github/workflows/deploy.yml` will automatically build and deploy
5. Your app will be available at `https://AdityaSSengar2050.github.io/student-expense-app`

## Project Structure

```
student-expense-app/
├── app/                    # Next.js App Router
│   ├── favicon.ico        # App icon
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── add-expense-form.tsx
│   ├── expense-card.tsx
│   ├── expense-context.tsx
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
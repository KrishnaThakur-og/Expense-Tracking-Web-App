# 💸 Expense Tracking Web App

A fast, modern web app for tracking your income and expenses, built with **React** and **Vite**. Log transactions, keep your spending organized, and get a clear picture of where your money goes.


---

## ✨ Features

- ➕ Add, edit, and delete expenses 
- 🗂️ Categorize transactions (food, travel, bills, etc.) 
- 🧾 Receipt scanning with OCR to auto-fill expense details 
- 📊 Summary and spending overview
- 💾 Data persisted in the browser 
- ⚡ Instant hot-reload development with Vite
- 📱 Responsive layout 

## 🛠️ Tech Stack

| Area        | Technology |
| ----------- | ---------- |
| Framework   | [React](https://react.dev/) |
| Build tool  | [Vite](https://vite.dev/) |
| Linting     | [Oxlint](https://oxc.rs/docs/guide/usage/linter) |
| OCR         | OCR library for receipt text extraction  |

## 📁 Project Structure

```
Expense-Tracking-Web-App/
├── public/            # Static assets
├── src/               # Application source code (components, pages, utils)
├── index.html         # App entry HTML
├── vite.config.js     # Vite configuration
├── .oxlintrc.json     # Oxlint rules
├── package.json       # Dependencies and scripts
└── debug_ocr.js       # Script for debugging OCR output
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone https://github.com/KrishnaThakur-og/Expense-Tracking-Web-App.git

# Move into the project folder
cd Expense-Tracking-Web-App

# Install dependencies
npm install
```

### Run in development

```bash
npm run dev
```

Then open the URL shown in your terminal (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Lint the code

```bash
npm run lint
```

## 🧾 Using OCR (Receipt Scanning) 

1. Open the expense form.
2. Upload a clear photo of your receipt.
3. Review the auto-detected amount, date, and merchant.
4. Correct anything that looks off, then save.

To troubleshoot text extraction, run:

```bash
node debug_ocr.js
```

## 🗺️ Roadmap 

- [ ] User authentication
- [ ] Cloud sync / backend API
- [ ] Charts and monthly reports
- [ ] Budget limits and alerts
- [ ] Export to CSV / PDF
- [ ] Dark mode

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

## 📄 License

No license has been specified yet. Consider adding one, such as [MIT](https://choosealicense.com/licenses/mit/).

## 👤 Author

**Krishna Thakur** — [@KrishnaThakur-og](https://github.com/KrishnaThakur-og)

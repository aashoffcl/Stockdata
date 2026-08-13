# ☕ BrewStock Pro

A complete coffee shop **inventory, sales & profit tracker** that runs entirely in the browser. No server, no database, no monthly fees. Built for small coffee shops that want professional stock control without complicated software.

## Features

- **Menu & Recipes** — define each drink once (e.g. Cappuccino = 18 g coffee + 120 ml milk + 1 cup + 1 lid) and see the cost per cup and profit margin of every menu item.
- **Daily Sales** — at closing time, enter how many of each drink sold plus customers, cash, card, and online payments. **Stock is deducted automatically from recipes.**
- **Stock Book** — monthly opening stock, purchases, auto-calculated usage, wastage adjustments, and auto-calculated closing stock, with values in SAR.
- **Dashboard** — revenue, COGS, gross/net profit, customers, average ticket, daily sales chart, payment split, and low-stock alerts.
- **Reports** — month-end profit & loss, full inventory valuation, and CSV export for backups or your accountant.
- **Backup & Sync** — export all your data as one file and import it on another device.
- **Multi-shop** — add more branches later; each shop keeps its own menu, items, sales, and reports.

## File structure

```
brewstock/
├── index.html        → the page you open (entry point)
├── css/
│   └── style.css     → fonts and base styles
├── js/
│   └── script.js     → all app logic (pre-compiled, ready to run)
├── src/
│   └── App.jsx       → original React source code (for future editing)
├── images/
│   ├── icon-192.png  → app icon (small)
│   └── icon-512.png  → app icon (large)
├── favicon.ico       → browser tab icon
├── manifest.json     → makes the app installable (PWA)
└── README.md         → this file
```

## How to run

**Option A — On your computer:** double-click `index.html`. It opens in your browser and works immediately. (Internet is needed on first load for shared libraries.)

**Option B — Host it free on GitHub Pages:**
1. Create a repository on github.com (e.g. `brewstock`).
2. Upload ALL files and folders from this project, keeping the same structure.
3. Repository → Settings → Pages → Branch: `main` → Save.
4. After 1–2 minutes your app is live at `https://YOUR-USERNAME.github.io/brewstock/`.

## Install it like a real app

Once hosted, open the link in **Chrome or Edge** and click the **install icon** in the address bar (or menu → *Install page as app*). BrewStock then appears in your Dock / Launchpad / Start Menu with its own coffee-cup logo and opens in its own window. On phones, use the browser menu → **Add to Home Screen**.

## Using BrewStock on more than one device

Each device stores its own data separately (see below). To carry your numbers from one device to another:

1. On the device with your data → **Backup & Sync** tab → **Download backup file**.
2. Send that file to the other device (WhatsApp, email, Drive, USB).
3. On the other device → **Backup & Sync** tab → **Choose backup file** → select it → confirm restore.

This is a manual, one-way copy, not live sync — repeat it whenever you want a device to catch up. For every device to update instantly and automatically, the app would need an online database — ask if you'd like that upgrade later.

## Important: how your data is stored

- All data is saved **inside the browser of each device** (localStorage). Nothing is uploaded anywhere — your numbers are private.
- Because of that, **each device has its own separate data** unless you use Backup & Sync to transfer it.
- **Backup**: download a backup file (or the Reports CSV) regularly, especially at month-end.
- Do not clear the browser's site data for this app, or your records will be erased.

## Daily routine (2 minutes)

1. Open BrewStock at closing time.
2. Daily Sales tab → today's date → enter drinks sold, customers, cash / card / online.
3. Done — stock, COGS and profit update automatically.

## Monthly routine

1. Enter purchases in the Stock Book as you buy them (or once at month-end from invoices).
2. Month-end: physically count shelf stock and compare with the Closing column — record any gap as Wastage.
3. Reports tab → enter the month's other expenses → check net profit → download the CSV backup.
4. New month: Stock Book → "Bring last month's closing as opening".

---
Built with ❤️ for coffee people. All values in SAR.

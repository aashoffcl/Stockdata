const { useState, useEffect, useRef } = React;
const Ic = (ch) => ({ size = 16 }) => React.createElement("span", { style: { fontSize: Math.round(size * 0.95), lineHeight: 1 } }, ch);
const Coffee = Ic("☕"), Package = Ic("📦"), BookOpen = Ic("📖"), BarChart3 = Ic("📊"), Store = Ic("🏪"), Plus = Ic("＋"), Trash2 = Ic("🗑"), X = Ic("✕"), Receipt = Ic("🧾"), TrendingUp = Ic("📈"), AlertTriangle = Ic("⚠️"), Download = Ic("⬇️"), ArrowRight = Ic("→"), Check = Ic("✓"), Pencil = Ic("✏️"), Users = Ic("👥"), CreditCard = Ic("💳"), Banknote = Ic("💵"), Globe = Ic("🌐");
const store = {
  async get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  async set(k, v) {
    localStorage.setItem(k, v);
  }
};
const C = {
  bg: "#F4F5F3",
  card: "#FFFFFF",
  ink: "#1D2420",
  sub: "#5C6660",
  line: "#E3E6E1",
  green: "#1F6B4A",
  greenSoft: "#E7F1EC",
  amber: "#B37A24",
  amberSoft: "#F7EEDF",
  red: "#B3402A",
  redSoft: "#F9E9E5",
  blue: "#2A5B8A",
  blueSoft: "#E8EFF6"
};
const UNITS = ["kg", "g", "L", "ml", "pcs", "box", "bag", "bottle", "pack"];
const CATEGORIES = ["Coffee Beans", "Milk & Dairy", "Syrups & Sauces", "Cups & Packaging", "Food Items", "Sugar & Sweeteners", "Cleaning Supplies", "Other"];
const STORAGE_KEY = "coffeestock:data";
const subUnit = (unit) => unit === "kg" ? { f: 1e3, label: "g" } : unit === "L" ? { f: 1e3, label: "ml" } : { f: 1, label: unit };
const SAMPLE_ITEMS = [
  { name: "Arabica Coffee Beans", category: "Coffee Beans", unit: "kg", cost: 85, minStock: 5 },
  { name: "Espresso Blend Beans", category: "Coffee Beans", unit: "kg", cost: 78, minStock: 5 },
  { name: "Fresh Milk", category: "Milk & Dairy", unit: "L", cost: 6, minStock: 20 },
  { name: "Oat Milk", category: "Milk & Dairy", unit: "L", cost: 14, minStock: 6 },
  { name: "Vanilla Syrup", category: "Syrups & Sauces", unit: "L", cost: 45, minStock: 1 },
  { name: "Caramel Syrup", category: "Syrups & Sauces", unit: "L", cost: 45, minStock: 1 },
  { name: "Paper Cup 8oz", category: "Cups & Packaging", unit: "pcs", cost: 0.5, minStock: 100 },
  { name: "Paper Cup 12oz", category: "Cups & Packaging", unit: "pcs", cost: 0.56, minStock: 100 },
  { name: "Cup Lid", category: "Cups & Packaging", unit: "pcs", cost: 0.3, minStock: 200 },
  { name: "White Sugar Sachets", category: "Sugar & Sweeteners", unit: "box", cost: 18, minStock: 2 },
  { name: "Croissant (frozen)", category: "Food Items", unit: "pcs", cost: 4.5, minStock: 10 }
];
const SAMPLE_PRODUCTS = [
  { name: "Espresso", price: 10, recipe: [["Espresso Blend Beans", 0.018], ["Paper Cup 8oz", 1], ["Cup Lid", 1]] },
  { name: "Cappuccino", price: 14, recipe: [["Espresso Blend Beans", 0.018], ["Fresh Milk", 0.12], ["Paper Cup 8oz", 1], ["Cup Lid", 1]] },
  { name: "Latte", price: 16, recipe: [["Espresso Blend Beans", 0.018], ["Fresh Milk", 0.2], ["Paper Cup 12oz", 1], ["Cup Lid", 1]] },
  { name: "Vanilla Latte", price: 18, recipe: [["Espresso Blend Beans", 0.018], ["Fresh Milk", 0.2], ["Vanilla Syrup", 0.02], ["Paper Cup 12oz", 1], ["Cup Lid", 1]] },
  { name: "Iced Americano", price: 12, recipe: [["Espresso Blend Beans", 0.018], ["Paper Cup 12oz", 1], ["Cup Lid", 1]] },
  { name: "Croissant", price: 9, recipe: [["Croissant (frozen)", 1]] }
];
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const monthKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const todayStr = () => {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en", { month: "long", year: "numeric" });
};
const prevMonthKey = (key) => {
  const [y, m] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 2, 1));
};
const fmt = (n) => (isNaN(n) ? 0 : n).toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtQty = (n) => (isNaN(n) ? 0 : Math.round(n * 100) / 100).toLocaleString("en");
const num = (v) => {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
};
const emptyData = () => {
  const shopId = uid();
  return {
    shops: [{ id: shopId, name: "My Coffee Shop", location: "Riyadh" }],
    activeShop: shopId,
    items: { [shopId]: [] },
    products: { [shopId]: [] },
    days: { [shopId]: {} },
    months: { [shopId]: {} },
    expenses: { [shopId]: {} }
  };
};
const migrate = (d) => {
  d.products = d.products || {};
  d.days = d.days || {};
  d.expenses = d.expenses || {};
  d.shops.forEach((s) => {
    d.items[s.id] = d.items[s.id] || [];
    d.products[s.id] = d.products[s.id] || [];
    d.days[s.id] = d.days[s.id] || {};
    d.months[s.id] = d.months[s.id] || {};
    d.expenses[s.id] = d.expenses[s.id] || {};
  });
  return d;
};
const Card = ({ children, className = "", style = {} }) => /* @__PURE__ */ React.createElement("div", { className: `rounded-xl ${className}`, style: { background: C.card, border: `1px solid ${C.line}`, ...style } }, children);
const Btn = ({ children, onClick, kind = "primary", small, disabled, style = {} }) => {
  const base = {
    primary: { background: C.green, color: "#fff", border: `1px solid ${C.green}` },
    ghost: { background: "transparent", color: C.ink, border: `1px solid ${C.line}` },
    danger: { background: "transparent", color: C.red, border: `1px solid ${C.line}` }
  }[kind];
  return /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick,
      disabled,
      className: `inline-flex items-center gap-1.5 rounded-lg font-medium transition-opacity ${small ? "px-2.5 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${disabled ? "opacity-40 cursor-not-allowed" : "hover:opacity-85"}`,
      style: { ...base, ...style }
    },
    children
  );
};
const Field = ({ label, children }) => /* @__PURE__ */ React.createElement("label", { className: "block" }, /* @__PURE__ */ React.createElement("span", { className: "block text-xs font-medium mb-1", style: { color: C.sub } }, label), children);
const inputStyle = { border: `1px solid ${C.line}`, background: "#fff", color: C.ink, outline: "none" };
const Input = (props) => /* @__PURE__ */ React.createElement("input", { ...props, className: `w-full rounded-lg px-3 py-2 text-sm ${props.className || ""}`, style: { ...inputStyle, ...props.style || {} } });
const Select = (props) => /* @__PURE__ */ React.createElement("select", { ...props, className: `w-full rounded-lg px-3 py-2 text-sm ${props.className || ""}`, style: { ...inputStyle, ...props.style || {} } });
const QtyInput = ({ value, onChange, width = "w-20 sm:w-24" }) => /* @__PURE__ */ React.createElement(
  "input",
  {
    type: "number",
    min: "0",
    step: "any",
    value: value === 0 ? "" : value,
    placeholder: "0",
    onChange: (e) => onChange(num(e.target.value)),
    className: `${width} rounded-md px-2 py-1.5 text-sm text-right font-mono`,
    style: { border: `1px solid ${C.line}`, background: "#fff", color: C.ink }
  }
);
const Row = ({ label, value, bold, negative, color, suffix = "SAR" }) => /* @__PURE__ */ React.createElement("div", { className: "flex justify-between items-baseline" }, /* @__PURE__ */ React.createElement("span", { style: { color: bold ? C.ink : C.sub }, className: bold ? "font-semibold" : "" }, label), /* @__PURE__ */ React.createElement("span", { className: `font-mono ${bold ? "font-semibold" : ""}`, style: { color: color || (negative ? C.red : C.ink) } }, fmt(value), " ", suffix));
const MiniStat = ({ label, v, c = C.ink, money = true, icon: Icon }) => /* @__PURE__ */ React.createElement(Card, { className: "p-3.5" }, /* @__PURE__ */ React.createElement("div", { className: "text-xs mb-1 flex items-center gap-1.5", style: { color: C.sub } }, Icon && /* @__PURE__ */ React.createElement(Icon, { size: 13 }), label), /* @__PURE__ */ React.createElement("div", { className: "font-mono font-semibold text-base", style: { color: c } }, money ? fmt(v) : fmtQty(v), money && /* @__PURE__ */ React.createElement("span", { className: "text-xs font-normal", style: { color: C.sub } }, " SAR")));
function CoffeeInventory() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [month, setMonth] = useState(monthKey());
  const [saveError, setSaveError] = useState(false);
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef(null);
  const loadedRef = useRef(false);
  useEffect(() => {
    (async () => {
      const raw = await store.get(STORAGE_KEY);
      setData(raw ? migrate(JSON.parse(raw)) : emptyData());
      loadedRef.current = true;
    })();
  }, []);
  useEffect(() => {
    if (!data || !loadedRef.current) return;
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await store.set(STORAGE_KEY, JSON.stringify(data));
        setSaved(true);
        setSaveError(false);
      } catch (e) {
        setSaveError(true);
      }
    }, 600);
    return () => clearTimeout(saveTimer.current);
  }, [data]);
  if (!data) {
    return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen flex items-center justify-center", style: { background: C.bg } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3", style: { color: C.sub } }, /* @__PURE__ */ React.createElement(Coffee, { className: "animate-pulse", size: 22 }), " Loading your shop…"));
  }
  const shop = data.shops.find((s) => s.id === data.activeShop) || data.shops[0];
  const items = data.items[shop.id] || [];
  const products = data.products[shop.id] || [];
  const days = data.days[shop.id] || {};
  const shopMonths = data.months[shop.id] || {};
  const rec = shopMonths[month] || {};
  const expenses = (data.expenses[shop.id] || {})[month] || 0;
  const monthDays = Object.entries(days).filter(([d]) => d.startsWith(month)).sort((a, b) => a[0].localeCompare(b[0]));
  const sales = monthDays.reduce((a, [, v]) => {
    const drinks = Object.values(v.sales || {}).reduce((s, q) => s + q, 0);
    return {
      cash: a.cash + (v.cash || 0),
      card: a.card + (v.card || 0),
      online: a.online + (v.online || 0),
      customers: a.customers + (v.customers || 0),
      drinks: a.drinks + drinks
    };
  }, { cash: 0, card: 0, online: 0, customers: 0, drinks: 0 });
  const revenue = sales.cash + sales.card + sales.online;
  const avgTicket = sales.customers > 0 ? revenue / sales.customers : 0;
  const priceMap = Object.fromEntries(products.map((p) => [p.id, p.price]));
  const menuRevenue = monthDays.reduce((a, [, v]) => a + Object.entries(v.sales || {}).reduce((s, [pid, q]) => s + q * (priceMap[pid] || 0), 0), 0);
  const productMap = Object.fromEntries(products.map((p) => [p.id, p]));
  const autoUsed = {};
  monthDays.forEach(([, v]) => {
    Object.entries(v.sales || {}).forEach(([pid, qty]) => {
      const p = productMap[pid];
      if (!p || !qty) return;
      (p.recipe || []).forEach((ing) => {
        autoUsed[ing.itemId] = (autoUsed[ing.itemId] || 0) + qty * ing.qty;
      });
    });
  });
  const rows = items.map((it) => {
    const r = rec[it.id] || { opening: 0, purchased: 0, used: 0 };
    const auto = autoUsed[it.id] || 0;
    const waste = r.used || 0;
    const totalUsed = auto + waste;
    const closing = r.opening + r.purchased - totalUsed;
    return {
      ...it,
      opening: r.opening,
      purchased: r.purchased,
      auto,
      waste,
      totalUsed,
      closing,
      openingVal: r.opening * it.cost,
      purchasedVal: r.purchased * it.cost,
      cogs: totalUsed * it.cost,
      closingVal: closing * it.cost,
      low: it.minStock > 0 && closing <= it.minStock,
      negative: closing < 0
    };
  });
  const totals = rows.reduce((a, r) => ({
    openingVal: a.openingVal + r.openingVal,
    purchasedVal: a.purchasedVal + r.purchasedVal,
    cogs: a.cogs + r.cogs,
    closingVal: a.closingVal + r.closingVal
  }), { openingVal: 0, purchasedVal: 0, cogs: 0, closingVal: 0 });
  const grossProfit = revenue - totals.cogs;
  const netProfit = grossProfit - expenses;
  const lowStock = rows.filter((r) => r.low || r.negative);
  const itemMap = Object.fromEntries(items.map((i) => [i.id, i]));
  const productCost = (p) => (p.recipe || []).reduce((s, ing) => s + ing.qty * (itemMap[ing.itemId]?.cost || 0), 0);
  const update = (fn) => setData((d) => fn(structuredClone(d)));
  const setQty = (itemId, field, value) => update((d) => {
    d.months[shop.id][month] = d.months[shop.id][month] || {};
    const r = d.months[shop.id][month][itemId] || { opening: 0, purchased: 0, used: 0 };
    r[field] = value;
    d.months[shop.id][month][itemId] = r;
    return d;
  });
  const carryForward = () => {
    const prev = shopMonths[prevMonthKey(month)];
    if (!prev) return;
    const prevAuto = {};
    Object.entries(days).filter(([d]) => d.startsWith(prevMonthKey(month))).forEach(([, v]) => {
      Object.entries(v.sales || {}).forEach(([pid, qty]) => {
        const p = productMap[pid];
        if (!p || !qty) return;
        (p.recipe || []).forEach((ing) => {
          prevAuto[ing.itemId] = (prevAuto[ing.itemId] || 0) + qty * ing.qty;
        });
      });
    });
    update((d) => {
      d.months[shop.id][month] = d.months[shop.id][month] || {};
      items.forEach((it) => {
        const p = prev[it.id];
        if (!p) return;
        const closing = p.opening + p.purchased - (prevAuto[it.id] || 0) - (p.used || 0);
        const cur = d.months[shop.id][month][it.id] || { opening: 0, purchased: 0, used: 0 };
        cur.opening = Math.max(0, Math.round(closing * 1e3) / 1e3);
        d.months[shop.id][month][it.id] = cur;
      });
      return d;
    });
  };
  const setDay = (date, patch) => update((d) => {
    d.days[shop.id][date] = { sales: {}, customers: 0, cash: 0, card: 0, online: 0, ...d.days[shop.id][date] || {}, ...patch };
    return d;
  });
  const setDaySale = (date, pid, qty) => update((d) => {
    const day = d.days[shop.id][date] || { sales: {}, customers: 0, cash: 0, card: 0, online: 0 };
    day.sales = { ...day.sales || {}, [pid]: qty };
    d.days[shop.id][date] = day;
    return d;
  });
  const setExpenses = (v) => update((d) => {
    d.expenses[shop.id][month] = v;
    return d;
  });
  const addItem = (item) => update((d) => {
    d.items[shop.id].push({ id: uid(), ...item });
    return d;
  });
  const editItem = (id, patch) => update((d) => {
    d.items[shop.id] = d.items[shop.id].map((it) => it.id === id ? { ...it, ...patch } : it);
    return d;
  });
  const deleteItem = (id) => update((d) => {
    d.items[shop.id] = d.items[shop.id].filter((it) => it.id !== id);
    Object.values(d.months[shop.id]).forEach((m) => delete m[id]);
    d.products[shop.id] = d.products[shop.id].map((p) => ({ ...p, recipe: (p.recipe || []).filter((ing) => ing.itemId !== id) }));
    return d;
  });
  const addProduct = (p) => update((d) => {
    d.products[shop.id].push({ id: uid(), ...p });
    return d;
  });
  const editProduct = (id, patch) => update((d) => {
    d.products[shop.id] = d.products[shop.id].map((p) => p.id === id ? { ...p, ...patch } : p);
    return d;
  });
  const deleteProduct = (id) => update((d) => {
    d.products[shop.id] = d.products[shop.id].filter((p) => p.id !== id);
    Object.values(d.days[shop.id]).forEach((day) => {
      if (day.sales) delete day.sales[id];
    });
    return d;
  });
  const loadSamples = () => update((d) => {
    const created = SAMPLE_ITEMS.map((s) => ({ id: uid(), ...s }));
    d.items[shop.id] = created;
    const byName = Object.fromEntries(created.map((i) => [i.name, i.id]));
    d.products[shop.id] = SAMPLE_PRODUCTS.map((p) => ({
      id: uid(),
      name: p.name,
      price: p.price,
      recipe: p.recipe.map(([n, q]) => ({ itemId: byName[n], qty: q })).filter((r) => r.itemId)
    }));
    return d;
  });
  const addShop = (name, location) => update((d) => {
    const id = uid();
    d.shops.push({ id, name, location });
    d.items[id] = [];
    d.products[id] = [];
    d.days[id] = {};
    d.months[id] = {};
    d.expenses[id] = {};
    d.activeShop = id;
    return d;
  });
  const deleteShop = (id) => update((d) => {
    if (d.shops.length <= 1) return d;
    d.shops = d.shops.filter((s) => s.id !== id);
    delete d.items[id];
    delete d.products[id];
    delete d.days[id];
    delete d.months[id];
    delete d.expenses[id];
    if (d.activeShop === id) d.activeShop = d.shops[0].id;
    return d;
  });
  const exportCSV = () => {
    const L = [];
    L.push(`"${shop.name} — Month-end report — ${monthLabel(month)}"`);
    L.push("");
    L.push("PROFIT & LOSS");
    L.push(`"Sales revenue (cash+card+online)","${revenue.toFixed(2)}"`);
    L.push(`"Cost of goods sold","${totals.cogs.toFixed(2)}"`);
    L.push(`"Gross profit","${grossProfit.toFixed(2)}"`);
    L.push(`"Other expenses","${expenses.toFixed(2)}"`);
    L.push(`"Net profit","${netProfit.toFixed(2)}"`);
    L.push("");
    L.push("DAILY SALES");
    L.push(["Date", "Drinks/items sold", "Customers", "Cash", "Card", "Online", "Total"].join(","));
    monthDays.forEach(([d, v]) => {
      const drinks = Object.values(v.sales || {}).reduce((s, q) => s + q, 0);
      const tot = (v.cash || 0) + (v.card || 0) + (v.online || 0);
      L.push([d, drinks, v.customers || 0, (v.cash || 0).toFixed(2), (v.card || 0).toFixed(2), (v.online || 0).toFixed(2), tot.toFixed(2)].join(","));
    });
    L.push("");
    L.push("INVENTORY");
    L.push(["Item", "Unit", "Unit cost", "Opening", "Purchased", "Used (recipes)", "Wastage/manual", "Closing", "Opening SAR", "Purchases SAR", "COGS SAR", "Closing SAR"].join(","));
    rows.forEach((r) => L.push([`"${r.name}"`, r.unit, r.cost, r.opening, r.purchased, r.auto.toFixed(3), r.waste, r.closing.toFixed(3), r.openingVal.toFixed(2), r.purchasedVal.toFixed(2), r.cogs.toFixed(2), r.closingVal.toFixed(2)].join(",")));
    L.push(["TOTAL", "", "", "", "", "", "", "", totals.openingVal.toFixed(2), totals.purchasedVal.toFixed(2), totals.cogs.toFixed(2), totals.closingVal.toFixed(2)].join(","));
    const blob = new Blob([L.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${shop.name.replace(/\s+/g, "-")}-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const monthSet = /* @__PURE__ */ new Set([...Object.keys(shopMonths), ...Object.keys(days).map((d) => d.slice(0, 7))]);
  const nowD = /* @__PURE__ */ new Date();
  for (let i = -6; i <= 1; i++) monthSet.add(monthKey(new Date(nowD.getFullYear(), nowD.getMonth() + i, 1)));
  const monthOptions = [...monthSet].sort().reverse();
  const hasPrevData = !!shopMonths[prevMonthKey(month)];
  const monthIsEmpty = rows.every((r) => r.opening === 0 && r.purchased === 0 && r.waste === 0);
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "sales", label: "Daily Sales", icon: Receipt },
    { id: "stock", label: "Stock Book", icon: BookOpen },
    { id: "menu", label: "Menu & Recipes", icon: Coffee },
    { id: "items", label: "Items", icon: Package },
    { id: "reports", label: "Reports", icon: TrendingUp },
    { id: "shops", label: "Shops", icon: Store },
    { id: "backup", label: "Backup & Sync", icon: Download }
  ];
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen", style: { background: C.bg, color: C.ink, fontFamily: "'Inter','Segoe UI',system-ui,sans-serif" } }, /* @__PURE__ */ React.createElement("style", null, `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `), /* @__PURE__ */ React.createElement("header", { style: { background: C.ink }, className: "px-4 sm:px-6 py-4" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-6xl mx-auto flex flex-wrap items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2.5 mr-auto" }, /* @__PURE__ */ React.createElement("div", { className: "w-9 h-9 rounded-lg flex items-center justify-center", style: { background: C.green } }, /* @__PURE__ */ React.createElement(Coffee, { size: 18, color: "#fff" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "font-display text-white text-base font-bold leading-tight" }, "BrewStock Pro"), /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: "#9BA69F" } }, "Sales · Recipes · Inventory"))), /* @__PURE__ */ React.createElement(
    "select",
    {
      value: shop.id,
      onChange: (e) => update((d) => {
        d.activeShop = e.target.value;
        return d;
      }),
      className: "rounded-lg px-3 py-2 text-sm font-medium",
      style: { background: "#2B342F", color: "#fff", border: "1px solid #3C463F" }
    },
    data.shops.map((s) => /* @__PURE__ */ React.createElement("option", { key: s.id, value: s.id }, s.name, s.location ? ` — ${s.location}` : ""))
  ), /* @__PURE__ */ React.createElement(
    "select",
    {
      value: month,
      onChange: (e) => setMonth(e.target.value),
      className: "rounded-lg px-3 py-2 text-sm font-medium",
      style: { background: "#2B342F", color: "#fff", border: "1px solid #3C463F" }
    },
    monthOptions.map((m) => /* @__PURE__ */ React.createElement("option", { key: m, value: m }, monthLabel(m)))
  ), /* @__PURE__ */ React.createElement("span", { className: "text-xs hidden sm:flex items-center gap-1", style: { color: saved ? "#7FAE97" : "#C9A25E" } }, saved ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Check, { size: 13 }), " Saved") : "Saving…"))), saveError && /* @__PURE__ */ React.createElement("div", { className: "px-4 py-2 text-sm text-center", style: { background: C.redSoft, color: C.red } }, "Could not save just now — your changes are kept on screen and saving will retry automatically."), /* @__PURE__ */ React.createElement("nav", { className: "px-4 sm:px-6", style: { background: C.card, borderBottom: `1px solid ${C.line}` } }, /* @__PURE__ */ React.createElement("div", { className: "max-w-6xl mx-auto flex gap-1 overflow-x-auto" }, tabs.map((t) => {
    const Icon = t.icon;
    const active = tab === t.id;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: t.id,
        onClick: () => setTab(t.id),
        className: "flex items-center gap-1.5 px-3 py-3 text-sm font-medium whitespace-nowrap",
        style: { color: active ? C.green : C.sub, borderBottom: `2px solid ${active ? C.green : "transparent"}` }
      },
      /* @__PURE__ */ React.createElement(Icon, { size: 15 }),
      " ",
      t.label
    );
  }))), /* @__PURE__ */ React.createElement("main", { className: "max-w-6xl mx-auto px-4 sm:px-6 py-6" }, tab === "dashboard" && /* @__PURE__ */ React.createElement(
    Dashboard,
    {
      shop,
      month,
      totals,
      lowStock,
      sales,
      revenue,
      avgTicket,
      grossProfit,
      netProfit,
      expenses,
      monthDays,
      itemsCount: items.length,
      productsCount: products.length,
      loadSamples,
      go: setTab,
      menuRevenue
    }
  ), tab === "sales" && /* @__PURE__ */ React.createElement(
    DailySales,
    {
      products,
      days,
      month,
      setDay,
      setDaySale,
      monthDays,
      sales,
      revenue,
      avgTicket,
      go: setTab,
      priceMap
    }
  ), tab === "stock" && /* @__PURE__ */ React.createElement(
    StockBook,
    {
      rows,
      month,
      setQty,
      carryForward,
      hasPrevData,
      monthIsEmpty,
      totals,
      go: setTab,
      itemsCount: items.length
    }
  ), tab === "menu" && /* @__PURE__ */ React.createElement(
    Menu,
    {
      products,
      items,
      addProduct,
      editProduct,
      deleteProduct,
      productCost,
      itemMap,
      go: setTab
    }
  ), tab === "items" && /* @__PURE__ */ React.createElement(Items, { items, addItem, editItem, deleteItem, loadSamples }), tab === "reports" && /* @__PURE__ */ React.createElement(
    Reports,
    {
      shop,
      month,
      rows,
      totals,
      revenue,
      expenses,
      setExpenses,
      grossProfit,
      netProfit,
      exportCSV,
      sales,
      avgTicket,
      menuRevenue
    }
  ), tab === "shops" && /* @__PURE__ */ React.createElement(
    Shops,
    {
      shops: data.shops,
      activeShop: data.activeShop,
      addShop,
      deleteShop,
      setActive: (id) => update((d) => {
        d.activeShop = id;
        return d;
      })
    }
  ), tab === "backup" && /* @__PURE__ */ React.createElement(BackupSync, { data, setData })), /* @__PURE__ */ React.createElement("footer", { className: "text-center text-xs pb-6 px-4", style: { color: C.sub } }, "Stock is deducted automatically from Daily Sales using your recipes · Closing = Opening + Purchases − Used − Wastage · All values in SAR"));
}
function Dashboard({ shop, month, totals, lowStock, sales, revenue, avgTicket, grossProfit, netProfit, expenses, monthDays, itemsCount, productsCount, loadSamples, go, menuRevenue }) {
  const chartData = monthDays.map(([d, v]) => ({ day: d.slice(8), total: (v.cash || 0) + (v.card || 0) + (v.online || 0) }));
  const payTotal = revenue || 1;
  const diff = revenue - menuRevenue;
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-5" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, shop.name, " — ", monthLabel(month)), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "Your whole month at a glance.")), (itemsCount === 0 || productsCount === 0) && /* @__PURE__ */ React.createElement(Card, { className: "p-6 text-center" }, /* @__PURE__ */ React.createElement(Coffee, { size: 28, className: "mx-auto mb-2", style: { color: C.green } }), /* @__PURE__ */ React.createElement("h2", { className: "font-display font-semibold text-base mb-1" }, "Set up in 3 steps"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-4", style: { color: C.sub } }, "1. Add your ", /* @__PURE__ */ React.createElement("b", null, "Items"), " (beans, milk, cups) → 2. Build your ", /* @__PURE__ */ React.createElement("b", null, "Menu & Recipes"), " (Cappuccino = 18 g coffee + 120 ml milk…) → 3. Enter ", /* @__PURE__ */ React.createElement("b", null, "Daily Sales"), " each evening. Stock reduces automatically."), /* @__PURE__ */ React.createElement("div", { className: "flex justify-center gap-2 flex-wrap" }, /* @__PURE__ */ React.createElement(Btn, { onClick: () => go("items") }, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Start with items"), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: loadSamples }, "Load full sample setup (items + menu)"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3" }, /* @__PURE__ */ React.createElement(MiniStat, { label: "Sales revenue", v: revenue, c: C.green, icon: TrendingUp }), /* @__PURE__ */ React.createElement(MiniStat, { label: "COGS (auto from recipes)", v: totals.cogs, c: C.red, icon: Package }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Gross profit", v: grossProfit, c: grossProfit >= 0 ? C.green : C.red, icon: BarChart3 }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Net profit (after expenses)", v: netProfit, c: netProfit >= 0 ? C.green : C.red, icon: Banknote })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3" }, /* @__PURE__ */ React.createElement(MiniStat, { label: "Customers", v: sales.customers, money: false, icon: Users }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Drinks / items sold", v: sales.drinks, money: false, icon: Coffee }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Average per customer", v: avgTicket, c: C.blue, icon: Receipt }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Closing stock value", v: totals.closingVal, c: C.green, icon: BookOpen })), /* @__PURE__ */ React.createElement("div", { className: "grid md:grid-cols-5 gap-4" }, /* @__PURE__ */ React.createElement(Card, { className: "p-4 md:col-span-3" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Daily sales — ", monthLabel(month)), chartData.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "text-sm py-8 text-center", style: { color: C.sub } }, "No sales entered yet this month. Add them in the Daily Sales tab.") : /* @__PURE__ */ React.createElement("div", { style: { height: 220 }, className: "flex items-end gap-1 pt-2" }, chartData.map((d) => {
    const max = Math.max(...chartData.map((x) => x.total), 1);
    return /* @__PURE__ */ React.createElement("div", { key: d.day, className: "flex-1 flex flex-col items-center justify-end h-full", title: `Day ${d.day}: ${fmt(d.total)} SAR` }, /* @__PURE__ */ React.createElement("div", { className: "w-full rounded-t", style: { background: C.green, height: `${d.total / max * 90}%`, minHeight: d.total > 0 ? 4 : 0 } }), /* @__PURE__ */ React.createElement("span", { className: "mt-1", style: { color: C.sub, fontSize: 10 } }, d.day));
  }))), /* @__PURE__ */ React.createElement("div", { className: "md:col-span-2 space-y-4" }, /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Payment split"), [{ l: "Cash", v: sales.cash, c: C.green, I: Banknote }, { l: "Card", v: sales.card, c: C.blue, I: CreditCard }, { l: "Online", v: sales.online, c: C.amber, I: Globe }].map((p) => /* @__PURE__ */ React.createElement("div", { key: p.l, className: "mb-2.5" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-between text-xs mb-1" }, /* @__PURE__ */ React.createElement("span", { className: "flex items-center gap-1.5", style: { color: C.sub } }, /* @__PURE__ */ React.createElement(p.I, { size: 12 }), " ", p.l), /* @__PURE__ */ React.createElement("span", { className: "font-mono" }, fmt(p.v), " SAR · ", Math.round(p.v / payTotal * 100), "%")), /* @__PURE__ */ React.createElement("div", { className: "h-2 rounded-full", style: { background: C.bg } }, /* @__PURE__ */ React.createElement("div", { className: "h-2 rounded-full", style: { background: p.c, width: `${p.v / payTotal * 100}%` } })))), Math.abs(diff) > 0.5 && menuRevenue > 0 && /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-2 rounded-lg px-2.5 py-2", style: { background: C.amberSoft, color: C.amber } }, "Payments entered differ from menu-price total by ", fmt(Math.abs(diff)), " SAR — check discounts or entry mistakes.")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-2 flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(AlertTriangle, { size: 15, style: { color: lowStock.length ? C.amber : C.sub } }), " Low stock"), lowStock.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "text-sm", style: { color: C.sub } }, "Nothing below minimum. 👌") : /* @__PURE__ */ React.createElement("ul", { className: "space-y-1.5" }, lowStock.slice(0, 5).map((r) => /* @__PURE__ */ React.createElement(
    "li",
    {
      key: r.id,
      className: "flex justify-between text-xs rounded-lg px-2.5 py-1.5",
      style: { background: r.negative ? C.redSoft : C.amberSoft }
    },
    /* @__PURE__ */ React.createElement("span", { className: "font-medium" }, r.name),
    /* @__PURE__ */ React.createElement("span", { className: "font-mono", style: { color: r.negative ? C.red : C.amber } }, fmtQty(r.closing), " ", r.unit)
  )))))));
}
function DailySales({ products, days, month, setDay, setDaySale, monthDays, sales, revenue, avgTicket, go, priceMap }) {
  const [date, setDate] = useState(todayStr());
  const day = days[date] || { sales: {}, customers: 0, cash: 0, card: 0, online: 0 };
  const dayMenuTotal = Object.entries(day.sales || {}).reduce((s, [pid, q]) => s + q * (priceMap[pid] || 0), 0);
  const dayPayTotal = (day.cash || 0) + (day.card || 0) + (day.online || 0);
  const dayDrinks = Object.values(day.sales || {}).reduce((s, q) => s + q, 0);
  const dayDiff = dayPayTotal - dayMenuTotal;
  if (products.length === 0) {
    return /* @__PURE__ */ React.createElement(Card, { className: "p-8 text-center" }, /* @__PURE__ */ React.createElement(Coffee, { size: 26, className: "mx-auto mb-2", style: { color: C.sub } }), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-4", style: { color: C.sub } }, "Build your menu first — then daily sales entry takes 2 minutes."), /* @__PURE__ */ React.createElement(Btn, { onClick: () => go("menu") }, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Create menu & recipes"));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-end gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Daily Sales"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "End of the day: enter how many of each drink sold + payments. Stock reduces automatically.")), /* @__PURE__ */ React.createElement(Field, { label: "Date" }, /* @__PURE__ */ React.createElement(Input, { type: "date", value: date, onChange: (e) => setDate(e.target.value), style: { width: 170 } }))), /* @__PURE__ */ React.createElement("div", { className: "grid lg:grid-cols-5 gap-4" }, /* @__PURE__ */ React.createElement(Card, { className: "p-4 lg:col-span-3" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Items sold on ", date), /* @__PURE__ */ React.createElement("div", { className: "grid sm:grid-cols-2 gap-2" }, products.map((p) => /* @__PURE__ */ React.createElement("div", { key: p.id, className: "flex items-center justify-between rounded-lg px-3 py-2", style: { border: `1px solid ${C.line}` } }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "text-sm font-medium" }, p.name), /* @__PURE__ */ React.createElement("div", { className: "text-xs font-mono", style: { color: C.sub } }, fmt(p.price), " SAR")), /* @__PURE__ */ React.createElement(QtyInput, { value: (day.sales || {})[p.id] || 0, onChange: (v) => setDaySale(date, p.id, v), width: "w-20" }))))), /* @__PURE__ */ React.createElement("div", { className: "lg:col-span-2 space-y-4" }, /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Payments & customers"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement(Field, { label: "Customers" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", value: day.customers || "", placeholder: "0", onChange: (e) => setDay(date, { customers: num(e.target.value) }) })), /* @__PURE__ */ React.createElement(Field, { label: "Cash in (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: day.cash || "", placeholder: "0.00", onChange: (e) => setDay(date, { cash: num(e.target.value) }) })), /* @__PURE__ */ React.createElement(Field, { label: "Card payments (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: day.card || "", placeholder: "0.00", onChange: (e) => setDay(date, { card: num(e.target.value) }) })), /* @__PURE__ */ React.createElement(Field, { label: "Online sales (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: day.online || "", placeholder: "0.00", onChange: (e) => setDay(date, { online: num(e.target.value) }) })))), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-2" }, "Day summary"), /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5 text-sm" }, /* @__PURE__ */ React.createElement(Row, { label: "Items sold", value: dayDrinks, suffix: "" }), /* @__PURE__ */ React.createElement(Row, { label: "Menu-price total", value: dayMenuTotal }), /* @__PURE__ */ React.createElement(Row, { label: "Payments received", value: dayPayTotal, bold: true, color: C.green }), Math.abs(dayDiff) > 0.5 && dayMenuTotal > 0 && /* @__PURE__ */ React.createElement("p", { className: "text-xs rounded-lg px-2.5 py-1.5", style: { background: C.amberSoft, color: C.amber } }, "Difference of ", fmt(Math.abs(dayDiff)), " SAR vs menu prices — discounts, or a typo?"))))), /* @__PURE__ */ React.createElement(Card, { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("div", { className: "px-4 py-3 flex items-center justify-between", style: { borderBottom: `1px solid ${C.line}` } }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm" }, "Sales log — ", monthLabel(month)), /* @__PURE__ */ React.createElement("span", { className: "text-xs font-mono", style: { color: C.sub } }, "Avg/customer: ", fmt(avgTicket), " SAR")), /* @__PURE__ */ React.createElement("table", { className: "w-full text-sm", style: { minWidth: 700 } }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { style: { borderBottom: `1px solid ${C.line}`, color: C.sub }, className: "text-xs" }, /* @__PURE__ */ React.createElement("th", { className: "text-left font-medium px-4 py-2.5" }, "Date"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Items sold"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Customers"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Cash"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Card"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Online"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-2.5" }, "Total"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-4 py-2.5" }, "Avg/cust."))), /* @__PURE__ */ React.createElement("tbody", null, monthDays.length === 0 && /* @__PURE__ */ React.createElement("tr", null, /* @__PURE__ */ React.createElement("td", { colSpan: 8, className: "px-4 py-6 text-center text-sm", style: { color: C.sub } }, "No days entered yet this month.")), monthDays.map(([d, v]) => {
    const drinks = Object.values(v.sales || {}).reduce((s, q) => s + q, 0);
    const tot = (v.cash || 0) + (v.card || 0) + (v.online || 0);
    return /* @__PURE__ */ React.createElement(
      "tr",
      {
        key: d,
        style: { borderBottom: `1px solid ${C.line}`, background: d === date ? C.greenSoft : "transparent" },
        className: "cursor-pointer",
        onClick: () => setDate(d)
      },
      /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2 font-mono text-xs" }, d),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono" }, fmtQty(drinks)),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono" }, fmtQty(v.customers || 0)),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono" }, fmt(v.cash || 0)),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono" }, fmt(v.card || 0)),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono" }, fmt(v.online || 0)),
      /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2 text-right font-mono font-semibold", style: { color: C.green } }, fmt(tot)),
      /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2 text-right font-mono text-xs", style: { color: C.sub } }, v.customers ? fmt(tot / v.customers) : "—")
    );
  })), /* @__PURE__ */ React.createElement("tfoot", null, /* @__PURE__ */ React.createElement("tr", { style: { background: C.greenSoft }, className: "font-semibold" }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5" }, "TOTAL"), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmtQty(sales.drinks)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmtQty(sales.customers)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmt(sales.cash)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmt(sales.card)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmt(sales.online)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.green } }, fmt(revenue)), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5 text-right font-mono text-xs" }, fmt(avgTicket)))))), /* @__PURE__ */ React.createElement("p", { className: "text-xs", style: { color: C.sub } }, "Tip: tap any row in the log to reopen and edit that day."));
}
function StockBook({ rows, month, setQty, carryForward, hasPrevData, monthIsEmpty, totals, go, itemsCount }) {
  if (itemsCount === 0) {
    return /* @__PURE__ */ React.createElement(Card, { className: "p-8 text-center" }, /* @__PURE__ */ React.createElement(Package, { size: 26, className: "mx-auto mb-2", style: { color: C.sub } }), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-4", style: { color: C.sub } }, "No items yet. Add your items first."), /* @__PURE__ */ React.createElement(Btn, { onClick: () => go("items") }, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Add items"));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Stock Book — ", monthLabel(month)), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "You only enter ", /* @__PURE__ */ React.createElement("b", null, "Opening"), ", ", /* @__PURE__ */ React.createElement("b", null, "Purchased"), ", and ", /* @__PURE__ */ React.createElement("b", null, "Wastage"), ". ", /* @__PURE__ */ React.createElement("b", null, "Used"), " comes automatically from Daily Sales recipes.")), hasPrevData && monthIsEmpty && /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: carryForward }, /* @__PURE__ */ React.createElement(ArrowRight, { size: 15 }), " Bring last month's closing as opening")), /* @__PURE__ */ React.createElement(Card, { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-sm", style: { minWidth: 840 } }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { style: { borderBottom: `1px solid ${C.line}`, color: C.sub }, className: "text-xs" }, /* @__PURE__ */ React.createElement("th", { className: "text-left font-medium px-4 py-3" }, "Item"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Opening"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Purchased"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3", style: { color: C.blue } }, "Used (auto)"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Wastage / adjust"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3", style: { color: C.green } }, "Closing"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-4 py-3" }, "Closing value"))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((r) => /* @__PURE__ */ React.createElement("tr", { key: r.id, style: { borderBottom: `1px solid ${C.line}` } }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5" }, /* @__PURE__ */ React.createElement("div", { className: "font-medium" }, r.name), /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: C.sub } }, r.unit, " · ", fmt(r.cost), " SAR/", r.unit)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right" }, /* @__PURE__ */ React.createElement(QtyInput, { value: r.opening, onChange: (v) => setQty(r.id, "opening", v) })), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right" }, /* @__PURE__ */ React.createElement(QtyInput, { value: r.purchased, onChange: (v) => setQty(r.id, "purchased", v) })), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.blue }, title: "Calculated from Daily Sales × recipes" }, fmtQty(r.auto)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right" }, /* @__PURE__ */ React.createElement(QtyInput, { value: r.waste, onChange: (v) => setQty(r.id, "used", v) })), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono font-semibold", style: { color: r.negative ? C.red : r.low ? C.amber : C.green } }, fmtQty(r.closing)), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5 text-right font-mono", style: { color: C.sub } }, fmt(r.closingVal))))), /* @__PURE__ */ React.createElement("tfoot", null, /* @__PURE__ */ React.createElement("tr", { style: { background: C.greenSoft } }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-3 font-semibold", colSpan: 5 }, "Totals (SAR)"), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-3 text-right text-xs", style: { color: C.sub } }, "Closing value →"), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-3 text-right font-mono font-bold", style: { color: C.green } }, fmt(totals.closingVal)))))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm" }, /* @__PURE__ */ React.createElement(MiniStat, { label: "Opening value", v: totals.openingVal }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Purchases", v: totals.purchasedVal, c: C.amber }), /* @__PURE__ */ React.createElement(MiniStat, { label: "COGS (used + wastage)", v: totals.cogs, c: C.red }), /* @__PURE__ */ React.createElement(MiniStat, { label: "Closing value", v: totals.closingVal, c: C.green })), /* @__PURE__ */ React.createElement("p", { className: "text-xs", style: { color: C.sub } }, "Month-end check: count your real shelf stock and compare with Closing. Any gap = hidden loss (spillage, theft, free drinks) — record it in Wastage so your numbers stay honest."));
}
function Menu({ products, items, addProduct, editProduct, deleteProduct, productCost, itemMap, go }) {
  const emptyForm = { name: "", price: "", recipe: [] };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  if (items.length === 0) {
    return /* @__PURE__ */ React.createElement(Card, { className: "p-8 text-center" }, /* @__PURE__ */ React.createElement(Package, { size: 26, className: "mx-auto mb-2", style: { color: C.sub } }), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-4", style: { color: C.sub } }, "Recipes are built from your items — add items first (beans, milk, cups…)."), /* @__PURE__ */ React.createElement(Btn, { onClick: () => go("items") }, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Add items"));
  }
  const addIngredient = () => setForm({ ...form, recipe: [...form.recipe, { itemId: items[0].id, qty: "" }] });
  const setIng = (i, patch) => setForm({ ...form, recipe: form.recipe.map((r, idx) => idx === i ? { ...r, ...patch } : r) });
  const removeIng = (i) => setForm({ ...form, recipe: form.recipe.filter((_, idx) => idx !== i) });
  const submit = () => {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      price: num(form.price),
      recipe: form.recipe.filter((r) => r.itemId && num(r.qty) > 0).map((r) => {
        const it = itemMap[r.itemId];
        const { f } = subUnit(it?.unit || "pcs");
        return { itemId: r.itemId, qty: num(r.qty) / f };
      })
    };
    if (editingId) {
      editProduct(editingId, payload);
      setEditingId(null);
    } else addProduct(payload);
    setForm(emptyForm);
  };
  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      price: p.price,
      recipe: (p.recipe || []).map((r) => {
        const it = itemMap[r.itemId];
        const { f } = subUnit(it?.unit || "pcs");
        return { itemId: r.itemId, qty: Math.round(r.qty * f * 100) / 100 };
      })
    });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Menu & Recipes"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "Define each drink once — e.g. Cappuccino = 18 g coffee + 120 ml milk + 1 cup + 1 lid. Then Daily Sales deducts stock automatically.")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, editingId ? "Edit menu item" : "Add a menu item"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-3" }, /* @__PURE__ */ React.createElement("div", { className: "col-span-2" }, /* @__PURE__ */ React.createElement(Field, { label: "Product name" }, /* @__PURE__ */ React.createElement(Input, { value: form.name, placeholder: "e.g. Cappuccino", onChange: (e) => setForm({ ...form, name: e.target.value }) }))), /* @__PURE__ */ React.createElement(Field, { label: "Selling price (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: form.price, placeholder: "0.00", onChange: (e) => setForm({ ...form, price: e.target.value }) }))), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 mb-3" }, /* @__PURE__ */ React.createElement("span", { className: "block text-xs font-medium", style: { color: C.sub } }, "Recipe — what one ", form.name || "drink", " uses:"), form.recipe.map((r, i) => {
    const it = itemMap[r.itemId];
    const { label } = subUnit(it?.unit || "pcs");
    return /* @__PURE__ */ React.createElement("div", { key: i, className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "flex-1" }, /* @__PURE__ */ React.createElement(Select, { value: r.itemId, onChange: (e) => setIng(i, { itemId: e.target.value }) }, items.map((x) => /* @__PURE__ */ React.createElement("option", { key: x.id, value: x.id }, x.name)))), /* @__PURE__ */ React.createElement(
      Input,
      {
        type: "number",
        min: "0",
        step: "any",
        value: r.qty,
        placeholder: "0",
        style: { width: 90 },
        onChange: (e) => setIng(i, { qty: e.target.value }),
        className: "text-right font-mono"
      }
    ), /* @__PURE__ */ React.createElement("span", { className: "text-xs w-8", style: { color: C.sub } }, label), /* @__PURE__ */ React.createElement("button", { onClick: () => removeIng(i), className: "p-1.5 rounded-lg", style: { color: C.red } }, /* @__PURE__ */ React.createElement(X, { size: 15 })));
  }), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", small: true, onClick: addIngredient }, /* @__PURE__ */ React.createElement(Plus, { size: 13 }), " Add ingredient")), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Btn, { onClick: submit }, editingId ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Check, { size: 15 }), " Save changes") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Add to menu")), editingId && /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: () => {
    setEditingId(null);
    setForm(emptyForm);
  } }, /* @__PURE__ */ React.createElement(X, { size: 15 }), " Cancel"))), /* @__PURE__ */ React.createElement("div", { className: "grid sm:grid-cols-2 gap-3" }, products.map((p) => {
    const cost = productCost(p);
    const margin = p.price > 0 ? (p.price - cost) / p.price * 100 : 0;
    return /* @__PURE__ */ React.createElement(Card, { key: p.id, className: "p-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("div", { className: "font-display font-semibold" }, p.name), /* @__PURE__ */ React.createElement("div", { className: "text-xs font-mono mt-0.5", style: { color: C.sub } }, "Price ", fmt(p.price), " · Cost ", fmt(cost), " · ", /* @__PURE__ */ React.createElement("span", { style: { color: margin >= 60 ? C.green : margin >= 40 ? C.amber : C.red } }, "Margin ", Math.round(margin), "%"))), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", small: true, onClick: () => startEdit(p) }, /* @__PURE__ */ React.createElement(Pencil, { size: 13 })), /* @__PURE__ */ React.createElement(Btn, { kind: "danger", small: true, onClick: () => {
      if (confirm(`Delete "${p.name}" from the menu?`)) deleteProduct(p.id);
    } }, /* @__PURE__ */ React.createElement(Trash2, { size: 13 }))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-1.5 mt-2.5" }, (p.recipe || []).map((r, i) => {
      const it = itemMap[r.itemId];
      if (!it) return null;
      const { f, label } = subUnit(it.unit);
      return /* @__PURE__ */ React.createElement("span", { key: i, className: "text-xs rounded-full px-2.5 py-1", style: { background: C.bg, color: C.sub } }, fmtQty(r.qty * f), " ", label, " ", it.name);
    }), (!p.recipe || p.recipe.length === 0) && /* @__PURE__ */ React.createElement("span", { className: "text-xs", style: { color: C.amber } }, "No recipe — stock won't be deducted for this item.")));
  })));
}
function Items({ items, addItem, editItem, deleteItem, loadSamples }) {
  const empty = { name: "", category: CATEGORIES[0], unit: "kg", cost: "", minStock: "" };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const submit = () => {
    if (!form.name.trim()) return;
    const payload = { name: form.name.trim(), category: form.category, unit: form.unit, cost: num(form.cost), minStock: num(form.minStock) };
    if (editingId) {
      editItem(editingId, payload);
      setEditingId(null);
    } else addItem(payload);
    setForm(empty);
  };
  const startEdit = (it) => {
    setEditingId(it.id);
    setForm({ name: it.name, category: it.category, unit: it.unit, cost: it.cost, minStock: it.minStock || "" });
  };
  const grouped = CATEGORIES.map((c) => ({ c, list: items.filter((i) => i.category === c) })).filter((g) => g.list.length);
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Items"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "Raw materials you buy. Tip: use kg / L for bulk items — recipes will use g / ml automatically. Use pcs for cups & lids.")), items.length === 0 && /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: loadSamples }, "Load full sample setup")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, editingId ? "Edit item" : "Add a new item"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 md:grid-cols-6 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "col-span-2" }, /* @__PURE__ */ React.createElement(Field, { label: "Item name" }, /* @__PURE__ */ React.createElement(Input, { value: form.name, placeholder: "e.g. Espresso Blend Beans", onChange: (e) => setForm({ ...form, name: e.target.value }) }))), /* @__PURE__ */ React.createElement(Field, { label: "Category" }, /* @__PURE__ */ React.createElement(Select, { value: form.category, onChange: (e) => setForm({ ...form, category: e.target.value }) }, CATEGORIES.map((c) => /* @__PURE__ */ React.createElement("option", { key: c }, c)))), /* @__PURE__ */ React.createElement(Field, { label: "Unit" }, /* @__PURE__ */ React.createElement(Select, { value: form.unit, onChange: (e) => setForm({ ...form, unit: e.target.value }) }, UNITS.map((u) => /* @__PURE__ */ React.createElement("option", { key: u }, u)))), /* @__PURE__ */ React.createElement(Field, { label: "Cost per unit (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: form.cost, placeholder: "0.00", onChange: (e) => setForm({ ...form, cost: e.target.value }) })), /* @__PURE__ */ React.createElement(Field, { label: "Min stock (alert)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: form.minStock, placeholder: "optional", onChange: (e) => setForm({ ...form, minStock: e.target.value }) }))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-3" }, /* @__PURE__ */ React.createElement(Btn, { onClick: submit }, editingId ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Check, { size: 15 }), " Save changes") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Add item")), editingId && /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: () => {
    setEditingId(null);
    setForm(empty);
  } }, /* @__PURE__ */ React.createElement(X, { size: 15 }), " Cancel"))), grouped.map((g) => /* @__PURE__ */ React.createElement(Card, { key: g.c, className: "overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "px-4 py-2.5 text-xs font-semibold", style: { background: C.bg, color: C.sub, borderBottom: `1px solid ${C.line}` } }, g.c, " · ", g.list.length), g.list.map((it, i) => /* @__PURE__ */ React.createElement("div", { key: it.id, className: "flex items-center gap-3 px-4 py-2.5 text-sm", style: { borderBottom: i < g.list.length - 1 ? `1px solid ${C.line}` : "none" } }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("div", { className: "font-medium" }, it.name), /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: C.sub } }, fmt(it.cost), " SAR / ", it.unit, it.minStock > 0 ? ` · alert below ${fmtQty(it.minStock)} ${it.unit}` : "")), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", small: true, onClick: () => startEdit(it) }, /* @__PURE__ */ React.createElement(Pencil, { size: 13 }), " Edit"), /* @__PURE__ */ React.createElement(Btn, { kind: "danger", small: true, onClick: () => {
    if (confirm(`Delete "${it.name}"? Its stock records and recipe uses will be removed.`)) deleteItem(it.id);
  } }, /* @__PURE__ */ React.createElement(Trash2, { size: 13 })))))));
}
function Reports({ shop, month, rows, totals, revenue, expenses, setExpenses, grossProfit, netProfit, exportCSV, sales, avgTicket, menuRevenue }) {
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Month-end report — ", monthLabel(month)), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, shop.name, ". Change the month from the selector at the top.")), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: exportCSV }, /* @__PURE__ */ React.createElement(Download, { size: 15 }), " Download CSV")), /* @__PURE__ */ React.createElement("div", { className: "grid md:grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Sales summary"), /* @__PURE__ */ React.createElement("div", { className: "space-y-1.5 text-sm" }, /* @__PURE__ */ React.createElement(Row, { label: "Revenue (payments received)", value: revenue, bold: true, color: C.green }), /* @__PURE__ */ React.createElement(Row, { label: "Menu-price total (cross-check)", value: menuRevenue }), /* @__PURE__ */ React.createElement(Row, { label: "Customers", value: sales.customers, suffix: "" }), /* @__PURE__ */ React.createElement(Row, { label: "Items sold", value: sales.drinks, suffix: "" }), /* @__PURE__ */ React.createElement(Row, { label: "Average per customer", value: avgTicket }), /* @__PURE__ */ React.createElement("div", { style: { borderTop: `1px solid ${C.line}` } }), /* @__PURE__ */ React.createElement(Row, { label: "Cash", value: sales.cash }), /* @__PURE__ */ React.createElement(Row, { label: "Card", value: sales.card }), /* @__PURE__ */ React.createElement(Row, { label: "Online", value: sales.online }))), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Other expenses this month"), /* @__PURE__ */ React.createElement(Field, { label: "Rent, salaries, electricity, delivery… (SAR)" }, /* @__PURE__ */ React.createElement(Input, { type: "number", min: "0", step: "any", value: expenses || "", placeholder: "0.00", onChange: (e) => setExpenses(num(e.target.value)) })), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-2", style: { color: C.sub } }, "Everything that isn't stock — enter one combined total for the month.")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Profit & loss"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 text-sm" }, /* @__PURE__ */ React.createElement(Row, { label: "Sales revenue", value: revenue }), /* @__PURE__ */ React.createElement(Row, { label: "− COGS (used + wastage)", value: -totals.cogs, negative: true }), /* @__PURE__ */ React.createElement("div", { style: { borderTop: `1px solid ${C.line}` } }), /* @__PURE__ */ React.createElement(Row, { label: "Gross profit", value: grossProfit, bold: true, color: grossProfit >= 0 ? C.green : C.red }), /* @__PURE__ */ React.createElement(Row, { label: "− Other expenses", value: -expenses, negative: true }), /* @__PURE__ */ React.createElement("div", { style: { borderTop: `1px solid ${C.line}` } }), /* @__PURE__ */ React.createElement(Row, { label: "Net profit / loss", value: netProfit, bold: true, color: netProfit >= 0 ? C.green : C.red })))), /* @__PURE__ */ React.createElement(Card, { className: "overflow-x-auto" }, /* @__PURE__ */ React.createElement("table", { className: "w-full text-sm", style: { minWidth: 920 } }, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", { style: { borderBottom: `1px solid ${C.line}`, color: C.sub }, className: "text-xs" }, /* @__PURE__ */ React.createElement("th", { className: "text-left font-medium px-4 py-3" }, "Item"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Opening"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Purchased"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Used (auto)"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Wastage"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Closing"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Opening SAR"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "Purchases SAR"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-2 py-3" }, "COGS SAR"), /* @__PURE__ */ React.createElement("th", { className: "text-right font-medium px-4 py-3" }, "Closing SAR"))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((r) => /* @__PURE__ */ React.createElement("tr", { key: r.id, style: { borderBottom: `1px solid ${C.line}` } }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5 font-medium" }, r.name), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmtQty(r.opening)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmtQty(r.purchased)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.blue } }, fmtQty(r.auto)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono" }, fmtQty(r.waste)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono font-semibold", style: { color: r.negative ? C.red : C.ink } }, fmtQty(r.closing)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.sub } }, fmt(r.openingVal)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.sub } }, fmt(r.purchasedVal)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-2.5 text-right font-mono", style: { color: C.red } }, fmt(r.cogs)), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-2.5 text-right font-mono", style: { color: C.green } }, fmt(r.closingVal))))), /* @__PURE__ */ React.createElement("tfoot", null, /* @__PURE__ */ React.createElement("tr", { style: { background: C.greenSoft }, className: "font-semibold" }, /* @__PURE__ */ React.createElement("td", { className: "px-4 py-3" }, "TOTAL"), /* @__PURE__ */ React.createElement("td", { colSpan: 5 }), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-3 text-right font-mono" }, fmt(totals.openingVal)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-3 text-right font-mono", style: { color: C.amber } }, fmt(totals.purchasedVal)), /* @__PURE__ */ React.createElement("td", { className: "px-2 py-3 text-right font-mono", style: { color: C.red } }, fmt(totals.cogs)), /* @__PURE__ */ React.createElement("td", { className: "px-4 py-3 text-right font-mono", style: { color: C.green } }, fmt(totals.closingVal)))))));
}
function BackupSync({ data, setData }) {
  const fileRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [pendingImport, setPendingImport] = useState(null);
  const exportBackup = () => {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const a = document.createElement("a");
    const stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    a.href = URL.createObjectURL(blob);
    a.download = `brewstock-backup-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus({ type: "ok", msg: "Backup file downloaded. Send this file to your other device (WhatsApp, email, Drive, USB)." });
  };
  const onFilePicked = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.shops || !parsed.items) throw new Error("not a valid backup");
        setPendingImport(parsed);
        setStatus(null);
      } catch (err) {
        setStatus({ type: "err", msg: "This doesn't look like a valid BrewStock backup file." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };
  const confirmImport = () => {
    setData(pendingImport);
    setPendingImport(null);
    setStatus({ type: "ok", msg: "Data restored on this device. All shops, items, sales and stock are now updated." });
  };
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4 max-w-2xl" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Backup & Sync"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "Your data lives only on this device's browser. To see the same data on another computer or phone, export a backup here and import it there.")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-2 flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(Download, { size: 15 }), " Export backup"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-3", style: { color: C.sub } }, "Downloads a single file with everything — all shops, items, recipes, daily sales, and stock records."), /* @__PURE__ */ React.createElement(Btn, { onClick: exportBackup }, /* @__PURE__ */ React.createElement(Download, { size: 15 }), " Download backup file")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-2 flex items-center gap-1.5" }, /* @__PURE__ */ React.createElement(ArrowRight, { size: 15 }), " Import backup (restore on this device)"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mb-3", style: { color: C.sub } }, "Choose a backup file exported earlier from another device. ", /* @__PURE__ */ React.createElement("b", null, "This will replace all data currently on this device"), " — export a backup from here first if you want to keep it."), /* @__PURE__ */ React.createElement("input", { ref: fileRef, type: "file", accept: "application/json", onChange: onFilePicked, className: "hidden" }), /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", onClick: () => fileRef.current?.click() }, "Choose backup file…")), status && /* @__PURE__ */ React.createElement("div", { className: "text-sm rounded-lg px-4 py-3", style: { background: status.type === "ok" ? C.greenSoft : C.redSoft, color: status.type === "ok" ? C.green : C.red } }, status.msg), pendingImport && /* @__PURE__ */ React.createElement(Card, { className: "p-4", style: { borderColor: C.amber } }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-2" }, /* @__PURE__ */ React.createElement(AlertTriangle, { size: 18, style: { color: C.amber }, className: "mt-0.5 flex-shrink-0" }), /* @__PURE__ */ React.createElement("div", { className: "flex-1" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-medium mb-1" }, "Replace this device's data?"), /* @__PURE__ */ React.createElement("p", { className: "text-xs mb-3", style: { color: C.sub } }, "The file contains ", pendingImport.shops?.length || 0, " shop(s). Everything currently on this device will be overwritten and cannot be undone."), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Btn, { small: true, onClick: confirmImport }, /* @__PURE__ */ React.createElement(Check, { size: 13 }), " Yes, restore this data"), /* @__PURE__ */ React.createElement(Btn, { small: true, kind: "ghost", onClick: () => setPendingImport(null) }, /* @__PURE__ */ React.createElement(X, { size: 13 }), " Cancel"))))), /* @__PURE__ */ React.createElement(Card, { className: "p-4", style: { background: C.bg } }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-2" }, "How to keep two devices in sync"), /* @__PURE__ */ React.createElement("ol", { className: "text-sm space-y-1.5 list-decimal pl-4", style: { color: C.sub } }, /* @__PURE__ */ React.createElement("li", null, "On Device A (say, your shop counter PC), come here and click ", /* @__PURE__ */ React.createElement("b", null, "Download backup file"), "."), /* @__PURE__ */ React.createElement("li", null, "Send that file to Device B — WhatsApp to yourself, email, Google Drive, or a USB stick."), /* @__PURE__ */ React.createElement("li", null, "On Device B, open BrewStock → Backup & Sync → ", /* @__PURE__ */ React.createElement("b", null, "Choose backup file"), " → pick the file → confirm restore."), /* @__PURE__ */ React.createElement("li", null, "Do this each time you want Device B to catch up with Device A's latest numbers.")), /* @__PURE__ */ React.createElement("p", { className: "text-xs mt-3", style: { color: C.sub } }, "This is a manual, one-way copy — not live sync. For every device to update automatically and instantly, the app would need to move to an online database. Ask any time if you'd like help setting that up.")));
}
function Shops({ shops, activeShop, addShop, deleteShop, setActive }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-4 max-w-2xl" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "font-display text-xl font-bold" }, "Shops"), /* @__PURE__ */ React.createElement("p", { className: "text-sm mt-0.5", style: { color: C.sub } }, "Each shop keeps its own menu, items, sales, and reports — ready for your second branch.")), /* @__PURE__ */ React.createElement(Card, { className: "p-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-display font-semibold text-sm mb-3" }, "Add a new shop"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-3" }, /* @__PURE__ */ React.createElement(Field, { label: "Shop name" }, /* @__PURE__ */ React.createElement(Input, { value: name, placeholder: "e.g. BrewStop — Branch 2", onChange: (e) => setName(e.target.value) })), /* @__PURE__ */ React.createElement(Field, { label: "Location" }, /* @__PURE__ */ React.createElement(Input, { value: location, placeholder: "e.g. Jeddah", onChange: (e) => setLocation(e.target.value) }))), /* @__PURE__ */ React.createElement(Btn, { style: { marginTop: 12 }, disabled: !name.trim(), onClick: () => {
    addShop(name.trim(), location.trim());
    setName("");
    setLocation("");
  } }, /* @__PURE__ */ React.createElement(Plus, { size: 15 }), " Add shop")), shops.map((s) => /* @__PURE__ */ React.createElement(Card, { key: s.id, className: "p-4 flex items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "w-9 h-9 rounded-lg flex items-center justify-center", style: { background: s.id === activeShop ? C.green : C.bg } }, /* @__PURE__ */ React.createElement(Store, { size: 16, color: s.id === activeShop ? "#fff" : C.sub })), /* @__PURE__ */ React.createElement("div", { className: "mr-auto" }, /* @__PURE__ */ React.createElement("div", { className: "font-medium text-sm" }, s.name), /* @__PURE__ */ React.createElement("div", { className: "text-xs", style: { color: C.sub } }, s.location || "—", s.id === activeShop ? " · currently open" : "")), s.id !== activeShop && /* @__PURE__ */ React.createElement(Btn, { kind: "ghost", small: true, onClick: () => setActive(s.id) }, "Switch to this shop"), shops.length > 1 && /* @__PURE__ */ React.createElement(Btn, { kind: "danger", small: true, onClick: () => {
    if (confirm(`Delete "${s.name}" and ALL its data? This cannot be undone.`)) deleteShop(s.id);
  } }, /* @__PURE__ */ React.createElement(Trash2, { size: 13 })))));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(CoffeeInventory));

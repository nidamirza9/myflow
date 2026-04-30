import { useState, useEffect, useRef } from "react";

// ── STORAGE (localStorage-backed, mirrors original db API) ────────────
const db = {
  async get(k) {
    try {
      const r = localStorage.getItem(k);
      return r ? JSON.parse(r) : null;
    } catch { return null; }
  },
  async set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  }
};

const today = () => new Date().toISOString().split("T")[0];

// ── AUTH ─────────────────────────────────────────────────────────────
function Auth({ onAuth }) {
  const [tab, setTab] = useState("in");
  const [f, setF] = useState({ name: "", email: "", pass: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true); setErr("");
    const users = await db.get("users") || {};
    if (tab === "up") {
      if (!f.name || !f.email || !f.pass) { setErr("All fields required"); setBusy(false); return; }
      if (users[f.email]) { setErr("Email already registered"); setBusy(false); return; }
      users[f.email] = { name: f.name, email: f.email, pass: f.pass };
      await db.set("users", users);
      onAuth({ name: f.name, email: f.email });
    } else {
      if (!f.email || !f.pass) { setErr("Enter email & password"); setBusy(false); return; }
      const u = users[f.email];
      if (!u || u.pass !== f.pass) { setErr("Invalid credentials"); setBusy(false); return; }
      onAuth({ name: u.name, email: u.email });
    }
    setBusy(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#060d1f", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, fontFamily: "'DM Sans', system-ui" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea, button { font-family: 'DM Sans', system-ui; }
        input:focus, textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0e1a30; } ::-webkit-scrollbar-thumb { background: #1e3050; border-radius: 4px; }
      `}</style>
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-15%", right: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, #f59e0b18, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "-15%", left: "-10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, #6366f115, transparent 70%)" }} />
      </div>
      <div style={{ width: "100%", maxWidth: 400, background: "#0e1a30", border: "1px solid #1a2d4a", borderRadius: 20, padding: "44px 36px", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: "#f59e0b", marginBottom: 6 }}>✦ MyFlow</div>
          <p style={{ color: "#4a6080", fontSize: 13 }}>Your personal productivity sanctuary</p>
        </div>
        <div style={{ display: "flex", background: "#0a1424", borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {[["in", "Sign In"], ["up", "Sign Up"]].map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)} style={{ flex: 1, padding: "9px 0", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "none", background: tab === v ? "#f59e0b" : "transparent", color: tab === v ? "#060d1f" : "#4a6080", transition: "all 0.2s" }}>{l}</button>
          ))}
        </div>
        {[...(tab === "up" ? [{ k: "name", ph: "Full Name", t: "text" }] : []), { k: "email", ph: "Email", t: "email" }, { k: "pass", ph: "Password", t: "password" }].map(({ k, ph, t }) => (
          <input key={k} type={t} placeholder={ph} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} onKeyDown={e => e.key === "Enter" && submit()}
            style={{ width: "100%", background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 12, padding: "12px 14px", fontSize: 14, marginBottom: 10, display: "block" }} />
        ))}
        {err && <p style={{ color: "#f87171", fontSize: 12, marginBottom: 10, textAlign: "center" }}>{err}</p>}
        <button onClick={submit} disabled={busy} style={{ width: "100%", padding: "13px", borderRadius: 12, background: "linear-gradient(135deg, #f59e0b, #fbbf24)", color: "#060d1f", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", opacity: busy ? 0.7 : 1, transition: "opacity 0.2s", marginTop: 4 }}>
          {busy ? "..." : tab === "in" ? "Sign In" : "Create Account"}
        </button>
        <p style={{ color: "#2a4060", fontSize: 11, textAlign: "center", marginTop: 16 }}>Your data is saved locally in this browser</p>
      </div>
    </div>
  );
}

// ── NAV ───────────────────────────────────────────────────────────────
const PAGES = [
  { id: "home", icon: "⬡", label: "Home" },
  { id: "tasks", icon: "✓", label: "Tasks" },
  { id: "time", icon: "◷", label: "Timesheet" },
  { id: "dhikr", icon: "☾", label: "Dhikr" },
  { id: "learn", icon: "◈", label: "Learning" },
  { id: "english", icon: "✦", label: "English AI" },
];

function Shell({ user, onLogout, page, setPage }) {
  const [mobileNav, setMobileNav] = useState(false);
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#060d1f", color: "#c8d8f0", fontFamily: "'DM Sans', system-ui" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea, button { font-family: 'DM Sans', system-ui; }
        input:focus, textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0e1a30; } ::-webkit-scrollbar-thumb { background: #1e3050; border-radius: 4px; }
        @media (max-width: 700px) { .sidebar { display: none !important; } .mobile-bar { display: flex !important; } .main-content { padding: 20px 16px !important; } }
      `}</style>

      {/* Desktop Sidebar */}
      <aside className="sidebar" style={{ width: 210, background: "#0a1424", borderRight: "1px solid #1a2d4a", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid #1a2d4a" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#f59e0b" }}>✦ MyFlow</div>
        </div>
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {PAGES.map(p => (
            <button key={p.id} onClick={() => setPage(p.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, marginBottom: 3,
              background: page === p.id ? "#f59e0b18" : "transparent", color: page === p.id ? "#f59e0b" : "#4a6080",
              border: page === p.id ? "1px solid #f59e0b30" : "1px solid transparent",
              fontSize: 13, fontWeight: page === p.id ? 600 : 400, cursor: "pointer", transition: "all 0.15s", textAlign: "left"
            }}>
              <span style={{ fontSize: 15 }}>{p.icon}</span>{p.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #1a2d4a" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#9ab0cc", marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
          <div style={{ fontSize: 11, color: "#2a4060", marginBottom: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
          <button onClick={onLogout} style={{ fontSize: 12, color: "#2a4060", background: "transparent", border: "none", cursor: "pointer", padding: 0 }}>Sign out →</button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="mobile-bar" style={{ display: "none", position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "#0a1424", borderBottom: "1px solid #1a2d4a", padding: "12px 16px", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#f59e0b" }}>✦ MyFlow</div>
        <button onClick={() => setMobileNav(v => !v)} style={{ background: "transparent", border: "1px solid #1a2d4a", borderRadius: 8, color: "#f59e0b", padding: "6px 10px", cursor: "pointer", fontSize: 16 }}>☰</button>
      </div>

      {/* Mobile dropdown nav */}
      {mobileNav && (
        <div style={{ position: "fixed", top: 53, left: 0, right: 0, zIndex: 99, background: "#0a1424", borderBottom: "1px solid #1a2d4a", padding: "8px 12px" }}>
          {PAGES.map(p => (
            <button key={p.id} onClick={() => { setPage(p.id); setMobileNav(false); }} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, marginBottom: 2,
              background: page === p.id ? "#f59e0b18" : "transparent", color: page === p.id ? "#f59e0b" : "#4a6080",
              border: "none", fontSize: 13, fontWeight: page === p.id ? 600 : 400, cursor: "pointer", textAlign: "left"
            }}>
              <span>{p.icon}</span>{p.label}
            </button>
          ))}
          <button onClick={onLogout} style={{ fontSize: 12, color: "#2a4060", background: "transparent", border: "none", cursor: "pointer", padding: "8px 12px" }}>Sign out →</button>
        </div>
      )}

      <main className="main-content" style={{ flex: 1, padding: "36px 40px", overflowY: "auto", maxHeight: "100vh", marginTop: 0 }}>
        <div style={{ paddingTop: 0 }} className="page-wrap">
          {page === "home" && <HomePage user={user} setPage={setPage} />}
          {page === "tasks" && <TasksPage />}
          {page === "time" && <TimePage />}
          {page === "dhikr" && <DhikrPage />}
          {page === "learn" && <LearnPage />}
          {page === "english" && <EnglishPage />}
        </div>
      </main>
    </div>
  );
}

// ── HOME ─────────────────────────────────────────────────────────────
function HomePage({ user, setPage }) {
  const [stats, setStats] = useState({ pending: 0, dhikr: 0, sessions: 0, hours: 0 });
  useEffect(() => {
    (async () => {
      const tasks = await db.get("tasks") || [];
      const dhikr = await db.get(`dhikr_${today()}`) || {};
      const learning = await db.get("learning") || [];
      const time = await db.get("timesheet") || [];
      const d = new Date().toDateString();
      setStats({
        pending: tasks.filter(t => !t.done).length,
        dhikr: Object.values(dhikr).reduce((a, b) => a + b, 0),
        sessions: learning.filter(l => new Date(l.date).toDateString() === d).length,
        hours: time.filter(t => new Date(t.date).toDateString() === d).reduce((a, t) => a + (t.hours || 0), 0)
      });
    })();
  }, []);
  const hr = new Date().getHours();
  const greet = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
  const cards = [
    { label: "Pending Tasks", val: stats.pending, color: "#60a5fa", page: "tasks", icon: "✓" },
    { label: "Dhikr Today", val: stats.dhikr, color: "#a78bfa", page: "dhikr", icon: "☾" },
    { label: "Today's Sessions", val: stats.sessions, color: "#34d399", page: "learn", icon: "◈" },
    { label: "Hours Logged", val: `${stats.hours.toFixed(1)}h`, color: "#f59e0b", page: "time", icon: "◷" },
  ];
  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, color: "#dde8f8", marginBottom: 4 }}>{greet}, {user.name.split(" ")[0]} 👋</h1>
      <p style={{ color: "#3a5070", fontSize: 14, marginBottom: 36 }}>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 28 }}>
        {cards.map(c => (
          <button key={c.label} onClick={() => setPage(c.page)} style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 18, padding: "22px 22px", textAlign: "left", cursor: "pointer", position: "relative", overflow: "hidden", transition: "border-color 0.2s" }}>
            <div style={{ position: "absolute", right: -8, top: -8, fontSize: 60, opacity: 0.05 }}>{c.icon}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: c.color, marginBottom: 4 }}>{c.val}</div>
            <div style={{ color: "#3a5070", fontSize: 12 }}>{c.label}</div>
          </button>
        ))}
      </div>
      <div style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 18, padding: "22px 24px" }}>
        <div style={{ color: "#f59e0b", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Daily Inspiration</div>
        <p style={{ color: "#9ab0cc", fontSize: 15, lineHeight: 1.75, fontStyle: "italic" }}>"The most beloved deeds to Allah are those done consistently, even if they are small."</p>
        <p style={{ color: "#2a4060", fontSize: 12, marginTop: 8 }}>— Prophet Muhammad ﷺ</p>
      </div>
    </div>
  );
}

// ── TASKS ────────────────────────────────────────────────────────────
function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState("medium");
  useEffect(() => { db.get("tasks").then(t => setTasks(t || [])); }, []);
  const save = async t => { setTasks(t); await db.set("tasks", t); };
  const add = () => { if (!input.trim()) return; save([{ id: Date.now(), text: input, priority, done: false }, ...tasks]); setInput(""); };
  const toggle = id => save(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const del = id => save(tasks.filter(t => t.id !== id));
  const pc = { high: "#f87171", medium: "#f59e0b", low: "#34d399" };
  const inp = { background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 12, padding: "11px 14px", fontSize: 14 };
  return (
    <div>
      <PageHead title="Tasks" sub="Manage your daily work" icon="✓" />
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Add a new task..." style={{ ...inp, flex: 1, minWidth: 180 }} />
        <select value={priority} onChange={e => setPriority(e.target.value)} style={{ ...inp, cursor: "pointer" }}>
          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <button onClick={add} style={{ padding: "11px 22px", background: "#f59e0b", color: "#060d1f", borderRadius: 12, fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}>Add</button>
      </div>
      {tasks.length === 0 && <Empty text="No tasks yet. Add your first task above!" />}
      {tasks.map(t => (
        <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 12, padding: "12px 16px", marginBottom: 8, opacity: t.done ? 0.45 : 1, transition: "opacity 0.2s" }}>
          <button onClick={() => toggle(t.id)} style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${t.done ? "#34d399" : "#1a2d4a"}`, background: t.done ? "#34d399" : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {t.done && <span style={{ color: "#060d1f", fontSize: 11, fontWeight: 900 }}>✓</span>}
          </button>
          <span style={{ flex: 1, fontSize: 14, color: "#c8d8f0", textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
          <span style={{ fontSize: 11, color: pc[t.priority], background: pc[t.priority] + "22", padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>{t.priority}</span>
          <button onClick={() => del(t.id)} style={{ color: "#2a4060", background: "transparent", border: "none", fontSize: 20, cursor: "pointer", lineHeight: 1, padding: "0 2px" }}>×</button>
        </div>
      ))}
    </div>
  );
}

// ── TIMESHEET ────────────────────────────────────────────────────────
function TimePage() {
  const [entries, setEntries] = useState([]);
  const [f, setF] = useState({ project: "", task: "", hours: "", date: today() });
  useEffect(() => { db.get("timesheet").then(e => setEntries(e || [])); }, []);
  const save = async e => { setEntries(e); await db.set("timesheet", e); };
  const add = () => { if (!f.project || !f.hours) return; save([{ id: Date.now(), ...f, hours: parseFloat(f.hours) }, ...entries]); setF({ project: "", task: "", hours: "", date: today() }); };
  const inp = { background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 10, padding: "10px 12px", fontSize: 13 };
  return (
    <div>
      <PageHead title="Timesheet" sub="Track your work hours" icon="◷" />
      <div style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 18, padding: "20px 22px", marginBottom: 22 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <input placeholder="Project name" value={f.project} onChange={e => setF({ ...f, project: e.target.value })} style={inp} />
          <input placeholder="Task description" value={f.task} onChange={e => setF({ ...f, task: e.target.value })} style={inp} />
          <input placeholder="Hours" type="number" value={f.hours} onChange={e => setF({ ...f, hours: e.target.value })} style={inp} />
          <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} style={{ ...inp, colorScheme: "dark" }} />
        </div>
        <button onClick={add} style={{ padding: "9px 20px", background: "#f59e0b", color: "#060d1f", borderRadius: 10, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer" }}>Log Time</button>
      </div>
      <div style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 12, padding: "10px 18px", marginBottom: 18, display: "inline-block", fontSize: 13, color: "#3a5070" }}>
        Total hours: <span style={{ color: "#f59e0b", fontWeight: 700 }}>{entries.reduce((a, e) => a + (e.hours || 0), 0).toFixed(1)}h</span>
      </div>
      {entries.length === 0 && <Empty text="No time entries yet." />}
      {entries.map(e => (
        <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 12, padding: "12px 16px", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
          <div><div style={{ fontSize: 14, fontWeight: 500, color: "#c8d8f0" }}>{e.project}</div>{e.task && <div style={{ fontSize: 12, color: "#3a5070", marginTop: 2 }}>{e.task}</div>}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 12, color: "#2a4060" }}>{e.date}</span>
            <span style={{ color: "#f59e0b", fontWeight: 700, fontSize: 15 }}>{e.hours}h</span>
            <button onClick={() => save(entries.filter(x => x.id !== e.id))} style={{ color: "#2a4060", background: "transparent", border: "none", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── DHIKR ────────────────────────────────────────────────────────────
const ADHKAR = [
  { id: "sub", ar: "سُبْحَانَ اللَّهِ", tr: "Subhanallah", en: "Glory be to Allah", target: 33 },
  { id: "alh", ar: "الْحَمْدُ لِلَّهِ", tr: "Alhamdulillah", en: "All praise to Allah", target: 33 },
  { id: "akb", ar: "اللَّهُ أَكْبَرُ", tr: "Allahu Akbar", en: "Allah is the Greatest", target: 34 },
  { id: "ast", ar: "أَسْتَغْفِرُ اللَّهَ", tr: "Astaghfirullah", en: "I seek forgiveness from Allah", target: 100 },
  { id: "lai", ar: "لَا إِلَٰهَ إِلَّا اللَّهُ", tr: "La ilaha illallah", en: "None worthy of worship but Allah", target: 100 },
];
function DhikrPage() {
  const key = `dhikr_${today()}`;
  const [counts, setCounts] = useState({});
  useEffect(() => { db.get(key).then(c => setCounts(c || {})); }, []);
  const tap = async id => { const next = { ...counts, [id]: (counts[id] || 0) + 1 }; setCounts(next); await db.set(key, next); };
  const reset = async id => { const next = { ...counts, [id]: 0 }; setCounts(next); await db.set(key, next); };
  return (
    <div>
      <PageHead title="Daily Dhikr" sub="Remember Allah throughout your day" icon="☾" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
        {ADHKAR.map(d => {
          const count = counts[d.id] || 0;
          const pct = Math.min(count / d.target * 100, 100);
          const done = count >= d.target;
          return (
            <div key={d.id} style={{ background: "#0a1424", border: `1px solid ${done ? "#34d39940" : "#1a2d4a"}`, borderRadius: 18, padding: "20px 20px 22px", position: "relative", overflow: "hidden", transition: "border-color 0.3s" }}>
              <div style={{ position: "absolute", bottom: 0, left: 0, height: 3, width: `${pct}%`, background: done ? "#34d399" : "#f59e0b", transition: "width 0.3s, background 0.3s" }} />
              <div style={{ fontSize: 20, color: "#f59e0b", fontFamily: "serif", marginBottom: 4, textAlign: "right", direction: "rtl", lineHeight: 1.6 }}>{d.ar}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#9ab0cc" }}>{d.tr}</div>
              <div style={{ fontSize: 11, color: "#2a4060", marginBottom: 16 }}>{d.en}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div><span style={{ fontSize: 30, fontWeight: 800, color: done ? "#34d399" : "#dde8f8" }}>{count}</span><span style={{ fontSize: 12, color: "#2a4060" }}>/{d.target}</span></div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => reset(d.id)} style={{ fontSize: 11, color: "#3a5070", background: "transparent", border: "1px solid #1a2d4a", borderRadius: 8, padding: "5px 10px", cursor: "pointer" }}>Reset</button>
                  <button onClick={() => tap(d.id)} style={{ padding: "7px 18px", background: done ? "#34d399" : "#f59e0b", color: "#060d1f", borderRadius: 9, fontSize: 14, fontWeight: 800, border: "none", cursor: "pointer", transition: "background 0.2s" }}>+1</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── LEARNING ─────────────────────────────────────────────────────────
function LearnPage() {
  const [logs, setLogs] = useState([]);
  const [f, setF] = useState({ topic: "", duration: "", notes: "", category: "Technical" });
  useEffect(() => { db.get("learning").then(l => setLogs(l || [])); }, []);
  const save = async l => { setLogs(l); await db.set("learning", l); };
  const add = () => { if (!f.topic) return; save([{ id: Date.now(), ...f, date: new Date().toISOString() }, ...logs]); setF({ topic: "", duration: "", notes: "", category: "Technical" }); };
  const cats = ["Technical", "Testing", "English", "Islamic", "Other"];
  const cc = { Technical: "#60a5fa", Testing: "#34d399", English: "#a78bfa", Islamic: "#f59e0b", Other: "#64748b" };
  const inp = { background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 10, padding: "10px 12px", fontSize: 13 };
  return (
    <div>
      <PageHead title="Learning Tracker" sub="Track your daily growth" icon="◈" />
      <div style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 18, padding: "20px 22px", marginBottom: 22 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
          <input placeholder="What did you learn today?" value={f.topic} onChange={e => setF({ ...f, topic: e.target.value })} style={inp} />
          <input placeholder="Duration (e.g. 1h)" value={f.duration} onChange={e => setF({ ...f, duration: e.target.value })} style={inp} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 10, marginBottom: 10 }}>
          <input placeholder="Notes (optional)" value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} style={inp} />
          <select value={f.category} onChange={e => setF({ ...f, category: e.target.value })} style={{ ...inp, cursor: "pointer" }}>
            {cats.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button onClick={add} style={{ padding: "10px 20px", background: "#f59e0b", color: "#060d1f", borderRadius: 10, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer" }}>Log</button>
      </div>
      <div style={{ fontSize: 13, color: "#3a5070", marginBottom: 16 }}>Total sessions: <span style={{ color: "#f59e0b", fontWeight: 700 }}>{logs.length}</span></div>
      {logs.length === 0 && <Empty text="Start logging your learning sessions!" />}
      {logs.map(l => (
        <div key={l.id} style={{ background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 12, padding: "12px 16px", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#c8d8f0" }}>{l.topic}</span>
              <span style={{ fontSize: 11, color: cc[l.category], background: cc[l.category] + "22", padding: "2px 9px", borderRadius: 20, fontWeight: 600 }}>{l.category}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {l.duration && <span style={{ fontSize: 12, color: "#f59e0b", fontWeight: 600 }}>{l.duration}</span>}
              <span style={{ fontSize: 11, color: "#2a4060" }}>{new Date(l.date).toLocaleDateString()}</span>
              <button onClick={() => save(logs.filter(x => x.id !== l.id))} style={{ color: "#2a4060", background: "transparent", border: "none", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>
          </div>
          {l.notes && <p style={{ fontSize: 12, color: "#3a5070", marginTop: 5 }}>{l.notes}</p>}
        </div>
      ))}
    </div>
  );
}

// ── ENGLISH AI ────────────────────────────────────────────────────────
function EnglishPage() {
  const [mode, setMode] = useState("chat");
  const [msgs, setMsgs] = useState([{ role: "assistant", text: "Hello! I'm your personal English tutor. I'll help you improve your English for work and daily life.\n\nYou can:\n• Chat naturally to practice speaking\n• Paste text for grammar correction\n• Ask for vocabulary lessons\n• Practice writing work emails\n\nWhat would you like to practice today?" }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("anthropic_key") || "");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const bottom = useRef(null);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const saveKey = (k) => { setApiKey(k); localStorage.setItem("anthropic_key", k); setShowKeyInput(false); };

  const send = async () => {
    if (!input.trim() || loading) return;
    if (!apiKey) { setShowKeyInput(true); return; }
    const txt = input.trim(); setInput("");
    const updated = [...msgs, { role: "user", text: txt }];
    setMsgs(updated); setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({
          model: "claude-opus-4-5",
          max_tokens: 1000,
          system: `You are a warm, expert English tutor helping a software tester improve their English. Be direct and practical.\n\nCurrent mode: ${mode}\n\nInstructions:\n- Keep responses short, clear, and focused\n- For corrections: show ❌ Incorrect → ✅ Correct clearly\n- For vocabulary: teach 3-5 words with simple examples\n- For email: help write professional software testing / work emails\n- Use simple language to explain grammar rules\n- Focus on practical everyday and professional English\n- Give brief, genuine encouragement when progress is made`,
          messages: updated.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }))
        })
      });
      const data = await res.json();
      setMsgs(p => [...p, { role: "assistant", text: data.content?.[0]?.text || "Sorry, something went wrong." }]);
    } catch {
      setMsgs(p => [...p, { role: "assistant", text: "Connection error. Please check your API key and try again." }]);
    }
    setLoading(false);
  };

  const modes = [
    { id: "chat", label: "💬 Free Chat" },
    { id: "correction", label: "✏️ Correction" },
    { id: "vocabulary", label: "📖 Vocabulary" },
    { id: "email", label: "📧 Work Email" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 72px)" }}>
      <PageHead title="English AI Tutor" sub="Practice and improve your English daily" icon="✦" />

      {showKeyInput && (
        <ApiKeyModal onSave={saveKey} onClose={() => setShowKeyInput(false)} />
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {modes.map(m => (
            <button key={m.id} onClick={() => setMode(m.id)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", border: "1px solid",
              background: mode === m.id ? "#f59e0b" : "transparent",
              color: mode === m.id ? "#060d1f" : "#3a5070",
              borderColor: mode === m.id ? "#f59e0b" : "#1a2d4a",
              transition: "all 0.2s"
            }}>{m.label}</button>
          ))}
        </div>
        <button onClick={() => setShowKeyInput(true)} style={{ fontSize: 11, color: apiKey ? "#34d399" : "#f87171", background: "transparent", border: "1px solid", borderColor: apiKey ? "#34d39940" : "#f8717140", borderRadius: 8, padding: "5px 10px", cursor: "pointer" }}>
          {apiKey ? "✓ API Key Set" : "⚠ Set API Key"}
        </button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", background: "#0a1424", border: "1px solid #1a2d4a", borderRadius: 18, padding: 16, marginBottom: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
            <div style={{ maxWidth: "78%", padding: "11px 15px", borderRadius: 14, fontSize: 14, lineHeight: 1.65, whiteSpace: "pre-wrap", background: m.role === "user" ? "#f59e0b" : "#0e1a30", color: m.role === "user" ? "#060d1f" : "#9ab0cc", fontWeight: m.role === "user" ? 500 : 400 }}>{m.text}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", marginBottom: 10 }}>
            <div style={{ background: "#0e1a30", color: "#3a5070", fontSize: 13, borderRadius: 12, padding: "10px 14px" }}>Thinking...</div>
          </div>
        )}
        <div ref={bottom} />
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          rows={2} placeholder="Type in English... (Enter to send, Shift+Enter for new line)"
          style={{ flex: 1, background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 14, padding: "11px 14px", fontSize: 14, resize: "none", lineHeight: 1.55, outline: "none" }} />
        <button onClick={send} disabled={loading} style={{ padding: "0 22px", background: "#f59e0b", color: "#060d1f", borderRadius: 14, fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", alignSelf: "stretch", opacity: loading ? 0.6 : 1, transition: "opacity 0.2s" }}>Send</button>
      </div>
    </div>
  );
}

function ApiKeyModal({ onSave, onClose }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000aa", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: "#0e1a30", border: "1px solid #1a2d4a", borderRadius: 18, padding: "32px 28px", maxWidth: 420, width: "100%" }} onClick={e => e.stopPropagation()}>
        <h3 style={{ color: "#dde8f8", fontSize: 18, marginBottom: 8, fontFamily: "'Playfair Display', serif" }}>Anthropic API Key</h3>
        <p style={{ color: "#3a5070", fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>Enter your Anthropic API key to use the AI Tutor. Get one free at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: "#f59e0b" }}>console.anthropic.com</a>. Your key is stored only in your browser.</p>
        <input value={val} onChange={e => setVal(e.target.value)} placeholder="sk-ant-..." style={{ width: "100%", background: "#0a1424", border: "1px solid #1a2d4a", color: "#c8d8f0", borderRadius: 10, padding: "11px 14px", fontSize: 13, marginBottom: 14, outline: "none", display: "block" }} />
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => onSave(val)} style={{ flex: 1, padding: "10px", background: "#f59e0b", color: "#060d1f", borderRadius: 10, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer" }}>Save Key</button>
          <button onClick={onClose} style={{ padding: "10px 16px", background: "transparent", color: "#3a5070", borderRadius: 10, fontSize: 13, border: "1px solid #1a2d4a", cursor: "pointer" }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── SHARED ────────────────────────────────────────────────────────────
function PageHead({ title, sub, icon }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: "#dde8f8", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#f59e0b" }}>{icon}</span> {title}
      </h2>
      <p style={{ color: "#3a5070", fontSize: 13, marginTop: 5 }}>{sub}</p>
    </div>
  );
}
function Empty({ text }) {
  return <div style={{ textAlign: "center", color: "#2a4060", fontSize: 14, padding: "40px 0" }}>{text}</div>;
}

// ── ROOT ──────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState("home");
  useEffect(() => { db.get("session").then(u => { setUser(u); setReady(true); }); }, []);
  const login = async u => { setUser(u); await db.set("session", u); };
  const logout = async () => { setUser(null); await db.set("session", null); };
  if (!ready) return (
    <div style={{ minHeight: "100vh", background: "#060d1f", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: "#f59e0b" }}>✦</div>
    </div>
  );
  if (!user) return <Auth onAuth={login} />;
  return <Shell user={user} onLogout={logout} page={page} setPage={setPage} />;
}

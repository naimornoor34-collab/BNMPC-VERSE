import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, ArrowUpRight, Bell, BookOpen, CheckCircle2, ChevronDown, CircleHelp,
  Compass, FileCheck2, Globe2, ImagePlus, LockKeyhole, LogIn, Menu, MessageCircle,
  MessageSquareText, MoreHorizontal, Plus, Search, Send, Shield, ShieldAlert,
  ShieldCheck, Sparkles, Users, X
} from "lucide-react";
import { isSupabaseConfigured } from "./lib/supabase";

type Tab = "feed" | "explore" | "communities" | "chat" | "qa" | "gallery" | "saved" | "admin";
const nav: { id: Tab; label: string; icon: typeof Activity }[] = [
  { id: "feed", label: "Home Feed", icon: Activity },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "communities", label: "Communities", icon: Users },
  { id: "chat", label: "Group Chat", icon: MessageCircle },
  { id: "qa", label: "Anonymous Q&A", icon: CircleHelp },
  { id: "gallery", label: "Gallery", icon: ImagePlus },
  { id: "saved", label: "Saved Posts", icon: BookOpen },
  { id: "admin", label: "Admin Center", icon: ShieldCheck }
];

const posts = [
  { name: "Silent Orbit", handle: "@silent_orbit_28", group: "Science · HSC 2028", time: "১২ মিনিট আগে", tag: "Academic Help", text: "Higher Math-এর Matrix chapter থেকে inverse matrix বুঝতে কারও কাছে সহজ কোনো explanation বা resource আছে?", likes: 24, comments: 8, avatar: "SO" },
  { name: "Blue Comet", handle: "@blue_comet", group: "Global Community", time: "৩৫ মিনিট আগে", tag: "Campus Info", text: "সবাইকে অনুরোধ—কোনো গুরুত্বপূর্ণ notice শেয়ার করার আগে source যাচাই করে নিও। ভুল তথ্য যেন ছড়িয়ে না পড়ে।", likes: 41, comments: 12, avatar: "BC" },
  { name: "Nova Notes", handle: "@nova_notes", group: "Science A · HSC 2028", time: "১ ঘণ্টা আগে", tag: "Resource", text: "আজকের Biology revision-এর জন্য একটা topic checklist তৈরি করেছি। দরকার হলে আলোচনা করতে পারো।", likes: 17, comments: 5, avatar: "NN" }
];

function App() {
  const [active, setActive] = useState<Tab>("feed");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("register");

  const currentTitle = useMemo(() => nav.find(n => n.id === active)?.label ?? "Home Feed", [active]);

  function submitDemo() {
    if (!draft.trim()) return;
    setNotice("Demo preview: কনটেন্টটি Pending Approval queue-তে যাবে। Backend সংযুক্ত না থাকায় এটি এখনো সংরক্ষিত হচ্ছে না।");
    setDraft("");
    setShowComposer(false);
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu"><Menu size={19}/></button>
        <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><div><strong>BNMPC <span>VERSE</span></strong><small>YOUR CAMPUS. YOUR COMMUNITY.</small></div></div>
        <div className="searchbox"><Search size={17}/><input placeholder="Search discussions, communities..." /><kbd>⌘ K</kbd></div>
        <div className="top-actions"><button className="icon-btn" aria-label="Notifications"><Bell size={19}/><i/></button><button className="profile-chip" onClick={() => setLoginOpen(true)}><span className="mini-avatar">?</span><span>Guest</span><ChevronDown size={14}/></button></div>
      </header>

      <div className="layout">
        <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
          <div className="side-label">YOUR SPACE</div>
          {nav.slice(0, 7).map(item => <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => {setActive(item.id);setMobileOpen(false);}}><item.icon size={18}/><span>{item.label}</span>{item.id === "chat" && <b className="nav-count">3</b>}</button>)}
          <div className="side-divider"/>
          <div className="side-label">MANAGEMENT</div>
          <button className={`nav-item ${active === "admin" ? "active" : ""}`} onClick={() => {setActive("admin");setMobileOpen(false);}}><ShieldCheck size={18}/><span>Admin Center</span><span className="admin-dot"/></button>
          <div className="sidebar-bottom">
            <div className="safe-card"><div className="safe-icon"><Shield size={17}/></div><strong>A safer campus space</strong><p>Respect others. Verify information. Report harmful content.</p><button onClick={() => setNotice("Safety Center: রিপোর্ট, ব্লক ও নিরাপত্তা নীতিমালা এখানে যুক্ত হবে।")}>Safety Center <ArrowUpRight size={13}/></button></div>
            <div className="sidebar-foot"><span className="online-dot"/> Platform preview <span>v0.1.0</span></div>
          </div>
        </aside>

        <main className="main-content">
          <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> BNMPC STUDENT COMMUNITY</div><h1>{currentTitle}</h1><p>একটি নিরাপদ, সম্মানজনক ও anonymous campus community.</p></div><button className="primary-btn" onClick={() => setShowComposer(true)}><Plus size={17}/> Create Post</button></div>

          {!isSupabaseConfigured && <div className="setup-banner"><div className="setup-icon"><LockKeyhole size={18}/></div><div><strong>Backend not connected yet</strong><p>এটি Frontend starter preview। Supabase project যুক্ত করলে registration, approval ও database চালু করা যাবে।</p></div><span className="status-pill">SETUP REQUIRED</span></div>}
          {notice && <div className="notice"><CheckCircle2 size={17}/><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}

          {active === "feed" && <>
            <div className="welcome-card"><div className="welcome-copy"><div className="welcome-tag"><Sparkles size={13}/> A SPACE TO CONNECT</div><h2>Your campus.<br/><em>Your community.</em></h2><p>Share ideas, ask questions and learn together—without revealing your public identity.</p><button className="light-btn" onClick={() => setShowComposer(true)}>Start a discussion <ArrowUpRight size={15}/></button></div><div className="orbit-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="planet"><Sparkles size={27}/></div><span className="orbit-star star-a">✦</span><span className="orbit-star star-b">✧</span><span className="orbit-star star-c">·</span></div></div>
            <div className="feed-toolbar"><div className="tabs"><button className="selected">For You</button><button>Latest</button><button>Popular</button></div><button className="filter-btn"><Globe2 size={15}/> All Communities <ChevronDown size={14}/></button></div>
            <div className="feed-grid"><section className="posts-column">{posts.map((post, i) => <motion.article className="post-card" key={post.handle} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.07}}><div className="post-top"><div className={`avatar avatar-${i}`}>{post.avatar}</div><div className="post-author"><strong>{post.name} <span className="verified"><CheckCircle2 size={12}/></span></strong><small>{post.handle} · {post.time}</small></div><button className="more-btn" aria-label="More"><MoreHorizontal size={19}/></button></div><div className="post-group">{post.group} <span>·</span> <b>{post.tag}</b></div><p className="post-text">{post.text}</p><div className="post-actions"><button><span>♡</span> {post.likes}</button><button><MessageSquareText size={16}/> {post.comments} comments</button><button><BookOpen size={15}/> Save</button><button className="report-action"><ShieldAlert size={15}/> Report</button></div></motion.article>)}</section>
              <aside className="right-rail"><div className="rail-card"><div className="rail-title">Your communities <button>See all</button></div>{[{n:"HSC 2028",d:"Batch community",c:"2.4k"},{n:"Science A",d:"Section community",c:"86"},{n:"Academic Corner",d:"Study discussions",c:"1.2k"}].map(x=><div className="community-row" key={x.n}><div className="community-icon"><Users size={16}/></div><div><strong>{x.n}</strong><small>{x.d}</small></div><span>{x.c}</span></div>)}</div><div className="rail-card announcement"><div className="rail-title"><span><Bell size={15}/> Campus updates</span><span className="new-tag">NEW</span></div><strong>Welcome to BNMPC VERSE</strong><p>এটি একটি student community preview। Official notice কেবল অনুমোদিত Admin প্রকাশ করবেন।</p><small>Platform announcement</small></div><div className="rail-note"><ShieldCheck size={16}/><span>Anonymous to peers. Accountable to safety rules.</span></div></aside></div>
          </>}

          {active !== "feed" && active !== "admin" && <div className="empty-panel"><div className="empty-icon"><Sparkles size={25}/></div><h2>{currentTitle}</h2><p>এই বিভাগের UI ও Backend পরবর্তী Development ধাপে যুক্ত হবে।</p><span className="status-pill">PLANNED MODULE</span></div>}

          {active === "admin" && <div className="admin-preview"><div className="admin-header"><div><div className="eyebrow">OWNER CONSOLE</div><h2>Admin Overview</h2><p>নিরাপত্তা, verification ও platform control এক জায়গায়।</p></div><span className="owner-pill"><ShieldCheck size={14}/> OWNER ONLY</span></div><div className="stats-grid">{[{n:"Pending Registrations",v:"—",s:"Backend connection needed",i:Users},{n:"Pending Content",v:"—",s:"Approval queue",i:FileCheck2},{n:"Open Reports",v:"—",s:"Safety review",i:ShieldAlert},{n:"Platform Status",v:"Preview",s:"Not connected",i:Activity}].map(x=><div className="stat-card" key={x.n}><div><span>{x.n}</span><x.i size={17}/></div><strong>{x.v}</strong><small>{x.s}</small></div>)}</div><div className="admin-lower"><div className="rail-card"><div className="rail-title">Approval queues <span className="status-pill">NOT CONNECTED</span></div>{["Student verification","Posts & comments","Media uploads","Communities & groups","Flagged messages"].map(x=><div className="queue-row" key={x}><span>{x}</span><b>—</b></div>)}</div><div className="shutdown-card"><div className="shutdown-icon"><ShieldAlert size={21}/></div><h3>Emergency site control</h3><p>Live shutdown control will only be enabled after secure backend configuration and owner MFA.</p><button disabled className="shutdown-btn">Emergency shutdown unavailable in preview</button></div></div></div>}
        </main>
      </div>

      {showComposer && <div className="modal-backdrop" onClick={() => setShowComposer(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">NEW DISCUSSION</span><h2>Create a post</h2></div><button className="icon-btn" onClick={() => setShowComposer(false)}><X size={18}/></button></div><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="তোমার আলোচনা বা প্রশ্ন লিখো..." rows={5}/><div className="approval-note"><ShieldCheck size={16}/> Submit করলে Admin Approval না পাওয়া পর্যন্ত পোস্টটি অন্যরা দেখতে পাবে না।</div><div className="modal-actions"><button className="secondary-btn" onClick={() => setShowComposer(false)}>Cancel</button><button className="primary-btn" onClick={submitDemo}><Send size={15}/> Submit for review</button></div></div></div>}

      {loginOpen && <div className="modal-backdrop" onClick={() => setLoginOpen(false)}><div className="modal auth-modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">STUDENT ACCESS</span><h2>{mode === "register" ? "Request access" : "Welcome back"}</h2></div><button className="icon-btn" onClick={() => setLoginOpen(false)}><X size={18}/></button></div><div className="auth-tabs"><button className={mode==="register"?"active":""} onClick={() => setMode("register")}>Register</button><button className={mode==="login"?"active":""} onClick={() => setMode("login")}>Login</button></div><div className="form-field"><label>Batch</label><input placeholder="e.g. HSC 2028"/></div><div className="form-row"><div className="form-field"><label>Department</label><select><option>Science</option><option>Humanities</option><option>Business Studies</option></select></div><div className="form-field"><label>Section</label><input placeholder="e.g. A"/></div></div><div className="form-field"><label>Roll Number</label><input placeholder="Enter roll number"/></div><div className="form-field"><label>{mode==="register"?"Student ID Card photo":"PIN"}</label><input type={mode==="register"?"file":"password"} accept={mode==="register"?"image/*":undefined} placeholder={mode==="login"?"Enter your PIN":""}/></div><div className="approval-note"><LockKeyhole size={15}/> ID card ও academic তথ্য কেবল Verification Admin দেখতে পারবেন।</div><button className="primary-btn full" onClick={() => {setLoginOpen(false);setNotice("এটি UI preview। Secure registration/login Edge Function যুক্ত করার পর চালু হবে।");}}> {mode==="register"?"Submit verification request":"Continue securely"} <ArrowUpRight size={15}/></button><p className="tiny-disclaimer">No email required · Student verification required · One verified student code per account</p></div></div>}

      <footer className="mobile-nav">{nav.slice(0,5).map(n=><button key={n.id} className={active===n.id?"active":""} onClick={()=>setActive(n.id)}><n.icon size={18}/><small>{n.label.split(" ")[0]}</small></button>)}</footer>
    </div>
  );
}
export default App;

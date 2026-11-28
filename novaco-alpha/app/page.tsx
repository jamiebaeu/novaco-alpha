"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, Bookmark,
  Check, ChevronDown, ChevronRight, CircleHelp, Command, Compass, DollarSign,
  ExternalLink, Eye, Filter, Gauge, Heart, Instagram, Link2, Menu, MessageCircle,
  MoreHorizontal, Plus, Search, Settings, ShoppingBag, Sparkles, Target,
  TrendingUp, Users, Wallet, X, Youtube, Music2, Twitch, Zap
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  BarChart, Bar
} from "recharts";

type Section = "Overview" | "Audience intelligence" | "Product discovery" | "Affiliate manager" | "Analytics" | "AI assistant" | "Integrations" | "Settings";

const nav: { label: Section; icon: any; group: string }[] = [
  { label: "Overview", icon: Gauge, group: "WORKSPACE" },
  { label: "Audience intelligence", icon: Users, group: "WORKSPACE" },
  { label: "Product discovery", icon: Compass, group: "MONETIZATION" },
  { label: "Affiliate manager", icon: Link2, group: "MONETIZATION" },
  { label: "Analytics", icon: BarChart3, group: "MONETIZATION" },
  { label: "AI assistant", icon: Sparkles, group: "INTELLIGENCE" },
  { label: "Integrations", icon: Zap, group: "ACCOUNT" },
  { label: "Settings", icon: Settings, group: "ACCOUNT" }
];

const revenueData = [
  { day: "May 01", revenue: 210 }, { day: "May 04", revenue: 340 },
  { day: "May 07", revenue: 290 }, { day: "May 10", revenue: 510 },
  { day: "May 13", revenue: 430 }, { day: "May 16", revenue: 620 },
  { day: "May 19", revenue: 570 }, { day: "May 22", revenue: 790 },
  { day: "May 25", revenue: 710 }, { day: "May 28", revenue: 960 },
  { day: "May 31", revenue: 1120 }
];

const productsSeed = [
  { id: 1, name: "Everyday Resistance Band Set", brand: "FlexForm", category: "Fitness equipment", price: "$24.00", commission: "12%", score: 96, tag: "Best match", reason: "Strong fit with your strength-training content and beginner workout audience.", color: "lavender", initials: "FF" },
  { id: 2, name: "Hydration Bottle — 1L", brand: "Flow State", category: "Fitness accessories", price: "$32.00", commission: "10%", score: 92, tag: "High potential", reason: "Hydration is a recurring topic in your highest-engagement posts.", color: "mint", initials: "FS" },
  { id: 3, name: "Daily Recovery Magnesium", brand: "Northstar Wellness", category: "Wellness", price: "$28.00", commission: "15%", score: 88, tag: "Trending", reason: "Relevant to your recovery and sleep content. Check claims and product quality before promoting.", color: "peach", initials: "NW" },
  { id: 4, name: "Performance Training Mat", brand: "Grounded", category: "Fitness equipment", price: "$49.00", commission: "8%", score: 84, tag: "Audience fit", reason: "Complements home-workout content and equipment recommendations.", color: "blue", initials: "GR" }
];

const linkSeed = [
  { id: 1, product: "Resistance Band Set", network: "Impact", clicks: 1842, conversions: 74, revenue: "$213.12", status: "Active" },
  { id: 2, product: "Hydration Bottle", network: "Amazon", clicks: 1260, conversions: 51, revenue: "$163.20", status: "Active" },
  { id: 3, product: "Training Mat", network: "Awin", clicks: 836, conversions: 22, revenue: "$86.24", status: "Active" }
];

const platformRows = [
  { name: "Instagram", handle: "@move.with.mia", audience: "42.8K", icon: Instagram, color: "#D66A9B", connected: true },
  { name: "TikTok", handle: "@movewithmia", audience: "28.4K", icon: Music2, color: "#20242B", connected: true },
  { name: "YouTube", handle: "Move With Mia", audience: "8.2K", icon: Youtube, color: "#E35D5B", connected: false },
  { name: "Twitch", handle: "movewithmia", audience: "—", icon: Twitch, color: "#8B72D9", connected: false }
];

function money(n: number) { return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 }); }

export default function Home() {
  const [active, setActive] = useState<Section>("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState(productsSeed);
  const [links, setLinks] = useState(linkSeed);
  const [added, setAdded] = useState<number[]>([]);
  const [modal, setModal] = useState(false);
  const [linkProduct, setLinkProduct] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [toast, setToast] = useState("");
  const [period, setPeriod] = useState("Last 30 days");
  const [chat, setChat] = useState("");
  const [messages, setMessages] = useState<string[]>(["Your audience has been engaging most with strength-training and recovery content. I’d test one fitness accessory and one wellness product this week."]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const filteredProducts = useMemo(() => products.filter(p => (p.name + p.brand + p.category).toLowerCase().includes(search.toLowerCase())), [products, search]);

  const addProduct = (p: typeof productsSeed[number]) => {
    if (added.includes(p.id)) return;
    setAdded([...added, p.id]);
    setLinks([{ id: Date.now(), product: p.name, network: "Needs connection", clicks: 0, conversions: 0, revenue: "$0.00", status: "Draft" }, ...links]);
    notify("Product added to your affiliate manager");
  };

  const createLink = () => {
    if (!linkProduct.trim() || !linkUrl.trim()) return;
    setLinks([{ id: Date.now(), product: linkProduct, network: "Manual link", clicks: 0, conversions: 0, revenue: "$0.00", status: "Active" }, ...links]);
    setLinkProduct(""); setLinkUrl(""); setModal(false);
    notify("Affiliate link saved");
  };

  const sendChat = () => {
    if (!chat.trim()) return;
    const q = chat.trim();
    setMessages([...messages, q, "Based on your sample account data, start with products that naturally fit your recent strength-training videos. Compare clicks and conversions for 7–14 days before increasing promotion. This is an illustrative recommendation; connect live accounts to generate creator-specific insights."]);
    setChat("");
  };

  const renderPage = () => {
    switch (active) {
      case "Overview": return <Overview period={period} setPeriod={setPeriod} onNavigate={setActive} links={links} />;
      case "Audience intelligence": return <Audience />;
      case "Product discovery": return <Discovery products={filteredProducts} search={search} setSearch={setSearch} added={added} addProduct={addProduct} />;
      case "Affiliate manager": return <Affiliate links={links} onAdd={() => setModal(true)} />;
      case "Analytics": return <Analytics />;
      case "AI assistant": return <Assistant messages={messages} chat={chat} setChat={setChat} sendChat={sendChat} />;
      case "Integrations": return <Integrations notify={notify} />;
      case "Settings": return <SettingsPage notify={notify} />;
      default: return null;
    }
  };

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark">N</div><span>NOVACO</span><span className="alpha-pill">ALPHA</span></div>
        <div className="workspace-switch"><div className="avatar">MM</div><div className="workspace-copy"><strong>Move With Mia</strong><span>Creator workspace</span></div><ChevronDown size={15}/></div>
        {["WORKSPACE", "MONETIZATION", "INTELLIGENCE", "ACCOUNT"].map(group => (
          <div className="nav-group" key={group}>
            <div className="nav-label">{group}</div>
            {nav.filter(n => n.group === group).map(item => {
              const Icon = item.icon;
              return <button key={item.label} onClick={() => { setActive(item.label); setSidebarOpen(false); setSearch(""); }} className={`nav-item ${active === item.label ? "active" : ""}`}><Icon size={17}/><span>{item.label}</span>{item.label === "AI assistant" && <span className="nav-new">NEW</span>}</button>;
            })}
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={16}/></div><strong>Need a hand?</strong><span>Explore the NOVACO quick-start guide.</span><button onClick={() => notify("Quick-start guide coming soon")}>View guide <ChevronRight size={13}/></button></div>
          <div className="profile-row"><div className="avatar avatar-small">MM</div><div className="profile-copy"><strong>Mia Mitchell</strong><span>Free plan</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19}/></button>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14}/><strong>{active}</strong></div>
          <div className="top-actions">
            <div className="global-search"><Search size={15}/><input placeholder="Search NOVACO..." value={search} onChange={e => setSearch(e.target.value)} /><kbd>⌘ K</kbd></div>
            <button className="icon-button notification" onClick={() => notify("You're all caught up")}><Bell size={18}/><i/></button>
            <div className="top-avatar">MM</div>
          </div>
        </header>
        <div className="page-content">
          {renderPage()}
          <footer className="footer"><span>© 2026 NOVACO</span><span><i className="status-dot"/> Sample workspace · Not connected to live platform data</span><span>Help & support</span></footer>
        </div>
      </section>

      {modal && <div className="modal-backdrop" onClick={() => setModal(false)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">AFFILIATE MANAGER</span><h3>Add an affiliate link</h3></div><button className="icon-button" onClick={() => setModal(false)}><X size={18}/></button></div><label>Product name</label><input className="field" value={linkProduct} onChange={e => setLinkProduct(e.target.value)} placeholder="e.g. Daily training planner"/><label>Affiliate URL</label><input className="field" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://..."/><div className="modal-note">This Alpha prototype stores the product name locally in the current session. Live affiliate validation and attribution will be added in a later milestone.</div><div className="modal-actions"><button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn-primary" onClick={createLink}>Save link <ChevronRight size={15}/></button></div></div></div>}
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    </main>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Overview({ period, setPeriod, onNavigate, links }: any) {
  return <>
    <PageHeading eyebrow="MONDAY, MAY 19, 2026" title="Good morning, Mia" description="Here's what's happening across your creator business." action={<select className="select-control" value={period} onChange={e => setPeriod(e.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>Last 90 days</option></select>} />
    <div className="welcome-banner"><div className="welcome-copy"><div className="welcome-kicker"><Sparkles size={14}/> YOUR MONETIZATION SNAPSHOT</div><h2>Your audience is your<br/><em>biggest opportunity.</em></h2><p>You're building momentum. Here's how your content is translating into revenue.</p><button className="banner-btn" onClick={() => onNavigate("Audience intelligence")}>Explore audience insights <ChevronRight size={15}/></button></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-card art-card-main"><div className="art-card-top"><span>MONTHLY REVENUE</span><TrendingUp size={15}/></div><strong>$2,840</strong><span className="art-growth">↗ 18.6% this month</span><div className="mini-bars">{[25,42,34,56,48,70,62,86,73,100,80,92].map((h,i)=><i key={i} style={{height:h+"%"}}/>)}</div></div><div className="floating-chip chip-one"><span className="chip-dot"/> Audience growing <b>+8.2%</b></div><div className="floating-chip chip-two"><Sparkles size={13}/> AI insight ready</div><div className="art-glow"/></div></div>
    <div className="section-heading"><div><h2>Performance overview</h2><p>Your key monetization metrics at a glance.</p></div><button className="text-button" onClick={() => onNavigate("Analytics")}>View analytics <ChevronRight size={14}/></button></div>
    <div className="metric-grid">
      <Metric title="Total revenue" value="$2,840.50" change="+18.6%" note="vs. previous period" icon={DollarSign} positive/>
      <Metric title="Affiliate clicks" value="18,294" change="+12.4%" note="vs. previous period" icon={MouseIcon} positive/>
      <Metric title="Conversions" value="642" change="+9.2%" note="vs. previous period" icon={Target} positive/>
      <Metric title="Conversion rate" value="3.51%" change="+0.4%" note="vs. previous period" icon={Activity} positive/>
    </div>
    <div className="content-grid overview-grid">
      <div className="panel revenue-panel"><div className="panel-head"><div><h3>Revenue over time</h3><p>Affiliate earnings across connected networks</p></div><button className="more-button"><MoreHorizontal size={18}/></button></div><div className="chart-legend"><span><i className="legend-dot blue-dot"/>Revenue</span><span className="chart-total">$2,840.50 <small>total</small></span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenueData} margin={{top:12,right:8,left:-20,bottom:0}}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4C83D8" stopOpacity={0.2}/><stop offset="95%" stopColor="#4C83D8" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#EEF0F2" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:"#9AA2AD",fontSize:11}} dy={10}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#9AA2AD",fontSize:11}} tickFormatter={v=>"$"+v}/><Tooltip formatter={(v:any)=>["$"+v,"Revenue"]} contentStyle={{border:"1px solid #ECEEF0",borderRadius:12,fontSize:12}}/><Area type="monotone" dataKey="revenue" stroke="#4B80D3" strokeWidth={2.5} fill="url(#revenueFill)" /></AreaChart></ResponsiveContainer></div></div>
      <div className="panel audience-panel"><div className="panel-head"><div><h3>Audience snapshot</h3><p>Across your connected accounts</p></div><button className="more-button"><MoreHorizontal size={18}/></button></div><div className="audience-total"><strong>71.2K</strong><span><ArrowUpRight size={14}/> 8.2%</span></div><div className="audience-bar"><i style={{width:"60%"}}/><i style={{width:"40%"}}/></div><div className="audience-legend"><span><i className="legend-dot blue-dot"/>Instagram <b>42.8K</b></span><span><i className="legend-dot purple-dot"/>TikTok <b>28.4K</b></span></div><div className="audience-insight"><div className="insight-icon"><Sparkles size={15}/></div><div><b>Audience insight</b><p>Your combined audience grew by 5.4K this month. Instagram is currently your largest channel.</p></div></div><button className="panel-link" onClick={() => onNavigate("Audience intelligence")}>View audience report <ChevronRight size={14}/></button></div>
    </div>
    <div className="content-grid lower-grid">
      <div className="panel"><div className="panel-head"><div><h3>Top performing products</h3><p>By affiliate revenue this month</p></div><button className="text-button" onClick={() => onNavigate("Product discovery")}>Explore products <ChevronRight size={13}/></button></div><ProductMini name="Resistance Band Set" brand="FlexForm" revenue="$842.40" sales="186 sales" initials="FF" color="lavender"/><ProductMini name="Hydration Bottle" brand="Flow State" revenue="$612.80" sales="128 sales" initials="FS" color="mint"/><ProductMini name="Training Mat" brand="Grounded" revenue="$384.20" sales="62 sales" initials="GR" color="peach"/></div>
      <div className="panel activity-panel"><div className="panel-head"><div><h3>Recent activity</h3><p>Latest updates from your creator business</p></div><button className="more-button"><MoreHorizontal size={18}/></button></div><ActivityRow icon={ShoppingBag} title="New product conversion" detail="Resistance Band Set · Impact" time="12 min ago" amount="+$11.52"/><ActivityRow icon={Link2} title="Affiliate link clicked" detail="Hydration Bottle · Instagram" time="38 min ago" amount=""/><ActivityRow icon={TrendingUp} title="Revenue milestone reached" detail="Monthly earnings passed $2.5K" time="2 hours ago" amount=""/></div>
    </div>
  </>;
}
function MouseIcon(props:any){return <Activity {...props}/>}
function Metric({title,value,change,note,icon:Icon,positive}:any){return <div className="metric-card"><div className="metric-top"><span>{title}</span><div className="metric-icon"><Icon size={17}/></div></div><div className="metric-value">{value}</div><div className="metric-foot"><span className="change-positive"><ArrowUpRight size={13}/>{change}</span><span>{note}</span></div></div>}
function ProductMini({name,brand,revenue,sales,initials,color}:any){return <div className="product-mini"><div className={`product-thumb ${color}`}>{initials}</div><div className="product-mini-copy"><b>{name}</b><span>{brand} · {sales}</span></div><strong>{revenue}</strong></div>}
function ActivityRow({icon:Icon,title,detail,time,amount}:any){return <div className="activity-row"><div className="activity-icon"><Icon size={15}/></div><div className="activity-copy"><b>{title}</b><span>{detail}</span></div><div className="activity-meta"><b>{amount}</b><span>{time}</span></div></div>}

function Audience(){
  const ages=[{age:"18–24",v:24},{age:"25–34",v:42},{age:"35–44",v:21},{age:"45–54",v:9},{age:"55+",v:4}];
  const interests=[["Strength training",86],["Healthy lifestyle",74],["Nutrition",68],["Activewear",57],["Recovery & mobility",49]];
  return <><PageHeading eyebrow="AUDIENCE INTELLIGENCE" title="Know who you're speaking to." description="A clearer picture of the people behind your audience — and what matters to them." action={<span className="data-badge"><i className="status-dot"/> Sample insights</span>}/><div className="insight-callout"><div className="callout-icon"><Sparkles size={18}/></div><div><b>Your audience is most engaged with strength, wellness and everyday fitness.</b><p>Based on illustrative account insights and content themes. Connect live accounts to replace sample data with authorized metrics.</p></div></div><div className="metric-grid three"><Metric title="Combined audience" value="71.2K" change="+8.2%" note="audience growth" icon={Users} positive/><Metric title="Average engagement" value="5.84%" change="+0.6%" note="vs. previous period" icon={Heart} positive/><Metric title="Top audience region" value="United States" change="68%" note="share of audience" icon={Compass} positive/></div><div className="content-grid audience-grid"><div className="panel"><div className="panel-head"><div><h3>Age distribution</h3><p>Estimated share of audience · sample data</p></div></div>{ages.map(a=><div className="bar-row" key={a.age}><span>{a.age}</span><div className="bar-track"><i style={{width:a.v+"%"}}/></div><b>{a.v}%</b></div>)}<div className="panel-footnote">Age breakdown is illustrative and not retrieved from a connected platform.</div></div><div className="panel"><div className="panel-head"><div><h3>Audience interests</h3><p>AI-inferred content themes</p></div></div>{interests.map(([name,v])=><div className="interest-row" key={name}><div><span>{name}</span><b>{v}%</b></div><div className="bar-track"><i style={{width:v+"%"}}/></div></div>)}</div></div><div className="panel content-top"><div className="panel-head"><div><h3>Content signals</h3><p>Topics appearing in your strongest sample posts</p></div></div><div className="signal-tags"><span>Strength training</span><span>Beginner workouts</span><span>Gym routines</span><span>Recovery tips</span><span>Healthy habits</span><span>Activewear</span></div></div></>;
}

function Discovery({products,search,setSearch,added,addProduct}:any){
  return <><PageHeading eyebrow="PRODUCT DISCOVERY" title="Find products worth sharing." description="AI-matched products based on your creator profile, content themes and audience signals." action={<button className="btn-primary" onClick={()=>alert("Connect an affiliate network in Integrations to enable live product search.")}><Plus size={15}/> Connect marketplace</button>}/><div className="discovery-summary"><div><div className="summary-icon"><Sparkles size={18}/></div><div><b>4 opportunities identified</b><p>Your fitness and wellness content is a natural fit for these product categories.</p></div></div><span className="data-badge">Sample recommendations</span></div><div className="filter-row"><div className="search-field"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or categories..."/></div><button className="filter-button"><Filter size={15}/> Filters</button><select className="select-control"><option>Best match</option><option>Highest commission</option><option>Lowest price</option></select></div><div className="product-grid">{products.map((p:any)=><div className="product-card" key={p.id}><div className={`product-visual ${p.color}`}><span className="product-monogram">{p.initials}</span><span className="match-pill"><Sparkles size={11}/>{p.score}% match</span><button className="save-product"><Bookmark size={16}/></button></div><div className="product-card-body"><div className="product-category">{p.category}</div><h3>{p.name}</h3><span className="product-brand">{p.brand}</span><div className="product-stats"><div><span>Price</span><b>{p.price}</b></div><div><span>Commission</span><b>{p.commission}</b></div></div><div className="match-reason"><Sparkles size={13}/><span>{p.reason}</span></div><button className={`product-add ${added.includes(p.id)?"added":""}`} onClick={()=>addProduct(p)}>{added.includes(p.id)?<><Check size={15}/> Added to manager</>:<><Plus size={15}/> Add to affiliate manager</>}</button></div></div>)}</div></>;
}

function Affiliate({links,onAdd}:any){
  return <><PageHeading eyebrow="AFFILIATE MANAGER" title="Your links, all in one place." description="Organize your product partnerships and keep an eye on link performance." action={<button className="btn-primary" onClick={onAdd}><Plus size={15}/> Add affiliate link</button>}/><div className="metric-grid three"><Metric title="Tracked clicks" value="3,938" change="+14.2%" note="this month" icon={Activity} positive/><Metric title="Conversions" value="147" change="+11.8%" note="this month" icon={Target} positive/><Metric title="Attributed revenue" value="$462.56" change="+16.4%" note="this month" icon={Wallet} positive/></div><div className="panel table-panel"><div className="panel-head"><div><h3>All affiliate links</h3><p>Manage your active links and imported products.</p></div><button className="filter-button"><Filter size={15}/> Filter</button></div><div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>NETWORK</th><th>CLICKS</th><th>CONVERSIONS</th><th>REVENUE</th><th>STATUS</th><th/></tr></thead><tbody>{links.map((l:any)=><tr key={l.id}><td><b>{l.product}</b></td><td>{l.network}</td><td>{l.clicks.toLocaleString()}</td><td>{l.conversions}</td><td><b>{l.revenue}</b></td><td><span className={`status-pill ${l.status==="Active"?"status-active":"status-draft"}`}>{l.status}</span></td><td><button className="more-button"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div>{links.length===0&&<div className="empty-state">No links yet. Add your first affiliate link to get started.</div>}<div className="table-foot">Showing {links.length} links · Sample performance data</div></div><div className="info-banner"><div className="insight-icon"><Link2 size={16}/></div><div><b>One place for every affiliate link</b><p>Connect an affiliate network to generate trackable links and import commission reports. Manual links can be stored now; click attribution requires a live redirect and event pipeline.</p></div></div></>;
}

function Analytics(){
  const data=[{name:"Instagram",revenue:1420,clicks:8200},{name:"TikTok",revenue:980,clicks:6100},{name:"YouTube",revenue:310,clicks:2200},{name:"Twitch",revenue:130,clicks:900}];
  return <><PageHeading eyebrow="ANALYTICS" title="Measure what moves the needle." description="Understand how your content, products and platforms contribute to revenue." action={<select className="select-control"><option>Last 30 days</option><option>Last 90 days</option></select>}/><div className="metric-grid"><Metric title="Gross affiliate revenue" value="$2,840.50" change="+18.6%" note="vs. previous period" icon={DollarSign} positive/><Metric title="Total clicks" value="18,294" change="+12.4%" note="vs. previous period" icon={Activity} positive/><Metric title="Orders attributed" value="642" change="+9.2%" note="vs. previous period" icon={ShoppingBag} positive/><Metric title="Earnings per click" value="$0.16" change="+5.1%" note="vs. previous period" icon={TrendingUp} positive/></div><div className="content-grid analytics-grid"><div className="panel"><div className="panel-head"><div><h3>Revenue by platform</h3><p>Sample affiliate revenue attribution</p></div></div><div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{left:10,right:20}}><CartesianGrid stroke="#EEF0F2" horizontal={false}/><XAxis type="number" axisLine={false} tickLine={false} tick={{fill:"#9AA2AD",fontSize:11}} tickFormatter={v=>"$"+v}/><YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill:"#687383",fontSize:12}} width={75}/><Tooltip formatter={(v:any)=>["$"+v,"Revenue"]}/><Bar dataKey="revenue" fill="#4B80D3" radius={[0,6,6,0]} barSize={20}/></BarChart></ResponsiveContainer></div></div><div className="panel"><div className="panel-head"><div><h3>Platform mix</h3><p>Share of sample revenue</p></div></div>{data.map((d,i)=><div className="platform-mix" key={d.name}><div><span>{d.name}</span><b>{money(d.revenue)}</b></div><div className="bar-track"><i style={{width:(d.revenue/2840*100)+"%",background:["#4B80D3","#8D7AD5","#E17A73","#55A995"][i]}}/></div></div>)}</div></div><div className="panel content-top"><div className="panel-head"><div><h3>How to read these numbers</h3><p>Revenue and conversion metrics are sample values until affiliate reporting is connected.</p></div></div><p className="body-copy">NOVACO will reconcile click and commission reports from supported affiliate providers. Different providers may use different attribution windows, currencies and reporting delays, so totals will include source and last-updated information.</p></div></>;
}

function Assistant({messages,chat,setChat,sendChat}:any){
  return <><PageHeading eyebrow="NOVACO AI" title="Your monetization co-pilot." description="Ask questions about your audience, product strategy and creator revenue."/><div className="assistant-layout"><div className="assistant-main"><div className="assistant-intro"><div className="assistant-orb"><Sparkles size={23}/></div><h2>Let's grow your creator business.</h2><p>I can help interpret your audience signals, find product opportunities and plan your next monetization experiment.</p></div><div className="chat-thread">{messages.map((m:string,i)=>:number<div className={`chat-message ${i%2===1?"user-message":""}`} key={i}><div className="chat-avatar">{i%2===1?"MM":<Sparkles size={15}/>}</div><div>{m}</div></div>)}</div><div className="chat-input-wrap"><input value={chat} onChange={e=>setChat(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendChat()} placeholder="Ask NOVACO anything about monetization..."/><button onClick={sendChat}><ChevronRight size={18}/></button></div><div className="chat-disclaimer">Sample assistant responses only. Live AI and connected account context will be enabled in a later milestone.</div></div><div className="assistant-side"><b>Try asking</b>{["What products fit my audience?","How can I improve conversions?","Which content themes should I test?","Summarize my monetization performance."] .map(q=><button key={q} onClick={()=>setChat(q)}>{q}<ChevronRight size={14}/></button>)}</div></div></>;
}

function Integrations({notify}:any){
  return <><PageHeading eyebrow="INTEGRATIONS" title="Bring your creator tools together." description="Connect your social channels and affiliate partners to unlock personalized insights."/><div className="integration-section"><div className="section-heading"><div><h2>Social platforms</h2><p>Connect the channels where you create.</p></div></div><div className="integration-grid">{platformRows.map(p=>{const Icon=p.icon;return <div className="integration-card" key={p.name}><div className="integration-top"><div className="integration-icon" style={{color:p.color}}><Icon size={22}/></div><span className={`status-pill ${p.connected?"status-active":"status-draft"}`}>{p.connected?"Sample connected":"Not connected"}</span></div><h3>{p.name}</h3><p>{p.handle}</p><div className="integration-bottom"><span>{p.connected?p.audience+" followers":"Connect to import data"}</span><button className={p.connected?"btn-secondary small":"btn-primary small"} onClick={()=>notify(p.connected?"This is sample data; OAuth connection is not implemented yet.":"Platform OAuth setup is planned for Beta.")}>{p.connected?"Manage":"Connect"}</button></div></div>})}</div></div><div className="integration-section"><div className="section-heading"><div><h2>Affiliate networks</h2><p>Discover products and bring commission reporting into NOVACO.</p></div></div><div className="integration-grid">{[["Amazon Associates","Product catalog and affiliate links"],["Impact","Brand partnerships and commission reporting"],["Awin","Retailer affiliate programs"],["CJ Affiliate","Advertiser and publisher partnerships"],["TikTok Shop","Social commerce and affiliate products"]].map((n,i)=><div className="integration-card" key={n[0]}><div className="integration-top"><div className="network-monogram">{n[0].slice(0,1)}</div><span className="status-pill status-draft">Not connected</span></div><h3>{n[0]}</h3><p>{n[1]}</p><div className="integration-bottom"><span>API access subject to approval</span><button className="btn-secondary small" onClick={()=>notify("Affiliate integration setup is planned for Beta.")}>Details</button></div></div>)}</div></div><div className="info-banner"><div className="insight-icon"><ShieldIcon/></div><div><b>Your accounts stay yours</b><p>Connections will use official OAuth flows and requested permissions. NOVACO will only access data you authorize, and you can disconnect an integration.</p></div></div></>;
}
function ShieldIcon(){return <Check size={16}/>}

function SettingsPage({notify}:any){
  return <><PageHeading eyebrow="SETTINGS" title="Make NOVACO yours." description="Manage your creator profile, preferences and account settings."/><div className="settings-layout"><div className="settings-nav"><button className="selected">Profile details</button><button onClick={()=>notify("Preferences settings coming soon")}>Preferences</button><button onClick={()=>notify("Security settings coming soon")}>Security</button><button onClick={()=>notify("Billing settings coming soon")}>Plan & billing</button></div><div className="panel settings-panel"><h3>Creator profile</h3><p>Information used to personalize your NOVACO workspace.</p><div className="profile-edit"><div className="avatar profile-large">MM</div><button className="btn-secondary small" onClick={()=>notify("Profile photo upload coming soon")}>Change photo</button></div><label>Creator name</label><input className="field" defaultValue="Mia Mitchell"/><label>Creator handle</label><input className="field" defaultValue="@move.with.mia"/><label>Primary niche</label><select className="field"><option>Fitness & wellness</option><option>Fashion & lifestyle</option><option>Beauty & skincare</option><option>Gaming</option></select><label>About your content</label><textarea className="field textarea" defaultValue="Helping people build stronger, healthier habits through accessible workouts and everyday wellness."/><div className="settings-save"><button className="btn-primary" onClick={()=>notify("Profile changes saved in this prototype session.")}>Save changes</button></div></div></div></>;
}

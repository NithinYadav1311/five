import { useState } from "react";

// ─── ELEMENT DEFINITIONS ─────────────────────────────────────────────────────
const ELEMENT_INFO = {
  // Landing
  1: { name: "PrimeHire Logo + Brand", screen: "Landing", action: "Clicking the logo on inner pages navigates back to the Landing Page", navigatesTo: "Landing Page (/)", type: "nav", icon: "🏠" },
  2: { name: "Get Started Button", screen: "Landing", action: "Primary CTA. Creates an auto-session ID stored in localStorage and redirects user to the Dashboard", navigatesTo: "Dashboard (/dashboard)", type: "cta", icon: "🚀" },
  3: { name: "Animated Hero Text", screen: "Landing", action: "ASCII particle animation powered by Unicorn Studio. Purely visual — no interaction. Displays the PrimeHire brand name", navigatesTo: "No navigation", type: "display", icon: "✨" },
  4: { name: "Particle Wave Canvas", screen: "Landing", action: "Background 3D wave animation. Purely decorative. Rendered by Unicorn Studio embed", navigatesTo: "No navigation", type: "display", icon: "🌊" },
  // Dashboard
  5: { name: "Sidebar Navigation", screen: "Dashboard", action: "Fixed left sidebar with 6 nav items. Click any item to navigate to that section. Active item is highlighted in gold", navigatesTo: "Dashboard / Candidates / Screening / Jobs / Emails / Calendar", type: "nav", icon: "🗺️" },
  6: { name: "KPI: Total Candidates", screen: "Dashboard", action: "Shows total resume count + 7-day trend arrow. Data from GET /api/analytics/dashboard. Read-only metric card", navigatesTo: "No navigation (display only)", type: "display", icon: "📊" },
  7: { name: "KPI: Active Jobs", screen: "Dashboard", action: "Shows count of jobs with status=active. Clicking navigates to Jobs page filtered to active", navigatesTo: "Jobs Page (/jobs?status=active)", type: "nav", icon: "💼" },
  8: { name: "KPI: Screening Pass Rate", screen: "Dashboard", action: "Shows % of candidates not rejected. Formula: (non-rejected / total screened) × 100. Read-only", navigatesTo: "No navigation (display only)", type: "display", icon: "✅" },
  9: { name: "KPI: Time to Hire", screen: "Dashboard", action: "Average days from creation to hired status across all candidates. Read-only metric", navigatesTo: "No navigation (display only)", type: "display", icon: "⏱" },
  10: { name: "Pipeline Funnel Chart", screen: "Dashboard", action: "Bar chart showing candidate counts per stage (New→Shortlisted→Interviewed→Offered→Hired→Rejected). Click a bar to filter Candidates page by that status", navigatesTo: "Candidates Page (/candidates?status=[clicked stage])", type: "action", icon: "📈" },
  11: { name: "Recent Screenings Feed", screen: "Dashboard", action: "Shows last 5 AI screening events. Click any item to open that candidate's detail view. 'View All' button goes to Candidates page", navigatesTo: "Candidates Page (/candidates) or Candidate Detail Modal", type: "nav", icon: "🔍" },
  12: { name: "Source Breakdown Donut", screen: "Dashboard", action: "Pie chart showing where candidates came from: Direct Upload, LinkedIn, Referral. Read-only analytics visualization", navigatesTo: "No navigation (display only)", type: "display", icon: "🥧" },
  13: { name: "Offer Acceptance Gauge", screen: "Dashboard", action: "Shows (Hired ÷ (Hired + Offered)) × 100. Donut gauge chart. Read-only conversion metric", navigatesTo: "No navigation (display only)", type: "display", icon: "🎯" },
  14: { name: "Top Jobs by Match Score", screen: "Dashboard", action: "Horizontal bar chart of top 5 jobs by average candidate match score. Click a bar to see candidates for that job", navigatesTo: "Candidates Page (/candidates?job_id=[job])", type: "nav", icon: "🏆" },
  // Jobs
  15: { name: "Search Jobs Input", screen: "Jobs", action: "Real-time text search. Filters visible job cards by title as you type. Calls GET /api/jobs with search param", navigatesTo: "No navigation (filters in-place)", type: "action", icon: "🔍" },
  16: { name: "New Job Opening Button", screen: "Jobs", action: "Opens the Job Creation dialog/form. Form includes: Title, Department, Location, Employment Type, Experience Level, Description, Requirements, Salary, Status", navigatesTo: "Job Form Dialog (modal overlay)", type: "modal", icon: "➕" },
  17: { name: "Job Card", screen: "Jobs", action: "Displays job title, department, location, status badge, and requirement count. Container for all job actions", navigatesTo: "Expands in-place or opens detail view", type: "display", icon: "📋" },
  18: { name: "Status Badge", screen: "Jobs", action: "Shows job status: Active (green), Draft (yellow), Paused (gray), Closed (red). Click to toggle/change status via PUT /api/jobs/:id", navigatesTo: "Status changes in-place", type: "action", icon: "🏷️" },
  19: { name: "View / Edit Buttons", screen: "Jobs", action: "VIEW: Opens read-only job detail modal. EDIT: Opens pre-filled edit form with all job fields editable. Calls PUT /api/jobs/:id on save", navigatesTo: "Job Detail Modal or Edit Form Dialog", type: "modal", icon: "✏️" },
  20: { name: "3-dot Overflow Menu", screen: "Jobs", action: "Reveals additional actions: Edit (opens form), Delete (confirmation prompt → DELETE /api/jobs/:id), Duplicate (copies job as draft)", navigatesTo: "Edit Form or Delete Confirmation Dialog", type: "modal", icon: "⋮" },
  // Screening
  21: { name: "Job Selector Dropdown", screen: "Screening", action: "Loads all active jobs from GET /api/jobs?status=active. Must select a job before screening can proceed. + button creates a new job", navigatesTo: "No navigation (required field)", type: "action", icon: "📂" },
  22: { name: "Resume Upload Zone", screen: "Screening", action: "Drag & drop or click to open file browser. Accepts PDF and DOCX only. Uploading calls POST /api/resumes/upload — AI parses instantly", navigatesTo: "No navigation (uploads in-place)", type: "action", icon: "⬆️" },
  23: { name: "Uploaded File List", screen: "Screening", action: "Shows all uploaded files with name and type. X button removes a file from the upload queue. Files persist in sessionStorage if you navigate away", navigatesTo: "No navigation (manages file list)", type: "action", icon: "📄" },
  24: { name: "Start Screening Button", screen: "Screening", action: "Triggers POST /api/resumes/screen with selected job_id + all resume_ids. Groq AI (Llama 3.3 70B) scores each resume. Results appear in right panel", navigatesTo: "Results appear in right panel (Current Results tab)", type: "action", icon: "⚡" },
  25: { name: "Results / History Tabs", screen: "Screening", action: "CURRENT RESULTS: Shows scores from the active session. RECENT HISTORY: Shows all past screening results from the database", navigatesTo: "Switches between current session and historical data", type: "action", icon: "🗂️" },
  26: { name: "AI Score Card", screen: "Screening", action: "Displays 4 AI-generated scores per candidate: Match Score (overall fit), Experience Score (seniority), Skills Score (requirement match), Keyword Score (density). Each 0–100", navigatesTo: "Click card to open full Candidate Detail Modal", type: "modal", icon: "🤖" },
  27: { name: "Recommended Action Badge", screen: "Screening", action: "AI decision: INTERVIEW (match>70, green), MAYBE (50-70, yellow), REJECT (<50, red). Based on all 4 scores combined. Click to update candidate status", navigatesTo: "Updates status in-place, reflects on Candidates page", type: "action", icon: "✅" },
  // Candidates
  28: { name: "Search by Name/Email", screen: "Candidates", action: "Calls GET /api/screenings?search=[query]. Filters table in real-time using MongoDB regex. Searches candidate_name field", navigatesTo: "No navigation (filters table in-place)", type: "action", icon: "🔍" },
  29: { name: "Filter Dropdowns", screen: "Candidates", action: "4 filters: Status (new/shortlisted/etc), All Scores (score range), All Jobs (filter by job_id), Sort Order (latest/score/name). All call GET /api/screenings with query params", navigatesTo: "No navigation (refines table results)", type: "action", icon: "🎛️" },
  30: { name: "Bulk Action Bar", screen: "Candidates", action: "Appears when rows are checked. SHORTLIST: calls POST /api/screenings/bulk-update-status {status: shortlisted}. REJECT: same with rejected. CLEAR: unchecks all", navigatesTo: "No navigation (updates all selected in-place)", type: "action", icon: "☑️" },
  31: { name: "Score Pill (Color Coded)", screen: "Candidates", action: "Circular badge showing overall match score. GREEN: 75+. YELLOW: 50-74. RED: below 50. Click opens full candidate detail modal", navigatesTo: "Candidate Detail Modal (scores + AI analysis)", type: "modal", icon: "🟢" },
  32: { name: "Status Dropdown (Per Row)", screen: "Candidates", action: "Inline status changer. Options: New, Shortlisted, Interviewed, Offered, Hired, Rejected. Calls PUT /api/screenings/:id/status. Logs status history automatically", navigatesTo: "Updates in-place, appends to status_history in DB", type: "action", icon: "🔄" },
  33: { name: "Eye Icon → Detail Modal", screen: "Candidates", action: "Opens full candidate profile modal. Shows: Score breakdown pie chart, Strengths array, Gaps array, Key Highlights, Full AI analysis paragraph, Status history", navigatesTo: "Candidate Detail Modal (overlay)", type: "modal", icon: "👁️" },
  34: { name: "Email Shortcut Icon", screen: "Candidates", action: "Envelope icon. Navigates to Email Generator with this candidate pre-selected in the dropdown. Shortcut to avoid manual selection", navigatesTo: "Email Generator (/emails?candidate=[id])", type: "nav", icon: "✉️" },
  // Calendar
  35: { name: "Month Navigation", screen: "Calendar", action: "← Previous / Next → arrows. Changes visible month. Fetches events for that month from GET /api/calendar/events?start_date=...&end_date=...", navigatesTo: "No navigation (updates calendar view)", type: "action", icon: "📅" },
  36: { name: "Day Grid (7×4)", screen: "Calendar", action: "Clicking an empty date opens the New Event form pre-filled with that date. Shows all events as colored pills within each cell", navigatesTo: "New Event Dialog (pre-filled date)", type: "modal", icon: "🗓️" },
  37: { name: "Today Highlight", screen: "Calendar", action: "Today's date is highlighted with a gold border. Visual indicator only — no special interaction beyond normal date click", navigatesTo: "New Event Dialog (pre-filled with today)", type: "modal", icon: "⭐" },
  38: { name: "Event Pills", screen: "Calendar", action: "Color-coded event indicators. Blue=Interview, Green=Meeting, Purple=Reminder, Orange=Other. Clicking opens the Event Edit Dialog pre-filled with all event data", navigatesTo: "Event Edit Dialog (pre-filled overlay)", type: "modal", icon: "🎫" },
  39: { name: "New Event Button", screen: "Calendar", action: "Opens blank Event Creation form. Fields: Title, Description, Event Type, Start/End DateTime, Location, Candidate (dropdown from screenings), Color Tag, Status. Calls POST /api/calendar/events", navigatesTo: "New Event Creation Dialog (overlay)", type: "modal", icon: "➕" },
  // Emails
  40: { name: "Candidate Selector", screen: "Emails", action: "Dropdown populated from GET /api/screenings. Shows 'Name - Match%' for each. Selecting auto-fills the Candidate Info card below with name, email, match score, status", navigatesTo: "No navigation (populates form fields)", type: "action", icon: "👤" },
  41: { name: "Pipeline Stage Toggles", screen: "Emails", action: "5 email type buttons: Screening, Shortlisted, Interview, Offer, Rejection. Selected stage determines the email template and AI prompt sent to Groq. Only one can be active", navigatesTo: "No navigation (selects email type)", type: "action", icon: "📧" },
  42: { name: "Tone Selector", screen: "Emails", action: "4 tone options: Professional, Friendly, Urgent, Casual. Changes the AI prompt instruction sent to Groq. Affects vocabulary and formality of generated email", navigatesTo: "No navigation (adjusts generation parameters)", type: "action", icon: "🎭" },
  43: { name: "Interview Details Fields", screen: "Emails", action: "Conditional section shown for Interview stage. Date picker, Time picker, Location/Zoom link field. If left empty, AI writes 'Details will be shared shortly'", navigatesTo: "No navigation (optional context for AI)", type: "action", icon: "📋" },
  44: { name: "Candidate Info Summary", screen: "Emails", action: "Read-only card showing selected candidate's data: Name, Email, Match%, Status. Auto-populated when candidate is selected from dropdown. Context fed into AI prompt", navigatesTo: "No navigation (display card)", type: "display", icon: "🪪" },
  45: { name: "Generate / Generating CTA", screen: "Emails", action: "Calls POST /api/emails/generate-draft with all form data. Groq AI generates 300-340 word email. Button shows 'Generating...' with spinner while processing", navigatesTo: "Generated email appears in right panel", type: "action", icon: "⚡" },
  46: { name: "AI Preview Orb", screen: "Emails", action: "Animated gradient orb shown while AI is generating. Replaced by formatted email text once generation completes. Visual loading state only", navigatesTo: "Replaced by email preview on completion", type: "display", icon: "🌐" },
  47: { name: "Copy Email Button", screen: "Emails", action: "Calls navigator.clipboard.writeText(subject + body). Shows 'Copied!' toast confirmation. User then pastes into Gmail or Outlook manually. SMTP sending is on Q2 2026 roadmap", navigatesTo: "No navigation (copies to system clipboard)", type: "action", icon: "📋" },
};

const TYPE_COLORS = {
  nav: { bg: "#4ECDC422", border: "#4ECDC4", text: "#4ECDC4", label: "🗺️ Navigation" },
  cta: { bg: "#F9CA2422", border: "#F9CA24", text: "#F9CA24", label: "🚀 CTA / Entry" },
  display: { bg: "#A29BFE22", border: "#A29BFE", text: "#A29BFE", label: "👁️ Display Only" },
  action: { bg: "#FD79A822", border: "#FD79A8", text: "#FD79A8", label: "⚡ Interactive" },
  modal: { bg: "#00B89422", border: "#00B894", text: "#00B894", label: "💬 Opens Modal" },
};

const SCREENS = [
  { id: "landing", label: "🏠 Landing", color: "#6C5CE7", elements: [1,2,3,4] },
  { id: "dashboard", label: "📊 Dashboard", color: "#00B894", elements: [5,6,7,8,9,10,11,12,13,14] },
  { id: "jobs", label: "💼 Jobs", color: "#0984E3", elements: [15,16,17,18,19,20] },
  { id: "screening", label: "🔍 Screening", color: "#E17055", elements: [21,22,23,24,25,26,27] },
  { id: "candidates", label: "👥 Candidates", color: "#FDCB6E", elements: [28,29,30,31,32,33,34] },
  { id: "calendar", label: "📅 Calendar", color: "#A29BFE", elements: [35,36,37,38,39] },
  { id: "emails", label: "✉️ Emails", color: "#FD79A8", elements: [40,41,42,43,44,45,46,47] },
];

// ─── WIREFRAME SCREENS ─────────────────────────────────────────────────────────

function Sidebar({ active }) {
  const items = [["Dashboard","📊"],["Candidates","👥"],["Screening","🔍"],["Jobs","💼"],["Emails","✉️"],["Calendar","📅"]];
  return (
    <div style={{ position:"absolute", left:0, top:0, width:148, height:"100%", background:"#13131F", borderRight:"1px solid #222", flexShrink:0 }}>
      <div style={{ padding:"12px 12px 10px", borderBottom:"1px solid #222", display:"flex", alignItems:"center", gap:8 }}>
        <div style={{ width:26, height:26, borderRadius:"50%", background:"#F9CA24", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>⚡</div>
        <div>
          <div style={{ fontSize:9, fontWeight:800, color:"#F9CA24" }}>PrimeHire</div>
          <div style={{ fontSize:7, color:"#555" }}>Prime Talent Only</div>
        </div>
      </div>
      {items.map(([item, icon]) => (
        <div key={item} style={{ margin:"3px 8px", padding:"7px 10px", borderRadius:6, background: item===active?"#1E1E35":"transparent", border:`1px solid ${item===active?"#6C5CE7":"transparent"}`, fontSize:8, color:item===active?"#F9CA24":"#777", fontWeight:600, display:"flex", alignItems:"center", gap:6 }}>
          <span style={{fontSize:10}}>{icon}</span>{item}
        </div>
      ))}
      <div style={{ position:"absolute", bottom:34, left:0, right:0, padding:"6px 12px" }}>
        <div style={{ fontSize:7, color:"#444", marginBottom:3 }}>Theme</div>
        <div style={{ width:28, height:14, background:"#333", borderRadius:7 }} />
      </div>
      <div style={{ position:"absolute", bottom:8, left:0, right:0, padding:"5px 12px", display:"flex", alignItems:"center", gap:6 }}>
        <div style={{ width:18, height:18, borderRadius:"50%", background:"#444" }} />
        <div style={{ fontSize:7, color:"#666" }}>Recruiter</div>
      </div>
    </div>
  );
}

function HotSpot({ n, x, y, onClick, active }) {
  return (
    <div onClick={() => onClick(n)} style={{
      position:"absolute", left:x, top:y, zIndex:20,
      width:22, height:22, borderRadius:"50%",
      background: active ? "#F9CA24" : "#1A1A2E",
      border:`2px solid ${active?"#F9CA24":"#6C5CE7"}`,
      color: active?"#1A1A2E":"#fff", fontSize:9, fontWeight:800,
      display:"flex", alignItems:"center", justifyContent:"center",
      cursor:"pointer", boxShadow: active?"0 0 0 4px #F9CA2444, 0 2px 10px rgba(0,0,0,0.5)":"0 0 0 3px #6C5CE744",
      transition:"all 0.15s ease", userSelect:"none",
      animation: active ? "none" : "pulse 2s infinite",
    }}>{n}</div>
  );
}

function LandingScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:340, background:"#0D0D1A", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:50, background:"#13131F", borderBottom:"1px solid #1E1E2E", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 20px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:28, height:28, borderRadius:"50%", background:"#F9CA24" }} />
          <div style={{ fontSize:12, fontWeight:800, color:"#F9CA24" }}>PrimeHire</div>
        </div>
        <div style={{ padding:"7px 18px", background:"#F9CA24", borderRadius:20, fontSize:10, fontWeight:700, color:"#1A1A2E" }}>Get Started</div>
      </div>
      <div style={{ position:"absolute", top:80, left:0, right:0, textAlign:"center" }}>
        <div style={{ fontSize:9, color:"#555", letterSpacing:3, marginBottom:10 }}>WELCOME TO</div>
        <div style={{ width:480, margin:"0 auto", height:72, background:"linear-gradient(135deg, #1A1A2E, #2A2A4A)", borderRadius:6, border:"1px dashed #333", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ fontSize:11, color:"#444", letterSpacing:6, fontWeight:700 }}>ANIMATED ASCII BRAND TEXT</div>
        </div>
      </div>
      <div style={{ position:"absolute", bottom:0, left:0, right:0, height:110, background:"linear-gradient(180deg,transparent,#0D0D1A99)", border:"1px dashed #1A1A2E", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ fontSize:9, color:"#333" }}>Particle Wave Canvas — Unicorn Studio</div>
      </div>
      <HotSpot n={1} x={14} y={11} onClick={onHotspot} active={activeEl===1} />
      <HotSpot n={2} x={730} y={11} onClick={onHotspot} active={activeEl===2} />
      <HotSpot n={3} x={330} y={88} onClick={onHotspot} active={activeEl===3} />
      <HotSpot n={4} x={330} y={248} onClick={onHotspot} active={activeEl===4} />
    </div>
  );
}

function DashboardScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:420, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Dashboard" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid #1E1E2E" }}>
          <div>
            <div style={{ fontSize:14, fontWeight:800, color:"#F0F0F0" }}>Dashboard</div>
            <div style={{ fontSize:8, color:"#555" }}>Overview of your recruitment pipeline.</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{ padding:"5px 10px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:8, color:"#aaa" }}>⟳ Refresh</div>
            <div style={{ padding:"5px 12px", background:"#F9CA24", borderRadius:6, fontSize:8, fontWeight:700, color:"#1A1A2E" }}>View Reports</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8, padding:"10px 14px" }}>
          {[["Total Candidates","47","+5 this week","👥"],["Active Jobs","5","Open positions","💼"],["Pass Rate","68%","Recommended","✅"],["Time to Hire","14d","Average","⏱"]].map(([l,v,s,ic],i)=>(
            <div key={i} style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:8, padding:"10px 12px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}><div style={{ fontSize:7, color:"#666" }}>{l}</div><div style={{ fontSize:12 }}>{ic}</div></div>
              <div style={{ fontSize:20, fontWeight:800, color:"#F0F0F0", margin:"2px 0" }}>{v}</div>
              <div style={{ fontSize:7, color:"#00B894" }}>{s}</div>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:8, padding:"0 14px 10px" }}>
          <div style={{ flex:2, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:8, padding:12, height:130 }}>
            <div style={{ fontSize:9, fontWeight:700, color:"#F0F0F0", marginBottom:6 }}>Candidate Pipeline</div>
            <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:80, paddingBottom:16 }}>
              {[["New",60,"#4ECDC4"],["Shortlist",45,"#45B7D1"],["Interv",35,"#A29BFE"],["Offered",20,"#FDCB6E"],["Hired",75,"#00B894"],["Reject",30,"#FF7675"]].map(([s,h,c],i)=>(
                <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                  <div style={{ width:"100%", height:h, background:c+"33", border:`1px solid ${c}`, borderRadius:"3px 3px 0 0" }} />
                  <div style={{ fontSize:6, color:"#555" }}>{s}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:8, padding:12, height:130 }}>
            <div style={{ fontSize:9, fontWeight:700, color:"#F0F0F0", marginBottom:6 }}>Recent Screenings</div>
            {["Alex Johnson","Maria Garcia","Sam W."].map((n,i)=>(
              <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid #1E1E30", fontSize:7, color:"#aaa" }}>
                <span>{n}</span><span style={{ color:"#F9CA24" }}>→</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:8, padding:"0 14px" }}>
          {[["Candidate Sources",12,"donut"],["Offer Acceptance",12,"gauge"],["Top Performing JDs",12,"bars"]].map(([t,h,type],i)=>(
            <div key={i} style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:8, padding:10, height:90, display:"flex", flexDirection:"column" }}>
              <div style={{ fontSize:8, fontWeight:700, color:"#F0F0F0", marginBottom:6 }}>{t}</div>
              <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
                {type==="donut" && <div style={{ width:44, height:44, borderRadius:"50%", border:"7px solid #F9CA24", borderRightColor:"#4ECDC4", borderBottomColor:"#A29BFE" }} />}
                {type==="gauge" && <div style={{ fontSize:18, fontWeight:800, color:"#F9CA24" }}>68%</div>}
                {type==="bars" && <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:4 }}>
                  {[["Sr Eng",85],["PM",72],["Design",60]].map(([j,v])=>(
                    <div key={j} style={{ display:"flex", alignItems:"center", gap:4 }}>
                      <div style={{ fontSize:6, color:"#888", width:30 }}>{j}</div>
                      <div style={{ flex:1, height:6, background:"#2A2A3A", borderRadius:3 }}><div style={{ height:"100%", width:`${v}%`, background:"#F9CA24", borderRadius:3 }} /></div>
                    </div>
                  ))}
                </div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <HotSpot n={5} x={4} y={60} onClick={onHotspot} active={activeEl===5} />
      <HotSpot n={6} x={162} y={52} onClick={onHotspot} active={activeEl===6} />
      <HotSpot n={7} x={268} y={52} onClick={onHotspot} active={activeEl===7} />
      <HotSpot n={8} x={374} y={52} onClick={onHotspot} active={activeEl===8} />
      <HotSpot n={9} x={480} y={52} onClick={onHotspot} active={activeEl===9} />
      <HotSpot n={10} x={162} y={130} onClick={onHotspot} active={activeEl===10} />
      <HotSpot n={11} x={440} y={130} onClick={onHotspot} active={activeEl===11} />
      <HotSpot n={12} x={162} y={296} onClick={onHotspot} active={activeEl===12} />
      <HotSpot n={13} x={318} y={296} onClick={onHotspot} active={activeEl===13} />
      <HotSpot n={14} x={474} y={296} onClick={onHotspot} active={activeEl===14} />
    </div>
  );
}

function JobsScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:340, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Jobs" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid #1E1E2E" }}>
          <div><div style={{ fontSize:14, fontWeight:800, color:"#F9CA24" }}>Job Openings</div><div style={{ fontSize:8, color:"#555" }}>1 position available</div></div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{ padding:"5px 10px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:8, color:"#aaa" }}>⟳ Refresh</div>
            <div style={{ padding:"5px 12px", background:"#F9CA24", borderRadius:6, fontSize:8, fontWeight:700, color:"#1A1A2E" }}>+ New Job Opening</div>
          </div>
        </div>
        <div style={{ padding:"10px 14px" }}>
          <div style={{ background:"#1A1A2E", border:"1px solid #333", borderRadius:20, padding:"7px 14px", display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <span style={{ fontSize:10 }}>🔍</span><span style={{ fontSize:8, color:"#555" }}>Search jobs...</span>
          </div>
          <div style={{ display:"flex", gap:12 }}>
            <div style={{ width:220, background:"#1A1A2E", border:"1px solid #2A2A4A", borderRadius:10, padding:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#F0F0F0" }}>Senior Engineer</div>
                <div style={{ fontSize:14, color:"#555" }}>⋮</div>
              </div>
              <div style={{ display:"inline-block", padding:"2px 8px", background:"#00B89422", border:"1px solid #00B894", borderRadius:10, fontSize:7, color:"#00B894", marginBottom:8 }}>● active</div>
              <div style={{ fontSize:7, color:"#888", marginBottom:4 }}>Engineering · Remote</div>
              <div style={{ fontSize:7, color:"#555", marginBottom:10 }}>Requirements: React, Node.js</div>
              <div style={{ display:"flex", gap:6 }}>
                <div style={{ flex:1, padding:"5px 0", background:"#2A2A3A", borderRadius:5, fontSize:7, color:"#aaa", textAlign:"center" }}>👁 View</div>
                <div style={{ flex:1, padding:"5px 0", background:"#2A2A3A", borderRadius:5, fontSize:7, color:"#aaa", textAlign:"center" }}>✏ Edit</div>
              </div>
            </div>
            <div style={{ width:220, background:"#1A1A2E", border:"1px dashed #2A2A3A", borderRadius:10, padding:14, opacity:0.4 }}>
              <div style={{ fontSize:11, fontWeight:700, color:"#F0F0F0", marginBottom:6 }}>Product Manager</div>
              <div style={{ display:"inline-block", padding:"2px 8px", background:"#FDCB6E22", border:"1px solid #FDCB6E", borderRadius:10, fontSize:7, color:"#FDCB6E", marginBottom:8 }}>● draft</div>
              <div style={{ fontSize:7, color:"#888", marginBottom:10 }}>Product · Hybrid</div>
              <div style={{ display:"flex", gap:6 }}>
                <div style={{ flex:1, padding:"5px 0", background:"#2A2A3A", borderRadius:5, fontSize:7, color:"#aaa", textAlign:"center" }}>👁 View</div>
                <div style={{ flex:1, padding:"5px 0", background:"#2A2A3A", borderRadius:5, fontSize:7, color:"#aaa", textAlign:"center" }}>✏ Edit</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <HotSpot n={15} x={162} y={55} onClick={onHotspot} active={activeEl===15} />
      <HotSpot n={16} x={540} y={8} onClick={onHotspot} active={activeEl===16} />
      <HotSpot n={17} x={162} y={100} onClick={onHotspot} active={activeEl===17} />
      <HotSpot n={18} x={162} y={135} onClick={onHotspot} active={activeEl===18} />
      <HotSpot n={19} x={162} y={220} onClick={onHotspot} active={activeEl===19} />
      <HotSpot n={20} x={350} y={100} onClick={onHotspot} active={activeEl===20} />
    </div>
  );
}

function ScreeningScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:400, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Screening" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid #1E1E2E" }}>
          <div><div style={{ fontSize:14, fontWeight:800, color:"#F0F0F0" }}>AI Screening</div><div style={{ fontSize:8, color:"#555" }}>Upload resumes and let AI rank them</div></div>
          <div style={{ padding:"5px 12px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:8, color:"#aaa" }}>📄 History</div>
        </div>
        <div style={{ display:"flex", gap:10, padding:12, height:"calc(100% - 44px)" }}>
          <div style={{ width:250, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, padding:14, flexShrink:0 }}>
            <div style={{ fontSize:11, fontWeight:800, color:"#F0F0F0", marginBottom:3 }}>New Screening</div>
            <div style={{ fontSize:7, color:"#777", marginBottom:12 }}>Select a job and upload resumes</div>
            <div style={{ fontSize:8, color:"#888", fontWeight:600, marginBottom:5 }}>Job Description</div>
            <div style={{ display:"flex", gap:5, marginBottom:12 }}>
              <div style={{ flex:1, padding:"6px 10px", background:"#111120", border:"1px solid #444", borderRadius:5, fontSize:8, color:"#555", display:"flex", justifyContent:"space-between" }}><span>Select a job...</span><span>▾</span></div>
              <div style={{ width:26, background:"#2A2A3A", border:"1px solid #444", borderRadius:5, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:"#777" }}>+</div>
            </div>
            <div style={{ fontSize:8, color:"#888", fontWeight:600, marginBottom:5 }}>Resumes (PDF/DOCX)</div>
            <div style={{ border:"2px dashed #3A3A5A", borderRadius:8, padding:"18px 12px", textAlign:"center", marginBottom:10 }}>
              <div style={{ fontSize:18, marginBottom:5 }}>⬆</div>
              <div style={{ fontSize:8, color:"#888" }}>Drag & drop or click</div>
              <div style={{ fontSize:7, color:"#555", marginTop:2 }}>Supports multiple files</div>
            </div>
            {["resume_alex.pdf","resume_maria.pdf"].map((f,i)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 7px", background:"#111120", border:"1px solid #2A2A3A", borderRadius:5, marginBottom:5 }}>
                <span style={{ fontSize:9 }}>📄</span><span style={{ flex:1, fontSize:7, color:"#aaa" }}>{f}</span><span style={{ fontSize:9, color:"#FF7675" }}>✕</span>
              </div>
            ))}
            <div style={{ marginTop:10, padding:"8px 0", background:"#F9CA2422", border:"1px solid #F9CA24", borderRadius:7, fontSize:9, fontWeight:700, color:"#F9CA24", textAlign:"center" }}>🎯 Start Screening</div>
          </div>
          <div style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, overflow:"hidden" }}>
            <div style={{ display:"flex", borderBottom:"1px solid #2A2A3A" }}>
              {["Current Results","Recent History"].map((t,i)=>(
                <div key={t} style={{ flex:1, padding:"8px 0", fontSize:8, fontWeight:700, color:i===0?"#F9CA24":"#666", textAlign:"center", borderBottom:i===0?"2px solid #F9CA24":"none" }}>{t}</div>
              ))}
            </div>
            <div style={{ padding:12 }}>
              <div style={{ background:"#111120", border:"1px solid #2A2A3A", borderRadius:8, padding:10, marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:7 }}>
                  <div style={{ fontSize:9, fontWeight:700, color:"#F0F0F0" }}>Alex Johnson</div>
                  <div style={{ width:32, height:32, borderRadius:"50%", background:"#00B89422", border:"2px solid #00B894", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color:"#00B894" }}>85</div>
                </div>
                <div style={{ display:"flex", gap:5, marginBottom:7 }}>
                  {[["Exp","90","#4ECDC4"],["Skills","80","#A29BFE"],["KW","88","#FDCB6E"]].map(([l,v,c])=>(
                    <div key={l} style={{ flex:1, background:c+"22", border:`1px solid ${c}`, borderRadius:3, padding:"3px 0", textAlign:"center" }}>
                      <div style={{ fontSize:6, color:c }}>{l}</div>
                      <div style={{ fontSize:9, fontWeight:700, color:c }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display:"inline-block", padding:"3px 7px", background:"#00B89422", border:"1px solid #00B894", borderRadius:3, fontSize:7, color:"#00B894" }}>✓ Interview</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <HotSpot n={21} x={162} y={90} onClick={onHotspot} active={activeEl===21} />
      <HotSpot n={22} x={162} y={180} onClick={onHotspot} active={activeEl===22} />
      <HotSpot n={23} x={162} y={278} onClick={onHotspot} active={activeEl===23} />
      <HotSpot n={24} x={162} y={326} onClick={onHotspot} active={activeEl===24} />
      <HotSpot n={25} x={420} y={44} onClick={onHotspot} active={activeEl===25} />
      <HotSpot n={26} x={420} y={128} onClick={onHotspot} active={activeEl===26} />
      <HotSpot n={27} x={420} y={220} onClick={onHotspot} active={activeEl===27} />
    </div>
  );
}

function CandidatesScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:340, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Candidates" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"8px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid #1E1E2E" }}>
          <div><div style={{ fontSize:14, fontWeight:800, color:"#F9CA24" }}>Candidates</div><div style={{ fontSize:8, color:"#555" }}>Manage your talent pool</div></div>
          <div style={{ display:"flex", gap:6 }}>
            {["⟳ Refresh","↓ Export"].map(l=><div key={l} style={{ padding:"4px 10px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:7, color:"#aaa" }}>{l}</div>)}
            <div style={{ padding:"4px 12px", background:"#F9CA24", borderRadius:6, fontSize:7, fontWeight:700, color:"#1A1A2E" }}>Screen New Batch</div>
          </div>
        </div>
        <div style={{ padding:"8px 14px", display:"flex", gap:6, borderBottom:"1px solid #1E1E2E" }}>
          <div style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:18, padding:"5px 12px", display:"flex", gap:6, alignItems:"center" }}>
            <span style={{ fontSize:9 }}>🔍</span><span style={{ fontSize:7, color:"#555" }}>Search by name or email...</span>
          </div>
          {["All Status ▾","All Scores ▾","All Jobs ▾","Latest ▾"].map(f=>(
            <div key={f} style={{ padding:"4px 8px", background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:5, fontSize:7, color:"#888", whiteSpace:"nowrap" }}>{f}</div>
          ))}
        </div>
        <div style={{ padding:"5px 14px", display:"flex", alignItems:"center", gap:8, borderBottom:"1px solid #1E1E2E" }}>
          <div style={{ fontSize:7, color:"#aaa" }}>1 selected</div>
          <div style={{ padding:"3px 10px", background:"#00B89422", border:"1px solid #00B894", borderRadius:10, fontSize:7, color:"#00B894", fontWeight:700 }}>Shortlist</div>
          <div style={{ padding:"3px 10px", background:"#FF767522", border:"1px solid #FF7675", borderRadius:10, fontSize:7, color:"#FF7675", fontWeight:700 }}>Reject</div>
          <div style={{ padding:"3px 10px", background:"#2A2A3A", border:"1px solid #333", borderRadius:10, fontSize:7, color:"#888" }}>Clear</div>
        </div>
        <div style={{ background:"#1A1A2E", margin:"8px 14px", borderRadius:8, overflow:"hidden", border:"1px solid #2A2A3A" }}>
          <div style={{ display:"flex", padding:"7px 10px", background:"#13131F", borderBottom:"1px solid #2A2A3A" }}>
            {[["",18],["Score",44],["Candidate",170],["Status",90],["Job",85],["Date",80],["Actions",60]].map(([h,w],i)=>(
              <div key={i} style={{ width:w, fontSize:7, fontWeight:700, color:"#555", flexShrink:0 }}>{h||"☐"}</div>
            ))}
          </div>
          {[{n:"Alex Johnson",e:"alex@email.com",s:85,c:"#00B894",st:"Shortlisted",sc:"#00B894",j:"Sr. Engineer",d:"22/2/2026"},
            {n:"Maria Garcia",e:"maria@email.com",s:62,c:"#FDCB6E",st:"New",sc:"#4ECDC4",j:"Product Mgr",d:"21/2/2026"}].map((r,i)=>(
            <div key={i} style={{ display:"flex", padding:"8px 10px", borderBottom:"1px solid #1A1A2E", background:i===0?"#1E1E35":"transparent" }}>
              <div style={{ width:18, flexShrink:0 }}><div style={{ width:9, height:9, border:`1px solid ${i===0?"#F9CA24":"#444"}`, borderRadius:2, background:i===0?"#F9CA2422":"transparent" }} /></div>
              <div style={{ width:44, flexShrink:0 }}><div style={{ width:28, height:28, borderRadius:"50%", background:r.c+"33", border:`2px solid ${r.c}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:800, color:r.c }}>{r.s}</div></div>
              <div style={{ width:170, flexShrink:0 }}><div style={{ fontSize:8, fontWeight:700, color:"#F0F0F0" }}>{r.n}</div><div style={{ fontSize:6, color:"#555" }}>{r.e}</div></div>
              <div style={{ width:90, flexShrink:0 }}><div style={{ display:"inline-flex", alignItems:"center", padding:"2px 7px", background:r.sc+"22", border:`1px solid ${r.sc}`, borderRadius:10, fontSize:6, color:r.sc }}>{r.st} ▾</div></div>
              <div style={{ width:85, fontSize:7, color:"#888", flexShrink:0 }}>{r.j}</div>
              <div style={{ width:80, fontSize:7, color:"#555", flexShrink:0 }}>{r.d}</div>
              <div style={{ width:60, display:"flex", gap:10, flexShrink:0 }}><span style={{ fontSize:11 }}>👁</span><span style={{ fontSize:11 }}>✉</span></div>
            </div>
          ))}
        </div>
      </div>
      <HotSpot n={28} x={162} y={52} onClick={onHotspot} active={activeEl===28} />
      <HotSpot n={29} x={400} y={52} onClick={onHotspot} active={activeEl===29} />
      <HotSpot n={30} x={162} y={96} onClick={onHotspot} active={activeEl===30} />
      <HotSpot n={31} x={162} y={160} onClick={onHotspot} active={activeEl===31} />
      <HotSpot n={32} x={350} y={160} onClick={onHotspot} active={activeEl===32} />
      <HotSpot n={33} x={530} y={160} onClick={onHotspot} active={activeEl===33} />
      <HotSpot n={34} x={560} y={160} onClick={onHotspot} active={activeEl===34} />
    </div>
  );
}

function CalendarScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:400, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Calendar" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid #1E1E2E" }}>
          <div><div style={{ fontSize:14, fontWeight:800, color:"#A29BFE" }}>Calendar</div><div style={{ fontSize:8, color:"#555" }}>Schedule interviews & events</div></div>
          <div style={{ display:"flex", gap:8 }}>
            <div style={{ padding:"5px 10px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:8, color:"#aaa" }}>⟳ Refresh</div>
            <div style={{ padding:"5px 12px", background:"#F9CA24", borderRadius:6, fontSize:8, fontWeight:700, color:"#1A1A2E" }}>+ New Event</div>
          </div>
        </div>
        <div style={{ margin:"10px 14px", background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, overflow:"hidden" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 16px", borderBottom:"1px solid #2A2A3A" }}>
            <div style={{ padding:"4px 12px", background:"#2A2A3A", borderRadius:16, fontSize:8, color:"#aaa" }}>← Previous</div>
            <div style={{ fontSize:13, fontWeight:800, color:"#F0F0F0" }}>February 2026</div>
            <div style={{ padding:"4px 12px", background:"#2A2A3A", borderRadius:16, fontSize:8, color:"#aaa" }}>Next →</div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", padding:"6px 10px 3px" }}>
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><div key={d} style={{ textAlign:"center", fontSize:7, fontWeight:700, color:"#555" }}>{d}</div>)}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3, padding:"0 10px 10px" }}>
            {Array.from({length:28},(_,i)=>{
              const day=i+1, isToday=day===22, hasEvent=[9,15].includes(day);
              return (
                <div key={i} style={{ height:46, background:"#111120", border:`1px solid ${isToday?"#F9CA24":"#2A2A3A"}`, borderRadius:6, padding:"4px 6px", position:"relative", boxShadow:isToday?"0 0 0 2px #F9CA2444":"none" }}>
                  <div style={{ fontSize:8, fontWeight:isToday?800:400, color:isToday?"#F9CA24":"#888" }}>{day}</div>
                  {hasEvent && <div style={{ position:"absolute", bottom:4, left:3, right:3, height:12, borderRadius:3, background:(day===9?"#A29BFE":"#00B894")+"33", border:`1px solid ${day===9?"#A29BFE":"#00B894"}`, fontSize:6, color:day===9?"#A29BFE":"#00B894", display:"flex", alignItems:"center", paddingLeft:3 }}>{day===9?"Interview":"Meeting"}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <HotSpot n={35} x={162} y={56} onClick={onHotspot} active={activeEl===35} />
      <HotSpot n={36} x={280} y={200} onClick={onHotspot} active={activeEl===36} />
      <HotSpot n={37} x={162} y={338} onClick={onHotspot} active={activeEl===37} />
      <HotSpot n={38} x={226} y={200} onClick={onHotspot} active={activeEl===38} />
      <HotSpot n={39} x={580} y={8} onClick={onHotspot} active={activeEl===39} />
    </div>
  );
}

function EmailsScreen({ onHotspot, activeEl }) {
  return (
    <div style={{ position:"relative", width:"100%", height:440, background:"#111120", overflow:"hidden" }}>
      <Sidebar active="Emails" />
      <div style={{ position:"absolute", left:160, top:0, right:0, bottom:0 }}>
        <div style={{ padding:"8px 14px", borderBottom:"1px solid #1E1E2E", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div><div style={{ fontSize:14, fontWeight:800, color:"#F0F0F0" }}>Email Generator</div><div style={{ fontSize:8, color:"#555" }}>AI-powered candidate communication</div></div>
          <div style={{ padding:"4px 10px", background:"#1A1A2E", border:"1px solid #333", borderRadius:6, fontSize:7, color:"#aaa" }}>⟳ Refresh</div>
        </div>
        <div style={{ display:"flex", gap:10, padding:10, height:"calc(100% - 44px)" }}>
          <div style={{ width:270, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, padding:12, flexShrink:0, overflow:"hidden" }}>
            <div style={{ fontSize:10, fontWeight:800, color:"#F0F0F0", marginBottom:10, paddingBottom:8, borderBottom:"1px solid #2A2A3A" }}>Email Configuration</div>
            <div style={{ fontSize:7, color:"#777", fontWeight:600, marginBottom:4 }}>Select Candidate</div>
            <div style={{ padding:"6px 10px", background:"#111120", border:"1px solid #444", borderRadius:5, fontSize:7, color:"#aaa", display:"flex", justifyContent:"space-between", marginBottom:10 }}><span>Onaamika Sadguru - 30%</span><span>▾</span></div>
            <div style={{ fontSize:7, color:"#777", fontWeight:600, marginBottom:6 }}>Pipeline Stage</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:4, marginBottom:10 }}>
              {["Screening","Shortlisted","Interview","Offer","Rejection"].map((s,i)=>(
                <div key={s} style={{ padding:"5px 0", background:i===2?"#F9CA2422":"#111120", border:`1px solid ${i===2?"#F9CA24":"#333"}`, borderRadius:5, fontSize:7, color:i===2?"#F9CA24":"#777", textAlign:"center", fontWeight:i===2?700:400 }}>{s}</div>
              ))}
            </div>
            <div style={{ fontSize:7, color:"#777", fontWeight:600, marginBottom:6 }}>Tone</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:4, marginBottom:10 }}>
              {["Professional","Friendly","Urgent","Casual"].map((t,i)=>(
                <div key={t} style={{ padding:"5px 0", background:i===0?"#4ECDC422":"#111120", border:`1px solid ${i===0?"#4ECDC4":"#333"}`, borderRadius:5, fontSize:7, color:i===0?"#4ECDC4":"#777", textAlign:"center" }}>{t}</div>
              ))}
            </div>
            <div style={{ fontSize:7, color:"#777", fontWeight:600, marginBottom:4 }}>HR Name (Optional)</div>
            <div style={{ padding:"5px 10px", background:"#111120", border:"1px solid #333", borderRadius:5, fontSize:7, color:"#444", marginBottom:10 }}>Your name</div>
            <div style={{ background:"#111120", border:"1px solid #F9CA2444", borderRadius:7, padding:10, marginBottom:8 }}>
              <div style={{ fontSize:8, fontWeight:700, color:"#F9CA24", marginBottom:7 }}>Interview Details</div>
              <div style={{ display:"flex", gap:6, marginBottom:6 }}>
                {[["Date","17-02-2026"],["Time","20:38"]].map(([l,v])=>(
                  <div key={l} style={{ flex:1 }}>
                    <div style={{ fontSize:6, color:"#777", marginBottom:3 }}>{l} *</div>
                    <div style={{ padding:"4px 6px", background:"#1A1A2E", border:"1px solid #333", borderRadius:4, fontSize:7, color:"#aaa" }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize:6, color:"#777", marginBottom:3 }}>Location</div>
              <div style={{ padding:"4px 6px", background:"#1A1A2E", border:"1px solid #333", borderRadius:4, fontSize:7, color:"#444" }}>Zoom link or office...</div>
            </div>
            <div style={{ background:"#111120", border:"1px solid #2A2A3A", borderRadius:7, padding:8, marginBottom:8 }}>
              {[["Name:","Onaamika Sadguru"],["Email:","onaamika@gmail.com"],["Match:","30%"],["Status:","Hired"]].map(([k,v])=>(
                <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontSize:7, color:"#555" }}>{k}</span>
                  <span style={{ fontSize:7, color:k==="Match:"?"#FF7675":"#aaa" }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ padding:"7px 0", background:"#F9CA2422", border:"1px solid #F9CA24", borderRadius:7, fontSize:9, fontWeight:700, color:"#F9CA24", textAlign:"center" }}>⏳ Generating...</div>
          </div>
          <div style={{ flex:1, background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, padding:14, display:"flex", flexDirection:"column" }}>
            <div style={{ fontSize:9, fontWeight:700, color:"#F0F0F0", marginBottom:10 }}>Generated Email</div>
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
              <div style={{ width:90, height:90, borderRadius:"50%", background:"radial-gradient(circle, #6C5CE7 0%, #E84393 60%, #1A1A2E 100%)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 }}>
                <div style={{ fontSize:9, color:"#fff", fontWeight:700 }}>Generating</div>
              </div>
              <div style={{ width:"100%", background:"#111120", border:"1px dashed #333", borderRadius:8, padding:12 }}>
                {[80,100,90,70,85].map((w,i)=>(
                  <div key={i} style={{ height:7, background:"#2A2A3A", borderRadius:4, marginBottom:6, width:`${w}%` }} />
                ))}
              </div>
              <div style={{ marginTop:12, padding:"7px 20px", background:"#6C5CE722", border:"1px solid #6C5CE7", borderRadius:6, fontSize:8, color:"#6C5CE7", fontWeight:700 }}>📋 Copy Email</div>
            </div>
          </div>
        </div>
      </div>
      <HotSpot n={40} x={162} y={76} onClick={onHotspot} active={activeEl===40} />
      <HotSpot n={41} x={162} y={138} onClick={onHotspot} active={activeEl===41} />
      <HotSpot n={42} x={162} y={210} onClick={onHotspot} active={activeEl===42} />
      <HotSpot n={43} x={162} y={298} onClick={onHotspot} active={activeEl===43} />
      <HotSpot n={44} x={162} y={368} onClick={onHotspot} active={activeEl===44} />
      <HotSpot n={45} x={162} y={400} onClick={onHotspot} active={activeEl===45} />
      <HotSpot n={46} x={450} y={140} onClick={onHotspot} active={activeEl===46} />
      <HotSpot n={47} x={450} y={380} onClick={onHotspot} active={activeEl===47} />
    </div>
  );
}

// ─── INFO PANEL ───────────────────────────────────────────────────────────────
function InfoPanel({ el, onClose }) {
  if (!el) return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"#333", gap:12 }}>
      <div style={{ fontSize:36 }}>👆</div>
      <div style={{ fontSize:12, fontWeight:700, color:"#555", textAlign:"center" }}>Click any numbered dot<br/>on the wireframe</div>
      <div style={{ fontSize:10, color:"#444", textAlign:"center", lineHeight:1.6 }}>Each hotspot shows what that<br/>element does and where it<br/>takes the user</div>
    </div>
  );
  const info = ELEMENT_INFO[el];
  const type = TYPE_COLORS[info.type];
  const navTo = info.navigatesTo;
  const isNav = info.type === "nav" || info.type === "cta";

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", gap:0, overflow:"auto" }}>
      {/* Header */}
      <div style={{ padding:"14px 16px 12px", borderBottom:"1px solid #1E1E2E", display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
            <div style={{ width:24, height:24, borderRadius:"50%", background:"#F9CA24", color:"#1A1A2E", fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center" }}>{el}</div>
            <div style={{ fontSize:9, color:"#666" }}>{info.screen} Screen</div>
          </div>
          <div style={{ fontSize:13, fontWeight:800, color:"#F0F0F0", lineHeight:1.3 }}>{info.name}</div>
        </div>
        <button onClick={onClose} style={{ background:"none", border:"none", color:"#555", fontSize:16, cursor:"pointer", padding:0, lineHeight:1 }}>✕</button>
      </div>

      {/* Type badge */}
      <div style={{ padding:"10px 16px", borderBottom:"1px solid #1E1E2E" }}>
        <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"4px 10px", background:type.bg, border:`1px solid ${type.border}`, borderRadius:20, fontSize:9, color:type.text, fontWeight:700 }}>{type.label}</div>
      </div>

      {/* What it does */}
      <div style={{ padding:"12px 16px", borderBottom:"1px solid #1E1E2E" }}>
        <div style={{ fontSize:9, fontWeight:700, color:"#888", marginBottom:6, letterSpacing:1 }}>WHAT IT DOES</div>
        <div style={{ fontSize:11, color:"#D0D0D0", lineHeight:1.7 }}>{info.action}</div>
      </div>

      {/* Where it goes */}
      <div style={{ padding:"12px 16px", borderBottom:"1px solid #1E1E2E" }}>
        <div style={{ fontSize:9, fontWeight:700, color:"#888", marginBottom:6, letterSpacing:1 }}>WHERE IT TAKES YOU</div>
        <div style={{ display:"flex", alignItems:"flex-start", gap:8 }}>
          <div style={{ fontSize:16, marginTop:2 }}>{isNav ? "➡️" : info.type === "modal" ? "💬" : info.type === "action" ? "⚡" : "👁️"}</div>
          <div style={{ fontSize:11, color: isNav ? "#4ECDC4" : info.type === "modal" ? "#00B894" : "#D0D0D0", fontWeight: isNav || info.type === "modal" ? 700 : 400, lineHeight:1.6 }}>{navTo}</div>
        </div>
      </div>

      {/* API call if relevant */}
      {info.action.includes("/api") && (
        <div style={{ padding:"10px 16px", borderBottom:"1px solid #1E1E2E" }}>
          <div style={{ fontSize:9, fontWeight:700, color:"#888", marginBottom:5, letterSpacing:1 }}>API CALL</div>
          {info.action.match(/(?:GET|POST|PUT|DELETE) \/api\/[^\s.]+/g)?.map((api, i) => (
            <div key={i} style={{ fontFamily:"monospace", fontSize:9, color:"#A29BFE", background:"#1A1A2E", padding:"4px 8px", borderRadius:4, marginBottom:3, border:"1px solid #2A2A4A" }}>{api}</div>
          ))}
        </div>
      )}

      {/* Element number */}
      <div style={{ padding:"10px 16px", marginTop:"auto" }}>
        <div style={{ fontSize:8, color:"#333" }}>Element #{el} of 47 annotated elements</div>
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeScreen, setActiveScreen] = useState("landing");
  const [activeEl, setActiveEl] = useState(null);

  const handleHotspot = (n) => setActiveEl(n === activeEl ? null : n);
  const screen = SCREENS.find(s => s.id === activeScreen);

  const renderScreen = () => {
    const props = { onHotspot: handleHotspot, activeEl };
    switch (activeScreen) {
      case "landing": return <LandingScreen {...props} />;
      case "dashboard": return <DashboardScreen {...props} />;
      case "jobs": return <JobsScreen {...props} />;
      case "screening": return <ScreeningScreen {...props} />;
      case "candidates": return <CandidatesScreen {...props} />;
      case "calendar": return <CalendarScreen {...props} />;
      case "emails": return <EmailsScreen {...props} />;
      default: return null;
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0A0A14", fontFamily:"'Segoe UI', system-ui, sans-serif", display:"flex", flexDirection:"column" }}>
      {/* Top bar */}
      <div style={{ padding:"12px 20px", borderBottom:"1px solid #1A1A2E", display:"flex", alignItems:"center", justifyContent:"space-between", background:"#0D0D1A" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#F9CA24,#E17055)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>⚡</div>
          <div>
            <div style={{ fontSize:14, fontWeight:900, color:"#F0F0F0" }}>PrimeHire</div>
            <div style={{ fontSize:8, color:"#444", letterSpacing:2 }}>INTERACTIVE WIREFRAMES</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:"#F9CA24", boxShadow:"0 0 6px #F9CA24" }} />
            <div style={{ fontSize:9, color:"#666" }}>Click any numbered dot to see what it does</div>
          </div>
          <div style={{ fontSize:9, color:"#444" }}>47 Elements · 7 Screens</div>
        </div>
      </div>

      {/* Screen tabs */}
      <div style={{ padding:"10px 20px 0", display:"flex", gap:6, borderBottom:"1px solid #1A1A2E", background:"#0D0D1A" }}>
        {SCREENS.map(s => (
          <button key={s.id} onClick={() => { setActiveScreen(s.id); setActiveEl(null); }} style={{
            padding:"7px 14px", borderRadius:"6px 6px 0 0", border:`1px solid ${activeScreen===s.id ? s.color : "#1E1E2E"}`,
            borderBottom: activeScreen===s.id ? `2px solid ${s.color}` : "1px solid #1A1A2E",
            background: activeScreen===s.id ? s.color+"18" : "transparent",
            color: activeScreen===s.id ? s.color : "#555", fontSize:10, fontWeight:700,
            cursor:"pointer", transition:"all 0.12s",
          }}>{s.label}</button>
        ))}
      </div>

      {/* Main area */}
      <div style={{ display:"flex", flex:1, gap:0 }}>
        {/* Wireframe */}
        <div style={{ flex:1, padding:20, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <div style={{ width:4, height:18, borderRadius:2, background:screen?.color }} />
            <div style={{ fontSize:12, fontWeight:700, color:"#F0F0F0" }}>{screen?.label} Wireframe</div>
            <div style={{ padding:"2px 10px", background:"#1A1A2E", border:"1px solid #2A2A3A", borderRadius:10, fontSize:8, color:"#555" }}>
              {screen?.elements.length} clickable elements
            </div>
            {activeEl && <div style={{ padding:"2px 10px", background:"#F9CA2422", border:"1px solid #F9CA24", borderRadius:10, fontSize:8, color:"#F9CA24", fontWeight:700 }}>Element #{activeEl} selected</div>}
          </div>
          <div style={{ border:`1.5px solid ${screen?.color}44`, borderRadius:12, overflow:"hidden", boxShadow:`0 0 30px ${screen?.color}18` }}>
            {renderScreen()}
          </div>
          {/* Element grid */}
          <div style={{ marginTop:12, display:"flex", flexWrap:"wrap", gap:5 }}>
            {screen?.elements.map(n => {
              const info = ELEMENT_INFO[n];
              const type = TYPE_COLORS[info.type];
              return (
                <button key={n} onClick={() => handleHotspot(n)} style={{
                  display:"flex", alignItems:"center", gap:5, padding:"4px 8px",
                  background: activeEl===n ? "#F9CA2422" : "#1A1A2E",
                  border:`1px solid ${activeEl===n ? "#F9CA24" : type.border+"55"}`,
                  borderRadius:16, cursor:"pointer", transition:"all 0.1s",
                }}>
                  <div style={{ width:16, height:16, borderRadius:"50%", background: activeEl===n?"#F9CA24":type.bg, border:`1px solid ${activeEl===n?"#F9CA24":type.border}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:8, fontWeight:800, color:activeEl===n?"#1A1A2E":type.text }}>{n}</div>
                  <div style={{ fontSize:8, color: activeEl===n?"#F9CA24":"#888", whiteSpace:"nowrap" }}>{info.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Info panel */}
        <div style={{ width:280, borderLeft:"1px solid #1A1A2E", background:"#0D0D1A", flexShrink:0 }}>
          <InfoPanel el={activeEl} onClose={() => setActiveEl(null)} />
        </div>
      </div>

      {/* Legend */}
      <div style={{ padding:"10px 20px", borderTop:"1px solid #1A1A2E", background:"#0D0D1A", display:"flex", gap:16, alignItems:"center" }}>
        <div style={{ fontSize:8, color:"#444", fontWeight:700 }}>ELEMENT TYPES:</div>
        {Object.entries(TYPE_COLORS).map(([k, v]) => (
          <div key={k} style={{ display:"flex", alignItems:"center", gap:5 }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:v.border }} />
            <div style={{ fontSize:8, color:"#555" }}>{v.label}</div>
          </div>
        ))}
      </div>

      <style>{`@keyframes pulse { 0%,100%{box-shadow:0 0 0 3px #6C5CE744} 50%{box-shadow:0 0 0 5px #6C5CE722} }`}</style>
    </div>
  );
}

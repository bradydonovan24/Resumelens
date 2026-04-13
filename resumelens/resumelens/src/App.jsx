import { useState } from "react";

// ─── CREDIT PACKS ─────────────────────────────────────────────────────────────
// 1 credit = 1 review. Full price = $5/credit.
// To enable real payments:
//   1. Create a Stripe account at stripe.com
//   2. Replace handleBuy() body with a call to your Stripe Checkout endpoint
// ─────────────────────────────────────────────────────────────────────────────
const PACKS = [
  { id: "starter", credits: 1,  price: 5.00,  label: "Starter", badge: null,       perCredit: "$5.00", saving: null },
  { id: "value",   credits: 3,  price: 12.00, label: "Value",   badge: "Save 20%", perCredit: "$4.00", saving: "$3" },
  { id: "pro",     credits: 6,  price: 21.00, label: "Pro",     badge: "Save 30%", perCredit: "$3.50", saving: "$9",  popular: true },
  { id: "team",    credits: 12, price: 36.00, label: "Team",    badge: "Save 40%", perCredit: "$3.00", saving: "$24" },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,800;1,700&family=Inconsolata:wght@400;600&family=Lato:wght@300;400;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#08080a;--card:#111115;--card2:#16161c;--border:#22222a;--border2:#2e2e38;
  --gold:#d4a843;--gold2:#f0c96a;--glow:rgba(212,168,67,0.10);
  --text:#e6e2d8;--muted:#68666a;--red:#e05555;--green:#4daa7a;--white:#f2efe6;
}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);font-family:'Lato',sans-serif;min-height:100vh;overflow-x:hidden}
body::after{content:'';position:fixed;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");pointer-events:none;z-index:9998}

.nav{position:fixed;top:0;left:0;right:0;z-index:300;display:flex;align-items:center;justify-content:space-between;padding:15px 24px;background:rgba(8,8,10,0.93);backdrop-filter:blur(14px);border-bottom:1px solid var(--border)}
.logo{font-family:'Playfair Display',serif;font-size:20px;color:var(--white);letter-spacing:-0.3px;cursor:pointer;user-select:none}
.logo span{color:var(--gold);font-style:italic}
.nav-right{display:flex;align-items:center;gap:10px}
.credit-pill{display:flex;align-items:center;gap:6px;background:var(--glow);border:1px solid var(--gold);border-radius:20px;padding:5px 12px;font-family:'Inconsolata',monospace;font-size:12px;color:var(--gold);letter-spacing:0.06em;cursor:pointer;transition:background 0.15s}
.credit-pill:hover{background:rgba(212,168,67,0.18)}
.cdot{width:6px;height:6px;background:var(--gold);border-radius:50%;animation:pulse 2s ease-in-out infinite;flex-shrink:0}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(0.8)}}
.nav-btn{background:var(--gold);color:var(--bg);border:none;border-radius:2px;padding:7px 16px;font-family:'Inconsolata',monospace;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;transition:opacity 0.15s}
.nav-btn:hover{opacity:0.82}

.page{max-width:860px;margin:0 auto;padding:80px 20px 80px}

.hero{text-align:center;padding:52px 0 48px;position:relative}
.hero-orb{position:absolute;width:480px;height:480px;background:radial-gradient(circle,var(--glow) 0%,transparent 68%);top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none}
.hero>*{position:relative;z-index:1}
.eyebrow{font-family:'Inconsolata',monospace;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:var(--gold);margin-bottom:16px;animation:fadeUp 0.5s ease both}
.hero h1{font-family:'Playfair Display',serif;font-size:clamp(36px,8vw,72px);font-weight:800;line-height:1.0;letter-spacing:-1.5px;color:var(--white);margin-bottom:16px;animation:fadeUp 0.5s 0.08s ease both}
.hero h1 em{color:var(--gold);font-style:italic}
.hero-sub{font-size:15px;font-weight:300;color:var(--muted);max-width:420px;margin:0 auto 28px;line-height:1.65;animation:fadeUp 0.5s 0.16s ease both}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}

.section-label{font-family:'Inconsolata',monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.2em;color:var(--muted);margin-bottom:16px}

.packs-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:24px}
@media(max-width:600px){.packs-grid{grid-template-columns:repeat(2,1fr)}}
.pack-card{background:var(--card);border:1.5px solid var(--border);border-radius:6px;padding:20px 14px;cursor:pointer;transition:all 0.18s;position:relative;text-align:center}
.pack-card:hover{border-color:var(--gold);background:var(--card2)}
.pack-card.selected{border-color:var(--gold);background:var(--card2);box-shadow:0 0 0 1px var(--gold),0 4px 24px var(--glow)}
.pack-card.pop{border-color:var(--gold2)}
.pop-tag{position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--bg);font-family:'Inconsolata',monospace;font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;padding:3px 10px;border-radius:10px;white-space:nowrap}
.pack-badge{display:inline-block;height:19px;line-height:19px;background:rgba(77,170,122,0.14);border:1px solid var(--green);color:var(--green);font-family:'Inconsolata',monospace;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;padding:0 7px;border-radius:10px;margin-bottom:8px}
.pack-badge.hidden{opacity:0;pointer-events:none}
.pack-num{font-family:'Playfair Display',serif;font-size:32px;font-weight:800;color:var(--white);line-height:1}
.pack-clabel{font-family:'Inconsolata',monospace;font-size:10px;color:var(--muted);letter-spacing:0.12em;text-transform:uppercase;margin:2px 0 9px}
.pack-price{font-size:22px;font-weight:700;color:var(--gold);font-family:'Playfair Display',serif}
.pack-per{font-family:'Inconsolata',monospace;font-size:10px;color:var(--muted);margin-top:3px}
.pack-save{font-family:'Inconsolata',monospace;font-size:10px;color:var(--green);margin-top:3px;min-height:14px}

.buy-row{display:flex;justify-content:center;margin-bottom:12px}
.btn-buy{background:var(--gold);color:var(--bg);border:none;border-radius:3px;padding:14px 40px;font-family:'Inconsolata',monospace;font-size:14px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;transition:opacity 0.15s;box-shadow:0 4px 22px var(--glow)}
.btn-buy:hover{opacity:0.84}
.demo-note{text-align:center;font-family:'Inconsolata',monospace;font-size:11px;color:var(--muted);margin-bottom:40px;letter-spacing:0.04em;line-height:1.6}
.demo-note b{color:var(--gold);font-weight:600}

hr.div{border:none;border-top:1px solid var(--border);margin:0 0 34px}

.form-card{background:var(--card);border:1.5px solid var(--border);border-radius:6px;padding:28px 24px}
.field{margin-bottom:18px}
.field label{display:block;font-family:'Inconsolata',monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:var(--muted);margin-bottom:7px}
.field input,.field textarea{width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:4px;padding:11px 13px;font-family:'Lato',sans-serif;font-size:14px;color:var(--text);outline:none;transition:border-color 0.15s;resize:vertical}
.field textarea{font-family:'Inconsolata',monospace;font-size:12px;line-height:1.65;min-height:200px}
.field input:focus,.field textarea:focus{border-color:var(--gold)}
.form-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:4px}
.ccost{font-family:'Inconsolata',monospace;font-size:12px;color:var(--muted);display:flex;align-items:center;gap:5px}
.ccost strong{color:var(--gold)}
.btn-analyze{background:var(--bg);color:var(--gold);border:1.5px solid var(--gold);border-radius:3px;padding:11px 24px;font-family:'Inconsolata',monospace;font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;transition:all 0.15s}
.btn-analyze:hover:not(:disabled){background:var(--gold);color:var(--bg)}
.btn-analyze:disabled{opacity:0.35;cursor:not-allowed}

.no-credits{background:var(--card);border:1.5px solid var(--border2);border-radius:6px;padding:32px 24px;text-align:center}
.no-credits h3{font-family:'Playfair Display',serif;font-size:22px;color:var(--white);margin-bottom:8px}
.no-credits p{color:var(--muted);font-size:14px;margin-bottom:22px;line-height:1.6}

.loading{display:flex;align-items:center;gap:13px;padding:20px 22px;background:var(--card2);border:1.5px solid var(--border);border-radius:6px;margin-bottom:16px}
.spinner{width:16px;height:16px;border:2px solid var(--border2);border-top-color:var(--gold);border-radius:50%;animation:spin 0.65s linear infinite;flex-shrink:0}
@keyframes spin{to{transform:rotate(360deg)}}
.ltext{font-family:'Inconsolata',monospace;font-size:12px;color:var(--muted);letter-spacing:0.04em}

.results{animation:fadeUp 0.4s ease}
.results-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;flex-wrap:wrap;gap:10px}
.results-title{font-family:'Playfair Display',serif;font-size:24px;color:var(--white)}
.score-pill{font-family:'Inconsolata',monospace;font-size:12px;padding:5px 14px;border-radius:20px;font-weight:600;letter-spacing:0.04em}
.s-high{background:rgba(77,170,122,0.14);color:var(--green);border:1px solid var(--green)}
.s-mid{background:rgba(212,168,67,0.12);color:var(--gold);border:1px solid var(--gold)}
.s-low{background:rgba(224,85,85,0.12);color:var(--red);border:1px solid var(--red)}

.rs{background:var(--card);border:1.5px solid var(--border);border-radius:6px;margin-bottom:10px;overflow:hidden}
.rs-head{padding:12px 20px;background:var(--card2);border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px}
.rs-icon{font-size:14px}
.rs-title{font-family:'Inconsolata',monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.14em;font-weight:600;color:var(--muted)}
.rs-body{padding:16px 20px;font-size:14px;line-height:1.72;color:#ccc8be}
.rs-body ul{padding-left:18px}
.rs-body li{margin-bottom:7px}
.rs-body strong{color:var(--white);font-weight:700}

.upsell{margin-top:24px;background:linear-gradient(135deg,var(--card2),var(--card));border:1.5px solid var(--gold);border-radius:6px;padding:24px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.upsell h3{font-family:'Playfair Display',serif;font-size:19px;color:var(--white);margin-bottom:4px}
.upsell p{font-size:13px;color:var(--muted);font-weight:300;line-height:1.5}
.btn-upsell{background:var(--gold);color:var(--bg);border:none;border-radius:3px;padding:11px 20px;font-family:'Inconsolata',monospace;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;white-space:nowrap;transition:opacity 0.15s;flex-shrink:0}
.btn-upsell:hover{opacity:0.85}
.btn-reset{background:none;border:1px solid var(--border2);border-radius:3px;padding:8px 16px;font-family:'Inconsolata',monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;cursor:pointer;color:var(--muted);margin-top:16px;transition:all 0.15s;display:block}
.btn-reset:hover{border-color:var(--gold);color:var(--gold)}
.err{background:rgba(224,85,85,0.08);border:1px solid var(--red);border-radius:4px;padding:12px 16px;color:var(--red);font-size:13px;margin-bottom:14px;line-height:1.5}
`;

export default function ResumeLens() {
  const [credits, setCredits]   = useState(0);
  const [selected, setSelected] = useState("pro");
  const [view, setView]         = useState("home");
  const [jobTitle, setJobTitle] = useState("");
  const [resume, setResume]     = useState("");
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState(null);

  const pack = PACKS.find(p => p.id === selected);

  // ─── PAYMENT ──────────────────────────────────────────────────────────────
  // DEMO MODE: just adds credits.
  // To go live, replace the alert + setCredits lines with:
  //   const session = await fetch('/api/checkout', { method:'POST', body: JSON.stringify({ packId: pack.id }) })
  //   const { url } = await session.json()
  //   window.location.href = url
  // ─────────────────────────────────────────────────────────────────────────
  const handleBuy = () => {
    alert(`DEMO: Adding ${pack.credits} credit${pack.credits > 1 ? "s" : ""} for $${pack.price.toFixed(2)}.\n\nTo accept real payments, connect Stripe in the code.`);
    setCredits(c => c + pack.credits);
  };

  const parseJSON = (text) => {
    try { const m = text.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); } catch {}
    return null;
  };

  const handleAnalyze = async () => {
    if (!resume.trim() || !jobTitle.trim() || credits < 1) return;
    setLoading(true); setError(null); setResult(null);
    setCredits(c => c - 1);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a senior resume coach and ex-recruiter. Analyze this resume for the role: "${jobTitle}".
Return ONLY valid JSON, no markdown, no extra text:
{"score":<1-100>,"scoreLabel":"<Weak|Fair|Good|Strong>","summary":"<2-3 sentence overall assessment>","strengths":["<s1>","<s2>","<s3>"],"critical_fixes":["<f1>","<f2>","<f3>"],"quick_wins":["<w1>","<w2>","<w3>"],"ats_score":<1-100>,"ats_note":"<1 sentence about ATS compatibility for this role>","rewrite":"<rewrite the single weakest bullet as a strong quantified achievement>"}
Resume:\n${resume}`
          }]
        }),
      });
      const data = await res.json();
      const text = (data.content || []).map(b => b.text || "").join("");
      const parsed = parseJSON(text);
      if (parsed) { setResult(parsed); setView("results"); }
      else { setError("Could not parse the review. Your credit has been refunded."); setCredits(c => c + 1); }
    } catch {
      setError("Something went wrong. Your credit has been refunded.");
      setCredits(c => c + 1);
    } finally { setLoading(false); }
  };

  const goHome   = () => { setView("home");   setResult(null); setResume(""); setJobTitle(""); setError(null); };
  const goReview = () => { setView("review"); setResult(null); setResume(""); setJobTitle(""); setError(null); };
  const scoreClass = result ? (result.score >= 70 ? "s-high" : result.score >= 45 ? "s-mid" : "s-low") : "";

  const ReviewForm = () => (
    <div className="form-card">
      <div className="field">
        <label>Target Job Title</label>
        <input type="text" placeholder="e.g. Software Engineer, Product Manager, UX Designer"
          value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
      </div>
      <div className="field">
        <label>Paste Your Resume</label>
        <textarea placeholder="Paste the full plain text of your resume here..."
          value={resume} onChange={e => setResume(e.target.value)} />
      </div>
      {error && <div className="err">{error}</div>}
      {loading && (
        <div className="loading">
          <div className="spinner" />
          <div className="ltext">Analyzing your resume for {jobTitle} roles...</div>
        </div>
      )}
      <div className="form-footer">
        <div className="ccost">Costs <strong>1 credit</strong> — {credits} remaining</div>
        <button className="btn-analyze" onClick={handleAnalyze}
          disabled={!resume.trim() || !jobTitle.trim() || loading || credits < 1}>
          Analyze Resume →
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{CSS}</style>

      <nav className="nav">
        <div className="logo" onClick={goHome}>Resume<span>Lens</span></div>
        <div className="nav-right">
          <div className="credit-pill" onClick={goHome}>
            <span className="cdot" />
            {credits} credit{credits !== 1 ? "s" : ""}
          </div>
          {credits > 0 && <button className="nav-btn" onClick={goReview}>Use Credit →</button>}
        </div>
      </nav>

      <div className="page">

        {/* HOME */}
        {view === "home" && (<>
          <div className="hero">
            <div className="hero-orb" />
            <div className="eyebrow">AI Resume Intelligence</div>
            <h1>Get hired faster.<br /><em>Pay less.</em></h1>
            <p className="hero-sub">Buy credit packs and get expert AI resume reviews. The more you buy, the cheaper each review gets.</p>
          </div>

          <div className="section-label">Choose a credit pack — 1 credit = 1 review ($5 value)</div>
          <div className="packs-grid">
            {PACKS.map(p => (
              <div key={p.id} className={`pack-card${selected===p.id?" selected":""}${p.popular?" pop":""}`}
                onClick={() => setSelected(p.id)}>
                {p.popular && <div className="pop-tag">Most Popular</div>}
                <div className={`pack-badge${p.badge?"":" hidden"}`}>{p.badge||"x"}</div>
                <div className="pack-num">{p.credits}</div>
                <div className="pack-clabel">credit{p.credits>1?"s":""}</div>
                <div className="pack-price">${p.price.toFixed(2)}</div>
                <div className="pack-per">{p.perCredit} per review</div>
                <div className="pack-save">{p.saving?`You save ${p.saving}`:""}</div>
              </div>
            ))}
          </div>

          <div className="buy-row">
            <button className="btn-buy" onClick={handleBuy}>
              Buy {pack.credits} Credit{pack.credits>1?"s":""} for ${pack.price.toFixed(2)} →
            </button>
          </div>
          <div className="demo-note">
            <b>Payments coming soon</b> — credits are free during our launch week.<br />
            Share your feedback and help us improve.
          </div>

          <hr className="div" />

          {credits > 0 ? (<>
            <div className="section-label">You have {credits} credit{credits!==1?"s":""} — use one below</div>
            <ReviewForm />
          </>) : (
            <div className="no-credits">
              <h3>No credits yet</h3>
              <p>Pick a pack above to get started.<br />The Pro pack gives you the best value per review.</p>
            </div>
          )}
        </>)}

        {/* REVIEW */}
        {view === "review" && (<>
          <div className="section-label" style={{marginTop:16}}>Use a credit — {credits} remaining</div>
          <ReviewForm />
        </>)}

        {/* RESULTS */}
        {view === "results" && result && (
          <div className="results">
            <div className="results-top">
              <div className="results-title">Your Resume Review</div>
              <div className={`score-pill ${scoreClass}`}>{result.score}/100 — {result.scoreLabel}</div>
            </div>

            {[
              { icon:"📋", title:"Overall Assessment",        body:<p>{result.summary}</p> },
              { icon:"✅", title:"What's Working",            body:<ul>{result.strengths?.map((s,i)=><li key={i}>{s}</li>)}</ul> },
              { icon:"🔴", title:"Critical Fixes",            body:<ul>{result.critical_fixes?.map((f,i)=><li key={i}>{f}</li>)}</ul> },
              { icon:"⚡", title:"Quick Wins",                body:<ul>{result.quick_wins?.map((w,i)=><li key={i}>{w}</li>)}</ul> },
              { icon:"🤖", title:`ATS Score — ${result.ats_score}/100`, body:<p>{result.ats_note}</p> },
              { icon:"✍️", title:"Bullet Rewrite Example",   body:<p><strong>Stronger version:</strong><br /><br />{result.rewrite}</p> },
            ].map((s,i) => (
              <div className="rs" key={i}>
                <div className="rs-head"><span className="rs-icon">{s.icon}</span><span className="rs-title">{s.title}</span></div>
                <div className="rs-body">{s.body}</div>
              </div>
            ))}

            <div className="upsell">
              {credits === 0 ? (<>
                <div>
                  <h3>Out of credits</h3>
                  <p>Grab another pack. Bigger packs save you more per review.</p>
                </div>
                <button className="btn-upsell" onClick={goHome}>Buy More Credits →</button>
              </>) : (<>
                <div>
                  <h3>You have {credits} credit{credits!==1?"s":""} left</h3>
                  <p>Review another version or tailor it to a different role.</p>
                </div>
                <button className="btn-upsell" onClick={goReview}>Start Another Review →</button>
              </>)}
            </div>

            <button className="btn-reset" onClick={goHome}>← Back to home</button>
          </div>
        )}

      </div>
    </>
  );
}

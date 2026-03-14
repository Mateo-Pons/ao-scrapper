import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:8000";

const CLASSES = [
  { key: "all",      label: "Todas",    emoji: "📜" },
  { key: "Guerrero", label: "Guerrero", emoji: "⚔️" },
  { key: "Mago",     label: "Mago",     emoji: "🔮" },
  { key: "Asesino",  label: "Asesino",  emoji: "🗡️" },
  { key: "Druida",   label: "Druida",   emoji: "🌿" },
  { key: "Paladin",  label: "Paladín",  emoji: "🛡️" },
  { key: "Bardo",    label: "Bardo",    emoji: "🎶" },
  { key: "Clerigo",  label: "Clérigo",  emoji: "✝️" },
  { key: "Arquero",  label: "Arquero",  emoji: "🏹" },
];

const BADGE = {
  Guerrero:"badge-warrior", Mago:"badge-mage", Asesino:"badge-rogue",
  Druida:"badge-druid", Paladin:"badge-paladin", Bardo:"badge-bard",
  Clerigo:"badge-cleric", Arquero:"badge-archer",
};

export default function Mercado() {
  const navigate = useNavigate();
  const [chars, setChars]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [activeClass, setActiveClass] = useState("all");
  const [cols, setCols]         = useState(3);
  const [search, setSearch]     = useState("");
  const [minLevel, setMinLevel] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    fetch(`${API}/mercado`)
      .then(r => r.json())
      .then(d => { setChars(d.results || []); setLoading(false); })
      .catch(() => { setError("No se pudo conectar al servidor."); setLoading(false); });
  }, []);

  const filtered = chars.filter(c => {
    if (activeClass !== "all" && c.class !== activeClass) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (minLevel && c.level < parseInt(minLevel)) return false;
    if (maxPrice && c.price_usd > parseInt(maxPrice)) return false;
    return true;
  });

  return (
    <>
      <style>{CSS}</style>
      <div className="page">
        <header className="header-banner">
          <div className="header-inner">
            <div className="logo-area">
              <div className="crest">⚔</div>
              <div>
                <div className="logo-text">AO Scrapper</div>
                <div className="logo-sub">Registros del Reino de Argentum</div>
              </div>
            </div>
            <nav>
              <ul className="nav-links">
                <li><a href="#" className="active">Mercado</a></li>
                <li><a href="#">Bestiario</a></li>
              </ul>
            </nav>
          </div>
        </header>

        <main className="main-content">
          <div className="section-header">
            <div className="section-divider" />
            <span className="rune-sep">✦</span>
            <span className="section-title">Mercado de Almas</span>
            <span className="rune-sep">✦</span>
            <div className="section-divider right" />
          </div>

          <div className="class-filter-wrap">
            <span className="class-filter-label">Filtrar por clase</span>
            <div className="class-btns">
              {CLASSES.map(({ key, label, emoji }) => (
                <button
                  key={key}
                  className={`class-btn${activeClass === key ? " active" : ""}`}
                  onClick={() => setActiveClass(key)}
                >
                  <span className="cls-emoji">{emoji}</span> {label}
                </button>
              ))}
            </div>
          </div>

          <div className="filters-parchment">
            <div className="filters-row">
              <div className="filter-group">
                <label className="filter-label">Buscar nombre</label>
                <input className="filter-input" placeholder="Nombre del personaje…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="filter-group" style={{ maxWidth: 110 }}>
                <label className="filter-label">Nivel mín.</label>
                <input className="filter-input" type="number" placeholder="0" value={minLevel} onChange={e => setMinLevel(e.target.value)} />
              </div>
              <div className="filter-group" style={{ maxWidth: 140 }}>
                <label className="filter-label">Precio máx. (USD)</label>
                <input className="filter-input" type="number" placeholder="∞" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="toolbar-row">
            <span className="result-count">Mostrando {filtered.length} pergamino{filtered.length !== 1 ? "s" : ""}</span>
            <div className="col-selector">
              <span className="col-label">Columnas</span>
              <div className="col-btns">
                {[2,3,4].map(n => (
                  <button key={n} className={`col-btn${cols===n?" active":""}`} onClick={() => setCols(n)}>{"I".repeat(n)}</button>
                ))}
              </div>
            </div>
          </div>

          {loading && <p className="loading-msg">Cargando pergaminos…</p>}
          {error   && <p className="error-msg">{error}</p>}

          <div className={`cards-grid cols-${cols}`}>
            {filtered.map((c, i) => (
              <div key={i} className="char-card" onClick={() => navigate(`/personaje?url=${encodeURIComponent(c.detail_url)}`)}>
                <div className="card-image-wrap">
                  {c.img && <img src={c.img} alt={c.name} />}
                  <div className="card-image-overlay" />
                  <span className="card-level-badge">Nv. {c.level}</span>
                  {c.hp_mod != null && c.hp_mod !== 0 && (
                    <span className={`hp-mod ${c.hp_mod > 0 ? "positive" : "negative"}`}>
                      {c.hp_mod > 0 ? "+" : ""}{c.hp_mod} HP
                    </span>
                  )}
                </div>
                <div className="card-header">
                  <span className="char-name">{c.name}</span>
                  <span className={`char-class-badge ${BADGE[c.class] || "badge-warrior"}`}>
                    {CLASSES.find(cl => cl.key === c.class)?.emoji || "⚔️"} {c.class}
                  </span>
                </div>
                <div className="card-body">
                  <div className="stat-row"><span className="stat-key">Raza</span><span className="stat-val">{c.race}</span></div>
                  <div className="stat-row"><span className="stat-key">Exp.</span><span className="stat-val">{c.exp}</span></div>
                  <div className="stat-row">
                    <span className="stat-key">Vida</span>
                    <span className="stat-val" style={{display:"flex",alignItems:"center",gap:4}}>
                      {c.hp} HP
                      {c.hp_mod != null && c.hp_mod !== 0 && (
                        <span className={`hp-diff ${c.hp_mod > 0 ? "pos" : "neg"}`}>{c.hp_mod > 0 ? "+" : ""}{c.hp_mod}</span>
                      )}
                    </span>
                  </div>
                  <div className="stat-row"><span className="stat-key">Ciudad</span><span className="stat-val">{c.city}</span></div>
                  <div className="stat-row">
                    <span className="stat-key">Facción</span>
                    <span className={`stat-val ${c.faction?.status?.toLowerCase().includes("criminal") ? "criminal" : "citizen"}`}>
                      {c.faction?.status}
                    </span>
                  </div>
                  <div className="card-price">
                    <span className="price-usd">US$ {c.price_usd}</span>
                    <span className="price-ars">${c.price_ars?.toLocaleString()} ARS</span>
                  </div>
                </div>
                <div className="card-footer">
                  <button className="btn-view">Ver pergamino completo</button>
                </div>
              </div>
            ))}
          </div>

          <div className="ornament">✦ ✧ ✦ ✧ ✦</div>
        </main>
      </div>
    </>
  );
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cinzel+Decorative:wght@400;700&family=IM+Fell+English:ital@0;1&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  :root{--parch:#f2e8c9;--parch-d:#e0cfa0;--parch-dp:#c9b47a;--ink:#2a1f0e;--ink-f:#5c4a2a;--stone:#7a6e5c;--stone-l:#b0a48a;--blood:#8b1a1a;--gold:#c9921a;--gold-l:#e8b84b}
  body{background:#1a1208;font-family:'IM Fell English',serif}
  .page{background:#1a1208;min-height:100vh}
  .header-banner{background:linear-gradient(180deg,#0d0a04 0%,#1e1508 40%,#130e04 100%);border-bottom:3px solid var(--gold);padding:0 2rem;position:relative}
  .header-banner::after{content:'';position:absolute;bottom:-6px;left:0;right:0;height:3px;background:var(--blood)}
  .header-inner{max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:1.2rem 0;gap:2rem}
  .logo-area{display:flex;align-items:center;gap:1rem}
  .crest{width:52px;height:52px;border:2px solid var(--gold);background:#0d0a04;display:flex;align-items:center;justify-content:center;clip-path:polygon(50% 0%,95% 20%,100% 60%,80% 100%,20% 100%,0% 60%,5% 20%);font-size:22px;color:var(--gold-l);flex-shrink:0}
  .logo-text{font-family:'Cinzel Decorative',serif;font-size:1.5rem;font-weight:700;color:var(--gold-l);letter-spacing:.06em;line-height:1.1}
  .logo-sub{font-family:'IM Fell English',serif;font-size:.72rem;color:var(--stone-l);font-style:italic;letter-spacing:.12em}
  .nav-links{display:flex;gap:.25rem;list-style:none}
  .nav-links a{font-family:'Cinzel',serif;font-size:.78rem;font-weight:600;letter-spacing:.1em;color:var(--stone-l);text-decoration:none;padding:.5rem 1rem;border:1px solid transparent;transition:all .2s}
  .nav-links a:hover,.nav-links a.active{color:var(--gold-l);border-color:var(--gold);background:rgba(201,146,26,.08)}
  .main-content{max-width:1200px;margin:0 auto;padding:2rem}
  .section-header{display:flex;align-items:center;gap:1.2rem;margin-bottom:1.5rem}
  .section-divider{flex:1;height:1px;background:linear-gradient(90deg,var(--gold) 0%,transparent 100%);opacity:.4}
  .section-divider.right{background:linear-gradient(90deg,transparent 0%,var(--gold) 100%)}
  .section-title{font-family:'Cinzel',serif;font-size:1rem;font-weight:600;color:var(--gold);letter-spacing:.2em;text-transform:uppercase;white-space:nowrap}
  .rune-sep{color:var(--gold);font-size:1.1rem;opacity:.7}
  .class-filter-wrap{margin-bottom:1.5rem}
  .class-filter-label{font-family:'Cinzel',serif;font-size:.65rem;font-weight:600;letter-spacing:.15em;color:var(--stone-l);text-transform:uppercase;margin-bottom:.6rem;display:block}
  .class-btns{display:flex;flex-wrap:wrap;gap:.5rem}
  .class-btn{font-family:'Cinzel',serif;font-size:.68rem;font-weight:600;letter-spacing:.08em;color:var(--stone-l);background:rgba(255,255,255,.04);border:1px solid rgba(176,164,138,.25);border-radius:2px;padding:.35rem .75rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:.35rem;white-space:nowrap}
  .class-btn:hover{color:var(--gold-l);border-color:rgba(201,146,26,.5);background:rgba(201,146,26,.08)}
  .class-btn.active{color:var(--gold-l);border-color:var(--gold);background:rgba(201,146,26,.15)}
  .cls-emoji{font-size:14px}
  .filters-parchment{background:linear-gradient(135deg,#f5e9c4 0%,#ead8a0 50%,#dfc98c 100%);border:1px solid var(--parch-dp);border-radius:2px;padding:1.1rem 1.4rem;margin-bottom:1.5rem;box-shadow:inset 0 1px 3px rgba(255,255,255,.4),0 2px 8px rgba(0,0,0,.4)}
  .filters-row{display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-end}
  .filter-group{display:flex;flex-direction:column;gap:.35rem;min-width:120px;flex:1}
  .filter-label{font-family:'Cinzel',serif;font-size:.65rem;font-weight:600;letter-spacing:.15em;color:var(--ink-f);text-transform:uppercase}
  .filter-input{font-family:'IM Fell English',serif;font-size:.9rem;color:var(--ink);background:rgba(255,255,255,.35);border:1px solid var(--parch-dp);border-radius:2px;padding:.42rem .65rem;outline:none}
  .filter-input:focus{border-color:var(--gold)}
  .filter-input::placeholder{color:var(--stone);font-style:italic}
  .toolbar-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2rem;gap:1rem;flex-wrap:wrap}
  .result-count{font-family:'IM Fell English',serif;font-style:italic;color:var(--stone-l);font-size:.85rem}
  .loading-msg{font-family:'IM Fell English',serif;font-style:italic;color:var(--stone-l);text-align:center;padding:3rem}
  .error-msg{color:#e07070;text-align:center;padding:2rem;font-family:serif}
  .col-selector{display:flex;align-items:center;gap:.5rem}
  .col-label{font-family:'Cinzel',serif;font-size:.62rem;letter-spacing:.12em;color:var(--stone-l);text-transform:uppercase}
  .col-btns{display:flex;gap:.3rem}
  .col-btn{font-family:'Cinzel',serif;font-size:.7rem;font-weight:700;color:var(--stone-l);background:transparent;border:1px solid rgba(176,164,138,.25);border-radius:2px;width:30px;height:28px;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center}
  .col-btn.active{color:var(--gold-l);border-color:var(--gold);background:rgba(201,146,26,.12)}
  .cards-grid{display:grid;gap:1.2rem}
  .cols-2{grid-template-columns:repeat(2,1fr)}
  .cols-3{grid-template-columns:repeat(3,1fr)}
  .cols-4{grid-template-columns:repeat(4,1fr)}
  .char-card{background:linear-gradient(160deg,#f5e9c4 0%,#e8d49a 60%,#d9c07a 100%);border:1px solid var(--parch-dp);border-radius:3px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.4);position:relative;transition:transform .2s,box-shadow .2s;cursor:pointer}
  .char-card:hover{transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,0,0,.5)}
  .card-image-wrap{position:relative;width:100%;height:130px;background:linear-gradient(180deg,#0d0a04 0%,#1e1508 100%);overflow:hidden;border-bottom:2px solid var(--gold)}
  .card-image-wrap img{width:100%;height:100%;object-fit:contain;padding:8px;image-rendering:pixelated}
  .card-image-overlay{position:absolute;bottom:0;left:0;right:0;height:40px;background:linear-gradient(0deg,rgba(13,10,4,.8) 0%,transparent 100%)}
  .card-level-badge{position:absolute;top:8px;right:8px;font-family:'Cinzel',serif;font-size:.6rem;font-weight:700;color:var(--gold-l);background:rgba(13,10,4,.8);border:1px solid var(--gold);padding:.2rem .5rem;border-radius:1px;letter-spacing:.08em}
  .hp-mod{position:absolute;top:8px;left:8px;font-family:'Cinzel',serif;font-size:.62rem;font-weight:700;padding:.2rem .45rem;border-radius:1px;border:1px solid}
  .hp-mod.positive{color:#6fcf97;border-color:#27ae60;background:rgba(39,174,96,.15)}
  .hp-mod.negative{color:#eb5757;border-color:#c0392b;background:rgba(192,57,43,.15)}
  .card-header{background:linear-gradient(180deg,#1e1508 0%,#2a1f0e 100%);padding:.65rem .9rem;display:flex;align-items:center;justify-content:space-between;gap:.6rem;border-bottom:2px solid var(--gold)}
  .char-name{font-family:'Cinzel',serif;font-size:.88rem;font-weight:700;color:var(--gold-l);letter-spacing:.05em}
  .char-class-badge{font-family:'Cinzel',serif;font-size:.58rem;font-weight:600;letter-spacing:.08em;padding:.18rem .45rem;border-radius:1px;text-transform:uppercase;display:flex;align-items:center;gap:.25rem;white-space:nowrap}
  .badge-warrior{background:rgba(139,26,26,.3);color:#e8a0a0;border:1px solid #8b1a1a}
  .badge-mage{background:rgba(60,52,137,.3);color:#b0a8e8;border:1px solid #3c3489}
  .badge-rogue{background:rgba(15,110,86,.3);color:#80d4b8;border:1px solid #0f6e56}
  .badge-druid{background:rgba(63,107,15,.3);color:#a8d47a;border:1px solid #3f6b0f}
  .badge-paladin{background:rgba(185,150,10,.3);color:#f0d070;border:1px solid #b99600}
  .badge-bard{background:rgba(130,40,130,.3);color:#d4a0e0;border:1px solid #822882}
  .badge-cleric{background:rgba(180,130,10,.3);color:#f0d890;border:1px solid #b4820a}
  .badge-archer{background:rgba(10,90,120,.3);color:#70c8e0;border:1px solid #0a5a78}
  .card-body{padding:.75rem .9rem .4rem}
  .stat-row{display:flex;justify-content:space-between;align-items:center;padding:.22rem 0;border-bottom:1px solid rgba(100,70,20,.15)}
  .stat-row:last-of-type{border-bottom:none}
  .stat-key{font-family:'Cinzel',serif;font-size:.6rem;letter-spacing:.08em;color:var(--ink-f);text-transform:uppercase}
  .stat-val{font-family:'IM Fell English',serif;color:var(--ink);font-size:.85rem}
  .stat-val.criminal{color:#8b1a1a}
  .stat-val.citizen{color:#0f6e56}
  .hp-diff{font-size:.72rem;font-weight:bold;padding:.1rem .3rem;border-radius:1px}
  .hp-diff.pos{color:#27ae60;background:rgba(39,174,96,.12);border:1px solid rgba(39,174,96,.3)}
  .hp-diff.neg{color:#c0392b;background:rgba(192,57,43,.12);border:1px solid rgba(192,57,43,.3)}
  .card-price{margin:.55rem 0 .4rem;background:linear-gradient(135deg,#1e1508,#2a1f0e);border:1px solid var(--gold);border-radius:2px;padding:.5rem .75rem;display:flex;justify-content:space-between;align-items:center}
  .price-usd{font-family:'Cinzel Decorative',serif;font-size:1.1rem;color:var(--gold-l);font-weight:700}
  .price-ars{font-family:'IM Fell English',serif;font-size:.75rem;color:var(--stone-l);font-style:italic}
  .card-footer{padding:0 .9rem .8rem}
  .btn-view{width:100%;font-family:'Cinzel',serif;font-size:.65rem;font-weight:700;letter-spacing:.12em;color:var(--parch);background:linear-gradient(180deg,#5c4a2a 0%,#3d3019 100%);border:1px solid var(--parch-dp);border-radius:2px;padding:.45rem;cursor:pointer;text-transform:uppercase;transition:all .2s}
  .btn-view:hover{background:linear-gradient(180deg,#7a6030 0%,#503d1f 100%);color:var(--gold-l);border-color:var(--gold)}
  .ornament{text-align:center;color:var(--gold);font-size:1.3rem;opacity:.45;letter-spacing:.5rem;margin:2rem 0 1rem}
`;
import { useState, useEffect } from 'react'

const API = 'http://127.0.0.1:8000'

const ITEM_EMOJIS = {
  'caballo':'🐴','traje':'🦺','poción de fuerza':'💪','poción de agilidad':'🌀',
  'poción de vida':'❤️','cerveza':'🍺','vino':'🍷','escudo':'🛡️','espada':'⚔️',
  'cráneo':'💀','craneo':'💀','armadura':'🥋','casco':'⛑️','jugo':'🧃',
  'hacha':'🪓','arco':'🏹','flecha':'🪃','pollo':'🍗','cola':'🐀',
  'leña':'🪵','boleto':'🎟️'
}

function getEmoji(name) {
  const n = name.toLowerCase()
  for (const [k,v] of Object.entries(ITEM_EMOJIS)) {
    if (n.includes(k)) return v
  }
  return '📦'
}

function ItemCard({ item }) {
  return (
    <div className="item-card">
      <div className="item-img-wrap">
        {item.img
          ? <img src={item.img} alt={item.name} />
          : <span className="item-emoji">{getEmoji(item.name)}</span>
        }
      </div>
      <div className="item-name">{item.name}</div>
      {item.desc && <div className="item-desc">{item.desc}</div>}
      <span className="item-qty">x{item.qty}</span>
    </div>
  )
}

export default function Personaje({ url, onBack }) {
  const [char, setChar]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  useEffect(() => {
    if (!url) return
    setLoading(true)
    fetch(`${API}/personaje?url=${encodeURIComponent(url)}`)
      .then(r => r.json())
      .then(d => { setChar(d); setLoading(false) })
      .catch(() => { setError('No se pudo cargar el personaje.'); setLoading(false) })
  }, [url])

  if (loading) return (
    <>
      <header className="header-banner">
        <div className="header-inner">
          <div className="logo-area">
            <div className="crest">⚔</div>
            <div><div className="logo-text">AO Scrapper</div></div>
          </div>
          <button className="btn-back" onClick={onBack}>◂ Volver al mercado</button>
        </div>
      </header>
      <div className="loading-wrap">Desenrollando el pergamino…</div>
    </>
  )

  if (error) return (
    <>
      <header className="header-banner">
        <div className="header-inner">
          <div className="logo-area"><div className="crest">⚔</div><div><div className="logo-text">AO Scrapper</div></div></div>
          <button className="btn-back" onClick={onBack}>◂ Volver</button>
        </div>
      </header>
      <div className="error-wrap">{error}</div>
    </>
  )

  if (!char) return null

  const hpMod = char.hp_mod || 0
  const factionStatus = char.faction?.status || ''
  const factionClass = factionStatus.toLowerCase().includes('criminal') ? 'criminal' : 'citizen'

  return (
    <>
      <header className="header-banner">
        <div className="header-inner">
          <div className="logo-area">
            <div className="crest">⚔</div>
            <div>
              <div className="logo-text">AO Scrapper</div>
              <div className="logo-sub">Registros del Reino de Argentum</div>
            </div>
          </div>
          <button className="btn-back" onClick={onBack}>◂ Volver al mercado</button>
        </div>
      </header>

      <main className="main-content" style={{ maxWidth: 960 }}>

        {/* HERO */}
        <div className="hero-detail">
          <div className="hero-img-col">
            {char.img
              ? <img className="hero-img" src={char.img} alt={char.name} />
              : <div style={{ fontSize:64 }}>⚔️</div>
            }
            <div className="hero-name">{char.name}</div>
            <div className="hero-class-row">
              <span className={`hero-badge badge-${char.class || 'default'}`}>{char.class}</span>
              <span className="hero-badge badge-level" style={{ background:'rgba(201,146,26,.2)', color:'var(--gold-l)', border:'1px solid var(--gold)' }}>Nv. {char.level}</span>
            </div>
            <div className="hero-price">
              <span className="price-usd" style={{ display:'block', fontFamily:"'Cinzel Decorative',serif", fontSize:'1.3rem', color:'var(--gold-l)', fontWeight:700 }}>US$ {char.price_usd}</span>
              <span className="price-ars">${char.price_ars?.toLocaleString()} ARS</span>
            </div>
          </div>

          <div className="hero-info-col">
            <div className="hero-info-title">Ficha del Aventurero</div>
            <div className="info-grid">
              <div className="info-item"><span className="info-key">Raza</span><span className="info-val">{char.race}</span></div>
              <div className="info-item"><span className="info-key">Género</span><span className="info-val">{char.gender}</span></div>
              <div className="info-item"><span className="info-key">Experiencia</span><span className="info-val">{char.exp}</span></div>
              <div className="info-item"><span className="info-key">Nivel Jinete</span><span className="info-val">{char.rider_level}</span></div>
              <div className="info-item"><span className="info-key">Ciudad</span><span className="info-val">{char.city}</span></div>
              <div className="info-item"><span className="info-key">Facción</span><span className={`info-val ${factionClass}`}>{factionStatus}</span></div>
              <div className="info-item">
                <span className="info-key">Vida</span>
                <span className="info-val" style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
                  {char.hp} HP
                  {hpMod !== 0 && <span className={`hp-diff ${hpMod > 0 ? 'pos' : 'neg'}`}>{hpMod > 0 ? '+' : ''}{hpMod}</span>}
                </span>
              </div>
              <div className="info-item"><span className="info-key">Pts. Facción</span><span className="info-val">{char.faction?.points}</span></div>
            </div>
          </div>
        </div>

        {/* STATS + FACCIONES */}
        <div className="two-col">
          <div className="section-block">
            <div className="section-head"><span>⚡</span><span className="section-head-title">Atributos Base</span></div>
            <div className="section-body">
              <div className="stats-grid">
                {[
                  { key:'str', label:'Fuerza',       val: char.stats?.str },
                  { key:'agi', label:'Agilidad',     val: char.stats?.agi },
                  { key:'int', label:'Inteligencia', val: char.stats?.int },
                  { key:'con', label:'Constitución', val: char.stats?.con },
                  { key:'car', label:'Carisma',      val: char.stats?.car },
                ].map(s => (
                  <div className="stat-box" key={s.key}>
                    <div className={`stat-num ${s.key}`}>{s.val ?? '–'}</div>
                    <div className="stat-name">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="section-block">
            <div className="section-head"><span>🏴‍☠️</span><span className="section-head-title">Facciones</span></div>
            <div className="section-body">
              <div className="faction-grid">
                <div className="faction-box"><div className={`faction-val ${factionClass}`}>{factionStatus || '–'}</div><div className="faction-key">Estado actual</div></div>
                <div className="faction-box"><div className="faction-val">{char.faction?.points ?? '–'}</div><div className="faction-key">Puntos de Facción</div></div>
              </div>
            </div>
          </div>
        </div>

        {/* HABILIDADES */}
        {char.skills?.length > 0 && (
          <div className="section-block">
            <div className="section-head"><span>🎯</span><span className="section-head-title">Puntos de Habilidad</span></div>
            <div className="section-body">
              <div className="skills-wrap">
                {char.skills.map((s, i) => (
                  <div className="skill-pill" key={i}>
                    <span className="skill-name">{s.name}</span>
                    <div className="skill-bar-wrap"><div className="skill-bar" style={{ width: `${s.val}%` }}></div></div>
                    <span className="skill-val">{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HECHIZOS */}
        <div className="section-block">
          <div className="section-head"><span>🔮</span><span className="section-head-title">Hechizos</span></div>
          <div className="section-body">
            {!char.spells?.length
              ? <div className="spell-empty">Este aventurero no porta ningún hechizo conocido.</div>
              : <div style={{ display:'flex', flexWrap:'wrap', gap:'.6rem' }}>
                  {char.spells.map((s, i) => (
                    <div key={i} style={{ background:'rgba(60,52,137,.08)', border:'1px solid rgba(83,74,183,.3)', borderRadius:2, padding:'.6rem .7rem', display:'flex', gap:'.5rem', alignItems:'flex-start', minWidth:140 }}>
                      {s.img ? <img src={s.img} style={{ width:32, height:32, imageRendering:'pixelated' }} alt={s.name} /> : <span style={{ fontSize:22 }}>✨</span>}
                      <div>
                        <div style={{ fontFamily:"'Cinzel',serif", fontSize:'.62rem', fontWeight:600, color:'#3c3489', textTransform:'uppercase' }}>{s.name}</div>
                        <div style={{ fontStyle:'italic', fontSize:'.6rem', color:'var(--ink-f)' }}>{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>

        {/* COMBATE */}
        <div className="section-block">
          <div className="section-head"><span>⚔️</span><span className="section-head-title">Estadísticas de Combate</span></div>
          <div className="section-body">
            <div className="combat-grid">
              <div className="combat-box npcs"><div className="combat-num">{char.combat?.npcs?.toLocaleString() ?? '–'}</div><div className="combat-label">NPCs Eliminados</div></div>
              <div className="combat-box players"><div className="combat-num">{char.combat?.players?.toLocaleString() ?? '–'}</div><div className="combat-label">Usuarios Eliminados</div></div>
              <div className="combat-box citizens"><div className="combat-num">{char.combat?.citizens?.toLocaleString() ?? '–'}</div><div className="combat-label">Ciudadanos Eliminados</div></div>
              <div className="combat-box criminals"><div className="combat-num">{char.combat?.criminals?.toLocaleString() ?? '–'}</div><div className="combat-label">Criminales Eliminados</div></div>
            </div>
          </div>
        </div>

        {/* RIQUEZA */}
        <div className="section-block">
          <div className="section-head"><span>💰</span><span className="section-head-title">Riqueza</span></div>
          <div className="section-body">
            <div className="wealth-grid">
              <div className="wealth-box inv"><div className="wealth-num">🪙 {char.wealth?.inventory?.toLocaleString() ?? '–'}</div><div className="wealth-label">Oro en inventario</div></div>
              <div className="wealth-box bank"><div className="wealth-num">🏦 {char.wealth?.bank?.toLocaleString() ?? '–'}</div><div className="wealth-label">Oro en banco</div></div>
              <div className="wealth-box total"><div className="wealth-num">💎 {char.wealth?.total?.toLocaleString() ?? '–'}</div><div className="wealth-label">Oro total</div></div>
            </div>
          </div>
        </div>

        {/* INVENTARIO */}
        {char.inventory?.length > 0 && (
          <div className="section-block">
            <div className="section-head"><span>🎒</span><span className="section-head-title">Objetos en Inventario</span></div>
            <div className="section-body">
              <div className="items-grid">
                {char.inventory.map((item, i) => <ItemCard key={i} item={item} />)}
              </div>
            </div>
          </div>
        )}

        {/* BANCO */}
        {char.bank?.length > 0 && (
          <div className="section-block">
            <div className="section-head"><span>🏦</span><span className="section-head-title">Objetos en el Banco</span></div>
            <div className="section-body">
              <div className="items-grid">
                {char.bank.map((item, i) => <ItemCard key={i} item={item} />)}
              </div>
            </div>
          </div>
        )}

        <div className="ornament">✦ ✧ ✦ ✧ ✦</div>
      </main>
    </>
  )
}
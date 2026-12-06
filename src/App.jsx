import { useEffect, useRef, useState } from 'react'
import { P0, ST } from './data'

const VIEWS = ['accueil', 'connexion', 'tableau', 'depistages', 'detail']
const getView = () => {
  const v = location.hash.slice(1)
  return VIEWS.includes(v) ? v : 'accueil'
}
const go = (v) => { location.hash = v }

const sha = async (t) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map((x) => x.toString(16).padStart(2, '0')).join('')

function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <symbol id="eye" viewBox="0 0 82 52">
          <path d="M2 20C12 6 22 2 32 2s20 4 30 18C52 34 42 38 32 38S12 34 2 20Z" fill="#fff" stroke="#2b6cb0" strokeWidth="3" />
          <circle cx="32" cy="20" r="12" fill="#2f9e6e" />
          <circle cx="32" cy="20" r="12" fill="none" stroke="#2b6cb0" strokeWidth="3" />
          <circle cx="32" cy="20" r="5" fill="#0d1b2a" />
          <circle cx="28" cy="16" r="2" fill="#fff" />
          <circle cx="58" cy="30" r="13" fill="#6fb3e0" fillOpacity=".35" stroke="#e8892b" strokeWidth="4" />
          <path d="M67 39l10 9" stroke="#e8892b" strokeWidth="5" strokeLinecap="round" />
        </symbol>
        <symbol id="scene" viewBox="0 0 800 500">
          <rect width="800" height="500" fill="#0d1b2a" />
          <path d="M40 250C180 60 320 20 400 20s220 40 360 230C620 440 480 480 400 480S180 440 40 250Z" fill="#f4f1ea" />
          <circle cx="400" cy="250" r="150" fill="#2f7f9e" />
          <circle cx="400" cy="250" r="150" fill="none" stroke="#3d9c82" strokeWidth="30" strokeDasharray="6 10" />
          <circle cx="400" cy="250" r="60" fill="#050505" />
          <circle cx="640" cy="330" r="90" fill="none" stroke="#e8892b" strokeWidth="22" />
          <circle cx="640" cy="330" r="78" fill="#6fb3e0" opacity=".45" />
          <path d="M705 395 780 470" stroke="#e8892b" strokeWidth="28" strokeLinecap="round" />
        </symbol>
      </defs>
    </svg>
  )
}

const Eye = ({ w, h, style }) => (
  <svg width={w} height={h} style={style}><use href="#eye" /></svg>
)
const Logo = () => (
  <div className="logo"><Eye w={40} h={26} />Rétinopathie</div>
)
const Badge = ({ s }) => (
  <span className="badge" style={{ '--c': ST[s][1] }}>{ST[s][0]}</span>
)

function Cover() {
  return (
    <div className="cover">
      <Logo />
      <div>
        <Eye w={180} h={112} style={{ filter: 'drop-shadow(0 10px 24px rgba(0,0,0,.5))' }} />
        <h1>Rétinopathie</h1>
        <p>Dépistage précoce de la rétinopathie diabétique par photo de rétine, pour qu’aucun BG ne perde la vue trop tard.</p>
      </div>
      <div className="bottom">
        <button className="btn" onClick={() => go('connexion')}>Se connecter</button>
      </div>
    </div>
  )
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('dr.kossi@clinique.tg')
  const [pwd, setPwd] = useState('demo1234')
  const submit = (e) => {
    e.preventDefault()
    const w = email.split('@')[0].split(/[._-]+/).filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1))
    if (w.length) onLogin(w.join(' '))
    go('tableau')
  }
  return (
    <div className="auth">
      <svg className="bg" preserveAspectRatio="xMidYMid slice"><use href="#scene" /></svg>
      <form onSubmit={submit}>
        <button type="button" className="back" onClick={() => go('accueil')}>← Accueil</button>
        <Logo />
        <h2>Connexion</h2>
        <p className="sub">Mode démonstration : aucune authentification réelle n’est effectuée.</p>
        <input className="inp" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="inp" type="password" placeholder="Mot de passe" value={pwd} onChange={(e) => setPwd(e.target.value)} />
        <button className="btn" style={{ width: '100%' }}>Se connecter</button>
      </form>
    </div>
  )
}

function Dashboard({ P, user }) {
  const n = (f) => P.filter(f).length
  const max = Math.max(...[0, 1, 2, 3, 4].map((k) => n((p) => p.stade === k)))
  return (
    <>
      <h2>Tableau de bord</h2>
      <p className="sub">Bonjour {user}, voici l’état des dépistages.</p>
      <div className="stats">
        <div className="stat" style={{ '--c': 'var(--blue)' }}><b>{P.length}</b><span>Dépistages</span></div>
        <div className="stat" style={{ '--c': 'var(--orange)' }}><b>{n((p) => p.stade >= 3)}</b><span>Cas à risque</span></div>
        <div className="stat" style={{ '--c': 'var(--green)' }}><b>{n((p) => p.statut === 'Validé')}</b><span>Validés</span></div>
        <div className="stat" style={{ '--c': 'var(--orange)' }}><b>{n((p) => p.statut === 'Corrigé')}</b><span>Corrigés</span></div>
        <div className="stat" style={{ '--c': 'var(--ink)' }}><b>{n((p) => p.statut === 'En attente')}</b><span>En attente</span></div>
      </div>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Répartition par stade</h3>
        {ST.map((s, k) => (
          <div className="bar" key={k}>
            <span>{s[0]}</span>
            <i style={{ '--c': s[1], width: Math.max(4, (n((p) => p.stade === k) / max) * 60) + '%' }} />
            <b>{n((p) => p.stade === k)}</b>
          </div>
        ))}
      </div>
      <p><button className="btn" onClick={() => go('depistages')}>Voir les dépistages</button></p>
    </>
  )
}

function Screenings({ P, onOpen }) {
  const [q, setQ] = useState('')
  return (
    <>
      <h2>Liste des dépistages</h2>
      <p className="sub">Cliquez sur une ligne pour ouvrir le détail.</p>
      <div className="irisbg">
        <div className="tw">
          <input className="inp search" placeholder="Rechercher un patient…" value={q} onChange={(e) => setQ(e.target.value)} />
          <table>
            <thead><tr><th>Patient</th><th>Date</th><th>Stade</th><th>Score initial</th><th>Statut</th></tr></thead>
            <tbody>
              {P.filter((p) => p.nom.toLowerCase().includes(q.toLowerCase())).map((p) => (
                <tr className="r" key={p.id} onClick={() => onOpen(p.id)}>
                  <td><b>{p.nom}</b></td><td>{p.date}</td><td><Badge s={p.stade} /></td>
                  <td>{Math.round(p.score * 100)}%</td><td>{p.statut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function Detail({ p, hash, user, onValidate, onCorrect }) {
  const [box, setBox] = useState(false)
  const [ns, setNs] = useState(p.stade)
  const s = ST[p.stade]
  return (
    <>
      <h2>Détail du dépistage #{p.id}</h2>
      <p className="sub">{p.nom} · {p.age} ans · diabète {p.type} · {p.ville}</p>
      <div className="dgrid">
        <div className="photo">
          <svg viewBox="0 0 260 240" style={{ width: '100%', maxWidth: 340 }}>
            <defs>
              <radialGradient id="rg"><stop offset="0" stopColor="#f0a04b" /><stop offset="1" stopColor="#8a2f12" /></radialGradient>
            </defs>
            <circle cx="130" cy="120" r="112" fill="url(#rg)" />
            <path d="M185 110C150 90 120 60 90 40M185 110C150 120 110 150 80 190M185 110C160 100 140 100 100 105" stroke="#a52a16" strokeWidth="3" fill="none" />
            <circle cx="185" cy="110" r="20" fill="#f6d77b" />
            {Array.from({ length: p.stade * 3 }, (_, k) => (
              <circle key={k} cx={70 + ((k * 53) % 130)} cy={60 + ((k * 37) % 110)} r={3 + (k % 3)} fill={k % 2 ? '#b3261e' : '#f2d36b'} />
            ))}
          </svg>
          <p className="sub" style={{ margin: '8px 0 0' }}>Illustration rétinienne (simulation)</p>
        </div>
        <div style={{ padding: '10px 30px 40px 10px' }}>
          <div className="loupe">
            <div className="lens">
              <small>Stade</small>
              <b style={{ color: s[1] }}>{p.stade}</b>
              <strong>{s[0]}</strong>
              <small>Score initial {Math.round(p.score * 100)}%<br />{s[2]}</small>
            </div>
            <div className="handle" />
          </div>
        </div>
      </div>
      <div className="panel" style={{ marginTop: 24 }}>
        <b>Journal d’intégrité local (démo)</b>
        <p className="sub" style={{ margin: '8px 0' }}>Empreinte de la dernière opération sur ce dépistage</p>
        <div className="hash">{hash || 'Calcul de l’empreinte…'}</div>
      </div>
      <div className="acts">
        {p.statut === 'En attente' ? (
          <>
            <button className="btn g" onClick={() => onValidate(p.id)}>Valider</button>
            <button className="btn o" onClick={() => setBox(true)}>Corriger</button>
          </>
        ) : (
          <span className="badge" style={{ '--c': 'var(--blue)' }}>{p.statut}</span>
        )}
        <button className="btn" onClick={() => go('depistages')}>← Retour</button>
      </div>
      {box && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <select className="inp" value={ns} onChange={(e) => setNs(+e.target.value)}>
            {ST.map((x, k) => <option key={k} value={k}>Stade {k} – {x[0]}</option>)}
          </select>
          <br />
          <button className="btn" onClick={() => onCorrect(p.id, ns)}>Enregistrer la correction</button>
        </div>
      )}
    </>
  )
}

function Layout({ view, children }) {
  const links = [['tableau', 'Tableau de bord'], ['depistages', 'Dépistages']]
  return (
    <div className="app">
      <nav className="side">
        <Logo />
        {links.map(([k, t]) => (
          <a key={k} className={view === k || (view === 'detail' && k === 'depistages') ? 'on' : ''} onClick={() => go(k)}>{t}</a>
        ))}
        <a style={{ marginTop: 'auto' }} onClick={() => go('accueil')}>Déconnexion</a>
      </nav>
      <main className="main">{children}</main>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState(getView)
  const [P, setP] = useState(P0)
  const [cur, setCur] = useState(1)
  const [user, setUser] = useState('Dr Kossi')
  const [chain, setChain] = useState([])
  const chainRef = useRef([])
  const started = useRef(false)

  const addBlock = async (data, screeningId = null) => {
    const c = chainRef.current
    const prev = c.length ? c[c.length - 1].hash : '0'.repeat(64)
    const b = { i: c.length, t: new Date().toISOString(), data, screeningId, prev }
    b.hash = await sha(JSON.stringify([b.i, b.t, b.data, b.screeningId, b.prev]))
    chainRef.current = [...c, b]
    setChain(chainRef.current)
  }

  useEffect(() => {
    if (started.current) return
    started.current = true
    ;(async () => {
      await addBlock({ type: 'Initialisation' })
      for (const p of P0) await addBlock({ type: 'Dépistage', ...p }, p.id)
    })()
  }, [])

  useEffect(() => {
    const f = () => { setView(getView()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  const update = (id, patch) => setP((l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const validate = async (id) => {
    update(id, { statut: 'Validé' })
    await addBlock({ type: 'Validation', screeningId: id, user }, id)
  }
  const correct = async (id, stade) => {
    update(id, { stade, statut: 'Corrigé' })
    await addBlock({ type: 'Correction', screeningId: id, stade }, id)
  }

  const p = P.find((x) => x.id === cur)
  const recordBlock = [...chain].reverse().find((block) => block.screeningId === cur)
  let page
  if (view === 'accueil') page = <Cover />
  else if (view === 'connexion') page = <Login onLogin={setUser} />
  else
    page = (
      <Layout view={view}>
        {view === 'tableau' && <Dashboard P={P} user={user} />}
        {view === 'depistages' && <Screenings P={P} onOpen={(id) => { setCur(id); go('detail') }} />}
        {view === 'detail' && <Detail key={p.id + p.statut} p={p} hash={recordBlock?.hash} user={user} onValidate={validate} onCorrect={correct} />}
      </Layout>
    )
  return <><Defs />{page}</>
}

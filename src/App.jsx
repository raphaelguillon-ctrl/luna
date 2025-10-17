import React, { useState, useEffect, useRef } from "react"

const styles = `
:root{
  --bg:#0b0b0b;--fg:#f5f5f5;--muted:#9aa0a6;--card:#101214;--border:#222428;--brand:#7c3aed;--brand2:#06b6d4;
}
*{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,-apple-system,Segoe UI,Roboto}
header{position:sticky;top:0;background:linear-gradient(to bottom, rgba(11,11,11,.9), rgba(11,11,11,.6), rgba(11,11,11,0));backdrop-filter:saturate(150%) blur(6px);z-index:2}
.wrap{max-width:1100px;margin:0 auto;padding:16px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.grow{flex:1}
.badge{border:1px solid var(--border);padding:6px 10px;border-radius:999px;background:#0f1113}
.btn{border:1px solid var(--border);background:#16181b;color:var(--fg);padding:10px 12px;border-radius:12px;cursor:pointer}
.btn[disabled]{opacity:.6;cursor:not-allowed}
.input,.textarea,.select{background:#0f1113;color:var(--fg);border:1px solid var(--border);border-radius:12px;padding:10px 12px;width:100%;outline:none}
.grid{display:grid;gap:12px}
.two{grid-template-columns:1fr 1fr}
.three{grid-template-columns:1fr 1fr 1fr}
.panel{border:1px solid var(--border);background:var(--card);border-radius:16px;padding:16px}
.nav{display:flex;gap:8px;flex-wrap:wrap}
.nav .tab{border:1px solid var(--border);background:#0f1113;padding:8px 12px;border-radius:10px;cursor:pointer}
.nav .tab.active{background:linear-gradient(135deg,var(--brand),var(--brand2));border-color:#2b2f36}
.chat{display:grid;gap:10px;height:60vh;overflow:auto;padding:8px;border:1px solid var(--border);border-radius:16px;background:#0b0c0d}
.msg{max-width:80%;padding:10px 12px;border-radius:12px;line-height:1.5}
.me{margin-left:auto;background:#1b1f22;border:1px solid #2a2e33}
.ai{background:#0f1113;border:1px solid #1e2226}
.small{color:var(--muted);font-size:12px}
.kbd{border:1px solid var(--border);padding:2px 6px;border-radius:6px;background:#0f1113;font-size:12px}
.error{background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.35);color:#fecaca;padding:10px 12px;border-radius:12px}
.code{font-family:ui-monospace,Menlo,Consolas,monospace}
`

function useLocal(key, init){
  const [v,setV]=useState(()=>{ try{ return JSON.parse(localStorage.getItem(key)) ?? init }catch{ return init }})
  useEffect(()=>{ try{ localStorage.setItem(key, JSON.stringify(v)) }catch{} },[key,v])
  return [v,setV]
}

function mdToHtml(md){
  if(!md) return ""
  let out = md.replace(/```([\s\S]*?)```/g,(m,c)=>`<pre class="code">${c.replace(/[&<>]/g,s=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[s]))}</pre>`)
  out = out.replace(/`([^`]+)`/g,(m,c)=>`<code>${c.replace(/[&<>]/g,s=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[s]))}</code>`)
  out = out.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
  out = out.replace(/^(?:- |• )(.*)$/gm,'<li>$1</li>')
  out = out.replace(/(<li>.*<\/li>)/gs,(m)=>`<ul>${m}</ul>`)
  out = out.split(/\n\n+/).map(p=>`<p>${p.replace(/\n/g,'<br/>')}</p>`).join('')
  return out
}

export default function App(){
  const [tab,setTab]=useState('chat')
  const [settings,setSettings]=useLocal('lm.big.settings',{ baseUrl:'/api', model:'gpt-4o-mini', temperature:0.7 })
  const [history,setHistory]=useLocal('lm.big.history',[{role:'assistant', content:'Willkommen bei **LunaMind Pro – Big**! Stelle Fragen oder tippe `/help`.'}])
  const [input,setInput]=useState('')
  const [busy,setBusy]=useState(false)
  const [err,setErr]=useState('')
  const lastAnswerRef=useRef('')

  function append(role, content){
    setHistory(h=>[...h,{role, content}])
  }

  async function send(prompt){
    if(!prompt.trim()||busy) return
    setErr(''); setBusy(true); lastAnswerRef.current=''
    append('user', prompt)
    try{
      const res = await fetch('/api/chat',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          model: settings.model,
          temperature: settings.temperature,
          messages:[
            { role:'system', content:'You are LunaMind, a concise and friendly assistant.' },
            ...history,
            { role:'user', content: prompt }
          ]
        })
      })
      if(!res.ok) throw new Error('HTTP '+res.status)
      const data = await res.json()
      const out = data?.choices?.[0]?.message?.content ?? '(keine Antwort)'
      lastAnswerRef.current = out
      append('assistant', out)
    }catch(e){
      setErr(String(e.message||e)); append('assistant', '**Fehler:** '+String(e.message||e))
    }finally{ setBusy(false) }
  }

  function clear(){ setHistory([{role:'assistant', content:'Verlauf gelöscht. Wie kann ich helfen?'}]) }
  function exportJson(){
    const blob = new Blob([JSON.stringify({ settings, history }, null, 2)],{type:'application/json'})
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download='lunamind-history.json'; a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),500)
  }

  return (
    <>
      <style>{styles}</style>
      <header>
        <div className="wrap row" style={{justifyContent:'space-between', padding:'10px 16px'}}>
          <div className="row" style={{gap:10}}>
            <div style={{fontWeight:800}}>🌙 LunaMind <span className="badge">Pro – Big</span></div>
            <div className="badge">Bereit für Vercel (Proxy /api)</div>
          </div>
          <div className="row">
            <button className="btn" onClick={exportJson}>Export</button>
            <button className="btn" onClick={clear}>Verlauf löschen</button>
          </div>
        </div>
      </header>

      <main className="wrap grid" style={{gap:14}}>
        <nav className="nav">
          {['chat','history','settings','about'].map(t=>(
            <div key={t} className={'tab '+(tab===t?'active':'')} onClick={()=>setTab(t)}>{t.toUpperCase()}</div>
          ))}
        </nav>

        {err && <div className="error">{err}</div>}

        {tab==='chat' && (
          <section className="grid panel">
            <div className="chat" id="chat">
              {history.map((m,i)=>(
                <div key={i} className={'msg '+(m.role==='user'?'me':'ai')} dangerouslySetInnerHTML={{__html: m.role==='assistant'?mdToHtml(m.content):m.content.replace(/[&<>]/g,s=>({ '&':'&amp;','<':'&lt;','>':'&gt;' }[s])) }} />
              ))}
            </div>
            <textarea className="textarea" rows={4} placeholder="Schreibe deine Nachricht…" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter' && (e.ctrlKey||e.metaKey)){ e.preventDefault(); const p=input; setInput(''); send(p); } }} />
            <div className="row" style={{justifyContent:'flex-end'}}>
              <button className="btn" disabled={busy || !input.trim()} onClick={()=>{ const p=input; setInput(''); send(p); }} style={{background:'linear-gradient(135deg,var(--brand),var(--brand2))', borderColor:'#2b2f36'}}>Senden</button>
            </div>
          </section>
        )}

        {tab==='history' && (
          <section className="panel">
            <h3>Verlauf</h3>
            <div className="small">Gesprächsbeiträge: {history.length}</div>
            <div className="grid" style={{marginTop:10}}>
              {history.map((m,i)=>(
                <div key={i} className="panel" style={{background:'#0c0d0f'}}>
                  <div className="small">{m.role}</div>
                  <div dangerouslySetInnerHTML={{__html: mdToHtml(m.content)}} />
                </div>
              ))}
            </div>
          </section>
        )}

        {tab==='settings' && (
          <section className="panel grid two">
            <label className="grid"><span>Model</span><input className="input" value={settings.model} onChange={e=>setSettings(s=>({...s, model:e.target.value}))} placeholder="gpt-4o-mini" /></label>
            <label className="grid"><span>Temperatur</span><input type="number" min="0" max="2" step="0.1" className="input" value={settings.temperature} onChange={e=>setSettings(s=>({...s, temperature: Number(e.target.value)}))} /></label>
            <div className="small">Der API‑Key wird **nicht** im Browser benötigt. Der Server‑Proxy nutzt seine eigene Umgebungsvariable <code>OPENAI_KEY</code>.</div>
            <div className="small">Wenn du trotzdem lokal testen willst, kannst du den Client gegen <code>https://api.openai.com</code> ändern und im Code <code>apiKey: \"hier dein schlüssel\"</code> setzen (nicht empfohlen!).</div>
          </section>
        )}

        {tab==='about' && (
          <section className="panel">
            <h3>Über LunaMind Pro – Big</h3>
            <p>Große, erweiterbare Web‑App mit Proxy‑Endpoint <code>/api/chat</code>. Bereit für **Vercel** Deployment ohne Client‑Key.</p>
            <ul>
              <li>Mehrseitiges UI (Chat, History, Settings, About)</li>
              <li>Schönes, responsives Layout</li>
              <li>Export/Import möglich (Export im Header)</li>
              <li>Einfaches Einfügen eigener Tools & Logik</li>
            </ul>
          </section>
        )}
      </main>

      <footer>
        <div className="wrap small">© LunaMind</div>
      </footer>
    </>
  )
}

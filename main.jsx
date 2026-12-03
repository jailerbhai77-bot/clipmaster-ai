import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

function App(){
 const [url,setUrl]=useState(''),[duration,setDuration]=useState('30'),[ratio,setRatio]=useState('9:16'),[caption,setCaption]=useState('bold'),[file,setFile]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[clips,setClips]=useState([]);
 async function generate(e){
  e.preventDefault(); setMessage(''); setClips([]);
  if(!file && !url.trim()){setMessage('YouTube link ya video file add karein.');return;}
  if(url.trim() && !/^https?:\\/\\//i.test(url.trim())){setMessage('Valid video URL paste karein.');return;}
  const fd=new FormData(); if(file)fd.append('video',file); if(url.trim())fd.append('url',url.trim());
  fd.append('duration',duration);fd.append('ratio',ratio);fd.append('caption',caption);
  setBusy(true);
  try{const r=await fetch('/api/clips',{method:'POST',body:fd});const data=await r.json();if(!r.ok)throw new Error(data.error||'Processing failed');setClips(data.clips||[]);setMessage(data.note||'Clips ready!');}
  catch(err){setMessage(err.message+' — Server setup aur video access check karein.');}
  finally{setBusy(false);}
 }
 return <main className="shell">
  <nav><div className="brand"><span className="brandIcon">✂</span> ClipMaster <b>AI</b></div><span className="pill">VIDEO CLIP STUDIO</span></nav>
  <section className="hero"><div className="eyebrow">✦ YOUR AI SHORT-FORM WORKSPACE</div><h1>Long videos.<br/><span>Powerful moments.</span></h1><p>Paste a video link or upload a video. Create short clips for Shorts, Reels and more.</p></section>
  <form className="panel" onSubmit={generate}>
   <label className="label">YOUTUBE VIDEO LINK</label>
   <div className="urlbox"><span>▶</span><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..."/></div>
   <div className="or"><span>OR UPLOAD A VIDEO FILE</span></div>
   <label className="upload"><input type="file" accept="video/*" onChange={e=>setFile(e.target.files?.[0]||null)}/><span className="uploadIcon">↑</span><b>{file?file.name:'Choose video from your device'}</b><small>{file?'Selected video':'MP4, MOV, WEBM · Large files may take longer'}</small></label>
   <div className="settings">
    <div><label className="label">CLIP LENGTH</label><div className="seg">{['15','30','45'].map(x=><button type="button" className={duration===x?'selected':''} onClick={()=>setDuration(x)} key={x}>{x}s</button>)}</div></div>
    <div><label className="label">VIDEO RATIO</label><div className="seg">{['9:16','16:9'].map(x=><button type="button" className={ratio===x?'selected':''} onClick={()=>setRatio(x)} key={x}>{x}</button>)}</div></div>
   </div>
   <label className="label">CAPTION STYLE</label><div className="captions">{[['bold','🔥','Bold viral'],['clean','Aa','Clean white'],['karaoke','▰','Karaoke'],['none','—','No captions']].map(([v,ic,t])=><button type="button" key={v} className={caption===v?'cap active':'cap'} onClick={()=>setCaption(v)}><b>{ic}</b>{t}</button>)}</div>
   <button className="generate" disabled={busy}>{busy?<><i className="spinner"/> Processing video…</>:'✦  Generate clips'}</button>
   {message&&<div className="message">{message}</div>}
   <p className="fine">Use only videos you own or have permission to edit. Export quality depends on the source video.</p>
  </form>
  {clips.length>0&&<section className="results"><h2>Your clips</h2><div className="clipgrid">{clips.map((c,i)=><article className="clip" key={c.name}><div className="thumb">▶<small>CLIP {i+1}</small></div><b>{c.name}</b><a href={c.download} download>↓ Download MP4</a></article>)}</div></section>}
  <footer>© 2026 ClipMaster AI <span>Made for creators</span></footer>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);
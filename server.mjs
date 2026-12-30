import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({limit:'100mb'}));
app.use(express.static(path.join(__dirname,'public')));
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
async function ask(messages, max_tokens=1600) {
  if (!process.env.OPENAI_API_KEY) throw new Error('AI is not configured yet. Add OPENAI_API_KEY to your private .env file and restart Ultron.');
  const r = await fetch('https://api.openai.com/v1/chat/completions', {method:'POST',headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,messages,max_tokens,temperature:0.35})});
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error?.message || `AI service error (${r.status})`);
  return data.choices?.[0]?.message?.content || 'No response was returned.';
}
app.get('/api/health',(_req,res)=>res.json({ok:true,configured:Boolean(process.env.OPENAI_API_KEY),model:MODEL}));
app.post('/api/chat', async(req,res)=>{
 try { const {message,documents=[]}=req.body||{}; if(!message?.trim()) return res.status(400).json({error:'Enter a message first.'});
 const context = documents.map(d=>`DOCUMENT: ${d.name}\n${d.text}`).join('\n\n').slice(0,65000);
 const system = `You are ULTRON, a clear, rigorous, encouraging study and productivity assistant. Explain from first principles when asked. For exam preparation, prioritize accurate, structured, mark-appropriate answers, worked steps, likely variations, and clear warnings when information is uncertain. Use the supplied documents as primary source material; do not invent content. If documents conflict, point it out.\n${context ? 'USER DOCUMENTS:\n'+context : 'No documents are currently attached.'}`;
 const answer=await ask([{role:'system',content:system},{role:'user',content:message}],1800); res.json({answer});
 } catch(e){res.status(500).json({error:e.message});}
});
app.post('/api/speech', async(req,res)=>{
 try { const text=String(req.body?.text||'').trim(); const pitch=Math.min(1,Math.max(0.65,Number(req.body?.pitch)||0.78)); const rate=Math.min(1.1,Math.max(0.8,Number(req.body?.rate)||0.92)); if(!text) return res.status(400).json({error:'No speech text supplied.'}); if(text.length>4500) return res.status(400).json({error:'Speech text is too long for one request.'});
 if(!process.env.OPENAI_API_KEY) return res.status(503).json({error:'Cloud voice needs the server API key.'});
 const r=await fetch('https://api.openai.com/v1/audio/speech',{method:'POST',headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4o-mini-tts',voice:'onyx',input:text,instructions:`Speak in clear, natural English with a deep, resonant, masculine-sounding voice. Use a controlled metallic science-fiction assistant delivery, confident and measured, at a ${rate<0.9?'slower':rate>1?'brisk':'steady'} pace. Keep the register low (depth setting ${pitch.toFixed(2)}) while keeping every word crisp and easy to understand. Avoid whispering, growling, distortion, or exaggerated theatrics.`,response_format:'mp3'})});
 if(!r.ok){const err=await r.json().catch(()=>({})); throw new Error(err?.error?.message||`Speech service error (${r.status})`)}
 res.setHeader('Content-Type','audio/mpeg'); res.setHeader('Cache-Control','no-store'); const buf=Buffer.from(await r.arrayBuffer()); res.send(buf);
 } catch(e){res.status(500).json({error:e.message});}
});
app.post('/api/study', async(req,res)=>{
 try { const {documents=[],goal='Create a comprehensive exam-preparation pack'}=req.body||{}; if(!documents.length) return res.status(400).json({error:'Import at least one PDF first.'});
 const pieces=[]; for(const doc of documents){const text=String(doc.text||''); for(let i=0;i<text.length;i+=10500) pieces.push({name:doc.name,part:Math.floor(i/10500)+1,text:text.slice(i,i+10500)});}
 if(!pieces.length) return res.status(400).json({error:'No readable text was extracted. The PDFs may be scanned images; use OCR first.'});
 const notes=[];
 for(let i=0;i<pieces.length;i++){
   const p=pieces[i];
   const out=await ask([{role:'system',content:'You are an expert academic analyst. Extract only useful, faithful information from this source section. Preserve definitions, formulas, assumptions, examples, diagrams described in text, and page references if present. Identify likely exam topics and confusing points. Be concise but do not omit important material.'},{role:'user',content:`File: ${p.name}, section ${p.part}. Study goal: ${goal}\n\n${p.text}`}],1200);
   notes.push(`SOURCE ${p.name} / SECTION ${p.part}\n${out}`);
 }
 let combined='';
 for(let i=0;i<notes.length;i+=5) combined += notes.slice(i,i+5).join('\n\n').slice(0,40000)+'\n\n';
 const final=await ask([{role:'system',content:'You are ULTRON Study Architect. Synthesize the provided extracted source notes into a complete, well-organized exam preparation resource. Never invent facts. Clearly mark any gaps or unreadable source content. Use headings, tables where helpful, worked examples, key terms, a chapter-wise plan, short/long answer structures, practice questions with answer keys, flashcards, and a final rapid revision checklist. Teach in beginner-friendly language while retaining exam-level completeness.'},{role:'user',content:`Task: ${goal}\nCreate one coherent pack from ALL uploaded PDFs. Resolve duplicates, highlight contradictions, and organize by topic rather than file.\n\n${combined}`}],3500);
 res.json({answer:final,sections:pieces.length,files:documents.length});
 } catch(e){res.status(500).json({error:e.message});}
});
app.listen(process.env.PORT||3000,()=>console.log(`ULTRON ready at http://localhost:${process.env.PORT||3000}`));

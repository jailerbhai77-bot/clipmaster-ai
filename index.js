const express=require('express');const cors=require('cors');const multer=require('multer');const fs=require('fs');const path=require('path');const {execFile}=require('child_process');const {promisify}=require('util');const {v4:uuid}=require('uuid');
const run=promisify(execFile),app=express(),PORT=process.env.PORT||3000;
const ROOT=__dirname,UPLOAD=path.join(ROOT,'uploads'),OUT=path.join(ROOT,'clips');[UPLOAD,OUT].forEach(p=>fs.mkdirSync(p,{recursive:true}));
app.use(cors());app.use('/clips',express.static(OUT));const upload=multer({dest:UPLOAD,limits:{fileSize:1024*1024*1024}});
const safeUnlink=p=>{try{fs.unlinkSync(p)}catch{}};
async function getDuration(file){const {stdout}=await run('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',file]);return Number(stdout.trim())}
async function fetchYoutube(url,dest){await run('yt-dlp',['--no-playlist','-f','bv*+ba/b','--merge-output-format','mp4','-o',dest,url],{timeout:15*60*1000,maxBuffer:1024*1024*5});}
app.get('/api/health',(req,res)=>res.json({ok:true,app:'ClipMaster AI'}));
app.post('/api/clips',upload.single('video'),async(req,res)=>{
 let source=req.file?.path;const id=uuid();const dir=path.join(OUT,id);fs.mkdirSync(dir,{recursive:true});
 try{
  const duration=[15,30,45].includes(Number(req.body.duration))?Number(req.body.duration):30;
  const ratio=req.body.ratio==='16:9'?'16:9':'9:16';
  if(!source&&req.body.url){if(!/^https?:\\/\\//i.test(req.body.url))throw Error('Invalid video URL');const dest=path.join(UPLOAD,id+'.%(ext)s');await fetchYoutube(req.body.url,dest);const found=fs.readdirSync(UPLOAD).find(x=>x.startsWith(id+'.'));if(!found)throw Error('Could not retrieve video');source=path.join(UPLOAD,found);}
  if(!source)throw Error('Please provide a video file or YouTube URL.');
  const total=await getDuration(source);if(!Number.isFinite(total)||total<=0)throw Error('Could not read video duration.');
  const count=Math.min(12,Math.max(1,Math.floor(total/duration)));const clips=[];
  for(let i=0;i<count;i++){
   const start=Math.max(0,Math.floor((total-count*duration)*i/Math.max(1,count-1)));
   const output=path.join(dir,`clip-${i+1}.mp4`);
   const vf=ratio==='9:16'?'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2':'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2';
   await run('ffmpeg',['-y','-ss',String(start),'-i',source,'-t',String(duration),'-vf',vf,'-c:v','libx264','-preset','medium','-crf','18','-c:a','aac','-b:a','192k','-movflags','+faststart',output],{timeout:10*60*1000,maxBuffer:1024*1024*5});
   clips.push({name:`Clip ${i+1}`,download:`/clips/${id}/clip-${i+1}.mp4`});
  }
  res.json({clips,note:'Starter mode: clips are cut at evenly spaced intervals. AI highlight detection and animated captions are the next upgrade.'});
 }catch(e){res.status(400).json({error:e.message||'Processing error'});try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
 finally{if(source)safeUnlink(source)}
});
if(fs.existsSync(path.join(__dirname,'..','dist'))){app.use(express.static(path.join(__dirname,'..','dist')));app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'..','dist','index.html')));}
app.listen(PORT,'0.0.0.0',()=>console.log(`ClipMaster AI server running on ${PORT}`));
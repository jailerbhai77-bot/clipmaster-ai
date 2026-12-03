# ClipMaster AI — starter project

A mobile-friendly React + Express starter for ClipMaster AI.

## Current working features
- YouTube URL or local video upload input
- 15s / 30s / 45s clip length
- 9:16 and 16:9 output framing
- MP4 export with high-quality H.264 settings (CRF 18)
- Individual clip download links

## Important current limitation
This first version creates evenly spaced clips, **not AI-selected highlights**. Caption style controls are UI-only at this stage; speech transcription, animated subtitles, AI highlight ranking, job queue, user accounts and cloud storage still need to be integrated. The export cannot restore detail absent from the source. If a source is 720p, exporting at 1080p does not make it true 1080p.

Only process videos you own or have permission to download and edit. YouTube downloading may be restricted by YouTube's terms, copyright, or local law. Prefer uploading your own source video. For a production service, replace the `yt-dlp` adapter with an authorized source workflow.

## Requirements
- Node.js 20+
- FFmpeg and FFprobe installed and available on PATH
- yt-dlp installed and available on PATH (only if using the YouTube URL path)

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Deploy online
Deploy the Node app to a host that supports FFmpeg, background processing and persistent/object storage. Set `PORT` if required. Build with `npm run build`, then run `npm start`. A basic serverless host is not suitable for long video processing without a separate worker and storage service.

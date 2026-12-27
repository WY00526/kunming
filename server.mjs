import http from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {networkInterfaces} from 'node:os';
const root=fileURLToPath(new URL('.',import.meta.url)),port=Number(process.env.KUNMING_PORT)||8768;
const lan=process.argv.includes('--lan');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.geojson':'application/geo+json; charset=utf-8','.pmtiles':'application/octet-stream','.png':'image/png','.pbf':'application/octet-stream','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{try{if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}const raw=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const file=resolve(root,'.'+(raw==='/'?'/index.html':raw));if(!file.startsWith(root.endsWith(sep)?root:root+sep)){res.writeHead(403);return res.end();}const size=statSync(file).size;const headers={'Content-Type':types[extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};const range=req.headers.range;if(range){const m=/^bytes=(\d+)-(\d*)$/.exec(range);if(!m){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1;if(start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});return req.method==='HEAD'?res.end():createReadStream(file,{start,end}).pipe(res);}res.writeHead(200,{...headers,'Content-Length':size});if(req.method==='HEAD')return res.end();createReadStream(file).on('error',()=>res.destroy()).pipe(res);}catch(e){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('文件不存在');}});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`端口 ${port} 已占用。请关闭旧启动窗口，再启动所需模式。`:e.message);process.exitCode=1;});
server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log(`昆明漫游 v1.3 已启动：http://127.0.0.1:${port}\n本地地图不需要互联网。关闭本窗口会停止地图服务。`);
  if(lan){
    console.log('局域网模式：仅在自己信任的 Wi-Fi 上使用。手机连接相同 Wi-Fi 后打开对应地址：');
    for(const [name,entries] of Object.entries(networkInterfaces()))for(const a of entries||[])if(a.family==='IPv4'&&!a.internal)console.log(`  ${name}: http://${a.address}:${port}/`);
    console.log('手机 HTTP 模式需保持电脑服务运行；浏览器离线缓存需要可信 HTTPS。个人记录分别保存，可用 JSON 交换。');
  }
  if(process.argv.includes('--open')&&process.platform==='win32')spawn('cmd.exe',['/d','/c','start','','http://127.0.0.1:'+port],{windowsHide:true,stdio:'ignore'}).unref();
});

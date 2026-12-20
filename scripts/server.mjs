import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validate} from '../public/data-validation.js';
const root=fileURLToPath(new URL('..',import.meta.url)),dist=path.join(root,'dist'),file=path.join(root,'data/schedule.json');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const json=(res,status,value)=>{res.writeHead(status,{'Content-Type':types['.json'],'Cache-Control':'no-store'});res.end(JSON.stringify(value))};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),p=decodeURIComponent(url.pathname);
  if(p==='/api/schedule'&&req.method==='POST'){
   let body='';for await(const chunk of req){body+=chunk;if(body.length>10000000){json(res,413,{error:'数据过大'});return}}
   let d;try{d=validate(JSON.parse(body))}catch(e){json(res,400,{error:e.message});return}
   const old=await fs.readFile(file);await fs.mkdir(path.join(root,'backups'),{recursive:true});
   await fs.writeFile(path.join(root,'backups','schedule-'+Date.now()+'.json'),old);
   const temp=file+'.tmp';await fs.writeFile(temp,JSON.stringify(d,null,2)+'\n');await fs.rename(temp,file);
   json(res,200,{saved:true});return;
  }
  if(req.method!=='GET'&&req.method!=='HEAD'){json(res,405,{error:'不支持的请求'});return}
  if(p==='/schedule.json'){res.writeHead(200,{'Content-Type':types['.json'],'Cache-Control':'no-store'});res.end(await fs.readFile(file));return}
  const target=path.resolve(dist,'.'+(p==='/'?'/index.html':p));
  if(!target.startsWith(dist+path.sep)){json(res,404,{error:'未找到'});return}
  const content=await fs.readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:content);
 }catch{json(res,404,{error:'文件不存在或服务暂时无法读取'})}
});
server.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('地图与管理服务已启动 http://127.0.0.1:'+(process.env.PORT||3000)));

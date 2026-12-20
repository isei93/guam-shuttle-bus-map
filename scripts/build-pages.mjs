import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
execFileSync(process.execPath,[path.join(root,'node_modules/typescript/bin/tsc'),'--noEmit'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'build','--base=./'],{cwd:root,stdio:'inherit'});
const dist=path.join(root,'dist');
let html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
html=html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g,(_,src)=>'<script type="module">'+fs.readFileSync(path.join(dist,src),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace(/<link[^>]*href="([^"]+\.css)"[^>]*>/g,(_,href)=>'<style>'+fs.readFileSync(path.join(dist,href),'utf8')+'</style>');
fs.mkdirSync(path.join(root,'docs'),{recursive:true});
fs.writeFileSync(path.join(root,'docs/index.html'),html);

for(const name of ['admin.html','admin.js','data-validation.js'])fs.copyFileSync(path.join(root,'public',name),path.join(root,'docs',name));
fs.copyFileSync(path.join(root,'data/schedule.json'),path.join(root,'docs/schedule.json'));

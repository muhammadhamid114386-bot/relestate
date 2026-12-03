import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const files=(await readdir('.')).filter(file=>file.endsWith('.js')||file.endsWith('.mjs'));
for(const folder of ['scripts','tests'])for(const file of await readdir(folder))if(/\.(js|mjs)$/.test(file))files.push(folder+'/'+file);
for(const file of files){const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(result.status!==0){process.stderr.write(result.stderr);process.exit(result.status||1);}}
console.log('JavaScript syntax passed for '+files.length+' source and test modules.');

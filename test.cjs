const fs=require('fs'),assert=require('assert');
const main=new Function(fs.readFileSync('US.js','utf8')+';return main')();
const sr=fs.readFileSync('US.conf','utf8').split('[Rule]\n')[1].trim().split('\n');
for(const c of [{proxies:[{name:'Seattle'}]},{'proxy-providers':{sub:{}}},{proxies:[{name:'A'},{name:'B'}]}]){
 const x=main(c), names=x['proxy-groups'].map(g=>g.name);
 assert.deepStrictEqual(x.rules.slice(0,-3),sr.slice(0,-3));
 for(const r of x.rules)assert(names.concat('DIRECT').includes(r.replace(',no-resolve','').split(',').pop()));
 for(const [d,g] of Object.entries({'gemini.google.com':'AI','www.youtube.com':'Media','api.github.com':'Dev','nau.edu.cn':'DIRECT','www.google.com':'GoogleUS','icloud.com.cn':'DIRECT','ads.doubleclick.net':'Ads'}))
 assert.equal(x.rules.find(r=>r.startsWith('DOMAIN-SUFFIX,')&&('.'+d).endsWith('.'+r.split(',')[1])).split(',')[2],g);
}
assert.throws(()=>main({}));console.log('OK')

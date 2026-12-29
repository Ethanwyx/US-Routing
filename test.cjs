const fs=require('fs'),assert=require('assert');
const main=new Function(fs.readFileSync('US.js','utf8')+';return main')();
const sr=fs.readFileSync('US.conf','utf8').split('[Rule]\n')[1].trim().split('\n');
const node=i=>({name:'JMS-000@c15s'+i+'.example'});
const sample=[1,2,3,4,5,801,20,30,8010].map(node).concat({name:'Linkcube'});
const result=main({proxies:sample});
for(const g of result['proxy-groups'].slice(0,3)){
 assert.deepStrictEqual(g.proxies,[2,3,801].map(i=>node(i).name));
 assert(sr.length && fs.readFileSync('US.conf','utf8').includes('policy-regex-filter='+g.filter));
}
assert.throws(()=>main({proxies:[node(4)]}));
for(const c of [{proxies:[node(2)]},{'proxy-providers':{sub:{}}},{proxies:[node(2),node(3)]}]){
 const x=main(c), names=x['proxy-groups'].map(g=>g.name);
 assert.deepStrictEqual(x.rules.slice(0,-3),sr.slice(0,-3));
 for(const r of x.rules)assert(names.concat('DIRECT').includes(r.replace(',no-resolve','').split(',').pop()));
 for(const [d,g] of Object.entries({'gemini.google.com':'AI','www.youtube.com':'Media','api.github.com':'Dev','nau.edu.cn':'DIRECT','www.google.com':'GoogleUS','icloud.com.cn':'DIRECT','ads.doubleclick.net':'Ads'}))
 assert.equal(x.rules.find(r=>r.startsWith('DOMAIN-SUFFIX,')&&('.'+d).endsWith('.'+r.split(',')[1])).split(',')[2],g);
}
assert.throws(()=>main({}));console.log('OK')

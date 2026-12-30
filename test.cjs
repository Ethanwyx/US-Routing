const fs=require('fs'),assert=require('assert');
const main=new Function(fs.readFileSync('US.js','utf8')+';return main')();
const conf=fs.readFileSync('US.conf','utf8').replace(/\r\n/g,'\n');
const sr=conf.split('[Rule]\n')[1].trim().split('\n');
const chinaBase='https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/China/';
assert.deepStrictEqual(sr.slice(-4),[
 'RULE-SET,'+chinaBase+'China.list,DIRECT',
 'DOMAIN-SET,'+chinaBase+'China_Domain.list,DIRECT',
 'GEOIP,CN,DIRECT',
 'FINAL,Other'
]);
const node=i=>({name:'JMS-example@c15s'+i+'.example',type:'vless',server:'example.invalid',port:443});
const display={
  1:'\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s1 \u00B7 SS\uFF08\u8FC7\u6E21\uFF09',
  2:'\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s2 \u00B7 VLESS',
  3:'\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s3 \u00B7 VLESS',
  4:'\uD83C\uDDEF\uD83C\uDDF5\u65E5\u672C1\u500D s4 \u00B7 VLESS',
  5:'\uD83C\uDDF3\uD83C\uDDF1\u8377\u51701\u500D s5 \u00B7 VLESS',
  801:'\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD0.1\u500D s801 \u00B7 VLESS'
};
const sample=[1,2,3,4,5,801,20,30,8010].map(node).concat({name:'non-JMS-example@c15s2.example'});
const dns={enable:true,'fake-ip-filter':['*.lan']};
const result=main({proxies:sample.map(p=>({...p})),dns,'rule-providers':{'tars-ads':{proxy:'JMS'},'tars-gfw':{proxy:'JMS'},'tars-cn':{proxy:'JMS'},other:{}},'proxy-groups':[{name:'JMS'},{name:'JMS Auto'}]});
const groups=result['proxy-groups'];
for(const g of groups.slice(0,3)){
 assert.deepStrictEqual(g.proxies,[2,3,801].map(i=>display[i]));
 assert.equal(g.filter,undefined);
}
assert.deepStrictEqual(result.proxies.slice(0,6).map(p=>p.name),[1,2,3,4,5,801].map(i=>display[i]));
for(let i=0;i<sample.length;i++) assert.deepStrictEqual({...result.proxies[i],name:sample[i].name},sample[i]);
assert.equal(result.dns,dns);
assert.deepStrictEqual(Object.keys(result['rule-providers']),['other']);
assert.deepStrictEqual(groups.find(g=>g.name==='JMS').proxies,['US']);
assert.deepStrictEqual(groups.find(g=>g.name==='JMS Auto').proxies,['Auto']);
assert.equal(groups.find(g=>g.name==='Auto').interval,600);
assert.equal(groups.find(g=>g.name==='Backup').interval,600);
assert.throws(()=>main({proxies:[node(4)]}));
assert.throws(()=>main({proxies:[{name:display[2]}]}));
assert.throws(()=>main({proxies:[{name:'non-JMS-example@c15s2.example'}]}));
const dup=main({proxies:[node(2),{...node(2),name:'JMS-another@c15s2.example'}]});
assert.equal(new Set(dup.proxies.map(p=>p.name)).size,2);
assert.deepStrictEqual(dup['proxy-groups'][0].proxies,dup.proxies.map(p=>p.name));
const providerOnly=main({'proxy-providers':{sub:{}}});
assert(conf.includes('policy-regex-filter='+providerOnly['proxy-groups'][0].filter));
const mixed=main({proxies:[node(2)],'proxy-providers':{sub:{}}});
const mixedFilter=new RegExp(mixed['proxy-groups'][0].filter.slice(4),'i');
assert(mixedFilter.test(display[2]));assert(mixedFilter.test(node(3).name));
assert(!mixedFilter.test(display[4]));assert(!mixedFilter.test(node(5).name));
for(const c of [{proxies:[node(2)]},{'proxy-providers':{sub:{}}},{proxies:[node(2),node(3)]}]){
 const x=main(c), names=x['proxy-groups'].map(g=>g.name);
 assert.deepStrictEqual(x.rules.slice(0,-3),sr.slice(0,-4));
 for(const r of x.rules)assert(names.concat('DIRECT').includes(r.replace(',no-resolve','').split(',').pop()));
 for(const [d,g] of Object.entries({'gemini.google.com':'AI','www.youtube.com':'Media','api.github.com':'Dev','nau.edu.cn':'DIRECT','www.google.com':'GoogleUS','icloud.com.cn':'DIRECT','ads.doubleclick.net':'Ads'}))
 assert.equal(x.rules.find(r=>r.startsWith('DOMAIN-SUFFIX,')&&('.'+d).endsWith('.'+r.split(',')[1])).split(',')[2],g);
}
assert.throws(()=>main({}));console.log('OK: labels, filtering, compatibility, DNS, route parity and fallbacks');

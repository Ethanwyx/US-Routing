from pathlib import Path
import json
groups={
'AI':'chatgpt.com openai.com oaistatic.com oaiusercontent.com chatgpt.livekit.cloud claude.ai anthropic.com claude.com claudeusercontent.com gemini.google.com aistudio.google.com generativelanguage.googleapis.com notebooklm.google.com',
'Dev':'github.com github.io githubassets.com githubusercontent.com githubcopilot.com ghcr.io npmjs.org pypi.org pythonhosted.org docker.io docker.com',
'Media':'youtube.com youtu.be googlevideo.com ytimg.com youtubei.googleapis.com netflix.com nflxvideo.net nflximg.net disneyplus.com dssott.com',
'GoogleUS':'google.com googleapis.com googleusercontent.com gstatic.com gmail.com ggpht.com',
'Social':'telegram.org t.me telegram.me x.com twitter.com twimg.com',
'Steam':'steampowered.com steamcommunity.com steamstatic.com',
'Apple':'apple.com icloud.com icloud-content.com mzstatic.com apple-cloudkit.com',
'Microsoft':'microsoft.com windowsupdate.com office.com office365.com live.com microsoftonline.com outlook.com',
'Ads':'doubleclick.net googlesyndication.com googleadservices.com app-measurement.com adservice.google.com',
'DIRECT':'cn qq.com weixin.com alipay.com alipayobjects.com taobao.com jd.com cmbchina.com icbc.com.cn bilibili.com baidu.com 163.com nau.edu.cn'}
rules=['DOMAIN,localhost,DIRECT']+['DOMAIN-SUFFIX,'+d+',DIRECT' for d in 'local lan home.arpa icloud.com.cn steamserver.net steamcontent.com'.split()]
rules+=['IP-CIDR,'+i+',DIRECT,no-resolve' for i in '127.0.0.0/8 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16 100.64.0.0/10 224.0.0.0/4 255.255.255.255/32'.split()]
rules+=['IP-CIDR6,'+i+',DIRECT,no-resolve' for i in ['::1/128','fc00::/7','fe80::/10']]
rules+=['DOMAIN-SUFFIX,'+d+','+g for g,s in sorted(groups.items(),key=lambda item:item[0]!='Ads') for d in s.split()]
rules+=['IP-CIDR,'+i+',Social,no-resolve' for i in ['149.154.160.0/20','91.108.4.0/22']]
choices={g:(['REJECT','DIRECT','US'] if g=='Ads' else ['DIRECT','US','Auto','Backup'] if g in ('Apple','Microsoft') else ['US','Backup','Auto'] if g=='AI' else ['Auto','US','Backup']) for g in groups if g!='DIRECT'}
choices['Other']=['Backup','US','Auto','DIRECT']
url='https://www.gstatic.com/generate_204'
pattern='(?i)^JMS-.*@c15s(2|3|801)[.]'
sr=f'''[General]
bypass-system = true
dns-server = system
ipv6 = true

[Proxy Group]
US = select,policy-regex-filter={pattern}
'''
for g,t in [('Auto','url-test'),('Backup','fallback')]:
 sr+=f'{g} = {t},policy-regex-filter={pattern},url={url},interval=600\n'
for g,p in choices.items(): sr+=g+' = select,'+','.join(p)+'\n'
sr+='\n[Rule]\n'+'\n'.join(rules+['RULE-SET,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/China/China.list,DIRECT','DOMAIN-SET,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/China/China_Domain.list,DIRECT','GEOIP,CN,DIRECT','FINAL,Other'])+'\n'
Path('US.conf').write_text(sr,encoding='utf8',newline='\n')
js=r"""function main(config) {
  const services = CHOICES;
  const filter = "PATTERN";
  const allowed = new RegExp(filter.slice(4), "i");
  // Preserve the familiar flags, countries, billing multipliers and protocol labels.
  // Determine eligibility from original names before applying display labels.
  const pretty = {
    s1: "\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s1 \u00B7 SS\uFF08\u8FC7\u6E21\uFF09",
    s2: "\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s2 \u00B7 VLESS",
    s3: "\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD1\u500D s3 \u00B7 VLESS",
    s4: "\uD83C\uDDEF\uD83C\uDDF5\u65E5\u672C1\u500D s4 \u00B7 VLESS",
    s5: "\uD83C\uDDF3\uD83C\uDDF1\u8377\u51701\u500D s5 \u00B7 VLESS",
    s801: "\uD83C\uDDFA\uD83C\uDDF8\u7F8E\u56FD0.1\u500D s801 \u00B7 VLESS"
  };
  const nodes = config.proxies || [];
  const groups = config['proxy-groups'] || [];
  const oldNames = groups.map(g => g.name);
  const providers = Object.keys(config['proxy-providers'] || {});
  const original = nodes.map(p => p.name);
  const reserved = ['US','Auto','Backup','JMS','JMS Auto'].concat(Object.keys(services));
  if (original.some(n => reserved.includes(n))) throw Error('Rename conflicting node');
  const rename = Object.create(null);
  const labels = Object.create(null);
  for (const p of nodes) {
    const m = /^JMS-.*@c15(s1|s2|s3|s4|s5|s801)[.]/i.exec(p.name);
    const label = m && pretty[m[1].toLowerCase()];
    if (label) labels[label] = (labels[label] || 0) + 1;
  }
  for (const p of nodes) {
    const m = /^JMS-.*@c15(s1|s2|s3|s4|s5|s801)[.]/i.exec(p.name);
    const label = m && pretty[m[1].toLowerCase()];
    // Multiple subscriptions may have identical slots; keep their unique original names.
    if (label && labels[label] === 1 && !original.includes(label)) rename[p.name] = label;
  }
  const names = original.filter(n => allowed.test(n)).map(n => rename[n] || n);
  if (!names.length && !providers.length) throw Error('No matching JMS nodes. Check original subscription names.');
  for (const p of nodes) {
    if (rename[p.name]) p.name = rename[p.name];
    if (rename[p['dialer-proxy']]) p['dialer-proxy'] = rename[p['dialer-proxy']];
  }
  const pool = {};
  if (names.length) pool.proxies = names;
  // Provider nodes are not available to rename at script time. Use their raw-name filter.
  // With both kinds of nodes, also admit the exact generated display names.
  if (providers.length) {
    pool.use = providers;
    pool.filter = names.length ? filter + "|^(" + [pretty.s2,pretty.s3,pretty.s801].map(n=>n.replace('.', '[.]')).join("|") + ")$" : filter;
  }
  const test = {url:'TESTURL',interval:600};
  const aliases = [];
  if (oldNames.includes('JMS')) aliases.push({name:'JMS',type:'select',proxies:['US']});
  if (oldNames.includes('JMS Auto')) aliases.push({name:'JMS Auto',type:'select',proxies:['Auto']});
  config['proxy-groups'] = [
    Object.assign({name:'US',type:'select'},pool),
    Object.assign({name:'Auto',type:'url-test',tolerance:80},pool,test),
    Object.assign({name:'Backup',type:'fallback'},pool,test)
  ].concat(aliases, Object.keys(services).map(name => ({name,type:'select',proxies:services[name]})));
  // Remove only the obsolete unused providers injected by the old global TARS extension.
  const rp = config['rule-providers'] || {};
  for (const name of ['tars-ads','tars-gfw','tars-cn']) delete rp[name];
  config.mode = 'rule';
  config['geo-auto-update'] = true; config['geo-update-interval'] = 24;
  config.rules = RULES;
  return config;
}
"""
Path('US.js').write_text(js.replace('PATTERN',pattern).replace('CHOICES',json.dumps(choices,indent=2)).replace('TESTURL',url).replace('RULES',json.dumps(rules+['GEOSITE,cn,DIRECT','GEOIP,CN,DIRECT','MATCH,Other'],indent=2)),encoding='utf8',newline='\n')

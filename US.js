function main(config) {
  const services = {
  "AI": [
    "US",
    "Backup",
    "Auto"
  ],
  "Dev": [
    "Auto",
    "US",
    "Backup"
  ],
  "Media": [
    "Auto",
    "US",
    "Backup"
  ],
  "GoogleUS": [
    "Auto",
    "US",
    "Backup"
  ],
  "Social": [
    "Auto",
    "US",
    "Backup"
  ],
  "Steam": [
    "Auto",
    "US",
    "Backup"
  ],
  "Apple": [
    "DIRECT",
    "US",
    "Auto",
    "Backup"
  ],
  "Microsoft": [
    "DIRECT",
    "US",
    "Auto",
    "Backup"
  ],
  "Ads": [
    "REJECT",
    "DIRECT",
    "US"
  ],
  "Other": [
    "Backup",
    "US",
    "Auto",
    "DIRECT"
  ]
};
  const filter = "(?i)^JMS-.*@c15s(2|3|801)[.]";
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
  const test = {url:'https://www.gstatic.com/generate_204',interval:600};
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
  config.rules = [
  "DOMAIN,localhost,DIRECT",
  "DOMAIN-SUFFIX,local,DIRECT",
  "DOMAIN-SUFFIX,lan,DIRECT",
  "DOMAIN-SUFFIX,home.arpa,DIRECT",
  "DOMAIN-SUFFIX,icloud.com.cn,DIRECT",
  "DOMAIN-SUFFIX,steamserver.net,DIRECT",
  "DOMAIN-SUFFIX,steamcontent.com,DIRECT",
  "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
  "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
  "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
  "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
  "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
  "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve",
  "IP-CIDR,224.0.0.0/4,DIRECT,no-resolve",
  "IP-CIDR,255.255.255.255/32,DIRECT,no-resolve",
  "IP-CIDR6,::1/128,DIRECT,no-resolve",
  "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
  "IP-CIDR6,fe80::/10,DIRECT,no-resolve",
  "DOMAIN-SUFFIX,doubleclick.net,Ads",
  "DOMAIN-SUFFIX,googlesyndication.com,Ads",
  "DOMAIN-SUFFIX,googleadservices.com,Ads",
  "DOMAIN-SUFFIX,app-measurement.com,Ads",
  "DOMAIN-SUFFIX,adservice.google.com,Ads",
  "DOMAIN-SUFFIX,chatgpt.com,AI",
  "DOMAIN-SUFFIX,openai.com,AI",
  "DOMAIN-SUFFIX,oaistatic.com,AI",
  "DOMAIN-SUFFIX,oaiusercontent.com,AI",
  "DOMAIN-SUFFIX,chatgpt.livekit.cloud,AI",
  "DOMAIN-SUFFIX,claude.ai,AI",
  "DOMAIN-SUFFIX,anthropic.com,AI",
  "DOMAIN-SUFFIX,claude.com,AI",
  "DOMAIN-SUFFIX,claudeusercontent.com,AI",
  "DOMAIN-SUFFIX,gemini.google.com,AI",
  "DOMAIN-SUFFIX,aistudio.google.com,AI",
  "DOMAIN-SUFFIX,generativelanguage.googleapis.com,AI",
  "DOMAIN-SUFFIX,notebooklm.google.com,AI",
  "DOMAIN-SUFFIX,github.com,Dev",
  "DOMAIN-SUFFIX,github.io,Dev",
  "DOMAIN-SUFFIX,githubassets.com,Dev",
  "DOMAIN-SUFFIX,githubusercontent.com,Dev",
  "DOMAIN-SUFFIX,githubcopilot.com,Dev",
  "DOMAIN-SUFFIX,ghcr.io,Dev",
  "DOMAIN-SUFFIX,npmjs.org,Dev",
  "DOMAIN-SUFFIX,pypi.org,Dev",
  "DOMAIN-SUFFIX,pythonhosted.org,Dev",
  "DOMAIN-SUFFIX,docker.io,Dev",
  "DOMAIN-SUFFIX,docker.com,Dev",
  "DOMAIN-SUFFIX,youtube.com,Media",
  "DOMAIN-SUFFIX,youtu.be,Media",
  "DOMAIN-SUFFIX,googlevideo.com,Media",
  "DOMAIN-SUFFIX,ytimg.com,Media",
  "DOMAIN-SUFFIX,youtubei.googleapis.com,Media",
  "DOMAIN-SUFFIX,netflix.com,Media",
  "DOMAIN-SUFFIX,nflxvideo.net,Media",
  "DOMAIN-SUFFIX,nflximg.net,Media",
  "DOMAIN-SUFFIX,disneyplus.com,Media",
  "DOMAIN-SUFFIX,dssott.com,Media",
  "DOMAIN-SUFFIX,google.com,GoogleUS",
  "DOMAIN-SUFFIX,googleapis.com,GoogleUS",
  "DOMAIN-SUFFIX,googleusercontent.com,GoogleUS",
  "DOMAIN-SUFFIX,gstatic.com,GoogleUS",
  "DOMAIN-SUFFIX,gmail.com,GoogleUS",
  "DOMAIN-SUFFIX,ggpht.com,GoogleUS",
  "DOMAIN-SUFFIX,telegram.org,Social",
  "DOMAIN-SUFFIX,t.me,Social",
  "DOMAIN-SUFFIX,telegram.me,Social",
  "DOMAIN-SUFFIX,x.com,Social",
  "DOMAIN-SUFFIX,twitter.com,Social",
  "DOMAIN-SUFFIX,twimg.com,Social",
  "DOMAIN-SUFFIX,steampowered.com,Steam",
  "DOMAIN-SUFFIX,steamcommunity.com,Steam",
  "DOMAIN-SUFFIX,steamstatic.com,Steam",
  "DOMAIN-SUFFIX,apple.com,Apple",
  "DOMAIN-SUFFIX,icloud.com,Apple",
  "DOMAIN-SUFFIX,icloud-content.com,Apple",
  "DOMAIN-SUFFIX,mzstatic.com,Apple",
  "DOMAIN-SUFFIX,apple-cloudkit.com,Apple",
  "DOMAIN-SUFFIX,microsoft.com,Microsoft",
  "DOMAIN-SUFFIX,windowsupdate.com,Microsoft",
  "DOMAIN-SUFFIX,office.com,Microsoft",
  "DOMAIN-SUFFIX,office365.com,Microsoft",
  "DOMAIN-SUFFIX,live.com,Microsoft",
  "DOMAIN-SUFFIX,microsoftonline.com,Microsoft",
  "DOMAIN-SUFFIX,outlook.com,Microsoft",
  "DOMAIN-SUFFIX,cn,DIRECT",
  "DOMAIN-SUFFIX,qq.com,DIRECT",
  "DOMAIN-SUFFIX,weixin.com,DIRECT",
  "DOMAIN-SUFFIX,alipay.com,DIRECT",
  "DOMAIN-SUFFIX,alipayobjects.com,DIRECT",
  "DOMAIN-SUFFIX,taobao.com,DIRECT",
  "DOMAIN-SUFFIX,jd.com,DIRECT",
  "DOMAIN-SUFFIX,cmbchina.com,DIRECT",
  "DOMAIN-SUFFIX,icbc.com.cn,DIRECT",
  "DOMAIN-SUFFIX,bilibili.com,DIRECT",
  "DOMAIN-SUFFIX,baidu.com,DIRECT",
  "DOMAIN-SUFFIX,163.com,DIRECT",
  "DOMAIN-SUFFIX,nau.edu.cn,DIRECT",
  "IP-CIDR,149.154.160.0/20,Social,no-resolve",
  "IP-CIDR,91.108.4.0/22,Social,no-resolve",
  "GEOSITE,cn,DIRECT",
  "GEOIP,CN,DIRECT",
  "MATCH,Other"
];
  return config;
}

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
rules+=['IP-CIDR,'+i+',DIRECT,no-resolve' for i in '127.0.0.0/8 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 169.254.0.0/16'.split()]
rules+=['IP-CIDR6,'+i+',DIRECT,no-resolve' for i in ['::1/128','fc00::/7','fe80::/10']]
rules+=['DOMAIN-SUFFIX,'+d+','+g for g,s in sorted(groups.items(),key=lambda item:item[0]!='Ads') for d in s.split()]
rules+=['IP-CIDR,'+i+',Social,no-resolve' for i in ['149.154.160.0/20','91.108.4.0/22']]
choices={g:(['REJECT','DIRECT','US'] if g=='Ads' else ['DIRECT','US','Auto','Backup'] if g in ('Apple','Microsoft') else ['US','Backup','Auto'] if g=='AI' else ['Auto','US','Backup']) for g in groups if g!='DIRECT'}
choices['Other']=['Backup','US','Auto','DIRECT']
url='https://www.gstatic.com/generate_204'
pattern='(?i)JMS-.*@c15s(2|3|801)[.]'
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
sr+='\n[Rule]\n'+'\n'.join(rules+['RULE-SET,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/China/China.list,DIRECT','GEOIP,CN,DIRECT','FINAL,Other'])+'\n'
Path('US.conf').write_text(sr,encoding='utf8')
js="""function main(config) {
  const services = CHOICES;
  const filter = "PATTERN";
  const allowed = new RegExp(filter.slice(4), "i");
  const all = (config.proxies || []).map(p => p.name);
  const names = all.filter(n => allowed.test(n));
  const providers = Object.keys(config['proxy-providers'] || {});
  if (!names.length && !providers.length) throw Error('No matching JMS nodes. Check original subscription names.');
  const reserved = ['US','Auto','Backup'].concat(Object.keys(services));
  if (all.some(n => reserved.includes(n))) throw Error('Rename conflicting node');
  const pool = {filter};
  if (names.length) pool.proxies = names;
  if (providers.length) pool.use = providers;
  const test = {url:'TESTURL',interval:600};
  config['proxy-groups'] = [
    Object.assign({name:'US',type:'select'},pool),
    Object.assign({name:'Auto',type:'url-test',tolerance:80},pool,test),
    Object.assign({name:'Backup',type:'fallback'},pool,test)
  ].concat(Object.keys(services).map(name => ({name,type:'select',proxies:services[name]})));
  config.mode = 'rule';
  config['geo-auto-update'] = true; config['geo-update-interval'] = 24;
  config.rules = RULES;
  return config;
}
"""
Path('US.js').write_text(js.replace('PATTERN',pattern).replace('CHOICES',json.dumps(choices,indent=2)).replace('TESTURL',url).replace('RULES',json.dumps(rules+['GEOSITE,cn,DIRECT','GEOIP,CN,DIRECT','MATCH,Other'],indent=2)),encoding='utf8')

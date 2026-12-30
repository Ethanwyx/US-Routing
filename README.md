# US Routing · Windows / iPhone

只匹配以 JMS- 开头且含 @c15s2.、c15s3. 或 c15s801. 的节点（后两者也要求相同 JMS 前缀）。按名称筛选，不能验证实际出口。暂不使用 S1、S4、S5。两端建议手选 S2，异常时改 S3。保留旧配置。Windows 会先按订阅原始名称筛选，再恢复国旗、国家、倍率和协议标签（例如 🇺🇸美国1倍 s2 · VLESS）。如果节点名称已被另一脚本提前替换，请停用那个重命名脚本，恢复原名再试。仅使用 provider 时，需在客户端核实组内节点，空组请立即停用配置。不要在公司网络直接套用。

## 安装

1. Windows 使用带脚本功能的 Clash Verge Rev。订阅页打开当前订阅的扩展脚本编辑器，备份旧脚本，粘贴 US.js 全文并保存，重新启用订阅，使用规则模式。若只有全局扩展脚本，它会影响其他订阅。脚本保留节点连接参数和 DNS 设置，在原始节点上恢复旧版中文标签，生成 US / Auto / Backup 和按服务分类的新策略组。原订阅存在 JMS、JMS Auto 组时保留为 US、Auto 的兼容入口，不重复测速，也不再允许 S1、S4、S5 进入这些组。仅通过 provider 动态加载的节点不能在扩展脚本内重命名；保留原名。脚本移除旧全局 TARS 扩展写入、且新版不使用的三个 `tars-*` 规则集，其余 DNS 和节点连接参数保留。检查 DNS 或下载代理是否引用其他旧组名，存在时需先适配。没有脚本入口的旧版请勿将 JS 当 YAML 导入。
2. iPhone 将 US.conf 存到文件 App，通过分享菜单用 Shadowrocket 打开，或从配置页导入本地文件并选用。保留原节点订阅，全局路由选配置。检查远程 China.list（RULE-SET）和 China_Domain.list（DOMAIN-SET）均能加载，失败时先用现有代理更新。DNS 沿用系统，未启用解密。两端均不保证 DNS 查询经过代理。
3. 两端 US 手动选定同一个节点，AI 选 US。Auto 每 600 秒测试延迟，Backup 按可用性顺序切换，只有一个节点时没有冗余。探测地址可达不代表具体服务可用。
4. Dev、Media、GoogleUS、Social、Steam 默认 Auto。Apple、Microsoft 默认直连，海外访问异常可改 US。Steam 下载域名优先直连。Ads 默认拒绝少量广告和统计域名，误拦改 DIRECT。Other 默认 Backup。局域网及国内规则优先于最终兜底。两端国内数据库不同，未列出的服务可能命中不同出口。
5. 验收时检查连接日志，chatgpt.com 应命中 AI，github.com 命中 Dev，nau.edu.cn 直连。异常时 Windows 恢复旧脚本并重载，手机切回原配置。

## 更新与公开仓库

Windows 请求内核每 24 小时更新地理数据，实际依赖内核和下载连通性。手机按 [blackmatrix7 上游说明](https://github.com/blackmatrix7/ios_rule_script/tree/master/rule/Shadowrocket/China) 同时引用 China.list 与 China_Domain.list：前者包含关键词、IP 和 User-Agent 等规则，后者包含完整域名集合。两者都在显式服务规则之后、GEOIP 和 FINAL 之前，更新频率由客户端控制。自定义列表随本项目版本更新。

仓库已创建。修改 build.py 中的 groups 或 choices 后执行 python build.py 和 node test.cjs，再提交上述文件。两端重新导入生成的文件。公开仓库不会自动下发配置。请重新导入更新后的脚本或配置文件；不要提交真实节点、订阅地址、令牌或账户信息。测试只校验脚本和规则样例，不运行代理内核。

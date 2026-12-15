// ==UserScript==
// @name         Poke'Catch 队伍优化器（汉化版）
// @name:en         Poke'Catch Team Optimizer (Chinese Edition)
// @namespace    pokecatch-helper-dexter
// @version      1.20.8-zh.1
// @description  汉化版：读取当前章节事件，从电脑中组建 6 只最优队伍（进攻预设），优化神兽、精英、地下与团体战队伍，准备分段模板队伍，并在进度界面提供仪表盘。界面与宝可梦/招式/道具名称均为中文，功能与原版一致。
// @description:en  Simplified-Chinese edition of Poke'Catch Team Optimizer: builds the best 6-Pokémon team for each chapter, optimises legendary / elite / underground / raid teams, simulates win rates with a reproducible battle sequence, and adds dashboard, expedition, Mega Stone, trading and berry cards. The interface is Chinese only, but the script is plain unminified JavaScript with a built-in self-test, so you can download it and have an AI adapt the wording to your own language.
// @author       GrumpyOwl（汉化：mblicx)
// @license      MIT
// @match        https://pokecatch-online.netlify.app/*
// @match        https://pokecatch-online.pages.dev/*
// @match        https://pokecatch-online.app/*
// 自动更新与下载均使用 GitHub main 分支中的汉化版脚本。
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      pokemondb.net
// @connect      pokeapi.co
// @connect      pokecatch-online.pages.dev
// @run-at       document-idle
// @downloadURL https://raw.githubusercontent.com/jasmineamber/tampermonkey/main/PokeCatch-%E9%98%9F%E4%BC%8D%E4%BC%98%E5%8C%96%E5%99%A8-%E6%B1%89%E5%8C%96%E7%89%88.user.js
// @updateURL https://raw.githubusercontent.com/jasmineamber/tampermonkey/main/PokeCatch-%E9%98%9F%E4%BC%8D%E4%BC%98%E5%8C%96%E5%99%A8-%E6%B1%89%E5%8C%96%E7%89%88.user.js
// ==/UserScript==

// ====ZH-MAINTENANCE-BEGIN====
// 本块供 AI 助手在「只拿到本汉化脚本」时，自行理解、维护与升级本脚本。请勿删除。
//
// [来源与现状]
//   本脚本原是 GitHub smuglilgoat/pokecatch-helper 的 pokecatch-team-optimizer.user.js 的汉化版；上游仓库已下架（2026-12-07 验证 404），
//   「汉化补丁加载器」方案因此退役，今后只维护/交付本独立汉化版。VERSION = 1.20.8（功能版本，自 1.19.1 起自行演进，不对应上游），
//   ZH_REV = 1.20.8-zh.1（@version，文案修订递增 zh.N）。唯一基线 = 上一版汉化文件本身，升级时 diff 两版即可看清全部改动。
//   各版本改动的对外说明见交付根《更新日志.md》（面向玩家）；本块只保留仍然有效的契约与规则，不累积版本历史。
//
// [元数据与交付]
//   @name 固定 Poke'Catch 队伍优化器（汉化版），不内嵌版本号（名称稳定才能让安装页一路覆盖更新）；版本只看 @version = <功能版本>-zh.N。
//   @namespace pokecatch-helper-dexter；@author GrumpyOwl（汉化：mblicx)；@license MIT；@description 保持现有文案；
//   另配两行英文元数据供英文展示页使用：@name:en 与中文 @name 严格对应（同一名称的英文写法，不带版本号）；
//     @description:en 不必逐句对译中文行，贴合脚本实际能力即可（含「界面只有中文」与「脚本未混淆、可下载后自行让 AI 协助本地化」两条），
//     单行不换行、不带版本号；两行由本工具 replace 或 insert 自动同步，改文案只需改本文件里的 EN_NAME / EN_DESC。
//   @updateURL/@downloadURL 均指向 GitHub main 分支中的本汉化脚本。重嵌工具自动同步 @name/@version/namespace/author/license 与内部 VERSION。
//   注意 Tampermonkey 的 GM 存储按 namespace+name 作用域：改名或改 namespace 会让玩家已有选项回默认，属一次性影响，需对外提示。
//   交付形态：只交付 .user.js 本体；对外文档（上架说明、更新日志）一律玩家视角，不写内部标识与验证过程。
//
// [游戏与兼容性契约（升级/排障时先核对这些）]
//   游戏: https://pokecatch-online.app/#（备用域名 pokecatch-online.netlify.app / .pages.dev）
//   bundle 定位: 游戏页 document.scripts 里匹配 /bundle/app.<hash>.js（bundleUrl() 用同一条正则；v0.6 约 4.1 MB），
//     语言包是 /bundle/lang-zh-Hans.<hash>.js 与 lang-en.<hash>.js，挂两组不同全局：window.I18N=界面串（地点/形态/徽章/章节名），
//     window.I18N_DATA=图鉴串（只有 pokemon/moves/items）。取数只能是静态逆向：游戏的 FORMS/LegendZones/shiny* 等是模块私有
//     （unsafeWindow 拿不到，2026-12-08 在主世界枚举 window 复核过）；游戏每次大版本可再确认一次这个结论。
//   当前基线: 游戏 v0.6.2 / v0.6.21 / v0.6.22 / v0.6.221，bundle app.327fba13ff.js（同版本号重建只换包名，数据面与 app.b19192aaa5.js / app.457e979a36.js 一致），解析缓存键 bundle:v33。
//     游戏换包名而解析面没变时**不要抬缓存键**：缓存按 bundleUrl 分桶，玩家首次运行自然重解析一次。
//     解析结果按 bundle:<键>:<bundleUrl> 存 GM 缓存；每次改动 parseBundle 的取数形状必须把键递增一号，
//     否则玩家命中旧缓存、新字段永远为空（dataLooksValid 只兜 species/moves/chapters，管不到可选表）。
//     bundle 里的最小化名每次构建都可能变（ELITE_CHROMA 曾 Ca → $a）：任何名字进 RegExp 前必须走 rxId() 转义。
//     parseBundle/parseLegends 的回传形状或解析结果一变就要抬缓存 N（缓存按 bundleUrl 分桶，不抬键要等游戏换包才自愈）；
//     修过解析逻辑后，先删 localStorage 里自己的 pcopt:bundle:vNN:<url> 再重载——命中旧解析会让修复"看起来没生效"。
//   1) 拖拽落点: 游戏判定为 #team-mini.classList.contains("show") ? #team-mini : #team-slots，teamContainer() 同口径；
//     applyTeam 每槽拖完 readSave() 回读校验并重试 2 次，槽位不可见先 scrollTo(0,0)。游戏再改拖拽机制时审
//     pointerdown/pointermove/pointerup（搜 team-mini / pointerup / slotRects）。
//   2) 读游戏 DOM 的匹配必须多语言安全（官方简中包会改写文案）: 导航容器是 .side-nav（data-screen 不变）；
//     "vs/contre/对"、Élite/精英、Équipe/队伍、Souterrain/地下通道、Arènes/道馆、Ligue/联盟、Optimiser/一键优化 等一律走
//     多语言正则常量（如 PICKER_VS_RE），gotoTeamScreen / 地图打开 / raidBoss / pickerContext / eliteTier / undergroundContext 已兼容三语。
//   3) 与游戏交互的既有契约: 存档只经 readSave() 读 gachamon-save-v1；PC 搜索 = #pc-search 填 species id + input 事件；
//     拖拽 = pointerdown 于单元格 → pointermove 两段 → pointerup 于 body（PointerEvent 带 mouse/按钮态）。改动前先在游戏页实测。
//   4) PC 筛选: 除搜索框外还有类型/地区/稀有度/闪光/收藏/进化/排名，生效项渲染成 #pc-active 里可点的药丸
//     （data-clear="type:X"/"shiny"/"fav"…，>1 个时另有 "all"）。筛选生效时按图鉴号也搜不到目标，所以 applyTeam 进入
//     队伍/电脑屏后先 clearPcFilters()（优先点 all，否则逐个点并每轮重查）再 clearPcSearch()，然后才放精灵。
//   5) 形态/区域/徽章名汉化: 形态后缀唯一口径 zhFormOf(本体中文名, 形态FR键) —— a. FORM_AFFIX 前缀式（Méga/Mega→超级X、
//     Primo→原始、Troizépi→刺刺耳皮丘）；b. 语言包已给全名时直接用，绝不再重复本体名（Kyurem Noir→暗黑酋雷姆）；
//     c. 其余用「本体·形态」后缀式。区域走 zhZoneName、徽章走 zhBadgeName（"Badge <FR>" 键，冠军/传说类退回裸键）。
//     硬规则: FORM_TYPE 这类"属性即形态"的键必须返回 ZH_TYPES 官方属性名（语言包对这些键有徽章色撞名，不可采用）；
//     真形态键（Forme Tonte/Cape Sable/Module Aqua…）用官方包值（切割形态/砂土蓑衣/水流卡带）。
//     新增显示点必须复用这三个函数，不得直接 englishText、裸 ZH_FORM[...] 或自拼分隔符。
//     ZH_ZONE/ZH_FORM/ZH_CHAPTER 由 upg/build-zh-v06.js 从 bundle × 语言包全量重建（地点名取 chapters[].name + steps[].name +
//     传说区 ",zone:"；形态名取 bundle 全部 form:"…" 值），再由 apply-zh-v06.js 以「只补缺失键、不覆盖手工键」的方式并入本文件。
//     注意: 本块里的内嵌工具副本每行以 "//| " 前缀编码，任何按锚点回写表格的脚本都必须跳过这些注释行，否则会把整表写进注释。
//   6) v0.6 数据结构: 6 地区（卡洛斯图鉴 650–721）、102 章（卡洛斯 18）、879 species、158 forms（其中 50 个 Mega）；
//     Mega id = 7 + baseId + variant(1|2)，卡洛斯普通形态仍是 base*100+variant；Mega 行没有图鉴名，显示名必须合成。
//     FORMS 锚点 `=[{id:N,base:`；parseBundle 把 KALOS 的 megas/forms 行并入 species（带 baseId/tag）；REGIONS 里 dex 为空的
//     占位条目跳过（否则地区数虚增）。神兽三表 zones(64，含 8 游走)/megas(8 团体战)/roam。闪光加成按该地区闪光图鉴阶梯
//     cfg.SHINY_DEX={ON,MAX:0.2,STEPS:10} 给（野生/首领仍用固定 SHINY_STAT_BONUS），唯一口径 shinyBonusOf(data,save,mon)。
//     cfg 白名单需含 SHINY_DEX/HORDE/XP_LOW/GYM_TRAINERS/LEAGUE_TRAINERS/MEGA_CHAPTER/MEGA_RAID/WILD_EVOLVED_LEVELS/
//     BOSS_POWER/PACE/STATUS_RESIST/CELLS/SAFARI_DAYS；MEGA_GEMS 42 行 {key,mega}；BADGE_IMG_KALOS 是 CONFIG 内的对象键。
//     树果口径: 效果读 cfg.BUFF_BERRIES（family/mult/rank/only/tier，berryGain 按 family 出中文，BUFF_MIN/BUFF_STACK 同读）；
//     获取渠道 = TOWN_EVENT.itemWeights（Mt() 用 BERRY_BADGES 的徽章数封顶，另加雾莲果需游走、榴石果需群战地区）+ TOWER.SHOP +
//     UNDERGROUND.LOOT.ITEMS 的分层权重；普通蔓莓果已从三张表消失，刷果指引只能给金色蔓莓果。
//     细胞口径: cfg.CELLS={item,rate,need,region,owns}，只在该地区普通野生对战胜利后掷一次 rate（传奇区域/游走/活动·爬塔·精英战不掷），
//     owns 两只要求「当前持有」（ownsSpecies，放生或挂交换即失效），计数走 keyHeld = 背包 + link.stash.items；集齐才开基格尔德。
//     神兽 cond 的 kind 全集 = all/league/item/items/owns/elite/types/dex/stat；eliteNeeds 逐 kind 出中文，
//     items 带数量（need 枚 X）、stat 读 field/need，新增 kind 时该行的需求会静默缺失，改动后核对基格尔德与伊裴尔塔尔两行。
//     v0.6.221 起游戏的条件进度与「缺宠」气泡改用 dexAny(id)（同种任意形态登记即算），只活在那两处 UI；脚本的 cond 行不出进度，无需镜像。
//     等级上限口径: 游戏 capFor(mon) = 链接态按 mon 所在区域 regionCap(adv, 区域)、否则全局 levelCap(adv)，两者都取「该区域第一个未过关门禁的
//     capOf」；已通关区域由 LEAGUE_DONE_CAP 兜到 100，所以回老区域模拟不该被新区拖死（chapterInfo().cap 走 capForRegion，勿改回全局）。
//     门禁判定 nextGymOf 另吃区域的 everyCap（卡洛斯每章都关门禁，不只发徽章那几章），故 REGIONS 必须带 everyCap/open/aside。
//     游戏的 region.open 只在 depart/enterRegion 会话内点亮、不写存档（重载后除关都全 false），脚本按 travel.to 取持久口径，非链接态偏严格。
//     交换口径: 旋钮全在 CONFIG.ONLINE_TRADE{HOURS,FEE,SHINY_FEE,POST_COOLDOWN_MS,QUEST,NO_SHINY,QUEST_SHINY,SHINY_BASE}，
//     cfg 白名单另出 TRADE_TIERS（=CONFIG.TIERS 前三档 key）与 LINK_CABLE_PRICE（=CONFIG.SHOP 里 link-cable 的 price）。
//     交易费 = FEE[min(2,tradeTier)]×地区 economy×(异色?SHINY_FEE:1)，六地区 economy 恒 1 故脚本不乘；发布只收一半，撤单/过期退款，
//     成交后收到的精灵保留给出那只的等级并当场吃 link-cable 分支（连接进化也能挂单触发，或花商店价买线缆直接用）。
//     挂单/接收/冷却读 save.tradeOut{id,mon,want,slot,reg,paid,expires}、save.tradeIn、save.tradePostAt（want=0 = 同档任意缺失异色）；
//     每日异色配额是服务器数（按 min(2,tradeTier) 分桶），本地推算不出来，卡片只说分档、不猜次数。
//     能否挂出走 tradeBlockReason：unique/传说/幻之/Mega/NO_SHINY 异色/任务种（QUEST_SHINY 下要先完成 adv.gifts，任务键由 HABITATS 的
//     quest: 子表反查 = questKeyOf）/地区未收录/不在手上/收藏中/队伍只剩一只；游戏另有一条「路上最后一个能动的」属战斗态，不建模。
//     市场 CONFIG.MARKET 尚未开放（tab 隐藏），但 save.mktOut 行已存在，awayUids 必须继续吃 mktOut.map(g=>g.mon)；
//     城镇 NPC 交换 STORY.TOWN_TRADES（17 对，收到即免费连接进化）与异色配额外的规则都还没进脚本，游戏开放时再补。
//     远征口径: 唯一入口是 save.under{day,sent,used,slots,next,miles,best,extra}，日切按巴黎日历键惰性归零 sent/used
//     （underDay 是唯一口径，undergroundBlocked 同用它；best/slots/next/miles 跨日保留）。配额 = PER_DAY + Σ PER_BOUGHT[<extra]，
//     槽位 = SLOTS + extra，下一档价 SLOT_BUY[extra]（扣 event-shard）；可派起始深度 = [1, ...START_FLOORS 里 best 已达到的]。
//     层→敌人走 fe()/ce()/ne()：Lv 30 起每层 +0.7、第 101 层封顶，第 100 层起进称号阶梯（每 50 层一档、RANK_STAT^rank 与 statsOf 同源），
//     第 350 层后再叠每层 AFTER；每 GUARD_EVERY 层一名守卫（全属性 ×GUARD_MULT）。单层时间 =（WALL_FROM[起始层] 否则 WALL_MS）
//     × WALL_SLOW[上一层存活人数] + FLOOR_EXTRA。进度只按 res.at 与存档时钟数（underProgress），不重跑战斗：res 里已有本场总层数、
//     逐层掉落与结束时间；未推进的层按 LOOT.BANDS 用 FIGHT/GUARD_SHARDS × (START_BONUS[起始层]×LOOT_MULT) 估保底（slot.lm 只在仍等于
//     当前 LOOT_MULT 时计入；Ea() 结算侧同样只认 ga(x,mult)=[floor,ceil] 这一对，卡片因此把金额写成「起」、碎片写成区间）。
//     六个坑道名不在语言包里，走 ZH_UG_THEME + zhUgTheme，属性副标题走 zhTypes。
//     学习表口径: buildLearnAll 复刻游戏自己的构建器（家族链接 → 按 FORMS.base 归根 → 从本体起向上并祖先招式 →
//     同属性冗余剔除 → 档位重排）。三张例外表（受保护招式 / 借父级成品表收尾的物种 / 合并前放弃的自有招式）由 parseBundle
//     按数据形状读出 data.learnExceptions，读不到才落回脚本默认表；构建顺序一动全库档位都漂移，改完看 selftest 的
//     bundle exposes the learnset exception tables、Mega learnsets merge the whole ancestor line、
//     Gallade gives up three own moves and takes Kirlia's finished list 三条是否仍绿。
//     Mega 石来源六渠道全按内容锚点解析（parseMegaStones/parseMegaRaids，都是 optional 表）：野生 `[{gem:"venusaurite"`、
//     定点 `[{gem:"gengarite"`、章节首领 `=[{key:"…",mega:N,reg:"…",chapter:"`、里程碑 `={N:"gardevoirite"` 与
//     `={key:"metagrossite"`（其后紧跟袋兽/差不多娃娃/孵化数三个 id）与 `="alakazite"`（游戏城推币机，其后是 3300 球保底）、
//     传说 `={71501:"mewtwonite-x"`、晶洞走 cfg.UNDERGROUND.MEGA_STONES。闪光率/定点率与间隔从锚点前的同一段窗口读，
//     取不到落回默认值；游戏换最小化名不影响，改数据形状时 selftest 的 every Mega stone … has at least one source channel 会点名缺的 key。
//     首领表保留 power/hp/gem/shiny/trainer 五个可选字段，缺项按 cfg.MEGA_CHAPTER={GEM:.03,SHINY:.1,POWER:.6,HP:4,EVENT:.075} 补；
//     战斗侧是 power×光环² / hp×光环，shiny:true 的行是闪光专属首领（拿到闪光石后不再刷）。
//     首领开战形状 = 传说区域那一套（MegaChapters.foe → row.mega @ Roaming.level()，knobs → row.power/hp ?? MEGA_CHAPTER），
//     所以胜负直接复用 legendBoss/legendPrep/legendFightOnce（megaRaidZone 造 zone，参战名单走 adventureTeam(save)；
//     游戏用的是 activeTeam = save.road，空了才回退 save.team、链接局再退 link.stash.team——road 与 team 可以不同，别拿 team 当参战队；
//     megaRaidTeam 取名单里这些怪的原等级与剩余 HP，靠 projectCandidates 的 only/realLevel/linkStash 三个新选项）。
//     roamLevel(save,data) 是 Roaming.level() 的唯一口径，游走神兽与 Mega 首领共用。
//     战斗节点是 kind:"wild"，但游戏的首领反击/暴走硬编码 ENEMY_DAMAGE.static(=1)，
//     所以 zone.dmgMult 只乘普攻那一项。Mega 内容是否开放 = REGIONS.kalos 存在且 !wip（现网恒真），真正的门是通关卡洛斯。
//     卡片首领行的「当前队伍胜率」来自 megaThreats：按 队伍指纹+游走等级+首领表旋钮+光环相关 cfg 记忆，
//     指纹不变不重算；它不算捕获（赢了掉石、不是收服），所以不走 legendOdds。
//     天气名是数据不是文案：CONFIG.WEATHER.TYPES 恰好十键（rain/storm/sun/sand/snow/ash/fog/blizzard/breeze/gale），
//     ZH_COND 必须全覆盖，否则首领/野生行会漏出英文键；selftest 用表里的 when 值逐条校验，新增显示天气时走 zhCond/gemCond。
//   7) 热路径: readSave() 按原始串记忆，但每次都付 getItem+JSON.parse；模拟/评分循环必须包 withPinnedSave(save, fn)
//     （存档来自 saveForSim()），块外行为不变。新增蒙特卡洛或候选评分入口时同样包一层，避免上千次重复解析。
//   8) 战斗模拟镜像游戏的哪些量（改任何一条都要同步 selftest）:
//     · 野生等级: 进化形按 stageDepth(data,id) × cfg.WILD_EVOLVED_LEVELS 抬高（婴儿链停止），钳 cfg.MAX_LEVEL，之后再过
//       regionCap() 地区上限（豁免 event/zone 节点与 mythical）。道馆/训练家不吃形态上浮。rollBattleFoes 与
//       enemiesFromChapter 路线预览同口径。
//     · 精英: hp = ELITE.BASE.hp × ELITE_ADJ[id][tier-1][0] ×（✦ 再乘 ELITE_CHROMA[id][0]）× ELITE.HP[tier]，power 同理；
//       CONFIG.ELITE.HP/POWER 五档恒 1，曲线在 ELITE_ADJ（69 id）/ELITE_CHROMA（56 id），查不到即 [1,1] 并 warn，不静默算歪；
//       ✦ 是第 6 档（取 ELITE_ADJ 第 5 行再乘 CHROMA，抗性沿用 ELITE.RESIST[5]）。行级 hp/power 从此只给团体战/事件节点。
//     · 群战: hordeOpen = 该地区在 travel.to 且 adv.unlocked ≥ 该地区第一章；掷中 = HORDE.ONLY 名单必中，否则「还能进化」
//       (canEvolveMore) 且 rand < CHANCE × buffMult("horde")；5 只同种，等级 max(2, 遭遇等级 − rand(LEVELS))，hpMult = HORDE.HP，
//       命中我方存活未眠/冻的精灵后按 HORDE.RIPOSTE 反击一次。神兽/游走/异象/特殊/事件/道路/塔节点不群战。
//     · 席位与敌方血量: foeSlots static → TEAM_SIZE（静态站/首领站我方全员上场），gym.double 固定 2v2，其余 1v1；
//       合众按 TRIPLE.REGIONS × CHANCE 掷三连，塔战（region=null）永不三连；我方满员时每只敌方额外吃
//       1 + ENEMY_HP_PER_ALLY × (TEAM_SIZE−1)（6 队≈4.5×），再乘 (hpPower ?? power ?? 1)；zone/elite 静态由神兽/精英模拟
//       单独定价，故 fixed 分支这两路取 1；gym 保留计划里的 GYM_HP_MULT 行（馆主 slots < TEAM_SIZE，不再叠乘）。
//       道馆小兵伤害与血量都 ×GYM_TRAINERS.damage(.8) 且不带 TRAINER_LEVEL_BONUS；hpPower 只影响血量，绝不进伤害。
//       解析评分（chapterEnemies / enemiesFromNodes）走 qa/ys 的同一条口径：剧情 static 带 power 与整队血量跨度，
//       训练家节点带自己的 power（小兵即 GYM_TRAINERS.damage）；KIND_WEIGHT 补 static 与 gym 同级，剧情 blocker
//       条目权重 3、chapterBoss 4，而 raid/zone/elite/legend 静态由各自卡片定价（条目权重 1、乘子不动）。
//       回退路径 enemiesFromChapter 同一条款：章节数据里的 kind:'static' 步骤也出一条，等级走 storyStaticLevel，
//       即游戏的 staticLevel——步骤自带 level 用 levelAt，否则取它前面最后一条道路的带上限 +2 并钳 ace，两者皆无退 ace / Lv.50。
//       已知边界（未做，属徽标语义待定）: 解析评分只衡量我方能站几轮，不把敌方的 4.5××power 血量计入破墙速度。
//     · 僵持（calm > STALL_ROUNDS 或 turn > MAX_ROUNDS）: 精英战永不因僵持判胜；否则血量占比高的一方胜——我方占优就把
//       仍站着的敌方全部放倒并按击倒给经验；再否则 wild/static 且非 raid、非 chapterBoss 记「逃跑但节点推进」，
//       trainer 记逃跑，只有 gym 与 raid 按 ir("stall") 真失败。chapterBoss 由 chapterPlan 透传 → spec（已知位点:
//       超级大嘴娃 73031、超级班基拉斯 72481；训练家型剧情首领走 trainer 分支只记逃跑）。
//       已知保守近似（保留）: 判胜时清空全部敌方而游戏只清 active 三席；占优判据用同一 HP 占比近似。
//     · 经验: xpLowFactor 按 XP_LOW{BELOW,MAX} 放大低等级野生；event/tower/elite 节点不给经验（plan 透传 → spec.xp）；
//       僵持胜利按每个仍存活的敌人各给一次；xpForNext 在 Math.floor 内乘 UNDERGROUND.RANK_XP^min(RANK_MAX,rank)
//       （与糖果路径同口径，✦ 越高越费经验）；升级按游戏只补整级 HP 增量，残血不回满。
//     · 异常状态: statusResistOf = max(FLOOR, STEP^mon.sr) × ELITE.RESIST[tier]，仅 STATUS_RESIST.ON 生效；
//       simInflict 成功即 countStatusing++，sr 每场战斗开头清零。
//     · 天气与夜晚: 每个模拟步带 conds={night,weather,indoor}，伤害乘子 = node.weatherDamage[type] ??
//       WEATHER.TYPES[w].damage[type] ?? 1，夜里再乘 NIGHT_DAMAGE[type]；WEATHER.encounterMult 按精灵属性连乘影响出现率。
//     · 遭遇池: spawnRows(bundle 的 ce+C) → conditionalWild(ae) → spawnPool 按 id 合并，与游戏同序（先天气乘子再条件规则）。
//       规则匹配 area/place 优先（查 node.areas / node.name），indoorNode 为真直接跳过 bg 规则；命中 when（时段 + 当前天气）
//       才 drop × .2；add 行权重 = 初始总权 × share ×（未命中时 OFF=0 → 被后续过滤丢掉）；evolve 规则升到 (min+max)/2
//       等级的形态（topStageAt 近似）；新行须 ≤ 地区图鉴上限、非传说、非宝宝且在该章历史池 k(ch)=poolHistory 内（带 only 除外）。
//       等级带: 节点自带 lv 时整表用它，否则 row.min/max 过 levelAt(data,ch,lv)（=STORY.levelAt，按地区 offset 平移后钳 MAX_LEVEL）。
//       conditionalWild 不接 at，时段跟随真实时钟——自检用例必须显式钉住时段。
//     · Mega: save.mega = {g:{宝石key:[ready,used]},s:{},wait:{}}，只有 ready>0 算数；megaTargets = 本体对应的已备妥宝石且
//       目标 Mega 未拥有，闪光石（s 组）与非闪光 mon 互斥；rank>0 也能 Mega 且继承原排名；evolvedBranches 只在 save.mega
//       命中时追加（等级/糖果永远升不出 Mega）。光环 aura 按队伍规模：mean(shiny?1:max(1,level/MAX×1.15^min(RANK_MAX,rank)))^AURA，
//       首领 hp×aura、power×aura²。同一时刻只有 1 只处于超级进化。
//     · 稀有度: dex-only 形态跟本体价 → unique=4 → legendary/mythical=3；Mega 只有本体是神兽/幻兽（或本体已不在图鉴）才是 5，
//       否则 max(该 Mega 自身种族值档(≥600→2/否则→1), min(3, 本体档))，并把本体顶到同一地板；其余按「本族最大遭遇占比
//       (≥15→0/≥5→1/否则2)」+「BST 档 max(BST, 糖果家族最大 BST−100)(≥500→2/≥400→1)」合成，captureRate 只在宝宝链/无占比数据时起作用。
//       a.SPECIALS 两行（90025/90225）由游戏 boot 追加、静态 DEX 解析里没有，故 unique 档实际不可达（自检用临时注入行验规则本身）。
//     · 可复现随机: simRnd + mulberry32，每局种子 = simPlanSeed(plan)（FNV-1a 只哈希章节结构：节点序号/类型/等级带/池与权重/
//       固定队/道馆/精英/双打…，既不含队伍也不含等级上限）⊕ 局号，结束在 finally 复原；战斗判定（暴击/浮动/命中/状态/
//       睡眠/同速先手/目标抖动）继续吃这条流。结构层抽取走低差异序列 q()（黄金比例 0.618…），覆盖 rollPool 物种、rollStage
//       进化段、群战概率与等级下探、夜晚入睡、训练家人数、TRAINER_LEVEL_BONUS、TRAINER_EVOLVED_CHANCE、DOUBLE/TRIPLE 触发；
//       野生等级带刻意保留骰子流（它随我方王牌变化，均摊会失真）。同一队伍两次结果必须逐位一致。
//       simulateChapter 不可拆批：simSeedRun 把局数写进 q 的分母（simQ.n），拆成小批会改变抽取位置。
//     · 满级口径与稳过线: simulateChapterAtCap 克隆候选、把 mon.level 抬到 cap、xp 归 0，同 plan 同 runs 再跑一次；只对冠军
//       调用（局数 = max(冠军口径局数, CAP_SIM_RUNS=60)），不进搜索循环；队伍本就都在上限时 full=null。findSafeLevel /
//       findSafeLevelAsync 在 [1,cap] 对「全队同等级」二分到一把过率 ≥ SAFE_RATE(0.875) 的最低等级，只在满级口径已达阈值时
//       探测（≤7 次 simulateChapter），过不去的墙返回 null；异步版与同步版探测顺序/种子/局数完全一致，只在两次探测之间
//       await sleep(0)（同解，由自检断言）。
//     · 逐场数据: runChapter 每场 push {i,won} 成 trace，simulateChapter 由它得 perBattle（到达数/取胜数/条件胜率/平均几次才过）、
//       segments（按宝可梦中心用 segmentPlans 切段，段过率 = 该段全赢占比，被跳过的节点不算失败）、avgBattles、
//       attempts = 1/一把过率、expBattles = avgBattles/一把过率（0 胜为 null）、levels（开局等级数组，供面板自报口径）。
//     · 展示口径: 两个模拟入口共用同一套渲染（结果两行 + 章节瓶颈 + 攻击/防御徽标），不另起口径、不新增区块；重活按阶段
//       await sleep(0) 让出并把标签写进 state.progress（updateProgress 就地更新 #pcopt-simbar），startRun 后先让出一帧，
//       busy 文案统一「计算中…」。候选排序统一走 rankCandidates（同分依次比当前等级、上限投影 HP），
//       搜索最终排序与 pickVsFoes 的前 60 强池共用它。
//       条件类文案里的宝可梦引用统一走 monRef（输出「#645 雷电云」= 编号 + pokeName，查不到名字时退回纯编号），
//       不要再写裸编号；pokeName 只给名字，用在以该宝可梦为主语的标题行（如捕捉器/刷取卡片的行首）。
//       可折叠卡片一律 <details class="pcopt-det" data-det="键">：mountBlock 在签名变化重写 innerHTML 前会把
//       展开态记进 state.detOpen 并重放（远征/糖果等倒计时每 10s 就改签名），新增卡片只要带上 data-det 就自动保住，
//       不要另加 toggle 监听（addEventListener 计数是检测面基线的一部分）。展开态只在本页会话内有效，不入存档。
//   9) 培育屋: 容器与行结构是 #screen-pension + .pen-res[data-uid]（.pen-row.pen-xp 在上、蛋行在下）；剩余时间只在蛋行 title
//     里，脚本用 layingLeft(pension) = eggGoal − egg − (now − tick)（eggGoal 由游戏在「有百变怪+另一只」时写入，EGG_MIN×6e4）
//     算出，作为 <b class="xp-tag pcopt-lay"> 插到百分比左侧。自嵌标签复用了游戏的 .xp-tag，选行必须写
//     .xp-tag:not(.pcopt-lay)，否则会把自己插过的行判成家族行形成 30Hz 频闪（自检有断言）。≤640px 时游戏隐藏整行，勿改。
//   10) 循环执行器: RoamerHunt / ZoneLooper / PokemonHunter 共用 LoopRunner 基类（claimLoops / otherLoops / ownedLoops /
//     drainOwned / warnLoopStuck / runGuarded 只在基类各一份），子类构造函数必须以 super() 开头（漏掉则「启动」按钮一按就抛）。
//     HUNT_LOOPS 只记录脚本自己开启的章节循环，存档 adv.loops 才是真相：claimLoops 忘掉存档里已掉的其它章节但保留本轮目标章节。
//   11) 糖果方案: planCandies → solveCandies 同步跑在 UI 线程（没有独立 busy 态，算多久页面就冻多久）。
//     CANDY_ENUM_MAX=120000 是决定方案的主预算（按节点数而非时间，保证同背包同等级每次结果一致；热身后约 160 ms），
//     CANDY_PLAN_MS=2000 只是慢设备兜底（只读 performance.now，绝不碰/不改游戏计时器）——曾因冷 JIT 约 4 倍慢而被钟先切断，
//     导致同输入两次给出不同方案。超预算时返回带 partial 的候选，由 planCandies 与 greedyPlan 按同一目标函数择优；
//     sol===false 表示穷举后确实不够，sol===null 表示什么都没搜到 → 纯贪心。
//     state.candyMode（store 键，默认 waste，非法值回落默认）两档只换 solveCandies 的比较键：
//     waste = 浪费XP→稀有度代价→点击数，clicks = 点击数→稀有度代价→浪费XP；搜索树、预算、背包合法性、上限判定都不变。
//     切到 clicks 时三处必须一起放开：leaf() 允许零浪费节点进 waste 桶、末尾跨桶比较、planCandies 的超预算候选 vs 贪心。
//     UI 为糖果行标题右侧的分段按钮（省浪费 / 省点击），state.busy（正在逐颗投喂）时拒绝切换。
//   12) 朋友狩猎每日属性: cfg.SAFARI_DAYS = {zone:"Safari des Amis",types:[18 个]}，日序 = 巴黎日历日
//     （Intl en-CA + Europe/Paris，Date.UTC(y,m−1,d)/864e5），属性 = 日序 % 18，跨日在巴黎午夜而不是 UTC。
//     脚本在 spawnPool 出池后按当日属性删 id（权重不动），specialSpawns 先过同过滤再取表。
//     该条目除 base/day/night/rain/sun/storm 六个常规子表外，还有按任务解锁的 quest: 子表（现网 3 条：
//     quest:axew-nest={610,611}、quest:egg:636={636}、quest:spiritomb={442}），走既有 quest: 解析与 questKeyOf 反查，无需另建口径。
//     已知口径差（并表口径的既有偏差，非日切引入）: 游戏只在 HABITATS 命中且加权非空时才用它、区域重表是空表兜底，
//     脚本把 HABITATS 与各 xy:* 区域表取并集，故个别日子脚本会多列 1 种（例：钥圈儿 #707 只在"钢"区域表里，约占当日权重 8%）。
//     彻底对齐要改所有区域的取表优先级，风险面大；Ua() 在日切之后追加的 DAILY_SPOTS/ZONE_EXTRAS（不过属性过滤）同样未接，属已知缺口。
//   13) 候选闸门三态（projectCandidates 的优先级）: anyRegion（跳过区域限制，神兽/精英等按区域整体评估的入口）>
//     region（"与该活动地区在连接同一侧"：地下通道 = sinnoh，Mega = 该道馆所属地区）> 主线 canJoinTeam。
//     canUseForRegion(save,mon,regionKey) 镜像游戏的 can(mon,'region',X)，与玩家站在哪一侧无关；regAlias() 只镜像官方地区别名，
//     缺 reg 视作 kanto。地下通道另有两条锁一并镜像（undergroundBlocked）: 糖果工厂 run 里的 src（恒排除，无日切）与
//     当日 under.used（巴黎日切换时清空，过期值不该拦今天的候选；used:0 是"未派"不算）；第三条「Éq. n」即 under.slots 成员，
//     已由 awayUids 覆盖。link.stash 只把队伍名单搬进仓库（精灵仍在 mons），所以只该挡主线、不挡另一侧的活动。
//     选宠界面另有一条显示契约（bundle @2848500）: 游戏的团队编辑器把不可参加的精灵留在列表末尾，靠 evt-lock 置灰、
//     lockToast 说明原因，所以插件的评分覆盖网格用 undergroundLock/undergroundLockedRows 复原同样的三条（糖厂 > 队 n > ⏱ 到日切），
//     正在编辑的那号远征不进 Nt、不判锁；跨侧精灵是 allow() 直接不列（不是灰格），培育屋/挂单/交换的不在 allMons()、也不进灰格；
//     灰格一律排到评分行之后、按种类去重取最强一只，并把 tag 并入重绘指纹；点击灰格只说明原因（showPickHint），不新增监听与计时器。
//     置灰样式必须自己镜像一份：游戏的规则写成 #evt-pc .pc-cell.evt-lock:after（id 作用域），覆盖网格 #pcopt-pc 是 #evt-pc 的**兄弟节点**
//     （grid.insertAdjacentElement('afterend', ov)），选择器不跨过去；所以 CSS 里同一条 :after 蒙版要以 #pcopt-pc 作用域重写，勿改成别的类名。
//     面板脚注显示当前连接状态。megaTargets 逐颗宝石按该 Mega 道馆的 region 走同一规则。
//   14) 基础队伍模板: templateCandidates 绕过地区/图鉴/在外筛选，直接把下拉选中那号模板里的怪组成候选（形状与搜索用的一致），
//     不能上场的成员逐个点名原因（空位（已放生）/ 无图鉴数据 / 在外 / 连接地区限制）；state.sim.source 记录来源、被点名者与参战 uid。
//     模板条与章节面板的模板行都必须按存档 teamSets 的实时指纹渲染，克隆游戏 #team-sets 之后仍要用存档按 uid 重建按钮内容
//     （游戏只在队伍屏整体重渲染时重绘那条，从弹窗加入/放生不会触发，交换位置才会）；徽标按 uid 从上次结果贴回，
//     清单与参战 uid 不一致时明示「模板已改动：列表是当前队伍，数字来自上次模拟」——数字保持诚实，列表保持真实。
//   15) 刻意不建模（不要当 bug 去"修"，跟进前先确认游戏是否已改）: 周二超级团体战的候选与判定；群战每击倒一只另掷一次捕获；
//     每日 Pokéblocks 首领按当日口味给偏好属性 +20% 平铺；树果对进化阶段的偏置；"每物种保留一只"的席位细则；
//     特殊遭遇池与行级 when 过滤（weightedPool 忽略行 when）；异象节点整池替换遭遇表（脚本仍按节点原池）；
//     雌性形态 50% 替换与彩粉蝶花纹的同种子抽取（游戏复用同一套 fixedRoll，脚本按本体计，这几条会低估约一半）；
//     超级石经济与融合（GEM_FUSE_*、RANK_GEMS、nurseWaits）与图鉴 -MX/-MY 编号；培育屋生蛋资格（NO_EGG_FORMS/SPIKY_PICHU
//     只影响孵化，脚本只显示孵化进度）；网页为简化省掉的战斗常数与技能自身负面、伤害-命中耦合。
//
// [升级流程（只凭本文件即可完成）]
//   1. 备份当前汉化版为基线；若上游复活（SOURCE_URL 恢复 200）可重新 diff 上游移植，否则功能演进直接在本文件上做。
//   2. 下载当前游戏 bundle，对照上面契约逐项核对 DOM id / 文案 / 事件 / CONFIG 键是否变化；在真实游戏页复现问题、验证修复。
//      造测试存档：先临时劫持 Storage.prototype.setItem 丢弃对 gachamon-save-v1 的写入，再直接写 localStorage 并 reload
//      （否则页面自动保存会覆盖）。
//   3. 改代码：功能性修复直接改；新增用户可见文案按下方[汉化规则]处理。游戏逻辑更新导致的变化不必做新旧兼容开关，直接演进。
//   4. 同步版本：@version = <功能版本>-zh.N（纯文案/说明/交互修订只抬 zh.N），重嵌工具会同步 @name 与两行英文元数据与内部 VERSION。
//   5. 验证：node --check 本文件；游戏控制台 await window.__pcopt.selftest() 断言须全过（新增中文解析用例要与英/法用例并存）；
//      实测「模拟 → 应用到队伍」在顶部槽位与迷你条两种形态下都放对精灵（看 apply: done 的 placed/failed）。
//   6. node build-maintenance.js <汉化版> <version> <zhRev> 重新嵌入本块（会剥离旧块，幂等），再跑 check-embed.js 确认内嵌工具一致。
//   7. 交付：脚本本体复制到交付根同名文件；对外两份文档按各自口径更新；检测面用 detect-surface.js 复核并记入《游戏脚本检测排查报告.md》。
//      GreasyFork 的上架由维护者本人操作，助手只更新本地文件。
//   底线（不随版本改变）: 不新增计时器 / 网络目标 / DOM 监听方式 / 存档写入路径；写入键只有 pcopt: 前缀；不挂钟、不改游戏计时器、
//      不做加速或改数。每次游戏版本更新后用 detect-surface.js 逐项复核（16 类计数应与基线一致）并记录结论。
//
// [名称数据源（PokeAPI 官方简体中文；zh-Hans = local_language_id 12，zh-Hant = 4）]
//   基址: https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/
//   pokemon_species_names.csv（不是 species_names.csv，后者空/404）→ ZH_SPECIES（按 pokemon_species_id）；
//   move_names.csv + moves.csv(identifier) → ZH_MOVES；item_names.csv + items.csv → ZH_ITEMS；type_names.csv + types.csv → ZH_TYPES。
//   slug 带连字符（sacred-fire）时同时生成去连字符别名；树果再去掉 -berry 后缀（starf/nanab）。CSV 含引号逗号（genus 列），
//   需正规解析，name 取第 3 列；curl 偶发 SSL exit35，--retry 3 可解。
//   章节名/地区名来自游戏官方包 /bundle/lang-zh-Hans.<hash>.js 的 window.I18N["zh-Hans"]（FR/EN 键→中文）；
//   ZH_CHAPTER 静态表由 upg/build-zh-v06.js 从 bundle CHAPTERS × lang-en/lang-zh-Hans 生成（102 章全覆盖，FR+EN 双键，含全部徽章键），
//   ZH_REGION 覆盖六个地区。运行时 zhChapterName/zhZoneName/zhFormName 一律优先查页面 live 的 window.I18N，回退静态表
//   （玩家游戏语言非简中时 live 不存在，静态表必须自足）。
//   显示口径: 章节优化器头部「章节 N（地区 · 第M章）· 章节名 · 等级上限 C」，仪表盘卡片「第 N 章(地区·第M章) 章节名」，
//   M = chapterLocalNo（该地区章节列表内序号），括号由 chapterRegionTag() 生成（半角、无空格）。
//
// [汉化规则（文案翻译绝不改变功能；功能修复须实测验证）]
//   只翻译「脚本自己显示给用户」的英文/法文文案：HTML 模板可见文本、按钮/title/placeholder、state.errors/tplMsg/farmStatus/waiting、
//     progress.label、mvd.msg、状态机 .last 消息、confirm() 弹窗、oddsText/legendInfo/fmtTime 等。
//   绝不翻译（功能性字符串，动了就坏）:
//     1) bundle 解析标记与正则锚点（literalAt/literalAfter/table/read 的参数）
//     2) DOM 选择器/id/class/data-* 属性名与值（data-pcopt/data-act/data-farm-pick 等）
//     3) 读取游戏 DOM 的文本匹配（多语言正则整体是功能代码，只能扩不能缩；共用常量，勿再各写一份）
//     4) 一切对象键与枚举值: 属性键(fire/water)、天气/时段/季节键、status 值('idle','waiting','fighting','resting (server pacing)'…)、
//        why/act 代码('rest','gap','restart-zone'…)、preset/存档键、道具 id、招式 key、地区键、FARM_SECTIONS 的 key 与 loop 值、
//        BADGE_SPRITE 键、SCENE_CHAPTER_ALIAS
//     5) log()/logError() 的 action 字符串与纯控制台文本、selftest 的 check 名称（保持英文）
//     6) VERSION、URL、CSS、window.__pcopt 导出名
//   显示辅助函数（已定义在 UI 区开头，直接用，不要改其内部）: zhStatus(s) 包 .status；zhWhy(w) 包 res.why；
//     zhLoop(l) 包 p.loop/pick.loop；zhTypes(arr) 显示属性数组；zhCond(k) 显示单个天气/时段/季节键。
//     status/why/loop 的「值本身与比较运算」一律不动；displayName/displayMove/displayItem/pokeName/condsText/stageConds 已输出中文。
//   双用途字符串一致性: .last 消息既显示又被 === 比较，翻译某字面量后必须 grep 整个文件把所有出现处改成完全相同的中文。
//     模板字符串只翻译 ${...} 之外的文字，插值表达式保持原样；单引号串内的撇号注意转义。
//   selftest 断言同步: 翻译显示输出后，断言里 .assert 这些输出的期望值/正则必须同步；解析函数的测试输入须覆盖英/法/中三语
//     （如 eliteTier 的三种写法），合成 DOM 里的游戏原文按当前语言包口径构造。
//   术语表: chapter 章节·optimizer 优化器·optimize 优化·simulate/sim 模拟·team 队伍·template 模板·PC 电脑·base team 基础队伍·
//     candy 糖果·legend/legendary 神兽·elite 精英·roamer 游走神兽·raid 团体战·underground 地下世界·league 联盟·gym 道馆·badge 徽章·
//     farm 刷取·loop 循环·hunt 捕捉·hunter 捕捉器·window 出现窗口·catch 捕获·wipe 团灭·round 回合·run 次·pity 保底·shiny 闪光·
//     rank 评级·score 评分·ban 禁用(招式)·guard 守卫·theme 主题·segment 分段·dashboard 仪表盘·diagnostics 诊断·apply 应用·
//     working… 计算中…·fastest clear 最快通关·win rate 胜率·dmg 伤害·atk/def/spa/spd/speed 攻击/防御/特攻/特防/速度·
//     'Nv.'→统一 'Lv.'·'Score ↓'→'评分 ↓'·'in the team'→'已在队伍中'。
//     v0.6 新词: mega 超级进化（Mega Raid 超级团体战·Mega Gem 超级石）·primal 原始回归·horde 群战·shiny dex 闪光图鉴（进度）·
//     Kalos 卡洛斯·Illumis 密阿雷市·Chaydeuvre 巴尔法姆香殿。v0.6.221 起官方简中包补齐 Suprême→至尊、Gemme suprême→至尊宝石、
//     Géode suprême→至尊晶洞（脚本此前的自造词与官方一致，直接沿用）；只有形态 Troizépi「刺刺耳皮丘」仍无官方词条，属脚本内部口径。
//     数字单位 s→秒 min→分钟 h→小时（fmtTime）；保留 ₽/XP/HP/%/✨/⚡/⛏/⚔ 等符号。
//
// [嵌入工具]（提取方法：取 ====EMBED:文件名==== 与 ====EMBED-END==== 之间的行，去掉每行开头的 "//| " 前缀即还原源码）
// ====EMBED:build-maintenance.js====
//| // 生成「汉化维护信息块」并嵌入汉化版脚本头部（metadata 之后）。可重复运行（幂等：先移除旧块）。
//| // 用法: node build-maintenance.js <汉化版.user.js> <version> <zhRev>
//| //   version = 功能版本号（同步内部 const VERSION 与说明）；zhRev = @version（如 1.19.1-zh.1）。
//| // 上游已下架，本汉化版即唯一基线；只嵌入「只凭脚本本体即可自助升级」所需的工具。
//| // 嵌入的工具源码每行以 "//| " 前缀编码；提取时去掉前缀即还原。整块为行注释，不影响脚本功能。
//| const fs = require('fs');
//| const path = require('path');
//| const [zhFile, version, zhRev] = process.argv.slice(2);
//| if (!zhFile || !version || !zhRev) throw new Error('用法: build-maintenance.js <汉化版> <version> <zhRev>');
//| 
//| const BEGIN = '// ====ZH-MAINTENANCE-BEGIN====';
//| const END = '// ====ZH-MAINTENANCE-END====';
//| const tools = ['build-maintenance.js', 'check-embed.js', 'detect-surface.js', 'upg/build-zh-v06.js', 'apply-zh-v06.js'];
//| 
//| const prose = [
//|   "// 本块供 AI 助手在「只拿到本汉化脚本」时，自行理解、维护与升级本脚本。请勿删除。",
//|   "//",
//|   "// [来源与现状]",
//|   "//   本脚本原是 GitHub smuglilgoat/pokecatch-helper 的 pokecatch-team-optimizer.user.js 的汉化版；上游仓库已下架（2026-12-07 验证 404），",
//|   "//   「汉化补丁加载器」方案因此退役，今后只维护/交付本独立汉化版。VERSION = " + version + "（功能版本，自 1.19.1 起自行演进，不对应上游），",
//|   "//   ZH_REV = " + zhRev + "（@version，文案修订递增 zh.N）。唯一基线 = 上一版汉化文件本身，升级时 diff 两版即可看清全部改动。",
//|   "//   各版本改动的对外说明见交付根《更新日志.md》（面向玩家）；本块只保留仍然有效的契约与规则，不累积版本历史。",
//|   "//",
//|   "// [元数据与交付]",
//|   "//   @name 固定 Poke'Catch 队伍优化器（汉化版），不内嵌版本号（名称稳定才能让安装页一路覆盖更新）；版本只看 @version = <功能版本>-zh.N。",
//|   "//   @namespace pokecatch-helper-dexter；@author GrumpyOwl（汉化：mblicx)；@license MIT；@description 保持现有文案；",
//|   "//   另配两行英文元数据供英文展示页使用：@name:en 与中文 @name 严格对应（同一名称的英文写法，不带版本号）；",
//|   "//     @description:en 不必逐句对译中文行，贴合脚本实际能力即可（含「界面只有中文」与「脚本未混淆、可下载后自行让 AI 协助本地化」两条），",
//|   "//     单行不换行、不带版本号；两行由本工具 replace 或 insert 自动同步，改文案只需改本文件里的 EN_NAME / EN_DESC。",
//|   "//   @updateURL/@downloadURL 均指向 GitHub main 分支中的本汉化脚本。重嵌工具自动同步 @name/@version/namespace/author/license 与内部 VERSION。",
//|   "//   注意 Tampermonkey 的 GM 存储按 namespace+name 作用域：改名或改 namespace 会让玩家已有选项回默认，属一次性影响，需对外提示。",
//|   "//   交付形态：只交付 .user.js 本体；对外文档（上架说明、更新日志）一律玩家视角，不写内部标识与验证过程。",
//|   "//",
//|   "// [游戏与兼容性契约（升级/排障时先核对这些）]",
//|   "//   游戏: https://pokecatch-online.app/#（备用域名 pokecatch-online.netlify.app / .pages.dev）",
//|   "//   bundle 定位: 游戏页 document.scripts 里匹配 /bundle/app.<hash>.js（bundleUrl() 用同一条正则；v0.6 约 4.1 MB），",
//|   "//     语言包是 /bundle/lang-zh-Hans.<hash>.js 与 lang-en.<hash>.js，挂两组不同全局：window.I18N=界面串（地点/形态/徽章/章节名），",
//|   "//     window.I18N_DATA=图鉴串（只有 pokemon/moves/items）。取数只能是静态逆向：游戏的 FORMS/LegendZones/shiny* 等是模块私有",
//|   "//     （unsafeWindow 拿不到，2026-12-08 在主世界枚举 window 复核过）；游戏每次大版本可再确认一次这个结论。",
//|   "//   当前基线: 游戏 v0.6.2 / v0.6.21 / v0.6.22 / v0.6.221，bundle app.327fba13ff.js（同版本号重建只换包名，数据面与 app.b19192aaa5.js / app.457e979a36.js 一致），解析缓存键 bundle:v33。",
//|   "//     游戏换包名而解析面没变时**不要抬缓存键**：缓存按 bundleUrl 分桶，玩家首次运行自然重解析一次。",
//|   "//     解析结果按 bundle:<键>:<bundleUrl> 存 GM 缓存；每次改动 parseBundle 的取数形状必须把键递增一号，",
//|   "//     否则玩家命中旧缓存、新字段永远为空（dataLooksValid 只兜 species/moves/chapters，管不到可选表）。",
//|   "//     bundle 里的最小化名每次构建都可能变（ELITE_CHROMA 曾 Ca → $a）：任何名字进 RegExp 前必须走 rxId() 转义。",
//|   "//     parseBundle/parseLegends 的回传形状或解析结果一变就要抬缓存 N（缓存按 bundleUrl 分桶，不抬键要等游戏换包才自愈）；",
//|   "//     修过解析逻辑后，先删 localStorage 里自己的 pcopt:bundle:vNN:<url> 再重载——命中旧解析会让修复\"看起来没生效\"。",
//|   "//   1) 拖拽落点: 游戏判定为 #team-mini.classList.contains(\"show\") ? #team-mini : #team-slots，teamContainer() 同口径；",
//|   "//     applyTeam 每槽拖完 readSave() 回读校验并重试 2 次，槽位不可见先 scrollTo(0,0)。游戏再改拖拽机制时审",
//|   "//     pointerdown/pointermove/pointerup（搜 team-mini / pointerup / slotRects）。",
//|   "//   2) 读游戏 DOM 的匹配必须多语言安全（官方简中包会改写文案）: 导航容器是 .side-nav（data-screen 不变）；",
//|   "//     \"vs/contre/对\"、Élite/精英、Équipe/队伍、Souterrain/地下通道、Arènes/道馆、Ligue/联盟、Optimiser/一键优化 等一律走",
//|   "//     多语言正则常量（如 PICKER_VS_RE），gotoTeamScreen / 地图打开 / raidBoss / pickerContext / eliteTier / undergroundContext 已兼容三语。",
//|   "//   3) 与游戏交互的既有契约: 存档只经 readSave() 读 gachamon-save-v1；PC 搜索 = #pc-search 填 species id + input 事件；",
//|   "//     拖拽 = pointerdown 于单元格 → pointermove 两段 → pointerup 于 body（PointerEvent 带 mouse/按钮态）。改动前先在游戏页实测。",
//|   "//   4) PC 筛选: 除搜索框外还有类型/地区/稀有度/闪光/收藏/进化/排名，生效项渲染成 #pc-active 里可点的药丸",
//|   "//     （data-clear=\"type:X\"/\"shiny\"/\"fav\"…，>1 个时另有 \"all\"）。筛选生效时按图鉴号也搜不到目标，所以 applyTeam 进入",
//|   "//     队伍/电脑屏后先 clearPcFilters()（优先点 all，否则逐个点并每轮重查）再 clearPcSearch()，然后才放精灵。",
//|   "//   5) 形态/区域/徽章名汉化: 形态后缀唯一口径 zhFormOf(本体中文名, 形态FR键) —— a. FORM_AFFIX 前缀式（Méga/Mega→超级X、",
//|   "//     Primo→原始、Troizépi→刺刺耳皮丘）；b. 语言包已给全名时直接用，绝不再重复本体名（Kyurem Noir→暗黑酋雷姆）；",
//|   "//     c. 其余用「本体·形态」后缀式。区域走 zhZoneName、徽章走 zhBadgeName（\"Badge <FR>\" 键，冠军/传说类退回裸键）。",
//|   "//     硬规则: FORM_TYPE 这类\"属性即形态\"的键必须返回 ZH_TYPES 官方属性名（语言包对这些键有徽章色撞名，不可采用）；",
//|   "//     真形态键（Forme Tonte/Cape Sable/Module Aqua…）用官方包值（切割形态/砂土蓑衣/水流卡带）。",
//|   "//     新增显示点必须复用这三个函数，不得直接 englishText、裸 ZH_FORM[...] 或自拼分隔符。",
//|   "//     ZH_ZONE/ZH_FORM/ZH_CHAPTER 由 upg/build-zh-v06.js 从 bundle × 语言包全量重建（地点名取 chapters[].name + steps[].name +",
//|   "//     传说区 \",zone:\"；形态名取 bundle 全部 form:\"…\" 值），再由 apply-zh-v06.js 以「只补缺失键、不覆盖手工键」的方式并入本文件。",
//|   "//     注意: 本块里的内嵌工具副本每行以 \"//| \" 前缀编码，任何按锚点回写表格的脚本都必须跳过这些注释行，否则会把整表写进注释。",
//|   "//   6) v0.6 数据结构: 6 地区（卡洛斯图鉴 650–721）、102 章（卡洛斯 18）、879 species、158 forms（其中 50 个 Mega）；",
//|   "//     Mega id = 7 + baseId + variant(1|2)，卡洛斯普通形态仍是 base*100+variant；Mega 行没有图鉴名，显示名必须合成。",
//|   "//     FORMS 锚点 `=[{id:N,base:`；parseBundle 把 KALOS 的 megas/forms 行并入 species（带 baseId/tag）；REGIONS 里 dex 为空的",
//|   "//     占位条目跳过（否则地区数虚增）。神兽三表 zones(64，含 8 游走)/megas(8 团体战)/roam。闪光加成按该地区闪光图鉴阶梯",
//|   "//     cfg.SHINY_DEX={ON,MAX:0.2,STEPS:10} 给（野生/首领仍用固定 SHINY_STAT_BONUS），唯一口径 shinyBonusOf(data,save,mon)。",
//|   "//     cfg 白名单需含 SHINY_DEX/HORDE/XP_LOW/GYM_TRAINERS/LEAGUE_TRAINERS/MEGA_CHAPTER/MEGA_RAID/WILD_EVOLVED_LEVELS/",
//|   "//     BOSS_POWER/PACE/STATUS_RESIST/CELLS/SAFARI_DAYS；MEGA_GEMS 42 行 {key,mega}；BADGE_IMG_KALOS 是 CONFIG 内的对象键。",
//|   "//     树果口径: 效果读 cfg.BUFF_BERRIES（family/mult/rank/only/tier，berryGain 按 family 出中文，BUFF_MIN/BUFF_STACK 同读）；",
//|   "//     获取渠道 = TOWN_EVENT.itemWeights（Mt() 用 BERRY_BADGES 的徽章数封顶，另加雾莲果需游走、榴石果需群战地区）+ TOWER.SHOP +",
//|   "//     UNDERGROUND.LOOT.ITEMS 的分层权重；普通蔓莓果已从三张表消失，刷果指引只能给金色蔓莓果。",
//|   "//     细胞口径: cfg.CELLS={item,rate,need,region,owns}，只在该地区普通野生对战胜利后掷一次 rate（传奇区域/游走/活动·爬塔·精英战不掷），",
//|   "//     owns 两只要求「当前持有」（ownsSpecies，放生或挂交换即失效），计数走 keyHeld = 背包 + link.stash.items；集齐才开基格尔德。",
//|   "//     神兽 cond 的 kind 全集 = all/league/item/items/owns/elite/types/dex/stat；eliteNeeds 逐 kind 出中文，",
//|   "//     items 带数量（need 枚 X）、stat 读 field/need，新增 kind 时该行的需求会静默缺失，改动后核对基格尔德与伊裴尔塔尔两行。",
//|   "//     v0.6.221 起游戏的条件进度与「缺宠」气泡改用 dexAny(id)（同种任意形态登记即算），只活在那两处 UI；脚本的 cond 行不出进度，无需镜像。",
//|   "//     等级上限口径: 游戏 capFor(mon) = 链接态按 mon 所在区域 regionCap(adv, 区域)、否则全局 levelCap(adv)，两者都取「该区域第一个未过关门禁的",
//|   "//     capOf」；已通关区域由 LEAGUE_DONE_CAP 兜到 100，所以回老区域模拟不该被新区拖死（chapterInfo().cap 走 capForRegion，勿改回全局）。",
//|   "//     门禁判定 nextGymOf 另吃区域的 everyCap（卡洛斯每章都关门禁，不只发徽章那几章），故 REGIONS 必须带 everyCap/open/aside。",
//|   "//     游戏的 region.open 只在 depart/enterRegion 会话内点亮、不写存档（重载后除关都全 false），脚本按 travel.to 取持久口径，非链接态偏严格。",
//|   "//     交换口径: 旋钮全在 CONFIG.ONLINE_TRADE{HOURS,FEE,SHINY_FEE,POST_COOLDOWN_MS,QUEST,NO_SHINY,QUEST_SHINY,SHINY_BASE}，",
//|   "//     cfg 白名单另出 TRADE_TIERS（=CONFIG.TIERS 前三档 key）与 LINK_CABLE_PRICE（=CONFIG.SHOP 里 link-cable 的 price）。",
//|   "//     交易费 = FEE[min(2,tradeTier)]×地区 economy×(异色?SHINY_FEE:1)，六地区 economy 恒 1 故脚本不乘；发布只收一半，撤单/过期退款，",
//|   "//     成交后收到的精灵保留给出那只的等级并当场吃 link-cable 分支（连接进化也能挂单触发，或花商店价买线缆直接用）。",
//|   "//     挂单/接收/冷却读 save.tradeOut{id,mon,want,slot,reg,paid,expires}、save.tradeIn、save.tradePostAt（want=0 = 同档任意缺失异色）；",
//|   "//     每日异色配额是服务器数（按 min(2,tradeTier) 分桶），本地推算不出来，卡片只说分档、不猜次数。",
//|   "//     能否挂出走 tradeBlockReason：unique/传说/幻之/Mega/NO_SHINY 异色/任务种（QUEST_SHINY 下要先完成 adv.gifts，任务键由 HABITATS 的",
//|   "//     quest: 子表反查 = questKeyOf）/地区未收录/不在手上/收藏中/队伍只剩一只；游戏另有一条「路上最后一个能动的」属战斗态，不建模。",
//|   "//     市场 CONFIG.MARKET 尚未开放（tab 隐藏），但 save.mktOut 行已存在，awayUids 必须继续吃 mktOut.map(g=>g.mon)；",
//|   "//     城镇 NPC 交换 STORY.TOWN_TRADES（17 对，收到即免费连接进化）与异色配额外的规则都还没进脚本，游戏开放时再补。",
//|   "//     远征口径: 唯一入口是 save.under{day,sent,used,slots,next,miles,best,extra}，日切按巴黎日历键惰性归零 sent/used",
//|   "//     （underDay 是唯一口径，undergroundBlocked 同用它；best/slots/next/miles 跨日保留）。配额 = PER_DAY + Σ PER_BOUGHT[<extra]，",
//|   "//     槽位 = SLOTS + extra，下一档价 SLOT_BUY[extra]（扣 event-shard）；可派起始深度 = [1, ...START_FLOORS 里 best 已达到的]。",
//|   "//     层→敌人走 fe()/ce()/ne()：Lv 30 起每层 +0.7、第 101 层封顶，第 100 层起进称号阶梯（每 50 层一档、RANK_STAT^rank 与 statsOf 同源），",
//|   "//     第 350 层后再叠每层 AFTER；每 GUARD_EVERY 层一名守卫（全属性 ×GUARD_MULT）。单层时间 =（WALL_FROM[起始层] 否则 WALL_MS）",
//|   "//     × WALL_SLOW[上一层存活人数] + FLOOR_EXTRA。进度只按 res.at 与存档时钟数（underProgress），不重跑战斗：res 里已有本场总层数、",
//|   "//     逐层掉落与结束时间；未推进的层按 LOOT.BANDS 用 FIGHT/GUARD_SHARDS × (START_BONUS[起始层]×LOOT_MULT) 估保底（slot.lm 只在仍等于",
//|   "//     当前 LOOT_MULT 时计入；Ea() 结算侧同样只认 ga(x,mult)=[floor,ceil] 这一对，卡片因此把金额写成「起」、碎片写成区间）。",
//|   "//     六个坑道名不在语言包里，走 ZH_UG_THEME + zhUgTheme，属性副标题走 zhTypes。",
//|   "//     学习表口径: buildLearnAll 复刻游戏自己的构建器（家族链接 → 按 FORMS.base 归根 → 从本体起向上并祖先招式 →",
//|   "//     同属性冗余剔除 → 档位重排）。三张例外表（受保护招式 / 借父级成品表收尾的物种 / 合并前放弃的自有招式）由 parseBundle",
//|   "//     按数据形状读出 data.learnExceptions，读不到才落回脚本默认表；构建顺序一动全库档位都漂移，改完看 selftest 的",
//|   "//     bundle exposes the learnset exception tables、Mega learnsets merge the whole ancestor line、",
//|   "//     Gallade gives up three own moves and takes Kirlia's finished list 三条是否仍绿。",
//|   "//     Mega 石来源六渠道全按内容锚点解析（parseMegaStones/parseMegaRaids，都是 optional 表）：野生 `[{gem:\"venusaurite\"`、",
//|   "//     定点 `[{gem:\"gengarite\"`、章节首领 `=[{key:\"…\",mega:N,reg:\"…\",chapter:\"`、里程碑 `={N:\"gardevoirite\"` 与",
//|   "//     `={key:\"metagrossite\"`（其后紧跟袋兽/差不多娃娃/孵化数三个 id）与 `=\"alakazite\"`（游戏城推币机，其后是 3300 球保底）、",
//|   "//     传说 `={71501:\"mewtwonite-x\"`、晶洞走 cfg.UNDERGROUND.MEGA_STONES。闪光率/定点率与间隔从锚点前的同一段窗口读，",
//|   "//     取不到落回默认值；游戏换最小化名不影响，改数据形状时 selftest 的 every Mega stone … has at least one source channel 会点名缺的 key。",
//|   "//     首领表保留 power/hp/gem/shiny/trainer 五个可选字段，缺项按 cfg.MEGA_CHAPTER={GEM:.03,SHINY:.1,POWER:.6,HP:4,EVENT:.075} 补；",
//|   "//     战斗侧是 power×光环² / hp×光环，shiny:true 的行是闪光专属首领（拿到闪光石后不再刷）。",
//|   "//     首领开战形状 = 传说区域那一套（MegaChapters.foe → row.mega @ Roaming.level()，knobs → row.power/hp ?? MEGA_CHAPTER），",
//|   "//     所以胜负直接复用 legendBoss/legendPrep/legendFightOnce（megaRaidZone 造 zone，参战名单走 adventureTeam(save)；",
//|   "//     游戏用的是 activeTeam = save.road，空了才回退 save.team、链接局再退 link.stash.team——road 与 team 可以不同，别拿 team 当参战队；",
//|   "//     megaRaidTeam 取名单里这些怪的原等级与剩余 HP，靠 projectCandidates 的 only/realLevel/linkStash 三个新选项）。",
//|   "//     roamLevel(save,data) 是 Roaming.level() 的唯一口径，游走神兽与 Mega 首领共用。",
//|   "//     战斗节点是 kind:\"wild\"，但游戏的首领反击/暴走硬编码 ENEMY_DAMAGE.static(=1)，",
//|   "//     所以 zone.dmgMult 只乘普攻那一项。Mega 内容是否开放 = REGIONS.kalos 存在且 !wip（现网恒真），真正的门是通关卡洛斯。",
//|   "//     卡片首领行的「当前队伍胜率」来自 megaThreats：按 队伍指纹+游走等级+首领表旋钮+光环相关 cfg 记忆，",
//|   "//     指纹不变不重算；它不算捕获（赢了掉石、不是收服），所以不走 legendOdds。",
//|   "//     天气名是数据不是文案：CONFIG.WEATHER.TYPES 恰好十键（rain/storm/sun/sand/snow/ash/fog/blizzard/breeze/gale），",
//|   "//     ZH_COND 必须全覆盖，否则首领/野生行会漏出英文键；selftest 用表里的 when 值逐条校验，新增显示天气时走 zhCond/gemCond。",
//|   "//   7) 热路径: readSave() 按原始串记忆，但每次都付 getItem+JSON.parse；模拟/评分循环必须包 withPinnedSave(save, fn)",
//|   "//     （存档来自 saveForSim()），块外行为不变。新增蒙特卡洛或候选评分入口时同样包一层，避免上千次重复解析。",
//|   "//   8) 战斗模拟镜像游戏的哪些量（改任何一条都要同步 selftest）:",
//|   "//     · 野生等级: 进化形按 stageDepth(data,id) × cfg.WILD_EVOLVED_LEVELS 抬高（婴儿链停止），钳 cfg.MAX_LEVEL，之后再过",
//|   "//       regionCap() 地区上限（豁免 event/zone 节点与 mythical）。道馆/训练家不吃形态上浮。rollBattleFoes 与",
//|   "//       enemiesFromChapter 路线预览同口径。",
//|   "//     · 精英: hp = ELITE.BASE.hp × ELITE_ADJ[id][tier-1][0] ×（✦ 再乘 ELITE_CHROMA[id][0]）× ELITE.HP[tier]，power 同理；",
//|   "//       CONFIG.ELITE.HP/POWER 五档恒 1，曲线在 ELITE_ADJ（69 id）/ELITE_CHROMA（56 id），查不到即 [1,1] 并 warn，不静默算歪；",
//|   "//       ✦ 是第 6 档（取 ELITE_ADJ 第 5 行再乘 CHROMA，抗性沿用 ELITE.RESIST[5]）。行级 hp/power 从此只给团体战/事件节点。",
//|   "//     · 群战: hordeOpen = 该地区在 travel.to 且 adv.unlocked ≥ 该地区第一章；掷中 = HORDE.ONLY 名单必中，否则「还能进化」",
//|   "//       (canEvolveMore) 且 rand < CHANCE × buffMult(\"horde\")；5 只同种，等级 max(2, 遭遇等级 − rand(LEVELS))，hpMult = HORDE.HP，",
//|   "//       命中我方存活未眠/冻的精灵后按 HORDE.RIPOSTE 反击一次。神兽/游走/异象/特殊/事件/道路/塔节点不群战。",
//|   "//     · 席位与敌方血量: foeSlots static → TEAM_SIZE（静态站/首领站我方全员上场），gym.double 固定 2v2，其余 1v1；",
//|   "//       合众按 TRIPLE.REGIONS × CHANCE 掷三连，塔战（region=null）永不三连；我方满员时每只敌方额外吃",
//|   "//       1 + ENEMY_HP_PER_ALLY × (TEAM_SIZE−1)（6 队≈4.5×），再乘 (hpPower ?? power ?? 1)；zone/elite 静态由神兽/精英模拟",
//|   "//       单独定价，故 fixed 分支这两路取 1；gym 保留计划里的 GYM_HP_MULT 行（馆主 slots < TEAM_SIZE，不再叠乘）。",
//|   "//       道馆小兵伤害与血量都 ×GYM_TRAINERS.damage(.8) 且不带 TRAINER_LEVEL_BONUS；hpPower 只影响血量，绝不进伤害。",
//|   "//       解析评分（chapterEnemies / enemiesFromNodes）走 qa/ys 的同一条口径：剧情 static 带 power 与整队血量跨度，",
//|   "//       训练家节点带自己的 power（小兵即 GYM_TRAINERS.damage）；KIND_WEIGHT 补 static 与 gym 同级，剧情 blocker",
//|   "//       条目权重 3、chapterBoss 4，而 raid/zone/elite/legend 静态由各自卡片定价（条目权重 1、乘子不动）。",
//|   "//       回退路径 enemiesFromChapter 同一条款：章节数据里的 kind:'static' 步骤也出一条，等级走 storyStaticLevel，",
//|   "//       即游戏的 staticLevel——步骤自带 level 用 levelAt，否则取它前面最后一条道路的带上限 +2 并钳 ace，两者皆无退 ace / Lv.50。",
//|   "//       已知边界（未做，属徽标语义待定）: 解析评分只衡量我方能站几轮，不把敌方的 4.5××power 血量计入破墙速度。",
//|   "//     · 僵持（calm > STALL_ROUNDS 或 turn > MAX_ROUNDS）: 精英战永不因僵持判胜；否则血量占比高的一方胜——我方占优就把",
//|   "//       仍站着的敌方全部放倒并按击倒给经验；再否则 wild/static 且非 raid、非 chapterBoss 记「逃跑但节点推进」，",
//|   "//       trainer 记逃跑，只有 gym 与 raid 按 ir(\"stall\") 真失败。chapterBoss 由 chapterPlan 透传 → spec（已知位点:",
//|   "//       超级大嘴娃 73031、超级班基拉斯 72481；训练家型剧情首领走 trainer 分支只记逃跑）。",
//|   "//       已知保守近似（保留）: 判胜时清空全部敌方而游戏只清 active 三席；占优判据用同一 HP 占比近似。",
//|   "//     · 经验: xpLowFactor 按 XP_LOW{BELOW,MAX} 放大低等级野生；event/tower/elite 节点不给经验（plan 透传 → spec.xp）；",
//|   "//       僵持胜利按每个仍存活的敌人各给一次；xpForNext 在 Math.floor 内乘 UNDERGROUND.RANK_XP^min(RANK_MAX,rank)",
//|   "//       （与糖果路径同口径，✦ 越高越费经验）；升级按游戏只补整级 HP 增量，残血不回满。",
//|   "//     · 异常状态: statusResistOf = max(FLOOR, STEP^mon.sr) × ELITE.RESIST[tier]，仅 STATUS_RESIST.ON 生效；",
//|   "//       simInflict 成功即 countStatusing++，sr 每场战斗开头清零。",
//|   "//     · 天气与夜晚: 每个模拟步带 conds={night,weather,indoor}，伤害乘子 = node.weatherDamage[type] ??",
//|   "//       WEATHER.TYPES[w].damage[type] ?? 1，夜里再乘 NIGHT_DAMAGE[type]；WEATHER.encounterMult 按精灵属性连乘影响出现率。",
//|   "//     · 遭遇池: spawnRows(bundle 的 ce+C) → conditionalWild(ae) → spawnPool 按 id 合并，与游戏同序（先天气乘子再条件规则）。",
//|   "//       规则匹配 area/place 优先（查 node.areas / node.name），indoorNode 为真直接跳过 bg 规则；命中 when（时段 + 当前天气）",
//|   "//       才 drop × .2；add 行权重 = 初始总权 × share ×（未命中时 OFF=0 → 被后续过滤丢掉）；evolve 规则升到 (min+max)/2",
//|   "//       等级的形态（topStageAt 近似）；新行须 ≤ 地区图鉴上限、非传说、非宝宝且在该章历史池 k(ch)=poolHistory 内（带 only 除外）。",
//|   "//       等级带: 节点自带 lv 时整表用它，否则 row.min/max 过 levelAt(data,ch,lv)（=STORY.levelAt，按地区 offset 平移后钳 MAX_LEVEL）。",
//|   "//       conditionalWild 不接 at，时段跟随真实时钟——自检用例必须显式钉住时段。",
//|   "//     · Mega: save.mega = {g:{宝石key:[ready,used]},s:{},wait:{}}，只有 ready>0 算数；megaTargets = 本体对应的已备妥宝石且",
//|   "//       目标 Mega 未拥有，闪光石（s 组）与非闪光 mon 互斥；rank>0 也能 Mega 且继承原排名；evolvedBranches 只在 save.mega",
//|   "//       命中时追加（等级/糖果永远升不出 Mega）。光环 aura 按队伍规模：mean(shiny?1:max(1,level/MAX×1.15^min(RANK_MAX,rank)))^AURA，",
//|   "//       首领 hp×aura、power×aura²。同一时刻只有 1 只处于超级进化。",
//|   "//     · 稀有度: dex-only 形态跟本体价 → unique=4 → legendary/mythical=3；Mega 只有本体是神兽/幻兽（或本体已不在图鉴）才是 5，",
//|   "//       否则 max(该 Mega 自身种族值档(≥600→2/否则→1), min(3, 本体档))，并把本体顶到同一地板；其余按「本族最大遭遇占比",
//|   "//       (≥15→0/≥5→1/否则2)」+「BST 档 max(BST, 糖果家族最大 BST−100)(≥500→2/≥400→1)」合成，captureRate 只在宝宝链/无占比数据时起作用。",
//|   "//       a.SPECIALS 两行（90025/90225）由游戏 boot 追加、静态 DEX 解析里没有，故 unique 档实际不可达（自检用临时注入行验规则本身）。",
//|   "//     · 可复现随机: simRnd + mulberry32，每局种子 = simPlanSeed(plan)（FNV-1a 只哈希章节结构：节点序号/类型/等级带/池与权重/",
//|   "//       固定队/道馆/精英/双打…，既不含队伍也不含等级上限）⊕ 局号，结束在 finally 复原；战斗判定（暴击/浮动/命中/状态/",
//|   "//       睡眠/同速先手/目标抖动）继续吃这条流。结构层抽取走低差异序列 q()（黄金比例 0.618…），覆盖 rollPool 物种、rollStage",
//|   "//       进化段、群战概率与等级下探、夜晚入睡、训练家人数、TRAINER_LEVEL_BONUS、TRAINER_EVOLVED_CHANCE、DOUBLE/TRIPLE 触发；",
//|   "//       野生等级带刻意保留骰子流（它随我方王牌变化，均摊会失真）。同一队伍两次结果必须逐位一致。",
//|   "//       simulateChapter 不可拆批：simSeedRun 把局数写进 q 的分母（simQ.n），拆成小批会改变抽取位置。",
//|   "//     · 满级口径与稳过线: simulateChapterAtCap 克隆候选、把 mon.level 抬到 cap、xp 归 0，同 plan 同 runs 再跑一次；只对冠军",
//|   "//       调用（局数 = max(冠军口径局数, CAP_SIM_RUNS=60)），不进搜索循环；队伍本就都在上限时 full=null。findSafeLevel /",
//|   "//       findSafeLevelAsync 在 [1,cap] 对「全队同等级」二分到一把过率 ≥ SAFE_RATE(0.875) 的最低等级，只在满级口径已达阈值时",
//|   "//       探测（≤7 次 simulateChapter），过不去的墙返回 null；异步版与同步版探测顺序/种子/局数完全一致，只在两次探测之间",
//|   "//       await sleep(0)（同解，由自检断言）。",
//|   "//     · 逐场数据: runChapter 每场 push {i,won} 成 trace，simulateChapter 由它得 perBattle（到达数/取胜数/条件胜率/平均几次才过）、",
//|   "//       segments（按宝可梦中心用 segmentPlans 切段，段过率 = 该段全赢占比，被跳过的节点不算失败）、avgBattles、",
//|   "//       attempts = 1/一把过率、expBattles = avgBattles/一把过率（0 胜为 null）、levels（开局等级数组，供面板自报口径）。",
//|   "//     · 展示口径: 两个模拟入口共用同一套渲染（结果两行 + 章节瓶颈 + 攻击/防御徽标），不另起口径、不新增区块；重活按阶段",
//|   "//       await sleep(0) 让出并把标签写进 state.progress（updateProgress 就地更新 #pcopt-simbar），startRun 后先让出一帧，",
//|   "//       busy 文案统一「计算中…」。候选排序统一走 rankCandidates（同分依次比当前等级、上限投影 HP），",
//|   "//       搜索最终排序与 pickVsFoes 的前 60 强池共用它。",
//|   "//       条件类文案里的宝可梦引用统一走 monRef（输出「#645 雷电云」= 编号 + pokeName，查不到名字时退回纯编号），",
//|   "//       不要再写裸编号；pokeName 只给名字，用在以该宝可梦为主语的标题行（如捕捉器/刷取卡片的行首）。",
//|   "//       可折叠卡片一律 <details class=\"pcopt-det\" data-det=\"键\">：mountBlock 在签名变化重写 innerHTML 前会把",
//|   "//       展开态记进 state.detOpen 并重放（远征/糖果等倒计时每 10s 就改签名），新增卡片只要带上 data-det 就自动保住，",
//|   "//       不要另加 toggle 监听（addEventListener 计数是检测面基线的一部分）。展开态只在本页会话内有效，不入存档。",
//|   "//   9) 培育屋: 容器与行结构是 #screen-pension + .pen-res[data-uid]（.pen-row.pen-xp 在上、蛋行在下）；剩余时间只在蛋行 title",
//|   "//     里，脚本用 layingLeft(pension) = eggGoal − egg − (now − tick)（eggGoal 由游戏在「有百变怪+另一只」时写入，EGG_MIN×6e4）",
//|   "//     算出，作为 <b class=\"xp-tag pcopt-lay\"> 插到百分比左侧。自嵌标签复用了游戏的 .xp-tag，选行必须写",
//|   "//     .xp-tag:not(.pcopt-lay)，否则会把自己插过的行判成家族行形成 30Hz 频闪（自检有断言）。≤640px 时游戏隐藏整行，勿改。",
//|   "//   10) 循环执行器: RoamerHunt / ZoneLooper / PokemonHunter 共用 LoopRunner 基类（claimLoops / otherLoops / ownedLoops /",
//|   "//     drainOwned / warnLoopStuck / runGuarded 只在基类各一份），子类构造函数必须以 super() 开头（漏掉则「启动」按钮一按就抛）。",
//|   "//     HUNT_LOOPS 只记录脚本自己开启的章节循环，存档 adv.loops 才是真相：claimLoops 忘掉存档里已掉的其它章节但保留本轮目标章节。",
//|   "//   11) 糖果方案: planCandies → solveCandies 同步跑在 UI 线程（没有独立 busy 态，算多久页面就冻多久）。",
//|   "//     CANDY_ENUM_MAX=120000 是决定方案的主预算（按节点数而非时间，保证同背包同等级每次结果一致；热身后约 160 ms），",
//|   "//     CANDY_PLAN_MS=2000 只是慢设备兜底（只读 performance.now，绝不碰/不改游戏计时器）——曾因冷 JIT 约 4 倍慢而被钟先切断，",
//|   "//     导致同输入两次给出不同方案。超预算时返回带 partial 的候选，由 planCandies 与 greedyPlan 按同一目标函数择优；",
//|   "//     sol===false 表示穷举后确实不够，sol===null 表示什么都没搜到 → 纯贪心。",
//|   "//     state.candyMode（store 键，默认 waste，非法值回落默认）两档只换 solveCandies 的比较键：",
//|   "//     waste = 浪费XP→稀有度代价→点击数，clicks = 点击数→稀有度代价→浪费XP；搜索树、预算、背包合法性、上限判定都不变。",
//|   "//     切到 clicks 时三处必须一起放开：leaf() 允许零浪费节点进 waste 桶、末尾跨桶比较、planCandies 的超预算候选 vs 贪心。",
//|   "//     UI 为糖果行标题右侧的分段按钮（省浪费 / 省点击），state.busy（正在逐颗投喂）时拒绝切换。",
//|   "//   12) 朋友狩猎每日属性: cfg.SAFARI_DAYS = {zone:\"Safari des Amis\",types:[18 个]}，日序 = 巴黎日历日",
//|   "//     （Intl en-CA + Europe/Paris，Date.UTC(y,m−1,d)/864e5），属性 = 日序 % 18，跨日在巴黎午夜而不是 UTC。",
//|   "//     脚本在 spawnPool 出池后按当日属性删 id（权重不动），specialSpawns 先过同过滤再取表。",
//|   "//     该条目除 base/day/night/rain/sun/storm 六个常规子表外，还有按任务解锁的 quest: 子表（现网 3 条：",
//|   "//     quest:axew-nest={610,611}、quest:egg:636={636}、quest:spiritomb={442}），走既有 quest: 解析与 questKeyOf 反查，无需另建口径。",
//|   "//     已知口径差（并表口径的既有偏差，非日切引入）: 游戏只在 HABITATS 命中且加权非空时才用它、区域重表是空表兜底，",
//|   "//     脚本把 HABITATS 与各 xy:* 区域表取并集，故个别日子脚本会多列 1 种（例：钥圈儿 #707 只在\"钢\"区域表里，约占当日权重 8%）。",
//|   "//     彻底对齐要改所有区域的取表优先级，风险面大；Ua() 在日切之后追加的 DAILY_SPOTS/ZONE_EXTRAS（不过属性过滤）同样未接，属已知缺口。",
//|   "//   13) 候选闸门三态（projectCandidates 的优先级）: anyRegion（跳过区域限制，神兽/精英等按区域整体评估的入口）>",
//|   "//     region（\"与该活动地区在连接同一侧\"：地下通道 = sinnoh，Mega = 该道馆所属地区）> 主线 canJoinTeam。",
//|   "//     canUseForRegion(save,mon,regionKey) 镜像游戏的 can(mon,'region',X)，与玩家站在哪一侧无关；regAlias() 只镜像官方地区别名，",
//|   "//     缺 reg 视作 kanto。地下通道另有两条锁一并镜像（undergroundBlocked）: 糖果工厂 run 里的 src（恒排除，无日切）与",
//|   "//     当日 under.used（巴黎日切换时清空，过期值不该拦今天的候选；used:0 是\"未派\"不算）；第三条「Éq. n」即 under.slots 成员，",
//|   "//     已由 awayUids 覆盖。link.stash 只把队伍名单搬进仓库（精灵仍在 mons），所以只该挡主线、不挡另一侧的活动。",
//|   "//     选宠界面另有一条显示契约（bundle @2848500）: 游戏的团队编辑器把不可参加的精灵留在列表末尾，靠 evt-lock 置灰、",
//|   "//     lockToast 说明原因，所以插件的评分覆盖网格用 undergroundLock/undergroundLockedRows 复原同样的三条（糖厂 > 队 n > ⏱ 到日切），",
//|   "//     正在编辑的那号远征不进 Nt、不判锁；跨侧精灵是 allow() 直接不列（不是灰格），培育屋/挂单/交换的不在 allMons()、也不进灰格；",
//|   "//     灰格一律排到评分行之后、按种类去重取最强一只，并把 tag 并入重绘指纹；点击灰格只说明原因（showPickHint），不新增监听与计时器。",
//|   "//     置灰样式必须自己镜像一份：游戏的规则写成 #evt-pc .pc-cell.evt-lock:after（id 作用域），覆盖网格 #pcopt-pc 是 #evt-pc 的**兄弟节点**",
//|   "//     （grid.insertAdjacentElement('afterend', ov)），选择器不跨过去；所以 CSS 里同一条 :after 蒙版要以 #pcopt-pc 作用域重写，勿改成别的类名。",
//|   "//     面板脚注显示当前连接状态。megaTargets 逐颗宝石按该 Mega 道馆的 region 走同一规则。",
//|   "//   14) 基础队伍模板: templateCandidates 绕过地区/图鉴/在外筛选，直接把下拉选中那号模板里的怪组成候选（形状与搜索用的一致），",
//|   "//     不能上场的成员逐个点名原因（空位（已放生）/ 无图鉴数据 / 在外 / 连接地区限制）；state.sim.source 记录来源、被点名者与参战 uid。",
//|   "//     模板条与章节面板的模板行都必须按存档 teamSets 的实时指纹渲染，克隆游戏 #team-sets 之后仍要用存档按 uid 重建按钮内容",
//|   "//     （游戏只在队伍屏整体重渲染时重绘那条，从弹窗加入/放生不会触发，交换位置才会）；徽标按 uid 从上次结果贴回，",
//|   "//     清单与参战 uid 不一致时明示「模板已改动：列表是当前队伍，数字来自上次模拟」——数字保持诚实，列表保持真实。",
//|   "//   15) 刻意不建模（不要当 bug 去\"修\"，跟进前先确认游戏是否已改）: 周二超级团体战的候选与判定；群战每击倒一只另掷一次捕获；",
//|   "//     每日 Pokéblocks 首领按当日口味给偏好属性 +20% 平铺；树果对进化阶段的偏置；\"每物种保留一只\"的席位细则；",
//|   "//     特殊遭遇池与行级 when 过滤（weightedPool 忽略行 when）；异象节点整池替换遭遇表（脚本仍按节点原池）；",
//|   "//     雌性形态 50% 替换与彩粉蝶花纹的同种子抽取（游戏复用同一套 fixedRoll，脚本按本体计，这几条会低估约一半）；",
//|   "//     超级石经济与融合（GEM_FUSE_*、RANK_GEMS、nurseWaits）与图鉴 -MX/-MY 编号；培育屋生蛋资格（NO_EGG_FORMS/SPIKY_PICHU",
//|   "//     只影响孵化，脚本只显示孵化进度）；网页为简化省掉的战斗常数与技能自身负面、伤害-命中耦合。",
//|   "//",
//|   "// [升级流程（只凭本文件即可完成）]",
//|   "//   1. 备份当前汉化版为基线；若上游复活（SOURCE_URL 恢复 200）可重新 diff 上游移植，否则功能演进直接在本文件上做。",
//|   "//   2. 下载当前游戏 bundle，对照上面契约逐项核对 DOM id / 文案 / 事件 / CONFIG 键是否变化；在真实游戏页复现问题、验证修复。",
//|   "//      造测试存档：先临时劫持 Storage.prototype.setItem 丢弃对 gachamon-save-v1 的写入，再直接写 localStorage 并 reload",
//|   "//      （否则页面自动保存会覆盖）。",
//|   "//   3. 改代码：功能性修复直接改；新增用户可见文案按下方[汉化规则]处理。游戏逻辑更新导致的变化不必做新旧兼容开关，直接演进。",
//|   "//   4. 同步版本：@version = <功能版本>-zh.N（纯文案/说明/交互修订只抬 zh.N），重嵌工具会同步 @name 与两行英文元数据与内部 VERSION。",
//|   "//   5. 验证：node --check 本文件；游戏控制台 await window.__pcopt.selftest() 断言须全过（新增中文解析用例要与英/法用例并存）；",
//|   "//      实测「模拟 → 应用到队伍」在顶部槽位与迷你条两种形态下都放对精灵（看 apply: done 的 placed/failed）。",
//|   "//   6. node build-maintenance.js <汉化版> <version> <zhRev> 重新嵌入本块（会剥离旧块，幂等），再跑 check-embed.js 确认内嵌工具一致。",
//|   "//   7. 交付：脚本本体复制到交付根同名文件；对外两份文档按各自口径更新；检测面用 detect-surface.js 复核并记入《游戏脚本检测排查报告.md》。",
//|   "//      GreasyFork 的上架由维护者本人操作，助手只更新本地文件。",
//|   "//   底线（不随版本改变）: 不新增计时器 / 网络目标 / DOM 监听方式 / 存档写入路径；写入键只有 pcopt: 前缀；不挂钟、不改游戏计时器、",
//|   "//      不做加速或改数。每次游戏版本更新后用 detect-surface.js 逐项复核（16 类计数应与基线一致）并记录结论。",
//|   "//",
//|   "// [名称数据源（PokeAPI 官方简体中文；zh-Hans = local_language_id 12，zh-Hant = 4）]",
//|   "//   基址: https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/",
//|   "//   pokemon_species_names.csv（不是 species_names.csv，后者空/404）→ ZH_SPECIES（按 pokemon_species_id）；",
//|   "//   move_names.csv + moves.csv(identifier) → ZH_MOVES；item_names.csv + items.csv → ZH_ITEMS；type_names.csv + types.csv → ZH_TYPES。",
//|   "//   slug 带连字符（sacred-fire）时同时生成去连字符别名；树果再去掉 -berry 后缀（starf/nanab）。CSV 含引号逗号（genus 列），",
//|   "//   需正规解析，name 取第 3 列；curl 偶发 SSL exit35，--retry 3 可解。",
//|   "//   章节名/地区名来自游戏官方包 /bundle/lang-zh-Hans.<hash>.js 的 window.I18N[\"zh-Hans\"]（FR/EN 键→中文）；",
//|   "//   ZH_CHAPTER 静态表由 upg/build-zh-v06.js 从 bundle CHAPTERS × lang-en/lang-zh-Hans 生成（102 章全覆盖，FR+EN 双键，含全部徽章键），",
//|   "//   ZH_REGION 覆盖六个地区。运行时 zhChapterName/zhZoneName/zhFormName 一律优先查页面 live 的 window.I18N，回退静态表",
//|   "//   （玩家游戏语言非简中时 live 不存在，静态表必须自足）。",
//|   "//   显示口径: 章节优化器头部「章节 N（地区 · 第M章）· 章节名 · 等级上限 C」，仪表盘卡片「第 N 章(地区·第M章) 章节名」，",
//|   "//   M = chapterLocalNo（该地区章节列表内序号），括号由 chapterRegionTag() 生成（半角、无空格）。",
//|   "//",
//|   "// [汉化规则（文案翻译绝不改变功能；功能修复须实测验证）]",
//|   "//   只翻译「脚本自己显示给用户」的英文/法文文案：HTML 模板可见文本、按钮/title/placeholder、state.errors/tplMsg/farmStatus/waiting、",
//|   "//     progress.label、mvd.msg、状态机 .last 消息、confirm() 弹窗、oddsText/legendInfo/fmtTime 等。",
//|   "//   绝不翻译（功能性字符串，动了就坏）:",
//|   "//     1) bundle 解析标记与正则锚点（literalAt/literalAfter/table/read 的参数）",
//|   "//     2) DOM 选择器/id/class/data-* 属性名与值（data-pcopt/data-act/data-farm-pick 等）",
//|   "//     3) 读取游戏 DOM 的文本匹配（多语言正则整体是功能代码，只能扩不能缩；共用常量，勿再各写一份）",
//|   "//     4) 一切对象键与枚举值: 属性键(fire/water)、天气/时段/季节键、status 值('idle','waiting','fighting','resting (server pacing)'…)、",
//|   "//        why/act 代码('rest','gap','restart-zone'…)、preset/存档键、道具 id、招式 key、地区键、FARM_SECTIONS 的 key 与 loop 值、",
//|   "//        BADGE_SPRITE 键、SCENE_CHAPTER_ALIAS",
//|   "//     5) log()/logError() 的 action 字符串与纯控制台文本、selftest 的 check 名称（保持英文）",
//|   "//     6) VERSION、URL、CSS、window.__pcopt 导出名",
//|   "//   显示辅助函数（已定义在 UI 区开头，直接用，不要改其内部）: zhStatus(s) 包 .status；zhWhy(w) 包 res.why；",
//|   "//     zhLoop(l) 包 p.loop/pick.loop；zhTypes(arr) 显示属性数组；zhCond(k) 显示单个天气/时段/季节键。",
//|   "//     status/why/loop 的「值本身与比较运算」一律不动；displayName/displayMove/displayItem/pokeName/condsText/stageConds 已输出中文。",
//|   "//   双用途字符串一致性: .last 消息既显示又被 === 比较，翻译某字面量后必须 grep 整个文件把所有出现处改成完全相同的中文。",
//|   "//     模板字符串只翻译 ${...} 之外的文字，插值表达式保持原样；单引号串内的撇号注意转义。",
//|   "//   selftest 断言同步: 翻译显示输出后，断言里 .assert 这些输出的期望值/正则必须同步；解析函数的测试输入须覆盖英/法/中三语",
//|   "//     （如 eliteTier 的三种写法），合成 DOM 里的游戏原文按当前语言包口径构造。",
//|   "//   术语表: chapter 章节·optimizer 优化器·optimize 优化·simulate/sim 模拟·team 队伍·template 模板·PC 电脑·base team 基础队伍·",
//|   "//     candy 糖果·legend/legendary 神兽·elite 精英·roamer 游走神兽·raid 团体战·underground 地下世界·league 联盟·gym 道馆·badge 徽章·",
//|   "//     farm 刷取·loop 循环·hunt 捕捉·hunter 捕捉器·window 出现窗口·catch 捕获·wipe 团灭·round 回合·run 次·pity 保底·shiny 闪光·",
//|   "//     rank 评级·score 评分·ban 禁用(招式)·guard 守卫·theme 主题·segment 分段·dashboard 仪表盘·diagnostics 诊断·apply 应用·",
//|   "//     working… 计算中…·fastest clear 最快通关·win rate 胜率·dmg 伤害·atk/def/spa/spd/speed 攻击/防御/特攻/特防/速度·",
//|   "//     'Nv.'→统一 'Lv.'·'Score ↓'→'评分 ↓'·'in the team'→'已在队伍中'。",
//|   "//     v0.6 新词: mega 超级进化（Mega Raid 超级团体战·Mega Gem 超级石）·primal 原始回归·horde 群战·shiny dex 闪光图鉴（进度）·",
//|   "//     Kalos 卡洛斯·Illumis 密阿雷市·Chaydeuvre 巴尔法姆香殿。v0.6.221 起官方简中包补齐 Suprême→至尊、Gemme suprême→至尊宝石、",
//|   "//     Géode suprême→至尊晶洞（脚本此前的自造词与官方一致，直接沿用）；只有形态 Troizépi「刺刺耳皮丘」仍无官方词条，属脚本内部口径。",
//|   "//     数字单位 s→秒 min→分钟 h→小时（fmtTime）；保留 ₽/XP/HP/%/✨/⚡/⛏/⚔ 等符号。",
//|   "//",
//|   '// [嵌入工具]（提取方法：取 ====EMBED:文件名==== 与 ====EMBED-END==== 之间的行，去掉每行开头的 "//| " 前缀即还原源码）',
//| ];
//| 
//| let block = BEGIN + '\n' + prose.join('\n') + '\n';
//| for (const t of tools) {
//|   const src = fs.readFileSync(path.join(__dirname, t), 'utf8').replace(/\s+$/, '');
//|   block += '// ====EMBED:' + t + '====\n';
//|   block += src.split('\n').map(l => '//| ' + l).join('\n') + '\n';
//|   block += '// ====EMBED-END====\n';
//| }
//| block += END;
//| 
//| let zh = fs.readFileSync(zhFile, 'utf8');
//| // 幂等：移除旧维护块。必须整行锚定：块内自嵌的 build-maintenance 副本含标记字面量
//| // （'//| const END = …' 行），用 indexOf 子串会误命中副本导致截断错误。
//| const bm = zh.match(/^\/\/ ====ZH-MAINTENANCE-BEGIN====$/m);
//| const em = zh.match(/^\/\/ ====ZH-MAINTENANCE-END====$/m);
//| if (bm && em) zh = zh.slice(0, bm.index) + zh.slice(em.index + END.length).replace(/^\n/, '');
//| // 版本号同步（metadata 行与内部 VERSION 常量）
//| zh = zh.replace(/^\/\/ @version\s+\S+$/m, '// @version      ' + zhRev);
//| zh = zh.replace(/^  const VERSION = '[^']+';$/m, "  const VERSION = '" + version + "';");
//| // 元数据规范（固定口径）：@name 不带版本号，namespace/author/license 保持不变
//| zh = zh.replace(/^\/\/ @name\s+.*$/m, "// @name         Poke'Catch 队伍优化器（汉化版）");
//| zh = zh.replace(/^\/\/ @namespace\s+\S+$/m, '// @namespace    pokecatch-helper-dexter');
//| zh = zh.replace(/^\/\/ @author\s+.*$/m, '// @author       GrumpyOwl（汉化：mblicx)');
//| if (/^\/\/ @license\s+.*$/m.test(zh)) zh = zh.replace(/^\/\/ @license\s+.*$/m, '// @license      MIT');
//| else zh = zh.replace(/^(\/\/ @author\s+.*)$/m, '$1\n// @license      MIT');
//| // 英文元数据两行（2026-12-11 起的固定口径，供 GreasyFork 英文展示）：
//| //   @name:en 与中文 @name 严格对应、不带版本；@description:en 不必逐句对译，贴合脚本实际能力即可，
//| //   按单行写、不带版本号。两行的值列与中文行同处对齐（第 20 列）。
//| const EN_NAME = "// @name:en         Poke'Catch Team Optimizer (Chinese Edition)";
//| const EN_DESC = "// @description:en  Simplified-Chinese edition of Poke'Catch Team Optimizer: builds the best 6-Pokémon team for each chapter, optimises legendary / elite / underground / raid teams, simulates win rates with a reproducible battle sequence, and adds dashboard, expedition, Mega Stone, trading and berry cards. The interface is Chinese only, but the script is plain unminified JavaScript with a built-in self-test, so you can download it and have an AI adapt the wording to your own language.";
//| if (/^\/\/ @name:en\s+\S/m.test(zh)) zh = zh.replace(/^\/\/ @name:en\s+.*$/m, EN_NAME);
//| else zh = zh.replace(/^(\/\/ @name\s+.*)$/m, '$1\n' + EN_NAME);
//| if (/^\/\/ @description:en\s+\S/m.test(zh)) zh = zh.replace(/^\/\/ @description:en\s+.*$/m, EN_DESC);
//| else zh = zh.replace(/^(\/\/ @description\s+.*)$/m, '$1\n' + EN_DESC);
//| // 插入到顶层 IIFE 之前（锚点 "(() => {" 非空且唯一，避免 diff 产生空锚点）
//| const iife = '(() => {';
//| const idx = zh.indexOf(iife);
//| if (idx === -1) throw new Error('找不到顶层 IIFE');
//| zh = zh.slice(0, idx) + block + '\n' + zh.slice(idx);
//| fs.writeFileSync(zhFile, zh);
//| console.log('维护块已嵌入:', zhFile, '块大小', block.length, 'chars, 文件总', zh.length, 'chars');
// ====EMBED-END====
// ====EMBED:check-embed.js====
//| // 校验汉化版内嵌工具源码与磁盘工具逐字节一致（整行锚定，防自嵌副本字面量误命中）
//| // 用法: node check-embed.js <汉化版.user.js>
//| const fs = require('fs');
//| const zhFile = process.argv[2] || 'PokeCatch-Team-Optimizer-1.20.7-汉化版.user.js';
//| const zh = fs.readFileSync(zhFile, 'utf8').split('\n');
//| // 工具清单从块内的 ====EMBED:名==== 标题行读出，避免与 build-maintenance.js 的列表漂移
//| const names = zh.filter(l => /^\/\/ ====EMBED:.+====$/.test(l)).map(l => l.replace(/^\/\/ ====EMBED:|====$/g, ''));
//| if (!names.length) { console.log('未找到任何 ====EMBED: 标题行（维护块缺失？）'); process.exit(1); }
//| let allOk = true;
//| for (const t of names) {
//|   const header = '// ====EMBED:' + t + '====';
//|   const b = zh.findIndex(l => l === header);
//|   const e = zh.findIndex((l, i) => i > b && l === '// ====EMBED-END====');
//|   if (b === -1 || e === -1) { console.log(t, 'MARKER NOT FOUND'); allOk = false; continue; }
//|   const restored = zh.slice(b + 1, e).map(l => l.replace(/^\/\/\| ?/, '')).join('\n');
//|   const disk = fs.readFileSync(t, 'utf8').replace(/\s+$/, '');
//|   const ok = restored === disk;
//|   if (!ok) allOk = false;
//|   console.log(t, ok ? 'OK 逐字节一致' : 'MISMATCH len ' + restored.length + ' vs ' + disk.length);
//| }
//| console.log('内嵌工具', names.length, '个');
//| process.exit(allOk ? 0 : 1);
// ====EMBED-END====
// ====EMBED:detect-surface.js====
//| // detect-surface.js — 统计汉化版脚本自身的「可被游戏检测到」API 触点（只读，不含维护块与注释）
//| // 用法: node detect-surface.js <汉化版.user.js>
//| const fs = require('fs');
//| const file = process.argv[2];
//| if (!file) { console.error('用法: detect-surface.js <脚本>'); process.exit(1); }
//| let src = fs.readFileSync(file, 'utf8');
//| 
//| // 1) 摘掉 ZH-MAINTENANCE 块（内嵌工具源码会虚增计数）。必须整行锚定：块里自嵌的
//| //    build-maintenance 副本含标记字面量（'//| const END = …' 行），子串匹配会少摘一段。
//| const B = '// ====ZH-MAINTENANCE-BEGIN====';
//| const E = '// ====ZH-MAINTENANCE-END====';
//| const lines = src.split('\n');
//| const bi = lines.findIndex(l => l === B);
//| const ei = lines.findIndex((l, i) => i > bi && l === E);
//| let blockChars = 0;
//| if (bi >= 0 && ei > bi) {
//|   blockChars = lines.slice(bi, ei + 1).join('\n').length;
//|   src = lines.slice(0, bi).concat(lines.slice(ei + 1)).join('\n');
//| }
//| 
//| // 2) 去掉整行注释与块注释，避免文档里的字样被算成触点
//| src = src.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
//| src = src.replace(/\/\*[\s\S]*?\*\//g, '');
//| 
//| const pats = {
//|   'setInterval(': /setInterval\(/g,
//|   'setTimeout(': /setTimeout\(/g,
//|   'requestAnimationFrame(': /requestAnimationFrame\(/g,
//|   'fetch(': /(^|[^A-Za-z0-9_$.])fetch\(/g,
//|   'XMLHttpRequest': /XMLHttpRequest/g,
//|   'GM_xmlhttpRequest(': /GM_xmlhttpRequest\(/g,
//|   'localStorage.setItem(': /localStorage\.setItem\(/g,
//|   'localStorage.getItem(': /localStorage\.getItem\(/g,
//|   'Object.defineProperty(': /defineProperty\(/g,
//|   'Proxy(': /(^|[^A-Za-z0-9_$.])Proxy\(/g,
//|   'addEventListener(': /addEventListener\(/g,
//|   'MutationObserver': /MutationObserver/g,
//|   'Function(': /(^|[^A-Za-z0-9_$.])Function\(/g,
//|   'eval(': /(^|[^A-Za-z0-9_$.])eval\(/g,
//|   'Worker/importScripts': /new Worker\(|importScripts\(/g,
//|   'navigator': /navigator\./g,
//| };
//| const out = {};
//| for (const [k, re] of Object.entries(pats)) out[k] = (src.match(re) || []).length;
//| 
//| // 3) 写键审计
//| const writes = [...new Set((src.match(/localStorage\.setItem\(\s*([^,)]+)/g) || []).map(s => s.replace(/localStorage\.setItem\(\s*/, '')))];
//| const gmWrites = [...new Set((src.match(/GM_setValue\(\s*['"`]([^'"`]+)/g) || []))];
//| console.log(JSON.stringify({ counts: out, setItemKeys: writes, gmKeys: gmWrites, blockChars, codeChars: src.length }, null, 1));
// ====EMBED-END====
// ====EMBED:upg/build-zh-v06.js====
//| // 从 v0.6 bundle × 官方简中包重建 ZH_ZONE（地点名）与 ZH_FORM（形态名）候选表。
//| // 用法: node build-zh-v06.js   → zh-zone-v06.json / zh-form-v06.json / zh-form-missing.json
//| // 与旧 build-zh-zone-form.js 的差别：新版 bundle 同时挂 window.I18N（界面串）与 window.I18N_DATA（图鉴串）；
//| // 形态键改为从 bundle 全量提取。
//| const fs = require('fs');
//| const app = fs.readFileSync('app.js', 'utf8');
//| const window = {};
//| eval(fs.readFileSync('lang-zh.js', 'utf8'));
//| eval(fs.readFileSync('lang-en.js', 'utf8'));
//| const zh = window.I18N['zh-Hans'];
//| const en = window.I18N.en;
//| console.log('zh UI keys:', Object.keys(zh).length, 'en UI keys:', Object.keys(en).length);
//| 
//| function litFrom(marker, from = 0) {
//|   const anchor = app.indexOf(marker, from);
//|   if (anchor < 0) throw new Error('marker not found: ' + marker);
//|   const i = app.indexOf('[', anchor);
//|   let depth = 0, inStr = null;
//|   for (let j = i; j < app.length; j++) {
//|     const c = app[j];
//|     if (inStr) { if (c === '\\') { j++; continue; } if (c === inStr) inStr = null; continue; }
//|     if ('"\'`'.includes(c)) { inStr = c; continue; }
//|     if (c === '[') depth++;
//|     else if (c === ']') { depth--; if (!depth) return app.slice(i, j + 1); }
//|   }
//|   throw new Error('unbalanced literal at ' + marker);
//| }
//| const JS_GLOBALS = new Set(Object.getOwnPropertyNames(globalThis));
//| const STUB = new Proxy(function () {}, { get: (t, k) => (k === Symbol.unscopables ? undefined : STUB), apply: () => STUB });
//| const scope = new Proxy({ a: STUB }, {
//|   has: (t, k) => typeof k === 'string' && !JS_GLOBALS.has(k),
//|   get: (t, k) => (k === Symbol.unscopables ? undefined : (k in t ? t[k] : STUB)),
//| });
//| const chapters = new Function('__s', 'with (__s) { return (' + litFrom('CHAPTERS:[').replace(/a\.UNOWN\.ids/g, '[]') + '); }')(scope);
//| console.log('chapters:', chapters.length, JSON.stringify(chapters.reduce((m, c) => (m[c.reg || 'kanto'] = (m[c.reg || 'kanto'] || 0) + 1, m), {})));
//| 
//| // —— 地点名：章节 steps[].name + 传说区名 + 联盟/道馆等出现在 UI 的串 ——
//| const zoneNames = new Set();
//| for (const c of chapters) {
//|   for (const s of (c.steps || [])) if (s.name) zoneNames.add(s.name);
//|   if (c.name) zoneNames.add(c.name);
//| }
//| const zLeg = litFrom('=[{id:145').length;   // sanity: legend zone literal reachable
//| console.log('legend literal length:', zLeg);
//| const legendNames = new Set();
//| for (const m of app.matchAll(/,zone:"([^"]+)"/g)) legendNames.add(m[1]);
//| for (const n of legendNames) zoneNames.add(n);
//| 
//| const ZH_ZONE = {}; const zoneMissing = [];
//| for (const fr of zoneNames) {
//|   const enName = en[fr] || fr;
//|   const z = zh[fr] || zh[enName];
//|   if (!z) { zoneMissing.push(fr); continue; }
//|   ZH_ZONE[fr] = z;
//|   if (enName !== fr) ZH_ZONE[enName] = z;
//| }
//| console.log('zone names:', zoneNames.size, 'entries:', Object.keys(ZH_ZONE).length, 'missing:', zoneMissing.length, zoneMissing.slice(0, 20));
//| 
//| // —— 形态名：bundle 里全部 form:"…" 值（FR）+ 其英文别名 ——
//| const formVals = new Set();
//| for (const m of app.matchAll(/,form:"([^"]+)"/g)) formVals.add(m[1]);
//| for (const m of app.matchAll(/\bform:"([^"]+)"/g)) formVals.add(m[1]);
//| const ZH_FORM = {}; const formMissing = [];
//| for (const fr of formVals) {
//|   const enName = en[fr] || fr;
//|   const z = zh[fr] || zh[enName];
//|   if (!z) { formMissing.push(fr); continue; }
//|   ZH_FORM[fr] = z;
//|   if (enName !== fr) ZH_FORM[enName] = z;
//| }
//| console.log('form values:', formVals.size, 'entries:', Object.keys(ZH_FORM).length, 'missing:', formMissing.length, formMissing);
//| 
//| // —— 徽章键：CONFIG 的 BADGE_IMG{,_REGION} 板子 + bundle 里 badge:"…" 条件值（冠军/传说类只在其中）——
//| // 游戏 UI 的键是 'Badge <FR>'（Badge Roche → 灰色徽章）；冠军与传说徽章没有 Badge 前缀键，走裸键（Maître Kalos → 卡洛斯冠军）。
//| const badgeKeys = new Set();
//| for (const m of app.matchAll(/\bbadge:\s*"([^"]+)"/g)) badgeKeys.add(m[1]);
//| for (const m of app.matchAll(/BADGE_IMG[A-Z_]*:\{([^}]*)\}/g)) {
//|   for (const k of m[1].matchAll(/"([^"]+)":\d+|([^\s,{"][^,:"]*):\d+/g)) badgeKeys.add((k[1] ?? k[2] ?? '').trim());
//| }
//| const ZH_BADGE = {}; const badgeMissing = [];
//| for (const fr of [...badgeKeys].filter(Boolean)) {
//|   const enName = en[fr] || fr;
//|   const z = zh[fr] || zh[enName];
//|   const zp = zh['Badge ' + fr] || zh['Badge ' + enName];
//|   if (!z && !zp) { badgeMissing.push(fr); continue; }
//|   ZH_BADGE[fr] = { bare: z || null, full: zp || null, en: enName };
//| }
//| console.log('badge keys:', badgeKeys.size, 'resolved:', Object.keys(ZH_BADGE).length, 'missing:', badgeMissing.length, badgeMissing.slice(0, 20));
//| 
//| fs.writeFileSync('zh-zone-v06.json', JSON.stringify(ZH_ZONE));
//| fs.writeFileSync('zh-form-v06.json', JSON.stringify(ZH_FORM));
//| fs.writeFileSync('zh-badge-v06.json', JSON.stringify(ZH_BADGE));
//| fs.writeFileSync('zh-form-missing-v06.json', JSON.stringify({ zone: zoneMissing, form: formMissing, badge: badgeMissing }));
//| 
//| // —— 章节名：CHAPTERS[].name（道馆/徽章/联盟等，zhChapterName 的静态回退）+ 徽章键（zhBadgeName 的回退）——
//| const chapNames = new Set(chapters.map(c => c.name).filter(Boolean));
//| for (const [fr, v] of Object.entries(ZH_BADGE)) { chapNames.add(fr); if (v.full) chapNames.add('Badge ' + fr); }
//| const ZH_CHAPTER_NEW = {}; const chapMissing = [];
//| for (const fr of chapNames) {
//|   const enName = en[fr] || fr;
//|   const z = zh[fr] || zh[enName];
//|   if (!z) { chapMissing.push(fr); continue; }
//|   ZH_CHAPTER_NEW[fr] = z;
//|   if (enName !== fr) ZH_CHAPTER_NEW[enName] = z;
//| }
//| console.log('chapter names:', chapNames.size, 'entries:', Object.keys(ZH_CHAPTER_NEW).length, 'missing:', chapMissing.length, chapMissing.slice(0, 20));
//| fs.writeFileSync('zh-chapter-v06.json', JSON.stringify(ZH_CHAPTER_NEW));
//| console.log('written zh-zone-v06.json / zh-form-v06.json / zh-badge-v06.json / zh-chapter-v06.json');
//| console.log('sample:', 'Route 10 →', ZH_ZONE['Route 10'], '| Lumiose City →', ZH_ZONE['Lumiose City'], '| Méga →', ZH_FORM['Méga'], '| Coléoptère →', ZH_BADGE['Coléoptère'], '| Badge Coléoptère →', ZH_CHAPTER_NEW['Badge Coléoptère']);
// ====EMBED-END====
// ====EMBED:apply-zh-v06.js====
//| // 把 upg/ 下用官方语言包重建出的 ZH_ZONE / ZH_FORM / ZH_CHAPTER 合并进汉化版，并把卡洛斯补进 ZH_REGION。
//| // 口径：只补缺失键，绝不覆盖脚本里既有的手工键（旧表含 bundle 里没有的短别名）。
//| // 用法: node apply-zh-v06.js [目标汉化版.user.js]   （默认取本目录正式汉化版；输入/输出路径均以本文件所在目录为基准，与 CWD 无关）
//| const fs = require('fs');
//| const path = require('path');
//| const ROOT = __dirname;
//| // 目标脚本：命令行第一个参数，否则取本目录下唯一的正式汉化版（排除 _zh* 备份与 loader）
//| const target = process.argv[2] || (() => {
//|   const cands = fs.readdirSync(ROOT)
//|     .filter(f => /^PokeCatch-Team-Optimizer-.*汉化版\.user\.js$/.test(f) && !/^_/.test(f))
//|     .map(f => path.join(ROOT, f));
//|   if (!cands.length) throw new Error('找不到目标汉化版脚本，请显式传入路径');
//|   return cands[0];
//| })();
//| let src = fs.readFileSync(target, 'utf8');
//| 
//| /**
//|  * 真实表声明的行首锚点：必须是「行首缩进 + const NAME = {」。
//|  * ZH-MAINTENANCE 块里存有这些构建脚本的副本（`//| const ZH_ZONE = {};`），
//|  * 只按子串 indexOf 会先命中注释副本，把整张表塞进注释行 —— 必须排除。
//|  */
//| function declAt(name) {
//|   const re = new RegExp('(^|\\n)[ \\t]*const ' + name + ' = \\{', 'm');
//|   const m = re.exec(src);
//|   if (!m) throw new Error('table not found: ' + name);
//|   return m.index + m[0].indexOf('const ');
//| }
//| /** `const NAME = {…}` 的字面量边界（字符串感知的花括号匹配） */
//| function literalRange(name) {
//|   const at = declAt(name);
//|   const i = src.indexOf('{', at);
//|   let depth = 0, inStr = null;
//|   for (let j = i; j < src.length; j++) {
//|     const c = src[j];
//|     if (inStr) { if (c === '\\') { j++; continue; } if (c === inStr) inStr = null; continue; }
//|     if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
//|     if (c === '{') depth++;
//|     else if (c === '}') { depth--; if (!depth) return { start: i, end: j + 1 }; }
//|   }
//|   throw new Error('unbalanced literal: ' + name);
//| }
//| /** 现有表若是 JS 字面量（非严格 JSON），eval 读取，再统一以 JSON 形式写回 */
//| function readTable(start, end) {
//|   const raw = src.slice(start, end);
//|   try { return JSON.parse(raw); } catch { return (0, eval)('(' + raw + ')'); }
//| }
//| function mergeTable(name, additions, label) {
//|   const { start, end } = literalRange(name);
//|   const cur = readTable(start, end);
//|   const before = Object.keys(cur).length;
//|   const added = [], conflicted = [];
//|   for (const [k, v] of Object.entries(additions)) {
//|     if (k in cur) { if (cur[k] !== v) conflicted.push(k + ': 保留 ' + cur[k] + '（重建为 ' + v + '）'); continue; }
//|     cur[k] = v; added.push(k);
//|   }
//|   src = src.slice(0, start) + JSON.stringify(cur) + src.slice(end);
//|   console.log(label + ':', before, '→', Object.keys(cur).length, '| 新增', added.length,
//|     '| 与既有值不一致', conflicted.length, '| 锚点行', src.slice(0, start).split('\n').length);
//|   if (conflicted.length) console.log('   ', conflicted.slice(0, 12).join('\n    '));
//|   return { added, conflicted };
//| }
//| 
//| const zone = JSON.parse(fs.readFileSync(path.join(ROOT, 'upg/zh-zone-v06.json'), 'utf8'));
//| const chapter = JSON.parse(fs.readFileSync(path.join(ROOT, 'upg/zh-chapter-v06.json'), 'utf8'));
//| const form = JSON.parse(fs.readFileSync(path.join(ROOT, 'upg/zh-form-v06.json'), 'utf8'));
//| // 官方包把这四个形态词留空（bundle 里没有对应 UI 键）：按游戏 zh 包的模板补官方口径
//| Object.assign(form, {
//|   'Méga X': '超级X', 'Mega X': '超级X', 'Méga Y': '超级Y', 'Mega Y': '超级Y',
//|   'Primo': '原始回归', 'Primal': '原始回归', 'Troizépi': '刺刺耳', 'Spiky-eared': '刺刺耳', 'Spiky-Eared': '刺刺耳',
//| });
//| mergeTable('ZH_CHAPTER', chapter, 'ZH_CHAPTER');
//| mergeTable('ZH_FORM', form, 'ZH_FORM');
//| mergeTable('ZH_ZONE', zone, 'ZH_ZONE');
//| 
//| // 地区名：卡洛斯（同一行尾的 `};`，不用 indexOf('};') 以免跨行误命中）
//| const regAt = declAt('ZH_REGION');
//| const regEnd = src.indexOf('}', src.indexOf('{', regAt));
//| const regHead = src.slice(regAt, regEnd + 1);
//| if (!/kalos/.test(regHead)) {
//|   src = src.slice(0, regEnd) + ", kalos: '卡洛斯'" + src.slice(regEnd);
//|   console.log('ZH_REGION: + kalos 卡洛斯');
//| } else {
//|   console.log('ZH_REGION: kalos 已存在，跳过');
//| }
//| fs.writeFileSync(target, src);
//| console.log('written', target, 'bytes:', src.length);
// ====EMBED-END====
// ====ZH-MAINTENANCE-END====
(() => {
  'use strict';
  // one instance per page load (a second injection would fight over the same panel)
  if (window.__pcopt) return;

  /* ------------------------------------------------------------------ *
   * 0. Small helpers
   * ------------------------------------------------------------------ */
  const SAVE_KEY = 'gachamon-save-v1';
  const VERSION = '1.20.8';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fmt = n => (Math.round(n * 10) / 10).toLocaleString('en-US');
  // the bundle's own spawn filters (a.Game Y + the method multipliers), verbatim from the pool builder
  const SPECIAL_ENCOUNTER_RE = /gift|static|npc-trade|pokeflute|squirt-bottle|roaming|honey-tree|pokemon-ranger|feebas-tile/;
  const ANY_SPAWN_METHOD_RE = /walk|surf|rod/;
  const RARE_ENCOUNTER_RE = /headbutt|rock-smash/;
  // the bundle's own indoor-area test (a.DAYTIME aa): indoors the daytime never re-weights a spawn
  const INDOOR_AREA_RE = /cave|tunnel|tower|mansion|silph|power-plant|well|ruins-of-alph-interior|ice-path|whirl|mortar|falls|dragons-den|seafoam|mt-moon|victory-road|-b?\d+f\b|underground|dojo|rocket-hq|house|lab|department|game-corner|pokemon-center|mt-silver-(?!outside)/;
  /** Same STAB rule as the game: a move that shares one of the attacker's types hits ×1.5. */
  const stabOf = (types, type) => (types || []).includes(type) ? 1.5 : 1;
  /** Tell the game's own inputs that the script changed their value. */
  const syncInput = el => el.dispatchEvent(new Event('input', { bubbles: true }));
  /** The game's team-picker header element (raids, legend zones, elite league). */
  const pickHead = () => document.querySelector('#evt-pick-head');
  /** Card size on the game's own breakpoints: it goes compact under 640px. */
  const cardSize = () => matchMedia('(max-width: 640px)').matches ? 52 : 72;
  /** The visible "CONTINUE" button of the battle/result UI, in whichever language pack is active.
   * Hidden screens keep their own buttons in the DOM: the rendered map's current-chapter `.mp-go`
   * row button reads "继续"/"Continuer" and used to trap gotoMapScreen before it could click the map nav. */
  const isContinueBtn = b => /^(CONTINUE|继续|Continue|Continuer)$/i.test((b.textContent || '').trim())
    && b.getClientRects().length > 0 && !b.closest('#screen-map');
  const findContinueBtn = () => [...document.querySelectorAll('button')].find(isContinueBtn);
  // the game's team-picker header names the boss after "vs" / "contre" / "对" (the "vs." abbreviation appears too)
  const PICKER_VS_RE = /(?:\b(?:vs\.?|contre)|对)\s+(.+)$/i;

  const store = {
    get(key, dflt) {
      try {
        if (typeof GM_getValue === 'function') return GM_getValue(key, dflt);
        const raw = localStorage.getItem('pcopt:' + key);
        return raw == null ? dflt : JSON.parse(raw);
      } catch { return dflt; }
    },
    set(key, val) {
      try {
        if (typeof GM_setValue === 'function') return GM_setValue(key, val);
        localStorage.setItem('pcopt:' + key, JSON.stringify(val));
      } catch { /* quota: keep the cached copy in memory only */ }
    },
  };

  // Cross-origin GET (pokemondb does not send CORS headers).
  function httpGet(url) {
    if (typeof GM_xmlhttpRequest === 'function') {
      return new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: 'GET', url, timeout: 20000,
          onload: r => (r.status >= 200 && r.status < 300) ? resolve(r.responseText) : reject(new Error('HTTP ' + r.status)),
          onerror: () => reject(new Error('network error')),
          ontimeout: () => reject(new Error('timeout'))
        });
      });
    }
    return fetch(url, { credentials: 'omit' }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
  }
  const httpGetJson = url => httpGet(url).then(t => JSON.parse(t));

  /* ------------------------------------------------------------------ *
   * 0b. Console log: every action goes through here, prefixed [pcopt],
   *     so a game update that breaks something is visible in the console
   *     (and in window.__pcopt.logs) instead of failing silently.
   * ------------------------------------------------------------------ */
  const LOG_MAX = 400;
  const logs = [];
  function log(level, action, detail) {
    const entry = { at: new Date().toISOString(), level, action, detail };
    logs.push(entry);
    if (logs.length > LOG_MAX) logs.shift();
    const line = '[pcopt] ' + action;
    const fn = level === 'error' ? console.error : level === 'warn' ? console.warn
      : level === 'debug' ? console.debug : console.log;
    if (detail === undefined) fn(line); else fn(line, detail);
  }
  const logError = (action, e) => log('error', action, (e && e.message) || String(e));

  /* ------------------------------------------------------------------ *
   * 1. Game data: parsed from the bundle the page itself loaded
   * ------------------------------------------------------------------ */
  const UNOWN_IDS = [201, ...Array.from({ length: 28 }, (_, i) => 20101 + i)];

  function literalAt(src, start) {
    const open = src[start], close = open === '[' ? ']' : '}';
    let depth = 0, str = null, esc = false;
    for (let j = start; j < src.length; j++) {
      const c = src[j];
      if (str) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === str) str = null;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') { str = c; continue; }
      if (c === open) depth++;
      else if (c === close) { depth--; if (depth === 0) return src.slice(start, j + 1); }
    }
    throw new Error('unbalanced literal');
  }

  function literalAfter(src, marker, from = 0) {
    const i = src.indexOf(marker, from);
    if (i < 0) throw new Error('marker not found: ' + marker);
    let start = -1;
    if (marker.endsWith('[') || marker.endsWith('{')) start = i + marker.length - 1;
    else for (let j = i + marker.length; j < src.length; j++) {
      if (src[j] === '[' || src[j] === '{') { start = j; break; }
    }
    if (start < 0) throw new Error('no literal after ' + marker);
    return literalAt(src, start);
  }

  /** Every literal that follows a marker (the game extends some tables with Object.assign). */
  function literalsAfter(src, marker) {
    const out = [];
    let from = 0, at;
    while ((at = src.indexOf(marker, from)) >= 0) {
      from = at + marker.length;
      let start = -1;
      for (let j = from; j < src.length; j++) {
        if (src[j] === '[' || src[j] === '{') { start = j; break; }
      }
      if (start < 0) break;
      out.push(literalAt(src, start));
    }
    return out;
  }

  const evalLit = (lit, stub = {}) => Function('a', 'return (' + lit + ')')(stub);

  /**
   * Evaluate a data literal that reads minified variables of the bundle scope
   * (game helpers, cond constants). Unknown identifiers become door conditions.
   * Table names are rebuilt by the minifier on every game update, so the parser
   * never depends on them: it only looks at the shape of the data.
   */
  const JS_GLOBALS = new Set(['Infinity', 'NaN', 'undefined', 'Math', 'JSON', 'Object', 'Array',
    'String', 'Number', 'Boolean', 'Date', 'Symbol', 'parseInt', 'parseFloat', 'isNaN',
    'isFinite', 'RegExp', 'Map', 'Set', 'BigInt', 'Promise', 'Error', 'console']);
  function evalSandbox(lit, defaults = {}) {
    const scope = new Proxy(defaults, {
      has: (t, k) => typeof k === 'string' && !JS_GLOBALS.has(k) && !(k in t),
      get: (t, k) => {
        if (k === Symbol.unscopables) return undefined;
        if (k in t) return t[k];
        return (...args) => ({ cond: { kind: 'door', key: String(args[0] ?? k) } });
      }
    });
    return new Function('__scope', 'with (__scope) { return (' + lit + '); }')(scope);
  }

  /** Minified names may contain $ (v0.6.2 ships ELITE_CHROMA:$a), so escape before regex use. */
  const rxId = n => String(n).replace(/[$.*+?^{}()|[\]\\]/g, '\\$&');

  /** Every `name = <literal>` in the bundle (minified names are reused in several scopes). */
  function defLiterals(src, name, open) {
    const out = [];
    const re = new RegExp('(^|[^\\w$.])' + rxId(name) + '\\s*=', 'g');
    let m;
    while ((m = re.exec(src))) {
      let at = m.index + m[0].length;
      while (/\s/.test(src[at])) at++;
      if (src[at] !== open) continue;
      try { out.push(literalAt(src, at)); } catch { /* not a plain literal */ }
    }
    return out;
  }

  /** The value the game publishes under `a.<module>` (public names survive minification). */
  function moduleNames(src, module) {
    const at = src.indexOf('a.' + module + '={');
    if (at < 0) return null;
    try {
      const table = literalAt(src, src.indexOf('{', at));
      const names = {};
      for (const m of table.matchAll(/([A-Za-z_$][\w$]*):([A-Za-z_$][\w$]*)/g)) names[m[1]] = m[2];
      return names;
    } catch { return null; }
  }

  function bundleUrl() {
    const src = $$('script[src]').map(s => s.src).find(u => /\/bundle\/app\.[0-9a-f]+\.js$/.test(u));
    return src || null;
  }

  /**
   * The Mega stone source tables (v0.6). Every one of them is a module-local literal, so the
   * minified names carry no information: each block is found by the data that starts it, and the
   * numbers that live in the names around it (the shiny chance, the spot rate and the gap between
   * two spot attempts) are read off the same window.
   */
  function parseMegaStones(src, cfg) {
    const wild = src.indexOf('[{gem:"venusaurite"');
    if (wild < 0) throw new Error('未找到野生 Mega 石表');
    const out = { wild: evalLit(literalAt(src, wild)), spots: [], rank: {}, legendStones: {} };
    const shiny = /(?:[\w$]+)=([\d.]+),[\w$]+=$/.exec(src.slice(Math.max(0, wild - 80), wild));
    out.shiny = shiny ? +shiny[1] : 0.1;
    const spot = src.indexOf('[{gem:"gengarite"');
    if (spot >= 0) {
      out.spots = evalLit(literalAt(src, spot));
      const knobs = /(?:[\w$]+)=([\d.]+),(?:[\w$]+)=(\d+),[\w$]+=$/.exec(src.slice(Math.max(0, spot - 60), spot));
      out.spotRate = knobs ? +knobs[1] : 0.01;
      out.spotEvery = knobs ? +knobs[2] : 15;
    }
    const rank = /=\{\d+:"gardevoirite",\d+:"salamencite",\d+:"garchompite"[^}]*\}/.exec(src);
    if (rank) out.rank = evalLit(rank[0].slice(1));
    const tower = /=\{key:"metagrossite",floor:\d+,shiny:\d+\}/.exec(src);
    if (tower) {
      out.tower = evalLit(tower[0].slice(1));
      // the milestone ids follow it, in the order the game reads them: the pension egg species, the
      // species whose hatches feed the Audino counter, and how many hatches the stone needs.
      const tail = /=(\d+),[\w$]+=(\d+),[\w$]+=(\d+),/.exec(src.slice(tower.index + tower[0].length));
      if (tail) { out.eggSpecies = +tail[1]; out.hatchSpecies = +tail[2]; out.hatchNeed = +tail[3]; }
    }
    const legend = /=\{\d+:"mewtwonite-x"[^}]*\}/.exec(src);
    if (legend) out.legendStones = evalLit(legend[0].slice(1));
    // the game hall coin pusher keeps one stone to itself: a Mega ball surfaces every N balls.
    const push = src.indexOf('="alakazite"');
    if (push >= 0) {
      out.push = { key: 'alakazite', every: 3300 };
      const pity = /[,;({[][\w$]{1,4}=(\d{3,6}),[\w$]{1,4}=\d{3,4};/.exec(src.slice(push, push + 1200));
      if (pity) out.push.every = +pity[1];
    }
    out.rankMax = cfg?.UNDERGROUND?.RANK_MAX ?? 5;
    out.cave = cfg?.UNDERGROUND?.MEGA_STONES || null;
    return out;
  }

  /** The Mega chapter raids (v0.6): the boss each Mega stone hangs on, and what makes it appear. */
  function parseMegaRaids(src) {
    const at = /=\[\{key:"[a-z-]+",mega:\d+,reg:"[a-z]+",chapter:"/.exec(src);
    if (!at) throw new Error('未找到 Mega 首领表');
    const rows = evalLit(literalAt(src, at.index + 1));
    if (!Array.isArray(rows) || !rows.length || !rows.every(r => r && r.key && r.chapter)) throw new Error('Mega 首领表形状不符');
    return rows;
  }

  /** Extract the game's static tables from its own bundle. */
  async function parseBundle(url) {
    const t0 = Date.now();
    log('info', 'bundle: fetching', url);
    const src = await httpGet(url);
    log('debug', 'bundle: fetched', { bytes: src.length, ms: Date.now() - t0 });

    const table = (label, required, fn) => {
      try {
        const v = fn();
        if (v == null) throw new Error('未找到');
        log('debug', 'bundle: table ok', { label, size: Array.isArray(v) ? v.length : Object.keys(v).length });
        return v;
      } catch (e) {
        log('error', 'bundle: table failed', { label, error: e.message });
        if (required) throw new Error('游戏更新改变了 bundle：' + label + ' — ' + e.message);
        return null;
      }
    };
    const read = (marker, defaults) => () => {
      const lit = literalAfter(src, marker);
      try { return evalLit(lit, defaults); } catch { return evalSandbox(lit, defaults); }
    };

    const dex = table('POKEDEX', true, read('a.POKEDEX='));
    const moves = table('MOVES', true, read('a.MOVES='));
    const chart = table('TYPE_CHART', true, read('a.TYPE_CHART='));
    const evo = table('EVOLUTIONS', true, read('a.EVOLUTIONS='));
    const enc = table('ENCOUNTERS', true, read('a.ENCOUNTERS='));
    for (const lit of literalsAfter(src, 'Object.assign(a.ENCOUNTERS,')) Object.assign(enc, evalLit(lit));
    const regions = table('REGIONS', true, () => {
      const at = src.indexOf('REGIONS:[{key:');
      if (at < 0) throw new Error('未找到标记');
      // v0.6 pads the list with name-only placeholders (Alola, Galar, Paldea): no key, no dex,
      // and the whole script addresses regions by key, so they are not regions yet.
      const all = evalSandbox(literalAt(src, at + 8));
      const playable = all.filter(r => r && r.key);
      if (playable.length < all.length) log('debug', 'bundle: region placeholders skipped', { skipped: all.length - playable.length });
      return playable;
    });
    const cfg = table('CONFIG', true, read('a.CONFIG='));
    // the boss-status knobs drive the legend credit: say it once when the bundle lost them
    for (const knob of ['BOSS_STATUS', 'STATUS_TEAM', 'STATUS_PARA_COST', 'STATUS_SURE', 'ROAMING', 'UNDERGROUND',
      'TEAM_APART', 'STATUS_RESIST', 'SIGNATURE_POWER', 'TASTES', 'NIGHT_DAMAGE', 'SAFARI_DAYS'])
      if (cfg[knob] == null) log('warn', 'bundle: knob missing — feature off', { knob });
    const chapters = table('CHAPTERS', true, () => {
      const lit = literalAfter(src, 'CHAPTERS:[').replace(/a\.UNOWN\.ids/g, JSON.stringify(UNOWN_IDS));
      try { return evalLit(lit); } catch { return evalSandbox(lit); }
    });
    const leagueTeams = table('LEAGUE_TEAMS', false, read('a.LEAGUE_TEAMS=')) || {};
    // v0.6 Mega stones: {key, mega} rows (no region field — the game defaults them to kalos). The
    // inventory lives in the save, so all the script needs is which species each gem unlocks.
    const megaGems = table('MEGA_GEMS', false, read('a.MEGA_GEMS=')) || [];
    // where those stones (and the eight legendary Mega forms without one) actually come from
    const megaStones = table('MEGA_STONES', false, () => parseMegaStones(src, cfg));
    const megaRaids = table('MEGA_RAIDS', false, () => parseMegaRaids(src)) || [];
    // optional: a missing table disables only the special-spawn hunter
    const habitats = table('HABITATS', false, read('a.HABITATS=')) || {};
    // ── forms, the Kalos region and the Mega evolutions (v0.6) ─────────────────────────────
    // the dex literal has no forms: the bundle builds them inside a.FORMS(), which is no longer a
    // plain array. It reads `const o={<formId>:[[lvl,move],…]}, n=[{id,base,form,…},…,
    // …a.KALOS?.forms||[], …(a.KALOS?.megas||[]).filter(B=>a.POKEDEX.some(m=>m.id===B.base))
    // .map(B=>({…B,mega:!0,region:"kalos"}))]` and then registers `a.EVOLUTIONS[B.id]=B.evo` for
    // the forms that evolve on their own. The array is found by its shape (= [{id:<n>,base:)
    // because the minified names change with every update, and evalLit binds `a` so the Kalos
    // spreads resolve against the tables parsed above.
    const kalos = table('KALOS', false, () => evalSandbox(literalAfter(src, 'a.KALOS='))) || null;
    const formsAnchor = src.indexOf('a.FORMS=function(){');
    const formList = table('FORMS', false, () => {
      if (formsAnchor < 0) throw new Error('未找到标记');
      const at = /=\[\{id:\d+,base:/.exec(src.slice(formsAnchor));
      if (!at) throw new Error('未找到形态数组');
      const lit = literalAt(src, formsAnchor + at.index + 1);
      try { return evalLit(lit, { KALOS: kalos, POKEDEX: dex, EVOLUTIONS: evo }); }
      catch (e) {
        log('warn', 'bundle: FORMS spreads unreadable — Kalos forms and Mega missing', e.message);
        return evalSandbox(lit);
      }
    }) || [];
    // the Mega move overrides the game keeps in the map beside that array
    const formLearn = table('FORMS.LEARN', false, () => {
      const at = /a\.FORMS=function\(\)\{const [\w$]+\s*=\s*\{/.exec(src);
      if (!at) throw new Error('未找到标记');
      return evalSandbox(literalAt(src, at.index + at[0].length - 1));
    }) || {};
    const forms = {};
    for (const f of formList) {
      if (!f || f.id == null || f.base == null) continue;
      // keep types/stats too: the elite chart scores form-only legend zones
      forms[f.id] = {
        base: f.base, form: f.form, slug: f.slug, types: f.types, stats: f.stats,
        ...(f.mega ? { mega: true } : {}), ...(f.tag ? { tag: f.tag } : {}),
        ...(f.region ? { region: f.region } : {}),
      };
      // a form with its own evolution line is written into EVOLUTIONS at boot (Flabébé jaune…)
      if (Array.isArray(f.evo) && f.evo.length) evo[f.id] = f.evo;
    }
    log('debug', 'bundle: table ok', { label: 'FORMS', size: Object.keys(forms).length });
    // the forms the picker collapses to their base species (Deoxys, Kyurem, …): FORMS.single
    const formSingles = table('FORM_SINGLES', false, () => {
      const out = { bases: {}, of: {} };
      for (const f of formList) {
        if (!f?.single || f.base == null) continue;
        out.bases[f.base] = true;
        out.of[f.id] = f.base;
      }
      return out;
    }) || { bases: {}, of: {} };
    // v0.6 also appends evolution rows after the literal: a.EVOLUTIONS[677]=[...(a.EVOLUTIONS[677]||[]),{to:67801,…}]
    for (const m of src.matchAll(/a\.EVOLUTIONS\[(\d+)\]\s*=\s*\[/g)) {
      try {
        const lit = literalAt(src, m.index + m[0].length - 1)
          .replace(/^\[\s*\.\.\.a\.EVOLUTIONS\[\d+\]\s*(?:\|\|\s*\[\])?\s*,?\s*/, '[');
        const rows = evalLit(lit);
        if (Array.isArray(rows) && rows.length) evo[m[1]] = [...(evo[m[1]] || []), ...rows];
      } catch (e) { log('debug', 'bundle: EVOLUTIONS append skipped', e.message); }
    }
    // phase boundaries: the bundle literal; the defaults are the values it has always carried
    const daytime = table('DAYTIME', false, () => {
      const at = src.indexOf('[{key:"morning",from:');
      if (at < 0) throw new Error('未找到标记');
      return evalSandbox(literalAt(src, at)).map(p => ({ key: p.key, from: +p.from }));
    }) || [{ key: 'morning', from: 8 }, { key: 'day', from: 10 }, { key: 'night', from: 20 }];
    const baseExp = table('BASE_EXP', false, read('a.BASE_EXP=')) || {};
    // item names: the base table, then the game's own story/berry extension
    const itemNames = table('ITEM_NAMES', false, () => {
      const out = read('a.ITEM_NAMES=')();
      for (const lit of literalsAfter(src, 'Object.assign(a.ITEM_NAMES||{},'))
        try { Object.assign(out, evalLit(lit, { CONFIG: { PENSION: { BERRIES: {} }, BUFF_BERRIES: {} } })); } catch { /* plain pair table only */ }
      return out;
    }) || {};
    // the moves that can inflict a status: the learnset grading counts them as usable
    const statusMoves = table('STATUS.MOVES', false, () => {
      const anchor = src.indexOf('a.STATUS=function(){');
      if (anchor < 0) throw new Error('未找到标记');
      const brace = src.indexOf('{', anchor + 'a.STATUS=function(){'.length);
      return evalLit(literalAt(src, brace));
    }) || {};
    // the adventure page's own art: the scene catalog, the French place -> scene table and the bg fallback
    const scenes = table('SCENES', false, () => {
      const at = src.indexOf('a.SCENES=(');
      if (at < 0) throw new Error('未找到标记');
      const ret = src.indexOf('catalog:', at);
      const names = ret < 0 ? null : /catalog:([\w$]+),places:([\w$]+)/.exec(src.slice(ret, ret + 100));
      if (!names) throw new Error('未找到 catalog/places');
      const body = src.slice(at, ret);
      const decl = n => {
        const m = new RegExp('const\\s+' + rxId(n) + '\\s*=\\s*\\{').exec(body);
        if (!m) throw new Error('未找到 ' + n + ' 的声明');
        return body.indexOf('{', m.index);
      };
      const placesAt = decl(names[2]);
      // the catalog is built by its own statements (named scenes are added in loops), so run them: srcs like
      // johto-lac-colere-v2 come from the catalog entry, never from its key
      const catAt = body.search(new RegExp('const\\s+' + rxId(names[1]) + '\\s*=\\s*\\{'));
      const placesDecl = body.search(new RegExp('const\\s+' + rxId(names[2]) + '\\s*=\\s*\\{'));
      const full = evalSandbox('(function(){' + body.slice(catAt, placesDecl) + '\nreturn ' + names[1] + ';})()');
      const catalog = {};
      for (const [k, v] of Object.entries(full || {})) if (v && v.src) catalog[k] = v.src;
      if (!catalog[1] || !catalog[50] || Object.keys(catalog).length < 100) throw new Error('catalog 数据不合理');
      const bgAt = body.search(/\{prairie:\d+,forest:\d+/);
      const bg = bgAt < 0 ? {} : evalLit(literalAt(body, bgAt));
      // the Unova name -> scene table sits just before the bg map; the game resolves its nodes from it, not from places
      let unova = {};
      if (bgAt > 0) {
        const end = body.lastIndexOf('}', bgAt);
        const start = body.indexOf('{', body.lastIndexOf('const ', end));
        try {
          const litAt = start < 0 ? '' : literalAt(body, start);
          const t = litAt && start + litAt.length - 1 === end ? evalLit(litAt) : null;
          if (t && t['Route 1'] && Object.values(t).some(v => /^unys-/.test(v))) unova = t;
        } catch { /* a different table: Unova keeps the places fallback */ }
      }
      return { catalog, places: evalLit(literalAt(body, placesAt)), bg, unova };
    }) || null;
    // the badge order the game itself draws: the chapters name badges in French, the boards in English
    const badges = table('BADGE_IMG', false, () => {
      const out = {};
      // the Kalos board is new (v0.6) and its absence costs only that region's icons, so it is optional
      for (const [reg, marker, required] of [['kanto', 'BADGE_IMG:', true], ['johto', 'BADGE_IMG_JOHTO:', true],
        ['hoenn', 'BADGE_IMG_HOENN:', true], ['sinnoh', 'BADGE_IMG_SINNOH:', true], ['unova', 'BADGE_IMG_UNOVA:', true],
        ['kalos', 'BADGE_IMG_KALOS:', false]]) {
        const at = src.indexOf(marker);
        if (at < 0) {
          if (required) throw new Error('未找到标记：' + marker);
          log('warn', 'bundle: badge board missing — names shown in French', { reg });
          continue;
        }
        out[reg] = evalLit(literalAt(src, at + marker.length));
      }
      return out;
    }) || {};
    if (!scenes) log('warn', 'bundle: SCENES missing — farm and overnight scene thumbnails off');
    // legend zones live in the same bundle: reading them here means one fetch, not two
    let legends = null;
    try { legends = parseLegends(src, { CONFIG: cfg, POKEDEX: dex }); } catch (e) { logError('bundle: legends', e); }

    // a half-read table would poison the cache and every result: refuse it
    const checks = [
      ['POKEDEX', dex.length > 500],
      ['MOVES', Object.keys(moves).length > 100],
      ['EVOLUTIONS', Object.keys(evo).length > 50],
      ['ENCOUNTERS', Object.keys(enc).length > 20],
      ['REGIONS', regions.length > 1],
      ['CHAPTERS', chapters.length > 10],
      ['CONFIG', cfg && cfg.MAX_LEVEL > 0],
    ];
    const bad = checks.filter(([, ok]) => !ok).map(([label]) => label);
    if (bad.length) throw new Error('游戏更新改变了 bundle：数据不合理 ' + bad.join(', '));

    // The learnset builder keeps three exception tables side by side: moves protected from its
    // redundancy drop, the species that finish their list by borrowing a parent's graded one, and the
    // moves a species gives up before merging ancestors. Read them instead of hard-coding species ids.
    const learnExceptions = (() => {
      const anchor = src.search(/[A-Za-z_$][\w$]*=\{[0-9]+:\["[a-z-]+"\][^{}]*\},[A-Za-z_$][\w$]*=new Set\(\[[0-9]+\]\),[A-Za-z_$][\w$]*=\{[0-9]+:\["/);
      if (anchor < 0) return null;
      try {
        const first = src.indexOf('{', anchor);
        const protectedMoves = evalLit(literalAt(src, first));
        const setAt = src.indexOf('new Set([', first);
        const borrowParent = evalLit(literalAt(src, setAt + 8));
        const ownMoves = evalLit(literalAt(src, src.indexOf('{', src.indexOf(')', setAt))));
        return { protectedMoves, borrowParent, ownMoves };
      } catch (e) { logError('bundle: learn exceptions', e); return null; }
    })();

    const species = {};
    for (const s of dex) species[s.id] = { id: s.id, name: s.name, types: s.types, stats: s.stats, learn: s.learn, captureRate: s.captureRate, legendary: s.legendary, mythical: s.mythical, baby: s.baby, unique: s.unique };
    // the game merges its FORMS list into the same DEX map at boot, so a save can own a form or a
    // Mega by that id: mirror it, or those mons would be silently dropped from every candidate list.
    // A form keeps its own types/stats and inherits its base line's moves — the changelog says a
    // Mega learns every move of its line — plus the per-Mega overrides read above.
    for (const [id, f] of Object.entries(forms)) {
      const base = species[f.base];
      if (!base) continue;
      species[id] = {
        id: +id, name: (base.name || '') + (f.form ? ' ' + f.form : ''), key: base.key,
        types: f.types || base.types, stats: f.stats || base.stats,
        learn: [...(base.learn || []), ...(f.mega ? formLearn[id] || [] : [])],
        captureRate: base.captureRate, legendary: base.legendary, mythical: base.mythical,
        baby: base.baby, unique: base.unique, form: f.form, baseId: f.base,
        ...(f.mega ? { mega: true } : {}), ...(f.tag ? { tag: f.tag } : {}),
      };
    }

    log('info', 'bundle: parsed', {
      url: url.split('/').pop(), dex: dex.length, moves: Object.keys(moves).length,
      chapters: chapters.length, regions: regions.length, ms: Date.now() - t0,
      // v0.6.1: the daily rotation the encounter pools filter on; null means the bundle has no SAFARI_DAYS
      safari: cfg.SAFARI_DAYS ? { zone: cfg.SAFARI_DAYS.zone, types: (cfg.SAFARI_DAYS.types || []).length } : null,
    });
    return {
      version: url,
      species,
      moves,
      chart,
      evo,
      enc,
      chapters,
      scenes,
      badges,
      regions,
      leagueTeams,
      megaGems,
      megaStones,
      megaRaids,
      baseExp,
      itemNames,
      statusMoves,
      legends,
      habitats,
      forms,
      formLearn,
      formSingles,
      learnExceptions,
      kalos,
      daytime,
      cfg: {
        LEVEL_GAP: cfg.LEVEL_GAP, CRIT_MULT: cfg.CRIT_MULT, CRIT_CHANCE: cfg.CRIT_CHANCE,
        ENEMY_DAMAGE: cfg.ENEMY_DAMAGE, GYM_DAMAGE: cfg.GYM_DAMAGE, GYM_HP_MULT: cfg.GYM_HP_MULT,
        GYM_TEAM_EXP: cfg.GYM_TEAM_EXP, ENEMY_HP_PER_ALLY: cfg.ENEMY_HP_PER_ALLY,
        HP_LEVEL_SCALE: cfg.HP_LEVEL_SCALE, HP_LEVEL_MAX: cfg.HP_LEVEL_MAX, HP_BOOST: cfg.HP_BOOST,
        SHINY_STAT_BONUS: cfg.SHINY_STAT_BONUS, TYPE_EFF_MAX: cfg.TYPE_EFF_MAX, TYPE_EFF_MIN: cfg.TYPE_EFF_MIN,
        MOVE_BLACKLIST: cfg.MOVE_BLACKLIST || [], MOVE_RECHARGE: cfg.MOVE_RECHARGE || [],
        MOVE_POWER_OVERRIDES: cfg.MOVE_POWER_OVERRIDES || {}, SIGNATURE_POWER: cfg.SIGNATURE_POWER || {},
        MULTI_HIT: cfg.MULTI_HIT || {}, MULTI_HIT_ODDS: cfg.MULTI_HIT_ODDS || [],
        TEAM_APART: cfg.TEAM_APART || [],
        TASTES: cfg.TASTES || null, NIGHT_DAMAGE: cfg.NIGHT_DAMAGE || null,
        MOVE_LEVELS: cfg.MOVE_LEVELS || [], MOVE_FLOOR_FROM: cfg.MOVE_FLOOR_FROM ?? 100,
        MOVE_GAP_MAX: cfg.MOVE_GAP_MAX ?? 20, MOVE_STEP: cfg.MOVE_STEP || [4, 5],
        TIME_EVOLUTIONS: cfg.TIME_EVOLUTIONS || {}, TIER_MIN: cfg.TIER_MIN || {},
        // v0.6 rarity/encounter knobs: flip-evolution species (#146), the wild stage split (#147),
        // the morning/day/night spawn weights (#148) and the time-of-day spawn rules (#149, which
        // DAYTIME.diurnal falls back on when a species has no TIME_WEIGHTS row).
        FLIP_EVOLUTIONS: cfg.FLIP_EVOLUTIONS || {}, STAGE_ODDS: cfg.STAGE_ODDS || null,
        TIME_WEIGHTS: cfg.TIME_WEIGHTS || {}, CONDITIONAL_WILD: cfg.CONDITIONAL_WILD || null,
        STATUS_FX: cfg.STATUS_FX || { STAT: { burn: ['atk', .75], poison: ['spa', .75], sleep: ['def', .75], freeze: ['spd', .75] }, DOT_TURNS: 5, PARA_TURNS: 3 },
        STALL_ROUNDS: cfg.STALL_ROUNDS ?? 8, MAX_ROUNDS: cfg.MAX_ROUNDS ?? 200,
        STATUS_MOVE_CHANCE: cfg.STATUS_MOVE_CHANCE ?? .3, FULL_PARA_CHANCE: cfg.FULL_PARA_CHANCE ?? .25,
        THAW_CHANCE: cfg.THAW_CHANCE ?? .2, CONFUSION_SELF_HIT: cfg.CONFUSION_SELF_HIT ?? .33,
        NIGHT_SLEEP: cfg.NIGHT_SLEEP ?? .35, DOUBLE_CHANCE: cfg.DOUBLE_CHANCE ?? .3, TRIPLE: cfg.TRIPLE || null,
        TRAINER_LEVEL_BONUS: cfg.TRAINER_LEVEL_BONUS || [0, 1], TRAINER_EVOLVED_CHANCE: cfg.TRAINER_EVOLVED_CHANCE ?? .75,
        TRAINER_ITEM_EVO_LEVEL: cfg.TRAINER_ITEM_EVO_LEVEL ?? 40,
        TYPE_POWER: cfg.TYPE_POWER || { strong: 3, weak: -3, immune: -5, exposed: -2, resists: 2 },
        XP_WINS_PER_LEVEL: cfg.XP_WINS_PER_LEVEL ?? 15, XP_ACTIVE_BONUS: cfg.XP_ACTIVE_BONUS ?? 1.1,
        XP_SCALE: cfg.XP_SCALE ?? 3, XP_BASE_REF: cfg.XP_BASE_REF ?? 60,
        XP_GROWTH_FROM: cfg.XP_GROWTH_FROM ?? 10, XP_GROWTH_EXTRA: cfg.XP_GROWTH_EXTRA ?? 1,
        CHAPTER_TIME_RATIO: cfg.CHAPTER_TIME_RATIO ?? Math.pow(cfg.PACE?.lastMin / cfg.PACE?.firstMin ?? 40, 1 / ((cfg.PACE?.chapters ?? 14) - 1)),
        REGION_XP: cfg.REGION_XP || {}, baseExp: cfg.baseExp || null,
        EXP_CANDIES: cfg.EXP_CANDIES || {}, EXP_CANDY_MULT: cfg.EXP_CANDY_MULT ?? .6,
        TRADE_FEE: cfg.ONLINE_TRADE?.FEE || [30000, 120000, 450000],
        TRADE_SHINY_FEE: cfg.ONLINE_TRADE?.SHINY_FEE ?? 5,
        // the online-trade quest species stay out of the shiny-dex denominator (the game excludes them)
        ONLINE_TRADE_QUEST: cfg.ONLINE_TRADE?.QUEST || [],
        // the rest of the online-trade table: how long an offer stays up, the wait between two posts,
        // the species whose shiny is paused, and whether a quest shiny is tradable once its quest ends
        TRADE_HOURS: cfg.ONLINE_TRADE?.HOURS ?? 6,
        TRADE_POST_CD: cfg.ONLINE_TRADE?.POST_COOLDOWN_MS ?? 6e5,
        TRADE_NO_SHINY: cfg.ONLINE_TRADE?.NO_SHINY || [],
        TRADE_QUEST_SHINY: cfg.ONLINE_TRADE?.QUEST_SHINY ?? true,
        TRADE_SHINY_BASE: cfg.ONLINE_TRADE?.SHINY_BASE ?? false,
        // the rarity buckets (TIERS[0..2]) the daily shiny quota is counted in
        TRADE_TIERS: (cfg.TIERS || []).map(t => t?.key).filter(Boolean),
        // what the shop charges for the Cable Link: the price the game compares money against when an
        // evolution item is used from the bag (u(h) = price × region.economy, economy is 1 everywhere)
        LINK_CABLE_PRICE: (cfg.SHOP || []).find(s => s?.id === 'link-cable')?.price ?? 5e5,
        ACC_CURVE: cfg.ACC_CURVE || [40, 150, 80],
        TEAM_SIZE: cfg.TEAM_SIZE, MAX_LEVEL: cfg.MAX_LEVEL, LEAGUE_CAP_MARGIN: cfg.LEAGUE_CAP_MARGIN,
        LEAGUE_DONE_CAP: cfg.LEAGUE_DONE_CAP, LEVEL_CAP_MARGIN: cfg.LEVEL_CAP_MARGIN,
        LEAGUE_BELOW: cfg.LEAGUE_TRAINERS?.below || [6, 5, 4, 3],
        LEGEND_ZONE: cfg.LEGEND_ZONE, ELITE: cfg.ELITE, RANK_STAT: cfg.UNDERGROUND?.RANK_STAT ?? 1,
        UNDERGROUND: cfg.UNDERGROUND || null, ROAMING: cfg.ROAMING || { MIN_LEVEL: 100, CATCH: .04 },
        WEATHER: cfg.WEATHER || null,
        BOSS_STATUS: cfg.BOSS_STATUS || null,
        STATUS_TEAM: cfg.STATUS_TEAM || [1, .5],
        STATUS_PARA_COST: cfg.STATUS_PARA_COST ?? 1,
        STATUS_RESIST: cfg.STATUS_RESIST || null,
        STATUS_SURE: cfg.STATUS_SURE ?? .15,
        CAPTURE_BONUS: cfg.CAPTURE_BONUS, CAPTURE_MAX: cfg.CAPTURE_MAX,
        LEGENDARY_CAPTURE_RATE: cfg.LEGENDARY_CAPTURE_RATE,
        RAID: cfg.RAID || null,
        RAID_PITY: cfg.RAID?.PITY ?? 150,
        BUFF_BERRIES: cfg.BUFF_BERRIES, OFFLINE_MAX_LEVELS: cfg.OFFLINE_MAX_LEVELS,
        // berry acquisition, as the game gates it: Mt() zeroes a town-event berry below its badge count,
        // TOWN_EVENT.itemWeights is the roll itself (a berry missing from it cannot drop there), and
        // TOWER.SHOP is the paid channel. PENSION.BERRIES never enters either roll (daycare feeding).
        BERRY_BADGES: cfg.BERRY_BADGES || null,
        BUFF_MIN: cfg.BUFF_MIN, BUFF_STACK: cfg.BUFF_STACK,
        TOWN_EVENT: cfg.TOWN_EVENT ? { itemWeights: cfg.TOWN_EVENT.itemWeights || null, minMs: cfg.TOWN_EVENT.minMs, pickedMs: cfg.TOWN_EVENT.pickedMs } : null,
        TOWER_SHOP: cfg.TOWER?.SHOP || null,
        // v0.6 knobs. SHINY_DEX drives the shiny stat bonus (#19); HORDE / XP_LOW / STATUS_RESIST /
        // GYM_TRAINERS / LEAGUE_TRAINERS / WILD_EVOLVED_LEVELS feed the mirrored battle maths.
        // MEGA_CHAPTER, MEGA_RAID (the Tuesday raid) and OFFLINE_MAX_LEVELS are carried but not
        // simulated yet — the raid views still price those fights on their own knobs. BOSS_POWER is
        // dead data: the shipped bundle defines it and never reads it, so the sim invents no use for it.
        SHINY_DEX: cfg.SHINY_DEX || null, HORDE: cfg.HORDE || null, XP_LOW: cfg.XP_LOW || null,
        GYM_TRAINERS: cfg.GYM_TRAINERS || null, LEAGUE_TRAINERS: cfg.LEAGUE_TRAINERS || null,
        MEGA_CHAPTER: cfg.MEGA_CHAPTER || null, MEGA_RAID: cfg.MEGA_RAID || null,
        WILD_EVOLVED_LEVELS: cfg.WILD_EVOLVED_LEVELS ?? null, BOSS_POWER: cfg.BOSS_POWER || null,
        // v0.6.1: the Friend Safari runs one of these 18 types per Paris calendar day (SAFARI_DAYS.zone
        // + types); the daily filter lives in safariDayType() and the two pool builders.
        SAFARI_DAYS: cfg.SAFARI_DAYS || null,
        // CELLS is the Zygarde drop rule: one wild Kalos win, one roll of `rate`, while the tally
        // stays below `need` and every species in `owns` is currently in the collection.
        CELLS: cfg.CELLS || null,
        PACE: cfg.PACE || null
      }
    };
  }

  /* --- learnAll: the exact list the game's "moves panel" shows ------- */
  function buildLearnAll(data) {
    const { species, moves, evo, cfg } = data;
    const byId = species;

    /* The game's vs(key, mon): a mon without its own move list fights with the signature power,
     * and the accuracy curve then reads that power, so both knobs take the mon. */
    const movePower = (key, mon) => {
      if (mon === undefined || !mon.learn) {
        const s = cfg.SIGNATURE_POWER?.[key];
        if (s != null) return s;
      }
      if (cfg.MOVE_POWER_OVERRIDES[key] != null) return cfg.MOVE_POWER_OVERRIDES[key];
      const n = moves[key]?.power || 0;
      const o = cfg.MULTI_HIT[key];
      if (o == null) return n;
      if (Array.isArray(o)) return o.reduce((a, b) => a + b, 0);
      if (o === '2-5') return n * cfg.MULTI_HIT_ODDS.reduce((a, l, f) => a + l * (f + 2), 0);
      return n * o;
    };
    const moveAcc = (key, mon) => {
      const n = movePower(key, mon);
      if (n <= 0) return moves[key]?.acc || 100;
      const [o, r, l] = cfg.ACC_CURVE;
      return 100 - (100 - l) * Math.min(1, Math.max(0, (n - o) / (r - o)));
    };

    // Family links that are not evolutions (Porygon line).
    const Q = { 137: [233], 233: [474] };
    const evolutions = JSON.parse(JSON.stringify(evo));
    for (const [t, list] of Object.entries(Q)) {
      const rest = (evolutions[t] || []).filter(e => !list.includes(e.to));
      if (rest.length) evolutions[t] = rest; else delete evolutions[t];
    }
    const PREVO = {};
    for (const [t, list] of Object.entries(evolutions))
      for (const e of list) PREVO[e.to] ??= { from: +t, ...e };
    for (const [t, list] of Object.entries(Q))
      for (const e of list) PREVO[e] ??= { from: +t, family: true };

    // The builder's own exception tables, read out of the bundle and defaulted for an older cache:
    // moves it protects from the redundancy drop, the species that end their list by borrowing a
    // parent's graded one, and the moves a species gives up before any ancestor merging.
    const EXC = data.learnExceptions || {};
    const PROTECTED = EXC.protectedMoves ?? { 379: ['iron-head'], 480: ['mystical-power'], 481: ['mystical-power'], 482: ['mystical-power'], 475: ['psycho-cut'] };
    const BORROWS_PARENT = new Set(EXC.borrowParent ?? [475]);
    const OWN_MOVES = EXC.ownMoves ?? { 475: ['feint', 'fury-cutter', 'false-swipe'] };
    // A form belongs to its base line, so both its ancestor walk and its share of the learner count
    // start from the base species rather than the form id.
    const formBase = sp => sp.baseId ?? sp.id;

    const evoLevel = id => {
      const p = PREVO[id];
      if (!p) return 0;
      return p.level > 1 ? p.level : Math.max(20, evoLevel(p.from) + 10);
    };
    const isRealMove = key => movePower(key) > 0 && cfg.MOVE_POWER_OVERRIDES[key] == null && !cfg.MOVE_BLACKLIST.includes(key);
    const rootSpecies = id => (PREVO[id] && byId[PREVO[id].from]) ? rootSpecies(PREVO[id].from) : id;
    // Infinity does not survive the JSON cache: rebuild the level table.
    const moveLevels = (cfg.MOVE_LEVELS || []).map(([o, l]) => [o == null ? Infinity : o, l]);
    const levelFloor = key => {
      const n = movePower(key);
      if (n < cfg.MOVE_FLOOR_FROM) return 0;
      const hit = moveLevels.find(([o]) => n <= o);
      return hit ? hit[1] : moveLevels[moveLevels.length - 1][1];
    };

    // Which root species learn each move (used to drop redundant entries).
    const learners = {};
    for (const sp of Object.values(byId))
      for (const [, key] of sp.learn) (learners[key] ??= new Set()).add(rootSpecies(formBase(sp)));

    const learnAll = {};
    for (const sp of Object.values(byId)) {
      const weight = key => movePower(key) * (moves[key].cat === 'phys' ? sp.stats.atk : sp.stats.spa);
      const raw = sp.learn;
      const list = raw.filter(l => !OWN_MOVES[sp.id]?.includes(l[1])).map(l => [l[0], l[1], sp.id]);
      const seen = new Set(raw.map(l => l[1]));
      if (!BORROWS_PARENT.has(sp.id))
        // a Mega is the base line at its top stage, so its walk starts from the base species
        for (let id = sp.mega ? formBase(sp) : sp.id, p; (p = PREVO[id]) && byId[p.from]; id = p.from)
          for (const l of byId[p.from].learn)
            if (!seen.has(l[1])) { seen.add(l[1]); list.push([l[0], l[1], p.from]); }
      const orig = new Map(list.map(l => [l, l[0]]));   // level before any re-grading

      for (let i = list.length - 1; i >= 0; i--)
        if (cfg.MOVE_RECHARGE.includes(list[i][1])) list.splice(i, 1);
      for (const l of list) if (l[0] > 0) l[0] = Math.max(l[0], levelFloor(l[1]));

      // Per-type compression: keep the strongest move of each type, re-balancing levels.
      const byType = {}, dropped = new Set();
      for (const l of list) if (isRealMove(l[1])) (byType[moves[l[1]].type] ??= []).push(l);
      for (const group of Object.values(byType)) {
        const kept = [];
        let best = 0;
        for (const l of group.filter(x => x[0] > 0).sort((a, b) => a[0] - b[0] || weight(a[1]) - weight(b[1]))) {
          if (weight(l[1]) > best) { best = weight(l[1]); kept.push(l); }
          else if (learners[l[1]].size > 1 && !PROTECTED[sp.id]?.includes(l[1])) dropped.add(l[1]);
          else {
            const at = kept.findIndex(k => weight(k[1]) > weight(l[1]));
            const pair = [...kept.slice(at), l];
            const levels = pair.map(k => k[0]).sort((a, b) => a - b);
            const ids = [...pair].sort((a, b) => weight(a[1]) - weight(b[1])).map(k => [k[1], k[2]]);
            pair.forEach((k, i) => { k[0] = levels[i]; [k[1], k[2]] = ids[i]; });
            kept.push(l);
          }
        }
        for (const l of group.filter(x => x[0] === 0).sort((a, b) => weight(a[1]) - weight(b[1]))) {
          const w = weight(l[1]);
          const at = kept.findIndex(k => weight(k[1]) > w);
          const prev = kept[(at < 0 ? kept.length : at) - 1];
          const next = at < 0 ? null : kept[at];
          l[0] = prev && next ? Math.round((prev[0] + next[0]) / 2)
            : prev ? Math.min(100, prev[0] + 5)
            : next ? Math.max(1, next[0] - 5)
            : evoLevel(l[2]);
          kept.splice(at < 0 ? kept.length : at, 0, l);
        }
      }
      for (const l of list) if (l[0] === 0) l[0] = evoLevel(l[2]);
      for (const l of list) l[0] = Math.max(l[0], levelFloor(l[1]));

      // --- the 2026-11 grading, exactly as the game does it -----------------
      // (no damaging move GAP_MAX above the previous one, then the levels of
      // each type reassigned by weight order, then every usable move
      // spaced by a per-species 4-5 step, then the gap cap again)
      const statusMoves = data.statusMoves || {};
      const usable = key => !cfg.MOVE_BLACKLIST.includes(key) && (movePower(key) > 0 || !!statusMoves[key]);
      const kept = list.filter(l => !dropped.has(l[1]));
      const damaging = kept.filter(l => movePower(l[1]) > 0 && usable(l[1]));
      let prev = 0;
      for (const l of [...damaging].sort((a, b) => a[0] - b[0] || orig.get(a) - orig.get(b) || weight(a[1]) - weight(b[1]))) {
        if (prev) l[0] = Math.min(l[0], prev + cfg.MOVE_GAP_MAX);
        prev = l[0];
      }
      for (const type of new Set(damaging.map(l => moves[l[1]].type))) {
        const group = damaging.filter(l => moves[l[1]].type === type && isRealMove(l[1]));
        const levels = group.map(l => l[0]).sort((a, b) => a - b);
        [...group].sort((a, b) => weight(a[1]) - weight(b[1]) || a[0] - b[0]).forEach((l, i) => { l[0] = levels[i]; });
      }
      const spaced = kept.filter(l => usable(l[1]))
        .sort((a, b) => a[0] - b[0] || (movePower(b[1]) > 0) - (movePower(a[1]) > 0) || weight(a[1]) - weight(b[1]));
      const [stepLo, stepHi] = cfg.MOVE_STEP || [4, 5];
      const stepOf = i => stepLo + (Math.imul(sp.id * 64 + i, 2654435761) >>> 16) % (stepHi - stepLo + 1);
      const spread = stepFn => { let p = -Infinity; return spaced.map((l, i) => p = Math.max(l[0], p + stepFn(i))); };
      let graded = [];
      for (const stepFn of [stepOf, ...Array.from({ length: stepLo }, (_, i) => () => stepLo - i)])
        if (Math.max(0, ...graded = spread(stepFn)) <= 100) break;
      spaced.forEach((l, i) => { l[0] = graded[i]; });
      let last = 0;
      spaced.forEach((l, i) => {
        if (movePower(l[1]) > 0) {
          if (last && l[0] > last + cfg.MOVE_GAP_MAX)
            l[0] = Math.max(i ? spaced[i - 1][0] + Math.min(stepLo, l[0] - spaced[i - 1][0]) : 0, last + cfg.MOVE_GAP_MAX);
          last = l[0];
        }
      });
      const merged = kept.sort((a, b) => a[0] - b[0]);
      // The borrowing species closes with whatever its parent's finished, re-graded list added on top
      // — that is how the game gets a Kirlia-taught move onto Gallade at Kirlia's level.
      const borrowed = BORROWS_PARENT.has(sp.id) && PREVO[sp.id] && learnAll[PREVO[sp.id].from];
      if (borrowed) {
        const have = new Set(merged.map(l => l[1]));
        for (const l of borrowed) if (!have.has(l[1])) merged.push([l[0], l[1]]);
        merged.sort((a, b) => a[0] - b[0]);
      }
      learnAll[sp.id] = merged.map(l => [l[0], l[1]]);
    }
    return { learnAll, movePower, moveAcc, PREVO };
  }

  /* --- the roaming legendaries (legend zones) and their elite versions --- */
  /**
   * The game renames every minified variable on each update (Pe→Me, b→A…),
   * so the zone list is located by its data and the elite table through the
   * public LegendZones export, never by a minified name.
   * `stub` is what the zone literals may read from the bundle scope (v0.6 reads a.CONFIG.CELLS
   * for the Zygarde zones); evalLit binds it to `a`, so the rows evaluate instead of throwing.
   */
  function parseLegends(src, stub = {}) {
    const looksLikeZones = v => Array.isArray(v) && v.length > 5 && v.every(z => z && typeof z.id === 'number' && z.region);
    // the rows read bundle-scope names: a.CONFIG for the Zygarde cells, and since v0.6 shared
    // condition objects by their minified name (bound below from the definition just above the table).
    // Anything still unreadable resolves to a permissive stub — an unreadable condition kind costs that
    // one row, not all 50 zones, and the stub is never treated as a matching condition.
    const STUB = new Proxy(function () {}, {
      get: (t, k) => (k === Symbol.unscopables ? undefined : STUB),
      apply: () => STUB,
    });
    const condDefs = new Map();
    // A row can name a shared condition object defined just above the table (`cond:o`) rather than
    // carry it. Bind those names from their nearest definition so the row reads like the others.
    const bindConds = (lit, at) => {
      for (const m of lit.matchAll(/[,;[{]cond:([A-Za-z_$][\w$]*)/g)) {
        const name = m[1];
        if (condDefs.has(name)) continue;
        const from = Math.max(0, at - 60000), window = src.slice(from, at);
        const re = new RegExp('[^\\w$]' + rxId(name) + '\\s*=\\s*\\{kind:', 'g');
        let hit, brace = -1;
        while ((hit = re.exec(window))) brace = from + hit.index + hit[0].indexOf('{');
        let value = null;
        if (brace >= 0) { try { value = readRows(literalAt(src, brace), brace); } catch { value = null; } }
        condDefs.set(name, value && typeof value === 'object' && typeof value.kind === 'string' ? value : null);
      }
    };
    const readRows = (lit, at = src.length) => {
      bindConds(lit, at);
      const scope = new Proxy({ a: stub }, {
        has: (t, k) => typeof k === 'string' && !JS_GLOBALS.has(k),
        get: (t, k) => (k === Symbol.unscopables ? undefined : (k in t ? t[k] : condDefs.get(k) || STUB)),
      });
      try { return new Function('__scope', 'with (__scope) { return (' + lit + '); }')(scope); }
      catch { return evalSandbox(lit); }
    };
    const names = moduleNames(src, 'LegendZones');
    let zones = null, via = '';

    // the zones array starts with Zapdos (the only `[{id:145,...` literal)
    const at = src.indexOf('=[{id:145');
    if (at >= 0) {
      try {
        const v = readRows(literalAt(src, at + 1), at + 1);
        if (looksLikeZones(v)) { zones = v; via = 'data'; }
      } catch (e) { log('debug', 'legends: zone literal skipped', e.message); }
    }
    // the public export: a.LegendZones = { ZONES: <minified name>, … }
    if (!zones && names?.ZONES) {
      for (const lit of defLiterals(src, names.ZONES, '[')) {
        try {
          const v = readRows(lit);
          if (looksLikeZones(v)) { zones = v; via = 'ZONES export'; break; }
        } catch (e) { log('debug', 'legends: ZONES candidate skipped', e.message); }
      }
    }
    if (!zones) {
      log('error', 'legends: zone list not found in the bundle');
      return null;
    }

    // the roam zones are a second literal (roam:!0): 8 legend-only fights
    let roam = [];
    const rat = src.indexOf('=[{roam:!0');
    if (rat >= 0) {
      try {
        const v = readRows(literalAt(src, rat + 1));
        if (Array.isArray(v) && v.length && v.every(z => z && z.roam === true && typeof z.id === 'number' && z.region)) {
          roam = v;
          zones = zones.concat(roam.map(z => ({ ...z, roam: true })));
        } else log('warn', 'legends: roam zone literal has an unexpected shape');
      } catch (e) { log('debug', 'legends: roam zone literal skipped', e.message); }
    } else log('warn', 'legends: roam zone literal not found, its 8 elites are missing from the chart');

    // v0.6 raids: the Mega zones are a third literal (mega:!0) keyed by the Mega's dex id
    let megas = [];
    const mat = src.indexOf('=[{mega:!0');
    if (mat >= 0) {
      try {
        const v = readRows(literalAt(src, mat + 1));
        if (Array.isArray(v) && v.every(z => z && z.mega === true && typeof z.id === 'number' && z.region)) megas = v;
        else log('warn', 'legends: Mega zone literal has an unexpected shape');
      } catch (e) { log('debug', 'legends: Mega zone literal skipped', e.message); }
    }

    // v0.6 elite rework: CONFIG.ELITE.HP/POWER are all 1 and the tier curve lives in two
    // per-legend tables (ELITE_ADJ = 5 tiers × [hp, power], ELITE_CHROMA = the ✦ row). They are
    // module-local names, so read them through the a.LegendZones export map, same as ZONES.
    const CONFIG_ELITE_TIERS = ((stub && stub.CONFIG && stub.CONFIG.ELITE && stub.CONFIG.ELITE.TIERS) || [1, 2, 3, 4, 5]).length;
    const isPair = p => Array.isArray(p) && p.length === 2 && p.every(n => typeof n === 'number');
    const looksLikeAdj = v => !!v && typeof v === 'object' && !Array.isArray(v)
      && Object.keys(v).length > 10
      && Object.values(v).every(x => Array.isArray(x) && x.length >= CONFIG_ELITE_TIERS && x.every(isPair));
    const looksLikeChroma = v => !!v && typeof v === 'object' && !Array.isArray(v)
      && Object.keys(v).length > 10 && Object.values(v).every(isPair);
    const readTable = (key, test) => {
      const name = names && names[key];
      if (!name) return null;
      for (const lit of defLiterals(src, name, '{')) {
        try { const v = readRows(lit); if (test(v)) return v; } catch (e) { log('debug', 'legends: ' + key + ' candidate skipped', e.message); }
      }
      return null;
    };
    const eliteAdj = readTable('ELITE_ADJ', looksLikeAdj);
    const eliteChroma = readTable('ELITE_CHROMA', looksLikeChroma);
    if (!eliteAdj) log('warn', 'legends: ELITE_ADJ table not found, elite tiers fall back to the row knobs');
    if (!eliteChroma) log('warn', 'legends: ELITE_CHROMA table not found, the ✦ tier is unmodelled');

    // v0.6 writes the elite knobs into the zone rows themselves (the old ELITE_P table is gone).
    const zonePower = {}, zoneHp = {};
    for (const z of zones) {
      if (typeof z.power === 'number') zonePower[z.id] = z.power;
      if (typeof z.hp === 'number') zoneHp[z.id] = z.hp;
    }
    log('info', 'legends: parsed', {
      zones: zones.length, roam: roam.length, mega: megas.length,
      rowKnobs: Object.keys(zonePower).length, rowHp: Object.keys(zoneHp).length,
      eliteAdj: eliteAdj ? Object.keys(eliteAdj).length : 0,
      eliteChroma: eliteChroma ? Object.keys(eliteChroma).length : 0, via,
    });
    return { zones, megas, zonePower, zoneHp, eliteAdj, eliteChroma };
  }

  /* ------------------------------------------------------------------ *
   * 2. Type chart (pokemondb.net/type, with PokeAPI + game fallbacks)
   * ------------------------------------------------------------------ */
  function parsePokemonDbChart(html) {
    const at = html.indexOf('<table class="type-table">');
    if (at < 0) throw new Error('type table not found');
    const table = html.slice(at, html.indexOf('</table>', at));
    const chart = {};
    const rows = table.match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || [];
    for (const row of rows) {
      const cells = row.match(/<t[hd]([^>]*)>([\s\S]*?)<\/t[hd]>/g) || [];
      if (!cells.length) continue;
      const head = cells[0].match(/class="type-icon type-([a-z]+) type-cell"/);
      if (!head) continue;
      const line = {};
      for (const cell of cells.slice(1)) {
        const fx = cell.match(/type-fx-(\d+)/);
        const title = cell.match(/title="([^"]+)"/);
        if (!fx || !title) continue;
        const parts = title[1].split(' &#8594; ');
        if (parts.length !== 2) continue;
        const def = parts[1].split(' = ')[0].trim().toLowerCase();
        line[def] = { 100: 1, 200: 2, 50: 0.5, 0: 0 }[fx[1]];
      }
      chart[head[1]] = line;
    }
    if (Object.keys(chart).length < 18) throw new Error('incomplete type chart');
    return chart;
  }

  async function chartFromPokeApi() {
    const types = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
      'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
    const chart = {};
    for (const t of types) {
      const j = await httpGetJson('https://pokeapi.co/api/v2/type/' + t);
      const r = j.damage_relations, line = {};
      for (const d of types) line[d] = 1;
      for (const d of r.no_damage_to) line[d.name] = 0;
      for (const d of r.half_damage_to) line[d.name] = 0.5;
      for (const d of r.double_damage_to) line[d.name] = 2;
      chart[t] = line;
    }
    return chart;
  }

  /* ------------------------------------------------------------------ *
   * 3. Save access
   * ------------------------------------------------------------------ */
  let lastRaw = null, lastSave = null;

  function readSave() {
    let raw;
    try { raw = localStorage.getItem(SAVE_KEY); } catch { return null; }
    if (!raw) return null;
    if (raw === lastRaw) return lastSave;
    let save;
    try { save = JSON.parse(raw); } catch { return null; }
    if (!save) return null;
    // packed export format: mons live in mz.m
    if (!Array.isArray(save.mons) && save.mz && Array.isArray(save.mz.m)) {
      save.mons = save.mz.m.map(m => {
        const mon = { uid: m[0], id: m[1], level: m[2], xp: m[3] };
        if (m[7]) Object.assign(mon, m[7]);
        return mon;
      });
    }
    if (!Array.isArray(save.mons)) save.mons = [];
    lastRaw = raw;
    lastSave = save;
    return save;
  }

  const monByUid = (save, uid) => save.mons.find(m => m.uid === uid) || null;

  /** Pokémon that are not in the PC (pension, underground, market, trades, other region).
   *  opts.linkStash = false keeps the stashed team: the game's Go() (bundle @1113217) moves only
   *  the team LIST into link.stash and empties $.team, the mons stay in $.mons (only takeOutMon
   *  removes one, and that is what an expedition or a trade does), so the side-activity pickers
   *  list them again as soon as their own region gate allows it. */
  function awayUids(save, opts = {}) {
    const out = new Set();
    for (const p of save.pension?.mons || []) if (p.mon) out.add(p.mon.uid);
    for (const slot of save.under?.slots || []) for (const m of slot.mons || []) out.add(m.uid);
    // a market listing is a {mon, …} ROW, not the mon itself: the game reads it the same way in all
    // three places that prove a mon is away (mktOut.map(g=>g.mon): tradingMons _n @1121926, Mega Qe
    // @1143250, Mega bases Se @1144250, and the away-count helper tn @1627382; v0.6.22 offsets)
    for (const row of save.mktOut || []) if (row?.mon) out.add(row.mon.uid);
    if (save.tradeOut?.mon) out.add(save.tradeOut.mon.uid);
    if (save.tradeIn?.mon) out.add(save.tradeIn.mon.uid);
    if (opts.linkStash !== false && save.link?.stash?.team) for (const u of save.link.stash.team) out.add(u);
    return out;
  }

  /** The game's zo() (bundle @1107133, Mo={kanto2:"johto"} plus a REGIONS-membership fallback).
   *  Only the alias is mirrored: a key outside REGIONS can never equal link.to either way, so the
   *  fallback cannot change any of the equality tests below. A missing reg is 'kanto', like zo(). */
  function regAlias(reg) { return reg === 'kanto2' ? 'johto' : (reg || 'kanto'); }

  /** The game's ur, exported as onSide (@1107411): while a region link is active the team on the
   *  story road may only carry mons from the region the link points at (side 'to') or, coming
   *  back, everything except that region (side 'from'). */
  function canJoinTeam(save, mon) {
    const link = save.link;
    if (!link) return true;
    const reg = regAlias(mon.reg);
    return link.side === 'from' ? reg !== link.to : reg === link.to;
  }

  /** The game's Er() @1107510 behind can(mon,'region',key) (Tr @1107696): a side activity takes the
   *  mons on the SAME SIDE of the link as its own region, not the region the player is standing
   *  in. The underground is a Sinnoh activity (its own gate can(mon,'region','sinnoh') @1257327,
   *  and the team editor's allow is the same call @2837412); a Mega stone gates on its zone's
   *  region (groupOf(mon.reg)!==sideOf(region) @1139312). With no link both rules are wide open,
   *  and when the linked region IS the activity's region this collapses back to canJoinTeam - which
   *  is why the difference only shows up while linked to some other region. */
  function canUseForRegion(save, mon, regionKey) {
    const link = save.link;
    if (!link) return true;
    return (regionKey === link.to) === (regAlias(mon.reg) === link.to);
  }

  /* ------------------------------------------------------------------ *
   * 4. Battle math (same formulas as the game)
   * ------------------------------------------------------------------ */
  /**
   * The game's shiny-dex progress of one region (its Dex module's shinyDexIds + shinyDone +
   * shinyDex): the counted rows are the region's base dex species minus the legendaries, the
   * mythicals and the online-trade quest list, and a row counts once a shiny is recorded for it
   * or for any of its forms. bonus = STEP × MAX/STEPS with STEP = min(STEPS, floor(n·STEPS/all)).
   */
  function shinyDexProgress(data, save, regionKey) {
    const cfg = data.cfg || {};
    const sd = cfg.SHINY_DEX || {};
    const steps = sd.STEPS || 10;
    const empty = { n: 0, all: 0, step: 0, steps, per: 0, bonus: 0, need: 0 };
    const region = (data.regions || []).find(r => r.key === regionKey && r.dex);
    if (!region || sd.ON !== true) return empty;
    const quest = new Set(cfg.ONLINE_TRADE_QUEST || []);
    // the form table is keyed by the form id and its rows carry no id field of their own
    const byBase = {};
    for (const [fid, f] of Object.entries(data.forms || {})) (byBase[f.base] = byBase[f.base] || []).push(+fid);
    const ids = [];
    for (const sp of Object.values(data.species)) {
      if (sp.form || legendSp(sp) || quest.has(sp.id)) continue;
      if (sp.id >= region.dex[0] && sp.id <= region.dex[1]) ids.push(sp.id);
    }
    if (!ids.length) return empty;
    const done = save?.dex || {};
    const shiny = id => !!(done[id] && done[id].shiny);
    const n = ids.filter(id => shiny(id) || (byBase[id] || []).some(shiny)).length;
    const all = ids.length;
    const step = Math.min(steps, Math.floor(n * steps / all));
    const per = (sd.MAX || 0) / steps;
    return {
      n, all, step, steps, per, bonus: step * per,
      need: step < steps ? Math.ceil((step + 1) * all / steps) - n : 0,
    };
  }

  // one progress table per save object: readSave() hands back the same object until the raw string changes
  const shinyDexCache = new WeakMap();

  /** The shiny stat bonus the game applies to one mon: an owned mon is scaled by its region's
   *  shiny-dex progress (v0.6), a foe or any unowned row keeps the fixed SHINY_STAT_BONUS.
   *  A regional form follows the region of its form entry, like the game's sr(id) does; a Mega does
   *  not (v0.6.2, the game's shinyRegion nn @1093080 = i(FORMS.isMega(g) ? FORMS.baseOf(g) : g)): its shiny feeds the
   *  region of the SPECIES it mega-evolved from, which is why a shiny Mega Venusaur counts for 关都. */
  function shinyBonusOf(data, save, mon) {
    const cfg = data.cfg || {};
    if (cfg.SHINY_DEX?.ON !== true || !save) return cfg.SHINY_STAT_BONUS || 0;
    const sp = data.species?.[mon.id];
    const form = data.forms?.[mon.id];
    const isMega = !!(sp?.mega || form?.mega);
    const base = isMega ? (megaBaseOf(data, mon.id) ?? mon.id) : (form?.base ?? mon.id);
    const key = isMega ? regionOfSpeciesId(data, base)
      : (form?.region || regionOfSpeciesId(data, base));
    if (!key) return cfg.SHINY_STAT_BONUS || 0;
    let c = shinyDexCache.get(save);
    if (!c || c.data !== data) { c = { data, by: {} }; shinyDexCache.set(save, c); }
    if (!c.by[key]) c.by[key] = shinyDexProgress(data, save, key);
    return c.by[key].bonus;
  }

  /** The region whose dex band a species id falls in (the game's regionOf for a bare id). */
  function regionOfSpeciesId(data, id) {
    const r = (data.regions || []).find(x => x.dex && id >= x.dex[0] && id <= x.dex[1]);
    return r?.key;
  }

  // An owned shiny's stats now depend on the save, so the battle math needs it. The Monte-Carlo is
  // synchronous and readSave() hands back the same object, but every call still pays a full
  // localStorage read of a megabyte save — thousands of them per chapter search. The sim therefore
  // pins one save for a whole run set; outside the pin nothing changes.
  let simSavePin;
  const saveForSim = () => (simSavePin === undefined ? readSave() : simSavePin);
  /** Pin one save object for a synchronous hot loop. The save cannot change while JS is running,
   *  so the pinned reads return exactly what the per-call reads returned — without the storage cost. */
  function withPinnedSave(save, fn) {
    const prev = simSavePin;
    simSavePin = save || readSave();
    try { return fn(); } finally { simSavePin = prev; }
  }

  function makeEngine(data, chart, learnAll) {
    const { species, moves, cfg } = data;
    const { movePower, moveAcc } = learnAll;

    const typeEff = (atkType, defTypes) => {
      let m = 1;
      for (const t of defTypes) m *= chart[atkType]?.[t] ?? 1;
      return clamp(m, cfg.TYPE_EFF_MIN, cfg.TYPE_EFF_MAX);
    };

    // the game's ia(): shiny × statMult × RANK_STAT^rank, then the taste curve per stat (hp excluded).
    // Cached per mon object: the optimizers ask for the same mon's stats thousands of times.
    const statCache = new WeakMap();
    const statsOf = mon => {
      const sp = species[mon.id];
      if (!sp) return null;
      const hit = statCache.get(mon);
      if (hit && hit.id === mon.id && hit.lv === mon.level && hit.sh === mon.shiny && hit.sm === mon.statMult
        && hit.rk === mon.rank && hit.ts === mon.taste) return hit.v;
      const lv = mon.level, b = sp.stats;
      // v0.6: an owned shiny is boosted by its region's shiny-dex progress, anything else by the fixed knob
      const shiny = mon.shiny ? 1 + (mon.owned ? shinyBonusOf(data, saveForSim(), mon) : (cfg.SHINY_STAT_BONUS || 0)) : 1;
      const rank = mon.rank > 0 ? Math.pow(cfg.RANK_STAT ?? 1, Math.min(cfg.UNDERGROUND?.RANK_MAX ?? 5, Math.floor(mon.rank))) : 1;
      // statMult stays a scalar for every existing caller; an object scales one stat at a time (the taste port)
      const mult = k => shiny * rank * (mon.statMult && typeof mon.statMult === 'object' ? (mon.statMult[k] ?? 1) : (mon.statMult || 1))
        * (k === 'hp' || !mon.taste ? 1 : gameTasteMult(cfg, mon.taste, k));
      const f = k => Math.floor((Math.floor(2 * b[k] * lv / 100) + 5) * mult(k));
      const v = {
        hp: Math.floor((Math.floor(2 * b.hp * lv / 100) + lv + 10) * mult('hp')),
        atk: f('atk'), def: f('def'), spa: f('spa'), spd: f('spd'), spe: f('spe')
      };
      statCache.set(mon, { id: mon.id, lv: mon.level, sh: mon.shiny, sm: mon.statMult, rk: mon.rank, ts: mon.taste, v });
      return v;
    };
    const statSig = mon => {
      const sm = mon.statMult;
      return (sm && typeof sm === 'object' ? Object.values(sm).map(x => Math.round(x * 1000)).join(',') : (sm || ''))
        + '|' + (mon.rank || 0) + '|' + (mon.taste ? JSON.stringify(mon.taste) : '');
    };
    const maxHp = mon => {
      const s = statsOf(mon);
      if (!s) return 0;
      const scale = Math.min(cfg.HP_LEVEL_MAX, 1 + cfg.HP_LEVEL_SCALE * mon.level / 100);
      return Math.floor(s.hp * scale * cfg.HP_BOOST * (mon.hpMult || 1));
    };

    const moveCache = new Map();

    /** The game's an(): a status that drags one stat down (STATUS_FX.STAT), on either side. */
    const statFx = (mon, stat) => {
      const fx = mon?.status ? cfg.STATUS_FX?.STAT?.[mon.status] : null;
      return fx && fx[0] === stat ? fx[1] : 1;
    };

    /** Best move a mon can use against a target (the game picks it automatically).
     *  Pass the foe mon, not just its types, and the pick uses the game's own damage term:
     *  a physical attack loses to a high Def exactly the way the fight plays out. Moves the
     *  player banned for this mon are out of the pool, as they are in the game. */
    const bestMove = (mon, defTypes, foe) => {
      const banSig = mon.ban?.length ? '|' + mon.ban.join(',') : '';
      const cacheKey = mon.id + '|' + mon.level + '|' + (mon.shiny ? 1 : 0) + '|' + (mon.status || '') + '|' + defTypes.join(',') + '|' + statSig(mon) + banSig
        + (foe ? '|' + foe.id + '|' + foe.level + '|' + (foe.status || '') + '|' + statSig(foe) : '');
      if (moveCache.has(cacheKey)) return moveCache.get(cacheKey);
      const sp = species[mon.id];
      if (!sp) return null;
      const st = statsOf(mon);
      const ds = foe ? statsOf(foe) : null;
      const ban = mon.ban;
      let best = null, bestVal = -1;
      for (const [lv, key] of learnAll.learnAll[mon.id] || []) {
        if (lv > mon.level) continue;
        if (cfg.MOVE_BLACKLIST.includes(key)) continue;
        if (ban?.length && ban.includes(key)) continue;
        const mv = moves[key];
        if (!mv) continue;
        const power = movePower(key, mon);
        if (power <= 0) continue;
        const phys = mv.cat === 'phys';
        const atkStat = (phys ? st.atk * statFx(mon, 'atk') : st.spa * statFx(mon, 'spa'));
        const eff = typeEff(mv.type, defTypes);
        const acc = moveAcc(key, mon) / 100;
        const stab = stabOf(sp.types, mv.type);
        const val = ds
          ? ((2 * mon.level / 5 + 2) * power * atkStat / Math.max(1, (phys ? ds.def : ds.spd) * statFx(foe, phys ? 'def' : 'spd')) / 50 + 2)
            * acc * stab * eff
          : power * acc * stab * eff * atkStat;
        if (val > bestVal) { bestVal = val; best = { key, name: mv.name, type: mv.type, cat: mv.cat, power, acc: acc * 100 }; }
      }
      moveCache.set(cacheKey, best);
      return best;
    };

    /** Expected damage (average roll 0.925), game formula. */
    const damage = (att, def, mv, eff) => {
      const A = statsOf(att), D = statsOf(def);
      if (!A || !D) return 0;
      const phys = mv.cat === 'phys';
      const atkStat = phys ? A.atk * statFx(att, 'atk') : A.spa * statFx(att, 'spa');
      const defStat = (phys ? D.def : D.spd) * statFx(def, phys ? 'def' : 'spd');
      const sp = species[att.id];
      const stab = stabOf(sp?.types, mv.type);
      const x = (2 * att.level / 5 + 2) * mv.power * atkStat / Math.max(1, defStat) / 50 + 2;
      const gap = Math.pow(cfg.LEVEL_GAP, att.level - def.level);
      return Math.max(1, Math.floor(x * stab * eff * gap * 0.925));
    };

    /** Damage of one specific move (the boss uses this for its burst / counter moves). */
    const moveDamage = (att, def, mv) => {
      const A = statsOf(att), D = statsOf(def);
      if (!A || !D) return 0;
      const phys = mv.cat === 'phys';
      const atkStat = phys ? A.atk * statFx(att, 'atk') : A.spa * statFx(att, 'spa');
      const defStat = (phys ? D.def : D.spd) * statFx(def, phys ? 'def' : 'spd');
      const sp = species[att.id];
      const stab = stabOf(sp?.types, mv.type);
      const x = (2 * att.level / 5 + 2) * mv.power * atkStat / Math.max(1, defStat) / 50 + 2;
      const gap = Math.pow(cfg.LEVEL_GAP, att.level - def.level);
      return x * stab * typeEff(mv.type, def.types) * gap * (mv.acc / 100) * 0.925;
    };

    /** Strongest move a mon has against a target (the boss picks the best one it knows). */
    const bestDamage = (att, def) => {
      let best = 0;
      for (const [lv, key] of learnAll.learnAll[att.id] || []) {
        if (lv > att.level) continue;
        if (cfg.MOVE_BLACKLIST.includes(key)) continue;
        if (att.ban?.length && att.ban.includes(key)) continue;
        const mv = moves[key];
        if (!mv) continue;
        const power = movePower(key, att);
        if (power <= 0) continue;
        const d = moveDamage(att, def, { key, type: mv.type, cat: mv.cat, power, acc: moveAcc(key, att) });
        if (d > best) best = d;
      }
      return best;
    };

    return { typeEff, statsOf, maxHp, bestMove, damage, movePower, moveAcc, moveDamage, bestDamage, statFx };
  }

  /* ------------------------------------------------------------------ *
   * 5. Chapter events
   * ------------------------------------------------------------------ */
  const regionOf = (data, ch) => data.regions.find(r => r.key === (data.chapters[ch]?.reg || 'kanto')) || null;
  const chaptersOf = (data, key) => data.chapters.map((c, i) => i).filter(i => (data.chapters[i].reg || 'kanto') === key);
  /** STORY.firstChapterOf(key): -1 while the region has no chapters. */
  const firstChapterOf = (data, key) => data.chapters.findIndex(c => (c.reg || 'kanto') === key);
  /** STORY.levelAt(chapter, lv) @bundle: every region shifts its whole level band by its own offset. */
  function levelAt(data, ch, lv) {
    return Math.min(data.cfg.MAX_LEVEL ?? 100, lv + (regionOf(data, ch)?.offset || 0));
  }

  /** Level the region's champion is expected to have in this chapter (game formula). */
  function aceOf(data, ch) {
    const c = data.chapters[ch];
    if (!c) return null;
    const region = regionOf(data, ch);
    if (!region || !region.ace) return null;
    if (c.ace != null) return c.ace;
    const before = chaptersOf(data, region.key).filter(i => i < ch && data.chapters[i].ace == null).length;
    return region.ace[0] + region.ace[1] * before + (c.aceUp || 0);
  }

  function bandOf(data, ch) {
    const c = data.chapters[ch];
    if (c.lv) return c.lv;
    const h = aceOf(data, ch);
    if (h == null) return null;
    const region = regionOf(data, ch);
    const first = firstChapterOf(data, region.key);
    const m = ch > first ? aceOf(data, ch - 1) : null;
    return [m ?? (region.base || 0) + 2, h - 1];
  }

  /** Level range of the n-th route of a chapter (game formula). */
  function routeBand(data, ch, index, count) {
    const q = bandOf(data, ch);
    if (!q) return null;
    const [H, Sa] = q, z = (Sa - H) / count;
    const se = Math.round(H + z * index), ya = Math.round(H + z * (index + 1));
    return [se, Math.max(se + 1, ya)];
  }

  /** The level cap of a chapter (the game's capOf). */
  function capOf(data, ch) {
    const c = data.chapters[ch];
    if (!c) return data.cfg.MAX_LEVEL;
    const margin = c.capMargin != null ? c.capMargin : (c.league ? (data.cfg.LEAGUE_CAP_MARGIN ?? 3) : 0);
    let q = (aceOf(data, ch) ?? 0) + margin;
    if (c.league && !c.steps.some(st => st.champion)) {
      const region = regionOf(data, ch);
      const league = chaptersOf(data, region.key).filter(i => data.chapters[i].league);
      if (league.length) q = Math.min(q, Math.max(...league.map(i => aceOf(data, i) ?? 0)));
    }
    return q;
  }

  /** The next level gate of a region the player still has to beat (the game's nextGymOf). A region
   *  flagged `everyCap` (Kalos) gates on every chapter, not only the ones that hand out a badge. */
  function nextGymOf(data, regionKey, adv) {
    const unlocked = adv?.unlocked || 0;
    const badges = adv?.badges || [];
    const every = (data.regions || []).find(r => r.key === regionKey)?.everyCap;
    const unbeaten = i => !(data.chapters[i]?.steps || []).some(st => st.champion && badges.includes(st.badge));
    return chaptersOf(data, regionKey).find(i =>
      i >= unlocked &&
      (every || (data.chapters[i]?.steps || []).some(st => st.kind === 'gym')) &&
      unbeaten(i)
    ) ?? null;
  }

  /** The regions the game counts as open (its `region.open`): Kanto, every region of `save.travel.to`
   *  (top level of the save, where the game's travel() writes it; `adv.travel` is read too for old tests)
   *  and the region link's destination. Reading only `adv.travel` left everyone past Kanto in Kanto. */
  const openRegionKeys = save => new Set(['kanto', ...(save?.travel?.to || []), ...(save?.adv?.travel?.to || []),
    save?.link?.to].filter(Boolean));

  /** The level the player may reach right now (the game's levelCap).
   *  Open regions are the travel list, the region link destination and any
   *  region whose first chapter is already unlocked. */
  function levelCap(data, save) {
    const adv = save?.adv;
    const max = data.cfg.MAX_LEVEL;
    let m = 0;
    const open = openRegionKeys(save);
    const firstChapter = key => firstChapterOf(data, key);
    for (const region of data.regions) {
      if (!region || !region.ace || !region.key) continue;
      if (!open.has(region.key) && !(adv?.unlocked >= firstChapter(region.key))) continue;
      const next = nextGymOf(data, region.key, adv);
      if (next != null) return Math.min(max, capOf(data, next));
      for (const ch of chaptersOf(data, region.key)) if (aceOf(data, ch) != null) m = Math.max(m, capOf(data, ch));
    }
    return Math.min(max, m ? Math.max(m, data.cfg.LEAGUE_DONE_CAP ?? 100) : max);
  }

  /** The game's capFor({reg}): one shared levelCap while no region link is on, otherwise each side
   *  carries its own cap. A chapter is simulated at the cap of the region it happens in. */
  function capForRegion(data, save, regionKey) {
    if (!save?.link || !regionKey) return levelCap(data, save);
    return regionCap(data, save.adv, regionKey);
  }

  function chapterInfo(data, chapterIndex, save) {
    const ch = data.chapters[chapterIndex];
    if (!ch) return null;
    return {
      index: chapterIndex, name: ch.name, region: ch.reg || 'kanto', ace: aceOf(data, chapterIndex), steps: ch.steps,
      cap: capForRegion(data, save, ch.reg || 'kanto')
    };
  }

  /** The league of a region: the four Elite Four members plus the champion. */
  function leagueChapters(data, chapterIndex) {
    const c = data.chapters[chapterIndex];
    if (!c?.league) return [];
    const region = regionOf(data, chapterIndex);
    if (!region) return [];
    return chaptersOf(data, region.key).filter(i => data.chapters[i].league);
  }

  /** The one league banner both the dashboard and the optimizer show. */
  function leagueInfoOf(data, league) {
    if (!league.length) return null;
    return `联盟：${league.map(i => (data.chapters[i].steps.find(st => st.kind === 'gym')?.leader) || '?').join(' → ')} · 团灭后回到第一个道馆`;
  }

  /** The foes of one league member: the trainers on the way plus the member itself. */
  function leagueEnemies(data, ch) {
    const cfg = data.cfg;
    const c = data.chapters[ch];
    const gym = c.steps.find(st => st.kind === 'gym');
    const teamLevel = capOf(data, ch);      // the level the team reaches by then
    const out = [];
    const region = regionOf(data, ch);
    const sets = data.leagueTeams?.[`${region?.key}:${gym?.leader}`] || [];
    sets.forEach((set, i) => {
      const level = (aceOf(data, ch) ?? 0) - (cfg.LEAGUE_BELOW[i] ?? 0);
      for (const id of set.team || []) {
        out.push({ id, level, weight: 2, kind: 'trainer', source: set.name || gym?.leader || '?', hpMult: 1, damageMult: cfg.ENEMY_DAMAGE.trainer ?? 1, teamLevel, chapter: ch });
      }
    });
    if (gym?.team) {
      const maxLv = Math.max(...gym.team.map(t => t[1]));
      const q = gym.ace ?? aceOf(data, ch);
      const hpMult = cfg.GYM_HP_MULT * (gym.power || 1) * Math.pow(cfg.TEAM_SIZE / Math.max(1, gym.team.length), cfg.GYM_TEAM_EXP);
      for (const [id, lv] of gym.team) {
        out.push({
          id, level: q ? Math.round(lv * q / maxLv) : lv, weight: 3, kind: 'gym',
          source: gym.leader || gym.name, power: gym.power || 1, hpMult,
          damageMult: cfg.GYM_DAMAGE * (gym.power || 1), teamLevel, chapter: ch
        });
      }
    }
    return out;
  }

  /** Wild / trainer / gym foes of a chapter, with the levels the game uses. */
  function chapterEnemies(data, info, nodes, save) {
    const league = leagueChapters(data, info.index);
    if (league.length) {
      // the whole league: a wipe rewinds to the first member, so every one of them counts
      return league.flatMap(ch => leagueEnemies(data, ch));
    }
    if (nodes && nodes.length) return enemiesFromNodes(data, info, nodes, save);
    return enemiesFromChapter(data, info);
  }

  /** The foes of the nodes the game actually built (the live chapter). */
  function enemiesFromNodes(data, info, nodes, save) {
    const cfg = data.cfg;
    const out = [];
    for (const node of nodes) {
      if (node.type === 'gym' && node.gym?.team) {
        const gym = node.gym;
        const maxLv = Math.max(...gym.team.map(t => t[1]));
        const q = gym.ace ?? info.ace;
        const hpMult = cfg.GYM_HP_MULT * (gym.power || 1) * Math.pow(cfg.TEAM_SIZE / Math.max(1, gym.team.length), cfg.GYM_TEAM_EXP);
        for (const [id, lv] of gym.team) {
          out.push({
            id, level: q ? Math.round(lv * q / maxLv) : lv, weight: 3, kind: 'gym',
            source: gym.leader || gym.name, power: gym.power || 1, hpMult,
            damageMult: cfg.GYM_DAMAGE * (gym.power || 1)
          });
        }
      } else if (node.type === 'trainer' && node.team) {
        // qa/tt read the battle's own power knob (a story boss 1.4, a gym minion GYM_TRAINERS.damage):
        // it scales both sides. A trainer's seats never reach TEAM_SIZE, so no ally span here.
        const power = node.gymTrainer ? (cfg.GYM_TRAINERS?.damage ?? .8) : (node.power ?? 1);
        for (const [id, lv] of node.team) {
          out.push({ id, level: lv, weight: 2, kind: 'trainer', source: node.trainer || node.name, power,
            hpMult: power, damageMult: (cfg.ENEMY_DAMAGE.trainer ?? 1) * power });
        }
      } else if ((node.type === 'wild' || node.type === 'trainer') && (node.pool?.length || node.areas)) {
        // the roamer replaces the node's normal encounter and must be survived
        if (node.type === 'wild' && roamerFree(save, node.roamer)) {
          const rb = roamerBoss(node.roamer, save, data);
          if (rb) {
            out.push({ id: rb.id, level: rb.level, weight: 40, kind: 'wild', source: node.name, hpMult: rb.hpMult, damageMult: rb.damageMult });
            continue;
          }
        }
        const pool = node.pool?.length ? weightedPool(node.pool) : spawnPool(data, node.areas, save, node);
        const band = node.lv;
        // the same knob as above: a gym minion is a trainer fight whose power IS GYM_TRAINERS.damage
        const pPower = node.type === 'trainer'
          ? (node.gymTrainer ? (cfg.GYM_TRAINERS?.damage ?? .8) : (node.power ?? 1)) : 1;
        for (const p of pool.values()) {
          out.push({
            id: p.id, level: band ? Math.round((band[0] + band[1]) / 2) : 0,
            weight: Math.max(0.2, p.w / 10), kind: node.type === 'trainer' ? 'trainer' : 'wild', source: node.name,
            power: pPower, hpMult: pPower, damageMult: (cfg.ENEMY_DAMAGE[node.type] ?? 1) * pPower
          });
        }
      } else if (node.type === 'static' && node.id != null) {
        // Fa("static") fields the whole team against one foe, so qa pays the ally span for it, and the
        // node's own power stacks on top — the same line as the sim's fixed branch. A raid / zone /
        // elite / event static shares the kind but is priced by its own card, so it stays flat here.
        const own = !node.zone && !node.elite && !node.legend && !node.raid;
        const teamSize = cfg.TEAM_SIZE ?? 6;
        const power = own ? (node.power ?? 1) : 1;
        const hpMult = own
          ? (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * (teamSize - 1)) * (node.hpPower ?? power) : 1;
        out.push({
          id: node.id, level: node.level ?? 100, weight: own ? (node.chapterBoss ? 4 : 3) : 1,
          kind: 'static', source: node.name, power, hpMult,
          damageMult: (cfg.ENEMY_DAMAGE.static ?? 1) * power
        });
      }
    }
    return out;
  }

  /** The game's staticLevel(ch, step): a story station is fought at its own level when it carries
   *  one, otherwise two levels above the last route band before it, clamped by the chapter ace. */
  function storyStaticLevel(data, info, step) {
    if (step.level != null) return levelAt(data, info.index, step.level);
    const steps = info.steps;
    const routes = steps.filter(s => s.kind === 'route');
    const at = steps.indexOf(step);
    const prev = at < 0 ? null : steps.slice(0, at).filter(s => s.kind === 'route').pop();
    const band = prev && (prev.lv || routeBand(data, info.index, routes.indexOf(prev), routes.length));
    const ace = aceOf(data, info.index);
    if (band) return ace != null ? Math.min(ace, band[1] + 2) : band[1] + 2;
    return ace ?? levelAt(data, info.index, 50);
  }

  /** The foes of a chapter, rebuilt from its static data (fallback). */
  function enemiesFromChapter(data, info) {
    const enemies = [];   // {id, level, weight, kind, source}
    const steps = info.steps;
    const cfg = data.cfg;

    for (const step of steps.filter(s => s.kind === 'gym' && s.team)) {
      const team = step.team;
      const maxLv = Math.max(...team.map(t => t[1]));
      const q = step.ace ?? info.ace;
      const hpMult = cfg.GYM_HP_MULT * (step.power || 1) * Math.pow(cfg.TEAM_SIZE / Math.max(1, team.length), cfg.GYM_TEAM_EXP);
      for (const [id, lv] of team.map(t => [t[0], q ? Math.round(t[1] * q / maxLv) : t[1]]))
        enemies.push({
          id, level: lv, weight: 3, kind: 'gym', source: step.name, power: step.power || 1,
          hpMult, damageMult: cfg.GYM_DAMAGE * (step.power || 1), teamSize: team.length
        });
    }
    for (const step of steps.filter(s => s.kind === 'trainer' && s.team)) {
      const team = step.team;
      const maxLv = Math.max(...team.map(t => t[1]));
      const q = info.ace;
      for (const [id, lv] of (step.scale ? team.map(t => [t[0], Math.round(t[1] * q / maxLv)]) : team))
        enemies.push({
          id, level: lv, weight: 2, kind: 'trainer', source: step.trainer || step.name,
          hpMult: 1, damageMult: cfg.ENEMY_DAMAGE.trainer ?? 1
        });
    }
    const routes = steps.filter(s => s.kind === 'route');
    routes.forEach((step, index) => {
      if (!step.wild) return;
      const band = step.lv || routeBand(data, info.index, index, routes.length);
      const pool = spawnPool(data, step.areas, null, step, info.index);
      for (const p of pool.values()) {
        // v0.6.01: an evolved form shows WILD_EVOLVED_LEVELS levels per stage above the band midpoint
        const level = band ? Math.min(cfg.MAX_LEVEL, Math.round((band[0] + band[1]) / 2) + wildLevelBump(data, p.id)) : 0;
        enemies.push({
          id: p.id, level, weight: Math.max(0.2, p.w / 10), kind: 'wild', source: step.name,
          hpMult: 1, damageMult: cfg.ENEMY_DAMAGE.wild ?? 1
        });
      }
    });
    for (const step of steps.filter(s => s.kind === 'static' && s.id != null)) {
      // the live-node branch reads the level the game already resolved; offline we have to rebuild it
      const own = !step.zone && !step.elite && !step.legend && !step.raid;
      const teamSize = cfg.TEAM_SIZE ?? 6;
      const power = own ? (step.power ?? 1) : 1;
      const hpMult = own
        ? (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * (teamSize - 1)) * (step.hpPower ?? power) : 1;
      enemies.push({
        id: step.id, level: storyStaticLevel(data, info, step),
        weight: own ? (step.chapterBoss ? 4 : 3) : 1, kind: 'static', source: step.name, power, hpMult,
        damageMult: (cfg.ENEMY_DAMAGE.static ?? 1) * power
      });
    }
    return enemies;
  }

  /* ------------------------------------------------------------------ *
   * 6. Optimizer
   * ------------------------------------------------------------------ */
  // A story static gates the chapter the way a gym does — one foe the whole team has to break — so it
  // weighs with a gym. The raid / zone / elite / event statics share the kind but keep a light entry
  // weight (1) because their own cards price them; see enemiesFromNodes.
  const KIND_WEIGHT = { wild: 1, trainer: 4, gym: 8, static: 8 };

  /** The game only evolves into a species whose region dex is open. */
  function regionHas(data, save, targetId) {
    // form ids sit above the dex. Kalos forms keep the old base*100+variant scheme (669 → 66901),
    // the Mega ids do not (7 + base padded to 3 + variant: Venusaur 3 → 70031), so the merged FORMS
    // table is the only reliable way back to the dex number.
    const base = data.forms?.[targetId]?.base
      ?? (targetId > 10000 ? Math.floor(targetId / 100) : targetId);
    const unlocked = save?.adv?.unlocked ?? 0;
    return (data.regions || []).some(r => r.dex
      && unlocked >= firstChapterOf(data, r.key)
      && base >= r.dex[0] && base <= r.dex[1]);
  }

  /* ── the game's daytime clock ───────────────────────────────────────────────────
   * DAYTIME publishes PHASES [{morning,8},{day,10},{night,20}] and reads every time gate off one
   * index. phaseKey only cares whether it is night, the spawn weights need all three, so both
   * forms come from these two functions and cannot drift apart. */
  /** DAYTIME.indexAt(date) @bundle n(): 0 morning, 1 day, 2 night. */
  function hourPhaseIndex(data, at = Date.now()) {
    const phases = data?.daytime || [];
    const from = k => phases.find(p => p.key === k)?.from;
    const h = new Date(at).getHours();
    return (h >= (from('night') ?? 20) || h < (from('morning') ?? 8)) ? 2
      : h >= (from('day') ?? 10) ? 1 : 0;
  }
  /** DAYTIME.index() @bundle N(): a `day` chapter stays day until it is fully unlocked. */
  function daytimeIndex(data, save, at = Date.now()) {
    const adv = save?.adv;
    const ch = adv?.chapter != null ? data.chapters?.[adv.chapter] : null;
    return (ch?.day && !(adv.unlocked > adv.chapter)) ? 1 : hourPhaseIndex(data, at);
  }

  /** The game's DAYTIME.matches(cond): no condition always passes, night is night, and any other
   *  key (morning, day) just means "not night". */
  function daytimeMatches(data, save, key, at = Date.now()) {
    return !key || (key === 'night') === (daytimeIndex(data, save, at) === 2);
  }

  /* ── the game's parent/line primitives ──────────────────────────────────────────
   * The bundle builds one aa map (id → its evolution edge) from EVOLUTIONS and reads the whole
   * rarity/stage/encounter maths off it. tradeTier, stageChain and candyFamily all rebuilt it per
   * call; they share this memo now so the semantics cannot drift apart. */
  function parentEdge(data, id) {
    let p = data._prevo;
    if (!p) {
      p = {};
      for (const [from, list] of Object.entries(data.evo || {})) for (const e of list) if (e?.to != null) p[e.to] ??= { from: +from, ...e };
      // the link-cable lines live outside EVOLUTIONS in the same map (the game's Porygon rows), and so
      // do the two form lines the game appends to EVOLUTIONS only at boot (Flabébé/Oricorio)
      p[233] ??= { from: 137 }; p[474] ??= { from: 233 };
      p[67801] ??= { from: 677 }; p[68101] ??= { from: 680 };
      data._prevo = p;
    }
    return p[id] ?? null;
  }
  /** Be(g): the parent species, ignored when it is a baby (Pichu… never counts as a line). */
  function prevoId(data, id) {
    const from = parentEdge(data, id)?.from;
    return from != null && data.species[from] && !data.species[from].baby ? from : null;
  }
  /** The line's top prevo (q(i) in the bundle): walk Be() until a baby stops it. */
  function topPrevo(data, id) {
    let cur = id;
    for (let i = 0; i < 6; i++) { const p = prevoId(data, cur); if (p == null) break; cur = p; }
    return cur === id ? null : cur;
  }

  /** DAYTIME.index() for a spawn area: an indoor area (cave, tower, lab…) never leaves day. */
  function daytimePhase(data, save, area, at = Date.now()) {
    return INDOOR_AREA_RE.test(String(area ?? '')) ? 1 : daytimeIndex(data, save, at);
  }

  /** DAYTIME.indoorNode(node) @bundle na: a heal stop, a gift, a pokecenter/cave/gym background,
   *  the node's own `indoor` flag, or a node whose every area is indoor. (The game also asks
   *  SCENES.resolve first; the parsed scene table covers the same nodes here.) */
  function indoorNode(data, node) {
    if (!node) return false;
    if (node.type === 'heal' || node.kind === 'heal' || node.bg === 'pokecenter') return true;
    if (typeof node.indoor === 'boolean') return node.indoor;
    const scene = node.bg && (data.scenes || {})[node.bg];
    if (scene && typeof scene.indoor === 'boolean') return scene.indoor;
    return node.type === 'gift' || node.kind === 'gift' || /^(cave|gym|pokecenter)/.test(String(node.bg || ''))
      || !!(node.areas?.length && node.areas.every(a => INDOOR_AREA_RE.test(String(a))));
  }

  /** DAYTIME.diurnal(id) @bundle M: a species the day/night cycle actually down-ranks at night —
   *  either a TIME_WEIGHTS row whose night slot is below its best slot, or a CONDITIONAL_WILD rule
   *  that only adds it during the morning or the day. These are the mons that may start asleep. */
  function diurnalSpecies(data, id) {
    const z = data.cfg.TIME_WEIGHTS?.[id];
    if (z) return z[2] < Math.max(z[0], z[1]);
    const rules = data.cfg.CONDITIONAL_WILD?.RULES || [];
    return rules.some(r => (r.when || []).every(w => w === 'morning' || w === 'day')
      && (r.add || []).some(x => (x.id ?? x[0]) === id));
  }

  /** DAYTIME.weight(id, pct, perPhaseRow, area) @bundle: indoor keeps the raw weight, an explicit
   *  per-phase ENCOUNTERS column wins, else the pct is scaled by CONFIG.TIME_WEIGHTS[id]. */
  function spawnRowWeight(data, row, phase, indoor) {
    const id = row.id ?? row[0];
    const base = +(row.pct ?? row[3] ?? 0);
    const z = row.phases ?? (Array.isArray(row) ? row[5] : null);
    if (indoor) return z ? Math.max(...z.map(Number)) : base;
    if (Array.isArray(z)) return +(z[phase] ?? base);
    const m = data.cfg.TIME_WEIGHTS?.[id];
    return m ? base * (m[phase] ?? 1) : base;
  }

  /** Sums the rows the game already wrote into a node (`node.pool`) into the id → {id,w} map. */
  const weightedPool = rows => {
    const out = new Map();
    for (const p of rows || []) { const cur = out.get(p.id) || { id: p.id, w: 0 }; out.set(p.id, cur); cur.w += (p.w ?? 1); }
    return out;
  };

  /** The bundle's n.isLegend: a box legendary is either flag. Every legendary test in this script
   *  goes through these two so the flag pair cannot drift apart. */
  const legendSp = sp => !!(sp?.legendary || sp?.mythical);
  /** legendSp by dex id. */
  const legendSpecies = (data, id) => legendSp(data.species?.[id]);

  /** The game's WEATHER.encounterMult(node, id) @bundle ee: the live weather's per-type encounter
   *  bias multiplied over the species' own types (a blizzard makes an ice mon 2.6× likelier and a
   *  fire mon a quarter as likely; an ice/water mon gets both factors). */
  function weatherEncounterMult(data, weather, id) {
    const row = data.cfg.WEATHER?.TYPES?.[weather];
    const types = data.species[id]?.types || [];
    if (!row || !types.length) return 1;
    return types.reduce((m, t) => m * (row.encounters?.[t] ?? 1), 1);
  }

  /** The bundle's k(chapter): every species the region's own route pools have already shown between
   *  its first chapter and this one. A CONDITIONAL_WILD add only lands when its species is in that
   *  set, unless the rule itself says `only`. Memoised per chapter like the bundle's ke. */
  function poolHistory(data, chapter) {
    const memo = (data._poolSeen ||= new Map());
    if (memo.has(chapter)) return memo.get(chapter);
    const set = new Set();
    const first = Math.max(0, firstChapterOf(data, regionOf(data, chapter)?.key || 'kanto'));
    for (let ch = first; ch <= chapter; ch++) {
      for (const step of data.chapters?.[ch]?.steps || []) {
        const rows = step.pool?.length ? step.pool
          : step.areas?.length ? spawnRows(data, step.areas, null, ch, step.lv) : [];
        for (const r of rows) set.add(r.id);
      }
    }
    memo.set(chapter, set);
    return set;
  }

  /** The bundle's ae(rows, node, chapter): the weather encounter bias first, then the
   *  CONDITIONAL_WILD rules that speak for this node (an `area`/`place` rule matches the node's own
   *  areas/name; a plain rule needs an outdoor node and its bg). A rule whose when-set is live
   *  doubles its adds and shrinks its drops to CONDITIONAL_WILD.DROP; a rule that is not live adds
   *  at CONFIG.CONDITIONAL_WILD.OFF, which is 0 — those rows carry `off` and the pool fold below
   *  drops them (the bundle keeps them only to grey them out in the dex panel). */
  function conditionalWild(data, rows, node, chapter, save) {
    const sky = gameStepWeather(data, save, node);
    let out = rows.map(r => ({ ...r, w: r.w * weatherEncounterMult(data, sky, r.id) }));
    const cw = data.cfg.CONDITIONAL_WILD;
    if (!cw?.RULES || !node?.bg || !out.length) return out;
    const now = new Set([(data.daytime || [])[daytimeIndex(data, save)]?.key, sky]);
    const indoor = indoorNode(data, node);
    const cap = node.dex?.[1] ?? regionOf(data, chapter)?.dex?.[1] ?? 151;
    const allowed = poolHistory(data, chapter);
    const total = out.reduce((a, r) => a + r.w, 0);
    const lo = Math.min(...out.map(r => r.min)), hi = Math.max(...out.map(r => r.max));
    for (const rule of cw.RULES) {
      if (rule.area || rule.place) {
        if (!(rule.area ? (node.areas || []).includes(rule.area) : node.name === rule.place)) continue;
      } else if (indoor || (rule.bg && rule.bg !== node.bg)) continue;
      const live = (rule.when || []).every(k => now.has(k));
      if (live && rule.drop) {
        out = out.map(r => rule.drop.includes(r.id) ? { ...r, w: r.w * (cw.DROP ?? .2) } : r);
      }
      for (const [id, share] of rule.add || []) {
        // rule.evolve puts the line's top stage in the grass instead of the rule's own species
        const rolled = rule.evolve ? topStageAt(data, id, Math.round((lo + hi) / 2), chapter) : id;
        if (rolled > cap || legendSpecies(data, rolled) || data.species[rolled]?.baby) continue;
        if (!(rule.only || allowed.has(rolled))) continue;
        const w = total * share * (live ? 1 : (cw.OFF ?? 0));
        if (w > 0) out.push({ id: rolled, min: lo, max: hi, w });
      }
    }
    return out;
  }

  /* --- v0.6.1 SAFARI_DAYS: the Friend Safari's daily type rotation (the game's P/Oe/j/Pa/Ta/ot) --- */
  /** The game's P(c): the HABITATS zone key of a step or node — its own habitat, else "name|area+area",
   *  else "name|species" for a species list. */
  function zoneKeyOf(step) {
    if (!step) return null;
    if (step.habitat) return step.habitat;
    if (step.areas?.length) return `${step.name}|${step.areas.join('+')}`;
    if (step.species?.length) return `${step.name}|species`;
    return null;
  }
  /** The game's Oe(c,y): a zone row is on the special day when it is the zone itself or one of its combos. */
  const zoneMatches = (zone, key) => zone === key || (!!key && key.startsWith(zone + '|'));
  /** The game's j(): the Paris calendar day as whole days since the epoch — the number the rotation counts on. */
  function parisDayIndex(at = Date.now()) {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
    const c = Object.fromEntries(f.formatToParts(at).map(p => [p.type, p.value]));
    return Date.UTC(+c.year, c.month - 1, +c.day) / 864e5;
  }
  /** The game's Pa(): today's rotation type. null when the bundle lists no types — then nothing spawns. */
  function safariDayTypeOf(data, at = Date.now()) {
    const types = data?.cfg?.SAFARI_DAYS?.types || [];
    if (!types.length) return null;
    const d = parisDayIndex(at);
    return types[((d % types.length) + types.length) % types.length];
  }
  /** The game's Ta(c) + Pa(): is this node on the rotation, and if so what may spawn in it today. */
  function safariDay(data, step, at = Date.now()) {
    const sd = data?.cfg?.SAFARI_DAYS;
    return sd && zoneMatches(sd.zone, zoneKeyOf(step))
      ? { active: true, type: safariDayTypeOf(data, at) } : { active: false, type: null };
  }
  /** The game's ot(c): every object-shaped sub-table of a habitat keeps only the species of the day type. */
  function safariFilterHabitat(data, hab, type) {
    const keep = id => (data?.species?.[+id]?.types || []).includes(type);
    const out = {};
    for (const [key, table] of Object.entries(hab || {})) {
      out[key] = table && typeof table === 'object' && !Array.isArray(table) && key !== 'lv'
        ? Object.fromEntries(Object.entries(table).filter(([id]) => keep(id)))
        : table;
    }
    return out;
  }
  /** The pool side of the same rule: an id the day excludes never stands in the grass (weights untouched). */
  function safariFilterPool(data, out, type) {
    for (const id of [...out.keys()]) if (!(data?.species?.[id]?.types || []).includes(type)) out.delete(id);
    return out;
  }

  /** The bundle's ce(areas, chapter, lv) + C(): the weighted rows of a set of encounter tables.
   *  Filter for filter: a special method (the game's Y list) drops unless the row is walk/surf/rod
   *  or the whole area table is static, then the DAYTIME weight, then the rod/surf/headbutt
   *  discounts, and legends and babies never spawn. A row whose level max reaches 100 is a story
   *  gift, not a spawn. Levels go through STORY.levelAt, so a region shifts its whole band.
   *  Finally C() takes the line's top prevo of every species that is alone in the pool, halves that
   *  row's weight and adds the prevo at the halved weight (once per pool, never a legend). */
  function spawnRows(data, areas, save, chapter = save?.adv?.chapter ?? 0, lv = null) {
    const rows = [];
    for (const area of areas || []) {
      const table = data.enc?.[area];
      if (!Array.isArray(table)) continue;
      const allStatic = table.every(r => /static/.test(String(r.method ?? r[4] ?? '')));
      const phase = daytimePhase(data, save, area), indoor = INDOOR_AREA_RE.test(String(area));
      for (const row of table) {
        const id = row.id ?? row[0];
        const how = String(row.method ?? row[4] ?? '');
        if ((row.max ?? row[2] ?? 0) >= 100 || !data.species[id]) continue;
        if (SPECIAL_ENCOUNTER_RE.test(how) && !ANY_SPAWN_METHOD_RE.test(how) && !(allStatic && /static/.test(how))) continue;
        if (legendSpecies(data, id) || data.species[id].baby) continue;
        let w = spawnRowWeight(data, row, phase, indoor);
        if (!w) continue;
        const walk = /walk/.test(how);
        if (/rod/.test(how) && !walk && !/surf/.test(how)) w *= .15;
        else if (/surf/.test(how) && !walk) w *= .5;
        else if (RARE_ENCOUNTER_RE.test(how) && !walk) w *= .25;
        // ce(i, y, Se): a node with its own level band ignores the rows' levels entirely
        const band = lv;
        rows.push({
          id, w,
          min: band ? +band[0] : levelAt(data, chapter, +(row.min ?? row[1] ?? 0)),
          max: band ? +band[1] : levelAt(data, chapter, +(row.max ?? row[2] ?? 0)),
        });
      }
    }
    const seen = new Set(rows.map(r => r.id));
    const extra = [];
    for (const r of rows) {
      const p = topPrevo(data, r.id);
      if (p == null || seen.has(p) || legendSpecies(data, p)) continue;
      seen.add(p); r.w /= 2; extra.push({ ...r, id: p });
    }
    return rows.concat(extra);
  }

  /** The live spawn pool of a node: rows → the game's ae → the id → {id,w,min,max} fold. */
  function spawnPool(data, areas, save, node = null, chapter = save?.adv?.chapter ?? 0) {
    const rows = spawnRows(data, areas, save, chapter, node?.lv);
    // ae reads the node's own weather, and a parsed chapter step carries no ch of its own
    const target = node ? (node.ch == null ? { ...node, ch: chapter } : node) : { areas };
    const out = new Map();
    for (const r of conditionalWild(data, rows, target, chapter, save)) {
      const cur = out.get(r.id) || { id: r.id, w: 0, min: r.min, max: r.max };
      out.set(r.id, cur); cur.w += r.w;
    }
    // v0.6.1 SAFARI_DAYS: the game filters the habitat sub-tables (ot) before it weights them, so on a
    // rotation day only that type is in the grass. Dropping the other ids here leaves the relative
    // shares of the survivors exactly as the game computes them.
    const day = safariDay(data, node);
    return day.active ? safariFilterPool(data, out, day.type) : out;
  }

  /** The game's da(g) — the highest share a species holds in any habitat group (its rarity input). */
  function encShare(data, id) {
    if (!data._share) {
      const share = {};
      for (const habitat of Object.values(data.habitats || {})) {
        if (!habitat?.base) continue;
        const groups = [habitat.base];
        for (const [k, v] of Object.entries(habitat))
          if (k !== 'base' && k !== 'lv' && !k.startsWith('quest:') && v) groups.push({ ...habitat.base, ...v });
        for (const g of groups) {
          const total = Object.values(g).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
          if (total <= 0) continue;
          for (const key of Object.keys(g)) {
            const head = baseOfSim(data, +key);
            const n = g[head] ?? 0;
            if (!(n > 0)) continue;
            const pct = 100 * n / total;
            if (pct > (share[head] || 0)) share[head] = pct;
          }
        }
      }
      data._share = share;
    }
    return data._share[id] ?? 0;
  }

  /** Ca(g): the candy family — every non-legendary descendant of the line's head, `id` included. */
  function candyFamily(data, id) {
    if (!data._kids) {
      const kids = {};
      for (const [from, list] of Object.entries(data.evo || {})) for (const e of list)
        if (e?.to != null && data.species[e.to]) (kids[+from] ||= []).push(e.to);
      data._kids = kids;
    }
    let head = id;
    const guard = new Set([id]);
    for (let from = prevoId(data, head); from != null && !guard.has(from); from = prevoId(data, head))
      { guard.add(from); head = from; }
    const out = [];
    const walk = x => {
      out.push(x);
      for (const c of data._kids[x] || [])
        if (data.species[c] && !legendSp(data.species[c]) && !data.species[c].mega) walk(c);
    };
    walk(head);
    return out;
  }

  const bstOf = (data, id) => Object.values(data.species[id]?.stats || {}).reduce((a, b) => a + (b || 0), 0);

  /** The game's kt(g) (bundle @1089541 in v0.6.22, new in v0.6.2): a Mega floors its OWN species too. The floor is the
   *  game's Lt(megaRow) — 2 when the Mega's own stat total reaches 600, else 1 — and a Mega of a
   *  legendary or mythical species is the Suprême row, which feeds no species floor at all. */
  const megaFloorCache = new WeakMap();
  function megaFloorByBase(data) {
    let m = megaFloorCache.get(data);
    if (!m) {
      m = new Map();
      for (const sp of Object.values(data.species)) {
        if (!sp.mega) continue;
        const b = data.forms?.[sp.id]?.base ?? sp.base;
        const bs = b != null ? data.species[b] : null;
        if (bs && !legendSp(bs)) m.set(b, Math.max(m.get(b) || 0, bstOf(data, sp.id) >= 600 ? 2 : 1));
      }
      megaFloorCache.set(data, m);
    }
    return m;
  }

  /** The species id a Mega row belongs to (the game's FORMS.baseOf(g) ?? DEX[g].base). */
  const megaBaseOf = (data, id) => data.forms?.[id]?.base ?? data.species?.[id]?.base ?? null;

  /** The game's La(g) trade rarity (bundle ut @1089772 in v0.6.22, mega branch @1090072). A dex-only form is priced as its base; unique
   *  4 and legendaries 3 are fixed. Since v0.6.2 a Mega is no longer a tier of its own: only the Mega of
   *  a legendary/mythical species (or of a species the dex has lost) is Suprême (5), every other Mega
   *  follows its species capped at Légendaire with its own stat total (Lt) as the floor — which is what
   *  makes 超级妙蛙花/超级胡地 Rare (2) and 超级呆壳兽/超级大针蜂/超级袋兽 Peu commun (1) instead of the old flat 5.
   *  For a plain species the
   *  encounter share and the family's best BST (BST − 100) each score 0..2 and sum into 0/1/2, the prevo's
   *  own tier clamps the floor to 1..2, and TIER_MIN plus the Mega-derived floor (megaFloorByBase)
   *  override everything below. */
  function tradeTier(data, id, cache = new Map()) {
    if (cache.has(id)) return cache.get(id);
    const sp = data.species[id];
    if (!sp) { cache.set(id, 0); return 0; }
    let o;
    const Fe = baseOfSim(data, id);
    if (Fe != null && Fe !== id && !sp.mega && data.species[Fe]) o = tradeTier(data, Fe, cache);
    else if (sp.unique) o = 4;
    else if (sp.mega) {
      const mb = megaBaseOf(data, id);
      const bs = mb != null ? data.species[mb] : null;
      o = bs && !legendSp(bs)
        ? Math.max(bstOf(data, id) >= 600 ? 2 : 1, Math.min(3, tradeTier(data, mb, cache)))
        : 5;
    } else if (legendSp(sp)) o = 3;
    else {
      o = sp.captureRate <= 45 ? 2 : sp.captureRate <= 120 ? 1 : 0;
      if (!sp.baby) {
        // ls in the bundle: the biggest habitat share of the species or any of its parents
        let share = encShare(data, id);
        for (let p = prevoId(data, id); p != null; p = prevoId(data, p)) share = Math.max(share, encShare(data, p));
        const lineTier = share >= 15 ? 0 : share >= 5 ? 1 : 2;   // Js
        // Ks: max(BST(g), max BST of the candy family − 100)
        const best = Math.max(bstOf(data, id), Math.max(...candyFamily(data, id).map(x => bstOf(data, x))) - 100);
        const statTier = best >= 500 ? 2 : best >= 400 ? 1 : 0;  // wn
        o = lineTier + statTier >= 3 ? 2 : lineTier + statTier === 2 ? 1 : 0;
        const d = prevoId(data, id);
        if (d != null) o = Math.max(o, 1, Math.min(2, tradeTier(data, d, cache)));
        o = Math.max(o, data.cfg.TIER_MIN?.[id] ?? 0, megaFloorByBase(data).get(id) ?? 0);
      }
    }
    cache.set(id, o);
    return o;
  }

  /** What an online trade of this mon costs (the game's fee table, no economy multiplier). */
  function tradeFee(data, mon) {
    const tier = tradeTier(data, mon.id);
    const fee = (data.cfg.TRADE_FEE || [])[Math.min(2, tier)] ?? 0;
    return Math.round(fee * (mon.shiny ? (data.cfg.TRADE_SHINY_FEE ?? 5) : 1));
  }

  /** Publishing an offer is charged at half that fee (the game's Pe), and the money comes back when
   *  the listing fails or is withdrawn (Vs/Hn). The received mon keeps the level of the given one. */
  function tradePostFee(data, mon) { return Math.round(tradeFee(data, mon) / 2); }

  /** The trade state the save can prove: the two slots (both mons are out of the PC while the deal is
   *  open), how long the listing stays up, and the wait between two posts. The daily shiny quota is a
   *  server number (trades.state), so only its bucket rule min(2, tradeTier) is mirrored here — never
   *  its counts. */
  function tradeStatus(save, data) {
    const cfg = data.cfg || {}, now = Date.now(), hours = cfg.TRADE_HOURS ?? 6;
    const out = { listing: null, incoming: null, cooldown: 0, hours };
    const row = save?.tradeOut;
    if (row?.mon) out.listing = {
      mon: row.mon, want: row.want ?? null, friends: !!row.friends, paid: row.paid || 0,
      pending: !row.id,
      expiresAt: row.expires || ((save?.tradePostAt || now) + hours * 36e5)
    };
    if (save?.tradeIn?.mon) out.incoming = { mon: save.tradeIn.mon, tid: save.tradeIn.tid ?? null };
    const next = (save?.tradePostAt || 0) + (cfg.TRADE_POST_CD ?? 6e5);
    if (next > now) out.cooldown = next - now;
    return out;
  }

  /** The game's Ki: a mon counts as the base of its line when it has no parent edge, the parent is
   *  unknown, the link is a family one, or the parent is a baby. SHINY_BASE decides whether the
   *  distinction blocks a shiny at all, and it is off in the current build. */
  function shinyTradeBase(data, id) {
    const b = baseOfSim(data, id) ?? id, e = parentEdge(data, b);
    return !e || !data.species[e.from] || !!e.family || !!data.species[e.from].baby;
  }

  /** Which chapter quest a species was handed out by: the game reads it off the HABITATS tables, the
   *  ones gated by a quest condition (`quest:<key>` → species weights), and falls back to the head of
   *  the evolution line. That key is what `save.adv.gifts` records once the quest pays out, and the
   *  online trade unlocks a quest shiny only after that. */
  const tradeQuestCache = new WeakMap();
  function questKeyOf(data, id) {
    if (!data.habitats) return null;
    let map = tradeQuestCache.get(data);
    if (!map) {
      map = {};
      for (const hab of Object.values(data.habitats)) {
        for (const [cond, ids] of Object.entries(hab || {})) {
          if (!cond.startsWith('quest:')) continue;
          for (const sid of Object.keys(ids || {})) map[sid] = cond.slice(6);
        }
      }
      tradeQuestCache.set(data, map);
    }
    return map[id] ?? map[baseOfSim(data, id) ?? id] ?? null;
  }

  /** The game's tradeBlock Ci: the reasons the save can prove for a mon that cannot be offered. The
   *  evolved-shiny rule behind SHINY_BASE is kept data-driven because the config decides it. One rule
   *  is left out on purpose: the game also refuses the last conscious member of the team on a route,
   *  which is a battle state the save does not carry. */
  function tradeBlockReason(data, save, mon) {
    if (!mon || !data.species?.[mon.id]) return '无图鉴数据';
    const sp = data.species[mon.id], cfg = data.cfg || {};
    if (sp.unique) return '独有宝可梦不能交换';
    if (legendSp(sp)) return '传说或幻之宝可梦不能交换';
    if (sp.mega) return '超级进化形态不能交换';
    if (mon.shiny && (cfg.TRADE_NO_SHINY || []).includes(+mon.id)) return '该异色暂未开放交换';
    const quest = (cfg.ONLINE_TRADE_QUEST || []).includes(+mon.id);
    if (quest && !(cfg.TRADE_QUEST_SHINY && mon.shiny && save?.adv?.gifts?.[questKeyOf(data, +mon.id)])) {
      return cfg.TRADE_QUEST_SHINY
        ? (mon.shiny ? '需先完成它的图鉴任务才能交换这只异色' : '任务宝可梦只能交换异色')
        : '任务宝可梦不能交换';
    }
    if (mon.shiny && cfg.TRADE_SHINY_BASE && !shinyTradeBase(data, mon.id)) return '进化后的异色不能交换';
    if (!(data.forms?.[mon.id]?.region || regionOfSpeciesId(data, baseOfSim(data, mon.id) ?? mon.id))) {
      return '所属地区尚未收录，不能交换';
    }
    if (awayUids(save || {}).has(mon.uid)) return '已在培育屋、远征或挂单中';
    if (mon.fav) return '需先取消收藏';
    if ((save?.team || []).length === 1 && save.team[0] === mon.uid) return '队伍至少要留一只';
    return '';
  }

  /**
   * The Mega forms a mon of species `id` may take (v0.6). The game does not use an EVOLUTIONS edge:
   * a.Mega.Ce() swaps the species id for the battle, keeps the HP ratio and registers the dex entry,
   * and the stone moves from ready to used in `save.mega[shiny?'s':'g'][key] = [ready, used]`.
   * The blockers the save can prove (a.Mega.Qe @1143250 in v0.6.22): away (pension / underground expedition /
   * the two trade slots / a market listing — the game reads those rows as `row.mon`), the region link,
   * the shiny stone on a non-shiny mon, and the Mega already owned.
   * v0.6.2 dropped the last blocker this mirror had: «Un Pokémon ranké ne peut pas méga-évoluer» is
   * gone, a ranked mon mega-evolves and its Mega KEEPS the rank (a.Mega.Y copies it over), so the rank
   * must not be reset here — the projection carries it through unchanged.
   * @returns {number[]} mega species ids
   */
  const megaCtxCache = new WeakMap();
  function megaTargets(data, save, mon) {
    const gems = data.megaGems || [];
    if (!gems.length || !save || !mon) return [];
    // the same save is scanned once, not once per candidate branch
    let ctx = megaCtxCache.get(save);
    if (!ctx) {
      ctx = {
        away: awayUids(save),
        // M() recycles a stone when its Mega is gone, so an owned Mega of that shininess blocks this one
        owned: new Set((save.mons || []).filter(m => data.species[m.id]?.mega)
          .map(m => `${m.id}:${m.shiny ? 's' : 'g'}`)),
        // the game's Z[N]?.region || 'kalos' (@1139312): each Mega zone says which region it belongs to
        zoneRegion: Object.fromEntries((data.megas || []).map(z => [z.id, z.region || 'kalos'])),
      };
      megaCtxCache.set(save, ctx);
    }
    if (ctx.away.has(mon.uid)) return [];
    const inv = save.mega?.[mon.shiny ? 's' : 'g'] || {};
    const out = [];
    for (const g of gems) {
      const sp = data.species[g.mega];
      if (!sp?.mega || baseOfSim(data, g.mega) !== mon.id) continue;
      // can(mon,'region',<that zone's region>), the side rule: "ses gemmes ne servent qu'à ses Pokémon"
      if (!canUseForRegion(save, mon, ctx.zoneRegion[g.mega] || 'kalos')) continue;
      const slot = inv[g.key];
      if (!(Array.isArray(slot) ? Math.max(0, Math.floor(+slot[0] || 0)) : 0)) continue;   // no stone ready
      if (ctx.owned.has(`${g.mega}:${mon.shiny ? 's' : 'g'}`)) continue;                    // already owned
      out.push(g.mega);
    }
    return out;
  }

  /**
   * Where every Mega stone comes from, with the progress the save proves. Five independent grant
   * channels (family drops, fixed spot visits, Mega chapter raids, milestone grants, the game hall
   * coin pusher) plus the underground mining knobs; the legendary Mega forms have no farmable stone.
   * The gates every channel shares: the Mega content has to be open and Kalos finished — the
   * geodes of the underground only need the content open.
   * @returns {Array<{key,mega,base,ready,used,sReady,sUsed,pending,tries,cool,raid,rank,egg,tower,hatch,mine,push,wild,spot,legend}>}
   */
  function megaStoneSources(data, save) {
    const ms = data.megaStones;
    if (!ms) return [];
    const rows = new Map();
    const row = key => {
      let r = rows.get(key);
      if (!r) {
        const gem = (data.megaGems || []).find(g => g.key === key) || null;
        r = { key, mega: gem?.mega ?? null, base: gem ? baseOfSim(data, gem.mega) : null,
          ready: 0, used: 0, sReady: 0, sUsed: 0, pending: null, tries: 0, cool: 0,
          wild: null, spot: null, raid: null, rank: null, egg: null, tower: null, hatch: null, mine: null, push: null, legend: false };
        rows.set(key, r);
      }
      return r;
    };
    // stone names the legendary Mega forms carry: ids without a MEGA_GEMS row
    for (const [id, key] of Object.entries(ms.legendStones || {})) {
      const r = row(key);
      r.mega = +id; r.base = baseOfSim(data, +id); r.legend = true;
    }
    // wild family drops: the game takes the FIRST matching row of the caught species' family
    for (const w of ms.wild || []) {
      const keys = Array.isArray(w.gem) ? w.gem : [w.gem];
      const tag = w.tag || keys[0];
      for (const key of keys) {
        const r = row(key);
        r.wild = { fam: w.fam || [], rate: w.rate, when: w.when || null, at: w.at || null, tag };
      }
    }
    // fixed spot visits: one stone per place, needs the listed mon (base form) in the team
    for (const sp of ms.spots || []) {
      const r = row(sp.gem);
      r.spot = { at: sp.at, when: sp.when || null, team: sp.team || [], rate: ms.spotRate, every: ms.spotEvery };
    }
    // Mega chapter raids
    for (const rd of data.megaRaids || []) {
      const r = row(rd.key);
      const ch = (data.chapters || []).findIndex(c => (c.reg || 'kanto') === rd.reg && c.name === rd.chapter);
      r.raid = { reg: rd.reg, chapter: rd.chapter, ch: ch < 0 ? null : ch, at: rd.at || [], when: rd.when || null,
        power: rd.power, hp: rd.hp, gem: rd.gem, shiny: !!rd.shiny, trainer: rd.trainer || null };
    }
    // milestone grants
    for (const [id, key] of Object.entries(ms.rank || {})) {
      const r = row(key);
      r.rank = { species: +id, rankMax: ms.rankMax };
    }
    if (ms.eggSpecies != null) row('kangaskhanite').egg = { species: ms.eggSpecies };
    if (ms.tower) {
      const r = row(ms.tower.key);
      r.tower = { floor: ms.tower.floor, shiny: ms.tower.shiny };
    }
    if (ms.hatchSpecies != null) row('audinite').hatch = { species: ms.hatchSpecies, need: ms.hatchNeed };
    for (const key of (ms.cave && ms.cave.KEYS) || []) {
      const r = row(key);
      r.mine = { rate: ms.cave.RATE };
    }
    if (ms.push) row(ms.push.key).push = { every: ms.push.every, mc: null };
    // the save side: inventory, the pending (unclaimed) grant and how close the next roll is
    const inv = save?.mega || {};
    const battles = Math.max(0, Math.floor(+save?.stats?.battles || 0));
    for (const [key, r] of rows) {
      const g = Array.isArray(inv.g?.[key]) ? inv.g[key] : [0, 0];
      const s = Array.isArray(inv.s?.[key]) ? inv.s[key] : [0, 0];
      r.ready = Math.max(0, Math.floor(+g[0] || 0)); r.used = Math.max(0, Math.floor(+g[1] || 0));
      r.sReady = Math.max(0, Math.floor(+s[0] || 0)); r.sUsed = Math.max(0, Math.floor(+s[1] || 0));
      if (key in (inv.wait || {})) r.pending = !!inv.wait[key];
      r.tries = Math.max(0, Math.floor(+inv.n?.[r.wild?.tag || key] || 0));
      if (r.spot) {
        const last = Math.max(0, Math.floor(+inv.qb?.[key] || 0));
        r.cool = Math.max(0, r.spot.every - Math.max(0, battles - last));
      }
      if (r.hatch) {
        const au = Array.isArray(inv.au) ? inv.au : [0, 0];
        r.hatch.n = [Math.max(0, Math.floor(+au[0] || 0)), Math.max(0, Math.floor(+au[1] || 0))];
      }
      if (r.push) {
        const mc = save?.casino?.push?.mc;
        r.push.mc = mc == null ? null : Math.max(0, Math.floor(+mc || 0));
      }
    }
    return [...rows.values()];
  }

  /* ---- Mega 章节首领：游戏用传说区域同一套参数开战（生命 ×光环、攻击 ×光环²），所以胜负直接复用首领模拟 ---- */
  const MEGA_THREAT_RUNS = 200;
  /** The boss a Mega chapter raid sends: MegaChapters.foe (row.mega at the roaming level) + its knobs. */
  function megaRaidZone(rd, save, data) {
    const MC = data.cfg?.MEGA_CHAPTER || {};
    return { id: rd.mega, level: roamLevel(save, data),
      hp: rd.hp ?? MC.HP, power: rd.power ?? MC.POWER,
      // the raid node is built as kind:"wild", so only the boss's ordinary hit eats ENEMY_DAMAGE.wild
      dmgMult: data.cfg?.ENEMY_DAMAGE?.wild ?? 1 };
  }
  /** The team the run is actually fighting with: the game's activeTeam() (bundle lr) reads the road list
   *  and only falls back to the planned team when it is empty; a link run keeps its list in link.stash. */
  function adventureTeam(save) {
    const road = save?.road;
    if (road && road.length) return road;
    if (save?.team && save.team.length) return save.team;
    return save?.link?.stash?.team || [];
  }
  /** The team the adventure is running with, as it stands: own levels, remaining HP, no projections. */
  function megaRaidTeam(data, save) {
    const uids = adventureTeam(save);
    return uids.length ? projectCandidates(state.engine, data, save, roamLevel(save, data),
      { anyRegion: true, branches: false, only: uids, realLevel: true, linkStash: false }) : [];
  }
  /** What the current team does against every Mega chapter boss, cached while the team stands still. */
  function megaThreats(data, save) {
    const raids = data?.megaRaids || [];
    if (!raids.length) return new Map();
    const cfg = data.cfg || {}, lz = cfg.LEGEND_ZONE || {};
    const team = adventureTeam(save).map(u => {
      const m = monByUid(save, u);
      return m ? [m.uid, m.id, m.level, m.rank || 0, m.taste || '', m.shiny ? 1 : 0,
        Math.round(m.hp ?? -1), m.status || ''].join(':') : 'gone:' + u;
    });
    const sig = [roamLevel(save, data), team.join('|'),
      [cfg.MAX_LEVEL, cfg.TEAM_SIZE, cfg.ENEMY_HP_PER_ALLY, cfg.RANK_STAT, lz.AURA, lz.RAGE, lz.COUNTER,
        cfg.ENEMY_DAMAGE?.wild, data.megaRaids.length].join('/'),
      raids.map(r => [r.key, r.mega, r.power, r.hp, r.shiny ? 1 : 0].join('/')).join(',')].join('#');
    const cache = state.megaThreat;
    if (cache && cache.sig === sig) return cache.map;
    const cands = megaRaidTeam(data, save);
    const map = new Map();
    for (const rd of raids) {
      const zone = megaRaidZone(rd, save, data);
      const boss = cands.length ? legendBoss(zone, null, cands, state.engine, data) : null;
      let win = null, rounds = null;
      if (boss) {
        // no capture maths here: winning a Mega chapter raid hands over the stone, it is not a catch
        const prep = legendPrep(cands, boss, null, state.engine, data);
        let w = 0, r = 0;
        for (let i = 0; i < MEGA_THREAT_RUNS; i++) {
          const f = legendFightOnce(cands, boss, null, state.engine, data, prep);
          if (f.win) { w++; r += f.rounds; }
        }
        win = w / MEGA_THREAT_RUNS; rounds = w ? Math.round(r / w) : 0;
      }
      map.set(rd.key, { level: zone.level, hp: boss ? boss.hp : null, aura: boss ? boss.aura : null, win, rounds });
    }
    state.megaThreat = { sig, map };
    return map;
  }

  /**
   * Every species the mon can become at the cap: all reachable branches, current
   * form last. Level evolutions respect the game's daytime and party gates and
   * its uid-hash pick when several branches qualify; item evolutions need the
   * item in the bag; a link-cable evolution needs the cable itself, in the bag or buyable for the
   * shop price (a trade does the same job, but the trade is not something this projection can wait on). Evolutions into a closed region's dex stay out. A Mega is not an
   * evolution but it is a reachable form, so it joins the branch list too.
   */
  function evolvedBranches(data, save, mon, cap) {
    const out = [];
    const seen = new Set([mon.id]);
    const partyIds = new Set((save.team || []).map(u => monByUid(save, u)?.id).filter(Boolean));
    const flip = data.cfg.FLIP_EVOLUTIONS || {};
    // tt() also gates a level evolution on the weather of the node the mon is standing at
    const sky = gameStepWeather(data, save, save?.adv?.nodes?.[save?.adv?.node], Date.now());
    const walk = (id, uid, depth) => {
      if (depth > 4) return;
      const chain = data.evo[id] || [];
      // level branches: the game picks one by uid hash when several qualify. A FLIP_EVOLUTIONS target
      // is excluded here: it needs the flip interaction (the game's own ft() channel), not a level.
      const levelOk = chain.filter(e => e.level != null && !flip[e.to] && e.level <= cap
        && daytimeMatches(data, save, data.cfg.TIME_EVOLUTIONS?.[e.to])
        && (!e.party || partyIds.has(e.party))
        && (!e.weather || e.weather.includes(sky))
        && regionHas(data, save, e.to));
      const picks = levelOk.length > 1 ? [levelOk[[...uid].reduce((d, w) => d * 31 + w.charCodeAt(0) >>> 0, 7) % levelOk.length]] : levelOk;
      for (const e of picks) {
        if (seen.has(e.to) || !data.species[e.to]) continue;
        seen.add(e.to); out.push(e.to);
        walk(e.to, uid, depth + 1);
      }
      // item branches: every one you can pay for is reachable (you choose what to use)
      for (const e of chain) {
        if (e.item == null || seen.has(e.to) || !data.species[e.to] || flip[e.to]) continue;
        // the Cable Link is the one evolution item the shop sells on its own shelf, so a link
        // evolution is reachable from the wallet even with no cable in the bag
        const owned = (save.items?.[e.item] ?? 0) > 0
          || (e.item === 'link-cable' && (save.money ?? 0) >= (data.cfg.LINK_CABLE_PRICE ?? 5e5));
        if (owned && regionHas(data, save, e.to) && daytimeMatches(data, save, data.cfg.TIME_EVOLUTIONS?.[e.to])) {
          seen.add(e.to); out.push(e.to);
          walk(e.to, uid, depth + 1);
        }
      }
      // Mega branches (v0.6): the stone of this species, if the mon may use it
      for (const mid of megaTargets(data, save, { ...mon, id })) {
        if (seen.has(mid)) continue;
        seen.add(mid); out.push(mid);
      }
    };
    walk(mon.id, mon.uid, 0);
    out.push(mon.id);
    return out;
  }

  /** The Pokémon that may join the team, projected at the chapter cap (evolutions included).
   *  opts.branches = false keeps one candidate per real mon (the chapter sim evolves them itself).
   *  opts.anyRegion = true skips the region rule (the legend pickers do not apply it).
   *  opts.region = '<key>' uses the side rule can(mon,'region',key) instead of the story-road one
   *  (the underground asks for 'sinnoh'); opts is also passed to awayUids (linkStash: false).
   *  opts.only = uids narrows to those mons (the team the adventure is running with);
   *  opts.realLevel = true keeps each mon's own level instead of projecting it to the cap. */
  function projectCandidates(eng, data, save, level, opts = {}) {
    // every candidate row costs an engine stat lookup, and since v0.6 an owned shiny's stats need the
    // save: pin it once for the whole projection instead of reading it thousands of times
    return withPinnedSave(save, () => projectCandidatesRaw(eng, data, save, level, opts));
  }
  function projectCandidatesRaw(eng, data, save, level, opts = {}) {
    const away = awayUids(save, opts);
    const only = opts.only ? new Set(opts.only) : null;
    const usable = m => opts.anyRegion || (opts.region
      ? canUseForRegion(save, m, opts.region) : canJoinTeam(save, m));
    const cands = save.mons.filter(m => !away.has(m.uid) && data.species[m.id]
      && (!only || only.has(m.uid)) && usable(m));
    const branchesOf = opts.branches === false ? (c => [c.id]) : (c => evolvedBranches(data, save, c, level));
    return cands.flatMap(c => branchesOf(c).map(sid => {
      const sp = data.species[sid];
      // ranks, tastes and the HP knob count in every fight (the game's ia()); the engine applies them
      const base = { id: sp.id, shiny: c.shiny, status: c.status, types: sp.types, owned: true,
        ...(c.rank > 0 ? { rank: c.rank } : {}), ...(c.taste ? { taste: c.taste } : {}),
        ...(typeof c.statMult === 'number' && c.statMult !== 1 ? { statMult: c.statMult } : {}),
        ...(c.hpMult ? { hpMult: c.hpMult } : {}) };
      const proj = { ...base, level: opts.realLevel ? (c.level ?? level) : level };
      const hp = eng.maxHp(proj);
      // the team keeps its HP between fights: use what is left, like the game does
      const hpCur = c.hp != null ? Math.min(c.hp, hp) : hp;
      return { mon: c, base, proj, species: sp, hp, hpCur };
    }));
  }

  /** Individual metrics of every candidate against the chapter's foes. */
  function scoreCandidates(eng, data, enemies, candidates, level, fullHp = false) {
    return withPinnedSave(null, () => scoreCandidatesRaw(eng, data, enemies, candidates, level, fullHp));
  }
  function scoreCandidatesRaw(eng, data, enemies, candidates, level, fullHp = false) {
    const enemyList = enemies.map(e => {
      const types = data.species[e.id]?.types || [];
      const proj = { id: e.id, level: e.level, types, ...(e.statMult ? { statMult: e.statMult } : {}) };
      return {
        ...e, proj, types,
        hp: eng.maxHp(proj),
        weight: (KIND_WEIGHT[e.kind] || 1) * (e.weight || 1)
      };
    });

    const out = [];
    for (const cand of candidates) {
      const sp = data.species[cand.base?.id ?? cand.id];
      if (!sp) continue;
      const base = cand.base || { id: cand.id, shiny: cand.shiny, status: cand.status, types: sp.types, rank: cand.rank, taste: cand.taste };
      let dmgSum = 0, surviveSum = 0, wSum = 0, bestDmg = 0, bestMoveName = '', bestMoveKey = '', bestEff = 1;
      for (const e of enemyList) {
        // in a league the team levels up and is healed between the members
        const proj = { ...base, level: e.teamLevel ?? level };
        const hp = fullHp ? eng.maxHp(proj) : Math.min(cand.hpCur != null ? cand.hpCur : eng.maxHp(proj), eng.maxHp(proj));
        const mv = eng.bestMove(proj, e.types, e.proj);
        if (!mv) continue;
        const eff = eng.typeEff(mv.type, e.types);
        const dmg = eng.damage(proj, e.proj, mv, eff) * (mv.acc / 100);
        const emv = eng.bestMove(e.proj, proj.types, proj);
        let incoming = 0;
        if (emv) {
          const eeff = eng.typeEff(emv.type, proj.types);
          const mult = e.kind === 'gym'
            ? data.cfg.GYM_DAMAGE * (e.power || 1)
            : (data.cfg.ENEMY_DAMAGE[e.kind] ?? 1) * (e.power || 1);
          incoming = eng.damage(e.proj, proj, emv, eeff) * (emv.acc / 100) * mult;
        }
        const rounds = incoming > 0 ? hp / incoming : 99;
        dmgSum += dmg * e.weight;
        surviveSum += rounds * e.weight;
        wSum += e.weight;
        if (dmg > bestDmg) { bestDmg = dmg; bestMoveName = mv.name; bestMoveKey = mv.key; bestEff = eff; }
      }
      if (!wSum) continue;
      out.push({
        mon: cand.mon || cand, base, proj: { ...base, level }, species: sp, hp: cand.hp,
        dmg: dmgSum, survive: surviveSum,
        avgDmg: dmgSum / wSum, avgRounds: surviveSum / wSum,
        bestDmg, bestMoveName, bestMoveKey, bestEff
      });
    }
    return out;
  }

  function scoreFor(s, preset) {
    if (preset === 'defense') return s.avgRounds;
    if (preset === 'offense') return s.avgDmg;
    return Math.sqrt(Math.max(0, s.avgDmg) * Math.max(0.01, s.avgRounds));
  }
  /** the candidate ranking, one place so the selftest can pin it. Every candidate is
   *  projected at the chapter cap before scoring; a bare score tie would otherwise leave the order to
   *  the filter, so the tie-break is the level the Monte-Carlo really starts from (the closer to
   *  the cap, the less it has to grow under fire), then the projected HP. Same shape as pickVsFoes. */
  const rankCandidates = (scored, preset) => scored.sort((a, b) => scoreFor(b, preset) - scoreFor(a, preset)
    || b.mon.level - a.mon.level || (b.hp || 0) - (a.hp || 0));

  /** Greedy team for a plain foe list (the underground guards): one per species, preset score. */
  function pickVsFoes(scored, enemies, eng, data, preset, size = 6) {
    const pool = rankCandidates(scored.slice(), preset).slice(0, 60);
    const chosen = [];
    const usedSpecies = new Set();
    const usedUids = new Set();
    while (chosen.length < size) {
      let best = null, bestScore = -Infinity;
      for (const cand of pool) {
        if (chosen.includes(cand) || usedUids.has(cand.mon.uid) || usedSpecies.has(cand.species.id)) continue;
        const sc = evaluateTeam(chosen.concat([cand]), enemies, eng, data, preset);
        if (sc > bestScore) { bestScore = sc; best = cand; }
      }
      if (!best) break;
      chosen.push(best);
      usedSpecies.add(best.species.id);
      usedUids.add(best.mon.uid);
    }
    return chosen;
  }

  /** One full fight: our team (in order) against one foe, the way the game chains them. */
  function simulate(team, enemy, eng, fullHp = false) {
    const ehp = enemy.hp * enemy.hpMult;
    let remaining = ehp, dealt = 0, rounds = 0, teamHp = 0, incoming = 0;
    for (const c of team) {
      const base = c.base || c.proj;
      const proj = enemy.teamLevel != null ? { ...base, level: enemy.teamLevel } : c.proj;
      const maxHp = eng.maxHp(proj);
      const hpLeft = fullHp ? maxHp : Math.min(c.hpCur != null ? c.hpCur : maxHp, maxHp);
      const mv = eng.bestMove(proj, enemy.types, enemy.proj);
      if (!mv) continue;
      const eff = eng.typeEff(mv.type, enemy.types);
      const dmg = eng.damage(proj, enemy.proj, mv, eff) * (mv.acc / 100);
      const emv = eng.bestMove(enemy.proj, proj.types, proj);
      let inc = 0;
      if (emv) {
        const eeff = eng.typeEff(emv.type, proj.types);
        inc = eng.damage(enemy.proj, proj, emv, eeff) * (emv.acc / 100) * enemy.damageMult;
      }
      teamHp += hpLeft;
      incoming += inc;
      const alive = inc > 0 ? hpLeft / inc : 99;
      const toKill = dmg > 0 ? remaining / dmg : 99;
      const r = Math.min(alive, toKill);
      dealt += r * dmg;
      remaining -= r * dmg;
      rounds += r;
      if (remaining <= 0) break;
    }
    const roundsDie = incoming > 0 ? teamHp / incoming : 99;
    return {
      win: remaining <= 0,
      roundsKill: remaining <= 0 ? rounds : Infinity,
      dmgDealt: dealt, roundsDie, hpLeft: Math.max(0, remaining)
    };
  }

  /** Score of a whole team against the chapter's foes. */
  /** Higher is better: how well a team wins a fight (turns to die / turns to kill). */
  function fightScore(res, preset) {
    if (preset === 'offense') return res.dmgDealt;
    if (preset === 'defense') return res.roundsDie;
    return res.roundsDie / Math.max(0.5, res.roundsKill);
  }

  function evaluateTeam(team, enemies, eng, data, preset) {
    let score = 0;
    for (const e of enemies) {
      const res = simulate(team, e, eng);
      if (preset === 'offense') score += e.weight * res.dmgDealt / Math.max(1, e.hp);
      else score += e.weight * fightScore(res, preset);
    }
    return score;
  }

  /* ------------------------------------------------------------------ *
   * 6b. Chapter simulation — the game's own battle rules, ported from
   *     its bundle: move pick (OHKO / status 30% / best attack), status
   *     gates and dots, initiative, stall rule, auto-switch order, XP
   *     with mid-chapter level-ups and evolutions.
   * ------------------------------------------------------------------ */
  /* one injectable random stream for the battle sim. simRnd = null keeps the platform's own
   * RNG (every other caller in this script is untouched); simulateChapter pins a seeded stream per run, so
   * the same chapter answers the same question the same way twice, and - because the seed never mentions
   * the team - two teams rolling run i get the same dice (common random numbers). That is what stops the
   * hill climb from chasing noise, and what makes 当前 vs 满级 comparable at all. Pure arithmetic: no
   * timers, no network, no storage - nothing the game can observe (检测排查报告 §5 底线 1/3). */
  let simRnd = null;
  const rnd = () => (simRnd ? simRnd() : Math.random());
  const mulberry32 = seed => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /* the encounter layer does not roll at all - it walks a low-discrepancy sequence (the
   * golden-ratio additive recurrence), so over n runs a node draws its foe species / group size / horde /
   * night / evolution at (very nearly) exactly its weight share, at the same quantile for every team.
   * Encounter luck stops being a second noise source stacked on battle luck: the teams now differ by how
   * they fight the same foes, not by which foes the dice happened to hand out. Levels stay on the dice
   * stream because the game clamps them to the team ace, which is deliberately team-dependent. Battle
   * resolution keeps the seeded stream above. */
  const PHI = 0.6180339887498949;
  let simQ = null;                                   // { i, n, d } while one stratified run is in flight
  const q = () => {
    if (!simQ) return rnd();
    const v = (simQ.i / Math.max(1, simQ.n) + simQ.d * PHI) % 1;
    simQ.d++;
    return v < 0 ? v + 1 : v;
  };
  const qri = (a, b) => a + Math.floor(q() * (b - a + 1));   // 结构层：按量化点铺开，不均等权重不靠运气
  /** The chapter structure hash (plan steps only - never the team, never the caliber): one seed base for
   *  every team and for both calibers of the same chapter, so all differences come from the lineup. */
  function simPlanSeed(plan) {
    let h = 0x811c9dc5;
    const push = s => {
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    };
    push('v1');
    for (const st of plan || []) {
      if (st.kind !== 'battle') { push('H'); continue; }
      push('#' + st.index + '|' + st.type + '|' + (st.lv ? st.lv.join('-') : '') + '|'
        + (st.pool || []).map(p => (p.id ?? p[0]) + ':' + (p.w ?? p[p.length - 1] ?? 1)).join(',') + '|'
        + (st.fixed || []).map(f => (f.id ?? f[0]) + '@' + (f.level ?? 0)).join(',') + '|'
        + (st.team || []).map(r => r.join('/')).join(',')
        + (st.double ? 'D' : '') + (st.chapterBoss ? 'B' : '') + (st.elite ? 'E' + st.elite : '')
        + (st.event ? 'V' : '') + (st.league ? 'L' : '') + (st.gymTrainer ? 'G' : '')
        + (st.tower ? 'T' : '') + (st.zone ? 'Z' : '') + (st.power ? 'P' + st.power : '') + '|');
    }
    return h >>> 0;
  }
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));      // the game's rand int
  const rpick = list => list[Math.floor(rnd() * list.length)];
  const statusCap = key => {
    const sure = key === 'spore' || key === 'sacred-fire' || key === 'nuzzle' || key === 'zap-cannon' || key === 'inferno' || key === 'dynamic-punch';
    const damaging = (state.data.moves[key]?.power || 0) > 0;
    return sure ? 100 : damaging ? 30 : Math.min(state.data.moves[key]?.acc ?? 100, 70);
  };
  const statusOfMv = key => (state.data.statusMoves?.[key] || [])[0];
  const STATUS_IMMUNE = { burn: ['fire'], poison: ['poison', 'steel'], freeze: ['ice'], paralysis: [], sleep: [], confusion: [] };
  const effRaw = (atkType, defTypes) => (defTypes || []).reduce((m, t) => m * (state.chart[atkType]?.[t] ?? 1), 1);
  const canStatus = (def, status) => !(STATUS_IMMUNE[status] || []).some(t => (def.types || []).includes(t));
  const psStat = (mon, stat) => {
    const st = state.data.cfg.STATUS_FX?.STAT?.[mon.status];
    return st && st[0] === stat ? st[1] : 1;
  };
  /* The sim hot path needs the mon's real growth knobs: a bare {id,level,shiny} would throw
   * away rank / 口味 / statMult and the regional shiny-dex bonus, even though statsOf() mirrors all of
   * them (the game's ia()). Pass the real mon through instead - allies and ranked foes alike - and memoize
   * the result on the sim mon: statsOf's own WeakMap can not help here because a fresh literal per roll
   * would recompute the same mon's stats on every single damage call. */
  const simStatMon = mon => ({
    id: mon.id, level: mon.level, shiny: mon.shiny, owned: mon.owned, reg: mon.reg,
    rank: mon.rank, taste: mon.taste, statMult: mon.statMult,
  });
  const simStats = mon => {
    const hit = mon._st;
    if (hit && hit.lv === mon.level && hit.id === mon.id) return hit.v;
    const v = state.engine.statsOf(simStatMon(mon));
    mon._st = { lv: mon.level, id: mon.id, v };
    return v;
  };
  const simHp = mon => {
    const hit = mon._hp;
    if (hit && hit.lv === mon.level && hit.id === mon.id) return hit.v;
    const v = Math.floor(state.engine.maxHp({ ...simStatMon(mon), hpMult: mon.hpMult }));
    mon._hp = { lv: mon.level, id: mon.id, v };
    return v;
  };
  /* The game's learnOf(): moves the player banned in the moves drawer are out of the pool, unless the
   * ban left the mon with no usable attack at its level, in which case the game ignores the ban. */
  const learnOfSim = mon => {
    const all = state.learnAll?.learnAll?.[mon.id] || [];
    const ban = mon.ban;
    if (!Array.isArray(ban) || !ban.length) return all;
    const kept = all.filter(([, key]) => !ban.includes(key));
    return kept.some(([lv, key]) => lv <= mon.level && state.engine.movePower(key, mon) > 0) ? kept : all;
  };
  const hitPowersOf = (key, mon) => {
    const o = state.data.cfg.MULTI_HIT[key];
    const base = state.engine.movePower(key, mon);
    if (o == null) return null;
    if (Array.isArray(o)) return [...o];
    if (o === '2-5') {
      let w = rnd(), hits = 2;
      for (let g = 0; g < (state.data.cfg.MULTI_HIT_ODDS || []).length && (w -= state.data.cfg.MULTI_HIT_ODDS[g]) > 0; g++) hits = g + 3;
      return Array(hits).fill(base);
    }
    return Array(o).fill(base);
  };
  const minPowerOf = (key, mon) => {
    const o = state.data.cfg.MULTI_HIT[key];
    const base = state.engine.movePower(key, mon);
    if (o == null) return base;
    if (Array.isArray(o)) return base * o[0];
    return o === '2-5' ? 2 * base : base * o;
  };
  /** The game's damage (Ue) with the roll supplied by the caller. simConds carries the battle
   *  node's weather/night table, the mn() factor the game reads from F().nodes[F().node]. */
  let simConds = null;
  function simDamage(att, def, mv, eff, crit, roll) {
    const A = simStats(att), D = simStats(def);
    const phys = mv.cat === 'phys';
    const atk = phys ? A.atk * psStat(att, 'atk') : A.spa * psStat(att, 'spa');
    const defv = phys ? D.def * psStat(def, 'def') : D.spd * psStat(def, 'spd');
    const sp = state.data.species[att.id];
    const stab = stabOf(sp?.types, mv.type);
    const mn = mv.typeless ? 1 : gameMnFactor(mv.type, simConds, state.data.cfg);
    const x = (2 * monLevel(att) / 5 + 2) * mv.power * atk / Math.max(1, defv) / 50 + 2;
    const gap = Math.pow(state.data.cfg.LEVEL_GAP, monLevel(att) - monLevel(def));
    return Math.max(1, Math.floor(x * stab * eff * gap * (crit ? state.data.cfg.CRIT_MULT : 1) * roll * mn));
  }
  const monLevel = mon => mon.level;
  /** The game's ot(): an OHKO-capable move, best accuracy wins. */
  function simOhko(att, def, dMult) {
    let best = null;
    for (const [lv, key] of learnOfSim(att)) {
      if (lv > att.level || state.data.cfg.MOVE_BLACKLIST.includes(key)) continue;
      const mv = state.data.moves[key];
      if (!mv) continue;
      const power = state.engine.movePower(key, att);
      if (power <= 0) continue;
      const eff = effRaw(mv.type, def.types);
      if (eff === 0) continue;
      const cand = { key, type: mv.type, cat: mv.cat, power, acc: state.engine.moveAcc(key, att) };
      const us = simDamage(att, def, { ...cand, power: minPowerOf(key, att) }, eff, false, .85);
      if (us * dMult < def.hp) continue;
      if (!best || cand.acc > best.acc || (cand.acc === best.acc && power > best.power)) best = cand;
    }
    return best;
  }
  /** The game's qa(): the status move it knows (the last qualifying one). */
  function simStatusMove(att, def) {
    let found = null;
    for (const [lv, key] of learnOfSim(att)) {
      if (lv > att.level) continue;
      if (state.engine.movePower(key, att) > 0) continue;
      const status = statusOfMv(key);
      if (!status || !state.data.moves[key] || !canStatus(def, status)) continue;
      found = { key, status, chance: Math.min(state.data.moves[key].acc || 70, statusCap(key)) };
    }
    return found;
  }
  /** The game's Ws(): the best attack, damage summed over the living foes. */
  function simGeneric(att, foes) {
    const living = foes.filter(f => f.hp > 0);
    const sp = state.data.species[att.id];
    const st = simStats(att);
    const foeStats = living.map(f => {
      const d = simStats(f);
      return { types: f.types, def: d.def * psStat(f, 'def'), spd: d.spd * psStat(f, 'spd') };
    });
    let best = null, bestVal = 0, hasAttack = false;
    for (const [lv, key] of learnOfSim(att)) {
      if (lv > att.level || state.data.cfg.MOVE_BLACKLIST.includes(key)) continue;
      const mv = state.data.moves[key];
      if (!mv) continue;
      const power = state.engine.movePower(key, att);
      if (power <= 0) continue;
      hasAttack = true;
      const phys = mv.cat === 'phys';
      const atkStat = phys ? st.atk * psStat(att, 'atk') : st.spa * psStat(att, 'spa');
      const accTerm = state.engine.moveAcc(key, att) / 100 * stabOf(sp?.types, mv.type);
      let val = 0;
      for (const f of foeStats) val += ((2 * monLevel(att) / 5 + 2) * power * atkStat / Math.max(1, phys ? f.def : f.spd) / 50 + 2) * accTerm * effRaw(mv.type, f.types);
      if (val > bestVal) { bestVal = val; best = key; }
    }
    if (!best) return hasAttack ? { key: 'struggle', type: 'normal', cat: 'phys', power: state.engine.movePower('struggle', att), acc: 100, typeless: true } : null;
    const mv = state.data.moves[best];
    return { key: best, type: mv.type, cat: mv.cat, power: state.engine.movePower(best, att), acc: state.engine.moveAcc(best, att) };
  }
  function simInflict(mon, status) {
    if (mon.status || !canStatus(mon, status)) return false;
    mon.status = status;
    mon.bit = 0;
    if (status === 'sleep') mon.sleepLeft = ri(1, 3);
    if (status === 'confusion') mon.confused = ri(2, 5);
    return true;
  }
  const simClear = mon => { delete mon.status; delete mon.bit; delete mon.sleepLeft; delete mon.confused; };
  /** The game's Y(): the pre-turn gates (sleep, freeze, full-para, confusion).
   *  every roll inside the chapter sim now comes from rnd(), i.e. the run's seeded stream. */
  function simGate(mon) {
    if (mon.status === 'sleep') {
      if (mon.sleepLeft > 0) { mon.sleepLeft--; return true; }
      simClear(mon); return false;
    }
    if (mon.status === 'freeze') {
      if (rnd() >= state.data.cfg.THAW_CHANCE) return true;
      simClear(mon); return false;
    }
    if (mon.status === 'paralysis') {
      mon.bit = (mon.bit || 0) + 1;
      if (rnd() < state.data.cfg.FULL_PARA_CHANCE) return true;
    }
    if (mon.confused) {
      if (--mon.confused <= 0) delete mon.confused;
      else if (rnd() < state.data.cfg.CONFUSION_SELF_HIT) {
        const st = simStats(mon);
        const dmg = Math.max(1, Math.floor((2 * monLevel(mon) / 5 + 2) * 40 * st.atk / Math.max(1, st.def) / 50 + 2));
        mon.hp = Math.max(0, mon.hp - dmg);
        mon._dmg = (mon._dmg || 0) + dmg;
        return true;
      }
    }
    return false;
  }
  /** The game's oe(): the dot after acting and the status expiry. */
  function simDot(mon) {
    if (mon.status === 'paralysis') {
      if ((mon.bit || 0) >= (state.data.cfg.STATUS_FX?.PARA_TURNS ?? 3)) simClear(mon);
      return;
    }
    if (mon.status !== 'burn' && mon.status !== 'poison') return;
    const dot = Math.max(1, Math.floor(simHp(mon) / 8));
    mon.hp = Math.max(0, mon.hp - dot);
    mon._dmg = (mon._dmg || 0) + dot;
    mon.bit = (mon.bit || 0) + 1;
    if ((mon.bit || 0) >= (state.data.cfg.STATUS_FX?.DOT_TURNS ?? 5) && mon.hp > 0) simClear(mon);
  }
  /** One actor's turn (the game's Ha). Returns the damage dealt. */
  function simAct(att, def, foes, dMult) {
    if (simGate(att)) return 0;
    let dealt = 0;
    const ohko = simOhko(att, def, dMult);
    const statusMv = !ohko && simStatusMove(att, def);
    const generic = simGeneric(att, foes);
    if (statusMv && (rnd() < state.data.cfg.STATUS_MOVE_CHANCE || (generic && generic.typeless))) {
      // the game's yn(): sleep / freeze / paralysis meets growing resistance on the same mon
      const landed = rnd() * 100 < statusMv.chance * statusResistOf(state.data, def, statusMv.status)
        && simInflict(def, statusMv.status);
      if (landed) { countStatusing(state.data, def, statusMv.status); return 1; }
      return 0;
    }
    const mv = ohko || generic;
    if (!mv) return 0;
    if (rnd() * 100 > mv.acc) return 0;
    const eff = mv.typeless ? 1 : effRaw(mv.type, def.types);
    if (eff === 0) return 0;
    const hits = hitPowersOf(mv.key, att);
    let dmg = 0;
    if (hits) for (const p of hits) dmg += simDamage(att, def, { ...mv, power: p }, eff, rnd() < state.data.cfg.CRIT_CHANCE, .85 + rnd() * .15);
    else dmg = simDamage(att, def, mv, eff, rnd() < state.data.cfg.CRIT_CHANCE, .85 + rnd() * .15);
    def.hp = Math.max(0, def.hp - dmg);
    if (def.hp > 0) {
      if (def.status === 'freeze' && mv.type === 'fire') simClear(def);
      const status = statusOfMv(mv.key);
      if (status && rnd() * 100 < (state.data.statusMoves?.[mv.key]?.[1] || 0) * statusResistOf(state.data, def, status)
        && canStatus(def, status) && simInflict(def, status)) countStatusing(state.data, def, status);
    }
    return dmg;
  }

  /** The game's Mo(): a horde member that lands a hit is answered by the mon it struck, at HORDE.RIPOSTE. */
  function simRiposte(ally, foe) {
    const cfg = state.data.cfg;
    const mv = simGeneric(ally, [foe]);
    if (!mv || mv.power <= 0) return 0;
    if (rnd() * 100 > mv.acc) return 0;
    const eff = mv.typeless ? 1 : effRaw(mv.type, foe.types);
    if (eff === 0) return 0;
    const hits = hitPowersOf(mv.key, ally);
    let dmg = 0;
    if (hits) for (const p of hits) dmg += simDamage(ally, foe, { ...mv, power: p }, eff, rnd() < cfg.CRIT_CHANCE, .85 + rnd() * .15);
    else dmg = simDamage(ally, foe, mv, eff, rnd() < cfg.CRIT_CHANCE, .85 + rnd() * .15);
    dmg = Math.max(1, Math.round(dmg * (cfg.HORDE?.RIPOSTE ?? .5)));
    foe.hp = Math.max(0, foe.hp - dmg);
    return dmg;
  }

  /** The game's Gt/Ks auto-switch ordering. */
  function autoScore(mon, foes) {
    const tp = state.data.cfg.TYPE_POWER;
    const myTypes = state.data.species[mon.id]?.types || [];
    let sum = 0;
    for (const foe of foes) {
      if (foe.hp <= 0) continue;
      const foeTypes = state.data.species[foe.id]?.types || foe.types || [];
      const bm = state.engine.bestMove({ id: mon.id, level: mon.level, shiny: mon.shiny }, foeTypes);
      const off = bm ? effRaw(bm.type, foeTypes) : 1;
      const def = Math.max(...foeTypes.map(t => effRaw(t, myTypes)), 1e-4);
      sum += (off === 0 ? tp.immune : off > 1 ? tp.strong : off < 1 ? tp.weak : 0)
        + (def > 1 ? tp.exposed : def < 1 ? tp.resists : 0)
        + .01 * (Math.log2(Math.max(.125, off)) - Math.log2(Math.max(.125, def)));
    }
    return sum;
  }
  /** A roaming legendary still on a chapter (the game marks one outdoor node with it). */
  const roamerFree = (save, id) => id != null && !!save?.roam?.at?.[id] && !(save.roam.caught || []).includes(+id);

  /** The game's Roaming.level(): the strongest mon you own, floored at ROAMING.MIN_LEVEL. Mega chapter
   *  bosses use the same number (MegaChapters.foe -> Roaming.level()), so both read this. */
  function roamLevel(save, data) {
    const cfg = data.cfg || {};
    const levels = (save?.mons || []).map(m => m.level).filter(Number.isFinite);
    return Math.min(cfg.MAX_LEVEL, Math.max(cfg.ROAMING?.MIN_LEVEL ?? 100, ...levels));
  }

  /** The roamer fight, the game's own knobs: Roam.level() (min 100), ROAM_HP / ROAM_POWER. */
  function roamerBoss(id, save, data) {
    const cfg = data.cfg;
    const sp = data.species[id];
    if (!sp) return null;
    const level = roamLevel(save, data);
    return {
      id, mon: { id, level, types: sp.types }, level,
      hpMult: (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * ((cfg.TEAM_SIZE ?? 6) - 1)) * (cfg.LEGEND_ZONE?.ROAM_HP ?? 4),
      // the game builds the roamer fight as kind:"wild" + boss, so its damage comes from ENEMY_DAMAGE.wild
      damageMult: (cfg.ENEMY_DAMAGE?.wild ?? .85) * (cfg.LEGEND_ZONE?.ROAM_POWER ?? .6),
      catch: cfg.ROAMING?.CATCH ?? .04,
    };
  }

  /** The ordered chapter steps from the nodes the game built (heal stops + battles). */
  function chapterPlan(data, save) {
    const nodes = save?.adv?.nodes || [];
    const plan = [];
    const at = Date.now();
    const cfg = data.cfg;
    for (const node of nodes) {
      if (node.type === 'heal') { plan.push({ kind: 'heal' }); continue; }
      // the node's own weather/night table (the game's mn reads it per damage roll)
      const conds = { night: gameNight(data, save, at), weather: gameStepWeather(data, save, node, at), indoor: indoorNode(data, node) };
      if (node.type === 'wild' || node.type === 'trainer') {
        plan.push({
          kind: 'battle', type: node.type, name: node.name,
          pool: poolOfNode(node, data, save), lv: node.lv || null,
          team: node.team || null, size: node.size ?? null,
          // v0.6 league metadata: a league seat is a trainer node flagged y.league (and its elite
          // seat carries y.team rows of [id, level, rank]); the extra trainers around a gym leader
          // fight at GYM_TRAINERS.damage and never take the TRAINER_LEVEL_BONUS.
          league: !!node.league, leagueElite: node.leagueElite ?? null, gymTrainer: !!node.gymTrainer,
          event: !!node.event, tower: !!node.tower, zone: !!node.zone,
          // v0.6.2 horde gate reads these three node flags too (a town 特殊遭遇 is no longer a horde)
          way: !!node.way, phenom: node.phenom ?? null, special: !!node.special,
          power: node.gymTrainer ? (cfg.GYM_TRAINERS?.damage ?? .8) : (node.power ?? null),
          hpPower: node.hpPower ?? null, conds,
          roamer: node.type === 'wild' && roamerFree(save, node.roamer) ? node.roamer : null,
          index: plan.length,
        });
        continue;
      }
      if (node.type === 'gym' && node.gym?.team) {
        // the leader fight itself: kind gym, no power knob, and slots come from gym.double
        const gym = node.gym;
        const power = gym.power || 1;
        const hpMult = cfg.GYM_HP_MULT * power * Math.max(1, cfg.TEAM_SIZE / Math.max(1, gym.team.length)) ** cfg.GYM_TEAM_EXP;
        const foes = gym.team.map(([id, lv]) => ({ id, level: lv, hpMult, damageMult: cfg.GYM_DAMAGE * power }));
        plan.push({ kind: 'battle', type: 'gym', name: gym.leader || gym.name, fixed: foes, power, double: !!gym.double, leagueElite: node.leagueElite ?? null, conds, index: plan.length });
        continue;
      }
      if (node.type === 'static' && node.id != null) {
        // the game pays no XP for event / tower / elite fights; a chapter static (fixed legend, boss) does.
        // A zone static carries its elite rank, and a non-elite zone static gets the team-strength aura.
        const elite = node.zone && node.elite ? node.elite : null;
        plan.push({
          kind: 'battle', type: 'static', name: node.name, fixed: [{ id: node.id, level: node.level ?? 100, elite }],
          // the node's own knobs reach qa(i)/tt(i): power scales both the foe's HP and its damage
          power: node.power ?? null, hpPower: node.hpPower ?? null,
          event: !!node.event, tower: !!node.tower, elite, zone: !!node.zone, conds, index: plan.length,
          // v0.6.1: the game copies Ie.chapterBoss onto the static battle node (…{chapterBoss:y.chapterBoss}…),
          // and a chapter boss is the one static that may no longer be walked away from.
          chapterBoss: !!node.chapterBoss,
        });
      }
      // item / other nodes pass
    }
    return plan;
  }
  /** The weighted species pool of a node (the game builds it live on some chapters). */
  function poolOfNode(node, data, save) {
    if (node.pool?.length) return node.pool;
    return [...spawnPool(data, node.areas, save, node).values()];
  }
  const rollPool = pool => {
    let total = pool.reduce((a, p) => a + (p.w || p[p.length - 1] || 1), 0);
    // weighted species draw off the stratified stream - over n runs every species of the
    // node appears at its weight share, for every team, so a win rate no longer turns on which foes the
    // dice happened to hand out.
    let r = q() * total;
    for (const p of pool) {
      r -= (p.w || 1);
      if (r <= 0) return p;
    }
    return pool[pool.length - 1];
  };
  /* --- v0.6 battle mechanics the sim now mirrors: evolved wild levels, hordes, status resistance. --- */
  /** The game's fs(): how many pre-evolutions stand above a species (a baby stops the walk). */
  function stageDepth(data, id) {
    const cache = data._stageDepth ??= new Map();
    if (cache.has(id)) return cache.get(id);
    let n = 0, x = id;
    while ((x = prevoId(data, x)) != null) n++;
    cache.set(id, n);
    return n;
  }
  /** v0.6.01: an evolved wild spawns this many levels above its route band (WILD_EVOLVED_LEVELS × depth). */
  function wildLevelBump(data, id) {
    const step = data.cfg.WILD_EVOLVED_LEVELS ?? 0;
    return step ? stageDepth(data, id) * step : 0;
  }
  /** The game's FORMS.baseOf(): the dex number behind a form or Mega id. */
  const baseOfSim = (data, id) => data.forms?.[id]?.base ?? (id > 10000 ? Math.floor(id / 100) : id);
  /** The game's gr(): a species that cannot evolve any further never joins a horde. */
  function canEvolveMore(data, id) {
    const finals = data._finalEvolves ??= new Set(
      Object.values(data.evo || {}).flat().map(e => +e?.to).filter(t => t && !(data.evo || {})[t]));
    return !finals.has(baseOfSim(data, id));
  }
  /** The game's Yo(): hordes appear on every route once their home region (HORDE.REGION) is unlocked. */
  function hordeOpen(data, save) {
    const h = data.cfg.HORDE;
    if (!h || !h.REGION) return false;
    const first = firstChapterOf(data, h.REGION);
    return first >= 0 && (save?.adv?.unlocked ?? 0) >= first && openRegionKeys(save).has(h.REGION);
  }
  /** The game's yn(): a mon that keeps getting statused resists it (sleep / freeze / paralysis only). */
  function statusResistOf(data, mon, status) {
    const sr = data.cfg.STATUS_RESIST;
    if (!sr || !(sr.ON || []).includes(status)) return 1;
    const elite = mon.elite ? (data.cfg.ELITE?.RESIST?.[mon.elite] ?? 1) : 1;
    return elite * Math.max(sr.FLOOR ?? .25, Math.pow(sr.STEP ?? .6, mon.sr || 0));
  }
  /** The game's ba(): every successful sleep/freeze/paralysis raises that mon's resistance for this battle. */
  function countStatusing(data, mon, status) {
    if ((data.cfg.STATUS_RESIST?.ON || []).includes(status)) mon.sr = (mon.sr || 0) + 1;
  }

  /** The game's $(i,y): a species stays in the pool while its base is inside the chapter's region dex. */
  function dexEligible(data, id, chapter) {
    return baseOfSim(data, id) <= (regionOf(data, chapter)?.dex?.[1] ?? 151);
  }
  /** The game's B(i,y,Se,ta): the spawn line — the rolled species plus the evolutions its level and
   *  the region dex allow, three stages at most. */
  function stageChain(data, id, level, chapter, itemEvo) {
    const out = [id];
    let cur = id;
    while (out.length < 3) {
      const e = (data.evo[cur] || []).find(x => data.species[x.to] && dexEligible(data, x.to, chapter)
        && (x.level != null ? x.level <= level : !!itemEvo && level >= (data.cfg.TRAINER_ITEM_EVO_LEVEL ?? 40)));
      if (!e) break;
      out.push(e.to); cur = e.to;
    }
    return out;
  }
  /** The game's fe(i,y,Se) = T(B(...),!0) for a wild spawn, and the trainer's T(B(...,!0),!1) for an
   *  item-evolvable one: B builds the line (STAGE_ODDS over it, forward for a wild, reversed so a
   *  trainer prefers its top form), and Le()'s berry-buff bias needs the regional dex, so the plain
   *  m(chain, y) path is mirrored. */
  function rollStage(data, id, level, chapter, itemEvo = false, reversed = false) {
    const chain = stageChain(data, id, level, chapter, itemEvo);
    if (chain.length < 2) return id;
    const odds = (data.cfg.STAGE_ODDS || [70, 25, 5]).slice(0, chain.length);
    const w = reversed ? [...odds].reverse() : odds;
    const total = w.reduce((a, b) => a + b, 0);
    if (total <= 0) return id;
    let r = q() * total;
    for (let i = 0; i < chain.length; i++) { r -= w[i]; if (r < 0) return chain[i]; }
    return chain[chain.length - 1];
  }
  /** The game's Z(i,y): a species the chapter's region dex has not opened yet stands in the grass as
   *  its parent, walking PREVO down until the dex covers it. */
  function dexFixup(data, id, chapter) {
    let cur = id;
    while (!dexEligible(data, cur, chapter) && parentEdge(data, cur)) cur = parentEdge(data, cur).from;
    return cur;
  }
  /** The game's W(id, level, true, chapter) on a trainer slot: the line pushed as high as its level
   *  allows. The bundle rolls it through the same stage odds; the top stage is what a trainer field
   *  actually shows, so the sim keeps that deterministic form. */
  function topStageAt(data, id, level, chapter) {
    const chain = stageChain(data, id, level, chapter);
    return chain[chain.length - 1];
  }
  /** The game's n.buffMult(family) @a.Game: an active berry buff of that family, its mult while it
   *  still runs and 1 when it is gone. A `from`-side buff does not count while the link is `to`. */
  function buffMult(data, save, family, now) {
    const b = save?.buffs?.[family];
    if (!b || !(b.until > (now ?? Date.now()))) return 1;
    const row = data.cfg.BUFF_BERRIES?.[b.key];
    if (!row || (b.side === 'from' && save?.link?.side === 'to')) return 1;
    return row.mult ?? 1;
  }

  /** The foes of one battle instance (wild roll, random trainer roll, or fixed team). */
  function rollBattleFoes(step, data, save, cap) {
    const cfg = data.cfg;
    if (step.roamer != null) {
      // the roamer node is a boss fight: one level-100 foe with ROAM_HP and ROAM_POWER
      const rb = roamerBoss(step.roamer, save, data);
      if (rb) {
        return {
          // kind wild + boss (the game's Wn({kind:"wild",roam:!0,boss:!0})): a stall you lose is a free
          // flee that still advances the node, not a wipe. boss means the whole team fights (slots=TEAM_SIZE),
          // which is what makes the ROAM_HP ally span legitimate.
          foes: [simFoe(rb.id, rb.level, rb.hpMult, rb.damageMult)], slots: (cfg.TEAM_SIZE ?? 6),
          dmgMult: rb.damageMult, conds: step.conds || null,
          kind: 'wild', index: step.index, xp: true, roamer: rb.id, boss: true,
        };
      }
    }
    const chapter = save?.adv?.chapter ?? 0;
    const regionKey = (data.chapters[chapter] || {}).reg || 'kanto';
    const first = firstChapterOf(data, regionKey);
    // a tower fight has no region, so the TRIPLE rule never reaches it (the game passes region=null)
    const side = step.tower ? null : regionKey;
    if (step.fixed) {
      // the game's qa(i) sets every foe's HP from the battle, not from the mon: fielding the whole
      // team (a static blocker, a boss) buys the foe 1 + ENEMY_HP_PER_ALLY×(TEAM_SIZE-1) HP, and the
      // battle's own power knob (hpPower ?? power) scales it again. A gym keeps the GYM_HP_MULT line the
      // plan already built (that line IS qa's gym term), and a zone/elite static is priced by the zone
      // sim, which applies the same span with its aura knobs — so those two paths stay at 1 here.
      const slots = foeSlots(data, step.type, step.fixed.length, side, !!step.double);
      const teamSize = cfg.TEAM_SIZE ?? 6;
      const hpFactor = step.type === 'gym' || step.zone || step.elite ? 1
        : (slots >= teamSize ? 1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * (teamSize - 1) : 1) * (step.hpPower ?? step.power ?? 1);
      const foes = step.fixed.map(f => simFoe(f.id, f.level, (f.hpMult ?? 1) * hpFactor,
        f.damageMult ?? dmgMultOf(step.type, cfg, f.power),
        { elite: f.elite ?? step.elite ?? null, ...(f.elite ?? step.elite ? { rank: f.elite ?? step.elite } : {}) }));
      return {
        foes, slots,
        dmgMult: dmgMultOf(step.type, cfg, step.power ?? 1), kind: step.type, index: step.index,
        conds: step.conds || null,
        xp: !(step.event || step.tower || step.elite),
        chapterBoss: !!step.chapterBoss,
      };
    }
    const pool = (step.pool || []).filter(p => data.species[p.id]);
    if (!pool.length) return null;
    const wildLevel = e => {
      const band = step.lv;
      // the level band stays on the dice stream - the ace clamp below makes it team-dependent,
      // and a quantile there would hand one lineup an easier chapter than another. E6 only stratifies the
      // team-independent half of the encounter (species, group size, horde, night, evolution).
      if (band) return ri(band[0], band[1]);
      return e.level ?? ri(e.min ?? 30, e.max ?? 40);
    };
    if (step.type === 'wild') {
      const e = rollPool(pool);
      // v0.6.01: an evolved form appears above the band by WILD_EVOLVED_LEVELS per pre-evolution stage
      let level = Math.min(cfg.MAX_LEVEL, wildLevel(e) + wildLevelBump(data, e.id));
      // fe(id, level, chapter): the rolled line only puts one of its stages in the grass (STAGE_ODDS),
      // and Z then pulls any stage the region dex has not opened back down its line
      const id = dexFixup(data, rollStage(data, e.id, level, chapter), chapter);
      // STORY capFor({reg}): the region clamp lands after the band roll and the form bump, and it
      // spares mythicals and event nodes (game: !Ba && !qe.myth && !y.event && !i.zone)
      if (!step.event && !step.zone && !data.species[id]?.mythical) {
        const rk = (data.chapters[chapter] || {}).reg || 'kanto';
        const rc = regionCap(data, save?.adv || {}, rk);
        if (rc > 0) level = Math.min(level, rc);
      }
      // the game's horde roll: HORDE.SIZE identical foes, 2-4 levels under the roll, each at HORDE.HP.
      // The chance is HORDE.CHANCE × buffMult("horde") (the Pomeg berry doubles it).
      // v0.6.2 gate (@1220968 in v0.6.22): only a plain route roll may horde — no roamer, no mythical species, no
      // phenom / special-town / event / way node, no zone, tower or event chapter fight, and (unmirrored:
      // the sim has no disguise) no veiled or masked foe.
      const h = cfg.HORDE;
      const listed = !!(h && (h.ONLY || []).includes(id));
      const hordeOk = !step.roamer && !step.event && !step.tower && !step.zone
        && !step.way && !step.phenom && !step.special && !data.species[id]?.mythical;
      if (h && h.SIZE > 1 && hordeOk && hordeOpen(data, save)
        && (listed || canEvolveMore(data, id) && q() < (h.CHANCE ?? 0) * buffMult(data, save, 'horde'))) {
        const hl = Math.max(2, level - qri(...(h.LEVELS || [2, 4])));
        const foes = Array.from({ length: h.SIZE }, () => simFoe(id, hl, h.HP ?? 1, cfg.ENEMY_DAMAGE.wild ?? 1));
        return { foes, slots: 1, foeSlots: h.SIZE, horde: true, dmgMult: cfg.ENEMY_DAMAGE.wild ?? 1, kind: 'wild', index: step.index, conds: step.conds || null, xp: true };
      }
      const foe = simFoe(id, level, 1, cfg.ENEMY_DAMAGE.wild ?? 1);
      // the game's night sleep: DAYTIME.phase() night, an outdoor node, a diurnal species, then the
      // NIGHT_SLEEP chance (STATUS.inflict on the fresh wild — it never applies to an event node)
      const cn = step.conds;
      // the night-sleep trigger is part of the encounter, not of the fight, so it rides the
      // stratified stream; the sleep duration stays battle luck.
      if ((cfg.NIGHT_SLEEP ?? 0) > 0 && !step.event && cn?.night && !cn.indoor && diurnalSpecies(data, id)
        && q() < cfg.NIGHT_SLEEP) { foe.status = 'sleep'; foe.sleepLeft = ri(1, 3); }
      return { foes: [foe], slots: 1, dmgMult: cfg.ENEMY_DAMAGE.wild ?? 1, kind: 'wild', index: step.index, conds: step.conds || null, xp: true };
    }
    // trainer, the game's own builder: y.team is a fixed lineup (a league seat, ranks included),
    // otherwise the size comes from y.size or the chapter ramp, and every mon is rolled off the
    // node's pool, capped by the chapter ace, then pushed up its line when y.lv lets it.
    // qa(i) also scales a trainer's HP by the battle's power knob (a gym minion: GYM_TRAINERS.damage),
    // because its slots never reach TEAM_SIZE, and tt(i) reads the same knob for its damage (never hpPower).
    const trainerHp = step.hpPower ?? step.power ?? 1;
    const trainerDmg = dmgMultOf('trainer', cfg, step.power ?? 1);
    if (step.team?.length) {
      const elite = step.leagueElite || null;
      const foes = step.team.map(([id, lv, rank]) => simFoe(id, Math.min(cfg.MAX_LEVEL, lv), trainerHp,
        trainerDmg, { rank: rank || elite || null, ...(elite ? { elite } : {}) }));
      const slots = foeSlots(data, 'trainer', foes.length, side, false);
      return {
        foes, slots, foeSlots: slots, dmgMult: trainerDmg, kind: 'trainer',
        index: step.index, conds: step.conds || null, xp: true,
        xpMult: leagueXpMult(cfg, step, regionKey),
      };
    }
    // the trainer ramp (how many, how high, whether the line is pushed up) is encounter
    // structure, so it is sampled off the stratified stream and lands identically for every team.
    const size = step.size ?? (step.gymTrainer ? 1 : step.event ? qri(2, 3)
      : 1 + qri(0, Math.min(2, Math.floor((chapter - first) / 2) + 1)));
    const foes = [];
    for (let i = 0; i < size; i++) {
      const e = rollPool(pool);
      // a gym trainer and a league seat keep the rolled level; the rest get TRAINER_LEVEL_BONUS
      const level = Math.min(cfg.MAX_LEVEL, cap,
        wildLevel(e) + (step.gymTrainer || step.league ? 0 : qri(cfg.TRAINER_LEVEL_BONUS[0], cfg.TRAINER_LEVEL_BONUS[1])));
      let id = e.id;
      if (step.lv) {
        id = level >= cfg.TRAINER_ITEM_EVO_LEVEL
          // T(B(id,lv,ch,true),!1): the item-evolvable line, and the reversed odds prefer its top form
          ? rollStage(data, id, level, chapter, true, true)
          // W(id,lv,true,ch): the plain evolved roll, kept as the highest stage the level allows
          : (q() < cfg.TRAINER_EVOLVED_CHANCE ? topStageAt(data, id, level, chapter) : id);
      }
      foes.push(simFoe(dexFixup(data, id, chapter), level, trainerHp, trainerDmg));
    }
    const slots = foeSlots(data, 'trainer', foes.length, side, false);
    return {
      foes, slots, foeSlots: slots, dmgMult: trainerDmg, kind: 'trainer',
      index: step.index, conds: step.conds || null, xp: true,
      xpMult: leagueXpMult(cfg, step, regionKey),
    };
  }
  /** The game's It(kind, n, double, region): how many fighters stand on each side. */
  function foeSlots(data, kind, count, regionKey, double) {
    const cfg = data.cfg;
    if (kind === 'static') return cfg.TEAM_SIZE ?? 6;
    if (double && count >= 2) return 2;
    if (kind === 'trainer' && count >= 3 && (cfg.TRIPLE?.REGIONS || []).includes(regionKey)
      && q() < (cfg.TRIPLE?.CHANCE ?? 0)) return 3;
    if (kind === 'trainer' && count >= 2 && q() < (cfg.DOUBLE_CHANCE ?? .3)) return 2;
    return 1;
  }
  /** The game's XP line for a league fight: ×LEAGUE_TRAINERS.xp[region], ×1.5 when it is the elite seat. */
  const leagueXpMult = (cfg, step, regionKey) =>
    (step.league ? (cfg.LEAGUE_TRAINERS?.xp?.[regionKey] ?? 1) : 1) * (step.leagueElite ? 1.5 : 1);
  const dmgMultOf = (type, cfg, power) => type === 'gym'
    ? cfg.GYM_DAMAGE * (power || 1)
    : (cfg.ENEMY_DAMAGE[type] ?? 1) * (power || 1);
  const simFoe = (id, level, hpMult, damageMult, extra) => ({ id, level, types: state.data.species[id]?.types || [], hpMult: hpMult || 1, _damageMult: damageMult || 1, hp: 0, ...extra });
  /** One run of the whole chapter. Returns the battles cleared and where it ended. */
  function runChapter(mons, plan, cap) {
    const cfg = state.data.cfg;
    const save = saveForSim();
    let cleared = 0, battles = 0, ended = null;
    // one trace row per fought node, so the caller can rebuild the per-battle
    // conditional rates without simulating anything twice. The trace stops at the wipe (the chapter
    // restarts), which is exactly what the player experiences, so late nodes keep few samples.
    const trace = [];
    const startLevels = mons.map(m => m.level);
    for (const mon of mons) { mon.hp = mon.hpStart; simClear(mon); }
    for (const step of plan) {
      if (step.kind === 'heal') {
        for (const mon of mons) { mon.hp = simHp(mon); simClear(mon); }
        continue;
      }
      const spec = rollBattleFoes(step, state.data, save, cap);
      if (!spec) continue;
      battles++;
      for (const f of spec.foes) f.hp = simHp(f);
      const res = simBattle(mons, spec);
      trace.push({ i: step.index, won: !!res.won });
      if (res.won) {
        cleared++;
        if (step.type === 'trainer' || step.type === 'gym') {
          // the game marks it beaten; keep going
        }
      } else {
        ended = step;
        break;
      }
    }
    return {
      cleared, battles, ended: ended ? ended.index : null, done: cleared === battles && battles > 0,
      gained: Math.max(...mons.map((m, i) => m.level - startLevels[i])), trace,
    };
  }
  /** run one chapter pass on a pinned stream. The seed is the chapter structure plus the
   *  run index, never the team, and the encounter quantiles are the run's slice of [0,1) - so run i of
   *  team A and run i of team B see the same foes at the same levels, and the same holds for the two
   *  calibers of one team. Nothing here reaches the game: no timer, no storage, no network. */
  function simSeedRun(base, runs, i, fn) {
    const prevRnd = simRnd, prevQ = simQ;
    simRnd = mulberry32((base + Math.imul(i + 1, 0x9E3779B1)) >>> 0);
    simQ = { i, n: runs, d: 0 };
    try { return fn(); } finally { simRnd = prevRnd; simQ = prevQ; }
  }
  /** Monte-Carlo the chapter for one team. */
  function simulateChapter(cands, plan, cap, runs, onProgress) {
    return withPinnedSave(null, () => {
      const team = cands.map(c => ({
        uid: c.mon.uid, id: c.mon.id, level: c.mon.level, xp: c.mon.xp || 0, shiny: c.mon.shiny, owned: true,
        // the growth knobs ride with the mon, so the sim fights the mon the player owns
        reg: c.mon.reg, rank: c.mon.rank, taste: c.mon.taste, statMult: c.mon.statMult, hpMult: c.mon.hpMult,
        ...(c.mon.ban?.length ? { ban: c.mon.ban } : {}),
        hpStart: simHp({
          id: c.mon.id, level: c.mon.level, shiny: c.mon.shiny, owned: true, hpMult: c.mon.hpMult,
          reg: c.mon.reg, rank: c.mon.rank, taste: c.mon.taste, statMult: c.mon.statMult,
        }),
      }));
      let wins = 0, clearedSum = 0, totalBattles = 0, gainedMax = 0, battlesSum = 0;
      const wipeAt = {};
      const reached = new Map(), beat = new Map();
      // per-Center segment clearance, counted from the trace (no independence guess)
      const segs = segmentPlans(plan).map(seg => ({ steps: seg.plan.map(s => s.index), cleared: 0 }));
      // one seed base for the chapter, so run i is the same world for every team
      const base = simPlanSeed(plan);
      for (let i = 0; i < runs; i++) {
        const st = team.map(m => ({ ...m }));
        // res.trace is this run's per-node row (i, won) — folded into the bottleneck stats below
        const res = simSeedRun(base, runs, i, () => runChapter(st, plan, cap));
        totalBattles = Math.max(totalBattles, res.battles);
        clearedSum += res.cleared;
        battlesSum += res.battles;
        gainedMax = Math.max(gainedMax, res.gained || 0);
        if (res.done) wins++;
        else if (res.ended != null) wipeAt[res.ended] = (wipeAt[res.ended] || 0) + 1;
        const won = new Set();
        const seen = new Set();
        for (const t of res.trace) {
          seen.add(t.i);
          reached.set(t.i, (reached.get(t.i) || 0) + 1);
          if (t.won) { beat.set(t.i, (beat.get(t.i) || 0) + 1); won.add(t.i); }
        }
        // a node the game skipped this run (no pool roll) is not a failure: only a lost fight is
        for (const seg of segs) if (seg.steps.every(k => !seen.has(k) || won.has(k))) seg.cleared++;
        if (onProgress && i % 4 === 0) onProgress(i + 1, runs);
      }
      const rate = wins / Math.max(1, runs);
      const perBattle = [];
      for (const step of plan) {
        if (step.kind !== 'battle') continue;
        const r = reached.get(step.index) || 0;
        const w = beat.get(step.index) || 0;
        const p = r ? w / r : null;
        perBattle.push({
          index: step.index, name: step.name || (step.type === 'gym' ? '道馆' : step.type || '战斗'),
          type: step.type, gym: step.type === 'gym', league: !!step.league, elite: !!step.leagueElite,
          boss: step.type === 'static' && (!!step.chapterBoss || !!step.elite || !!step.zone),
          reached: r, wins: w, rate: p, retry: p > 0 ? 1 / p : null,
        });
      }
      const avgBattles = battlesSum / Math.max(1, runs);
      return {
        wins, runs, rate, avgCleared: clearedSum / Math.max(1, runs), totalBattles, wipeAt, gainedMax,
        avgBattles, perBattle,
        // the levels this run started from, so the panel can name its own caliber
        levels: cands.map(c => c.mon.level),
        segments: segs.map((s, i) => ({ no: i + 1, battles: s.steps.length, cleared: s.cleared / Math.max(1, runs) })),
        attempts: rate > 0 ? 1 / rate : null,
        expBattles: rate > 0 ? avgBattles / rate : null,
      };
    });
  }
  /** the second caliber — the same team and the same plan, but started at the
   *  chapter cap instead of at the levels the player has now. One extra `simulateChapter` for the
   *  winner only (not for every candidate), so it costs a single team's runs. */
  const CAP_SIM_RUNS = 60;
  function simulateChapterAtCap(cands, plan, cap, runs) {
    const atCap = cands.map(c => ({ ...c, mon: { ...c.mon, level: cap, xp: 0 } }));
    return simulateChapter(atCap, plan, cap, runs);
  }
  /* what some-random-bugs reports next to a win rate is the level at which a lineup stops
   * needing luck. Binary-search the same seeded simulator on the whole-team level (the cap caliber's own
   * shape, so the two numbers are on one scale) against their 87.5% threshold; ~6 probes × 60 runs, only
   * for the winning team, and only while it is not already safe at the cap. */
  const SAFE_RATE = 0.875;
  const SAFE_PROBE_RUNS = 60;
  const atLevel = (cands, lvl) => cands.map(c => ({ ...c, mon: { ...c.mon, level: lvl, xp: 0 } }));
  function findSafeLevel(cands, plan, cap, runs) {
    const simRuns = runs || SAFE_PROBE_RUNS;
    if (simulateChapter(atLevel(cands, cap), plan, cap, simRuns).rate < SAFE_RATE) return null;
    let lo = 1, hi = cap;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (simulateChapter(atLevel(cands, mid), plan, cap, simRuns).rate >= SAFE_RATE) hi = mid; else lo = mid + 1;
    }
    return lo;
  }
  /* the same binary search with a task boundary between probes. The seeds are per (chapter,
   * run index) and the probe order is unchanged, so the answer is bit-for-bit findSafeLevel's - the only
   * difference is that the page gets to paint between the ~6 probes instead of after all of them. Used by
   * both chapter entries (「模拟」and「模拟选中模板」) so the two buttons behave alike. */
  async function findSafeLevelAsync(cands, plan, cap, runs, onProbe) {
    const simRuns = runs || SAFE_PROBE_RUNS;
    if (onProbe) onProbe(0);
    if (simulateChapter(atLevel(cands, cap), plan, cap, simRuns).rate < SAFE_RATE) return null;
    let lo = 1, hi = cap;
    while (lo < hi) {
      await sleep(0);
      if (onProbe) onProbe(1 - (hi - lo) / Math.max(1, cap - 1));
      const mid = (lo + hi) >> 1;
      if (simulateChapter(atLevel(cands, mid), plan, cap, simRuns).rate >= SAFE_RATE) hi = mid; else lo = mid + 1;
    }
    return lo;
  }
  /** One battle (the game's ia/bs loop): slots, refills, stall, XP. The node's weather/night table
   *  is pinned for the fight (simDamage reads it the way mn() reads F().nodes[F().node]). */
  function simBattle(mons, spec) {
    const prev = simConds;
    simConds = spec.conds || null;
    try { return simBattleRaw(mons, spec); } finally { simConds = prev; }
  }
  function simBattleRaw(mons, spec) {
    const foes = spec.foes;
    // the game's Fa(): the ally side fills i.slots seats (a full team for a boss or a static blocker,
    // 1-3 for a wild/trainer/gym fight) and only the foe side is capped at three by Ne(i).
    const slots = Math.max(1, Math.min(spec.slots || 1, state.data.cfg.TEAM_SIZE ?? 6));
    // the game's Ne(): foeSlots || min(slots, 3) — a horde brings its whole group, so all 5 are active
    const foeSlots = Math.max(1, Math.min(spec.foeSlots || Math.min(slots, 3), foes.length));
    // the game's status resistance belongs to the battle and starts empty
    for (const m of [...mons, ...foes]) m.sr = 0;
    const order = mons => [...mons].sort((a, b) => autoScore(b, foes) - autoScore(a, foes));
    const queue = order(mons.filter(m => m.hp > 0));
    let active = queue.splice(0, slots);
    let foeActive = foes.slice(0, foeSlots);
    let turn = 0, calm = 0;
    const hpFrac = list => list.reduce((a, m) => a + m.hp, 0) / Math.max(1, list.reduce((a, m) => a + simHp(m), 0));
    const xpTarget = spec.xp;
    while (foeActive.some(f => f.hp > 0)) {
      // the game's xo(): the last ally down ends the fight. A plain static only gets its battle
      // cleared (the node stays), a raid / gym / chapter boss runs Bo() and books a death — either
      // way the node does not advance, so the sim reports one failure either way.
      if (!active.some(m => m.hp > 0)) return { won: false, at: spec.index };
      turn++;
      if (calm > state.data.cfg.STALL_ROUNDS || turn > state.data.cfg.MAX_ROUNDS) {
        // the game's stall ladder: an elite fight never ends in a stall win, then a wild / static /
        // trainer fight that is not a raid, an elite or (v0.6.1) a chapter boss "flees" and still
        // advances the node, and only a gym, a chapter boss (or a raid) takes it as a real defeat.
        const stalled = spec.elite || foes.some(f => f.elite);
        if (!stalled && hpFrac(active.filter(m => m.hp > 0)) > hpFrac(foes)) {
          // the game's Es(): the stall win fells every foe still standing and pays the XP of each
          if (xpTarget) for (const f of foes.filter(x => x.hp > 0)) awardXp(f, active, mons, spec.kind, true, spec);
          for (const f of foes) f.hp = 0;
          return { won: true, stalled: true, at: spec.index };
        }
        if (spec.kind === 'gym' || spec.chapterBoss || stalled) return { won: false, at: spec.index };
        return { won: true, fled: true, at: spec.index };   // wild / static / trainer: the game flees and the node passes
      }
      const actors = [
        ...active.filter(m => m.hp > 0).map(m => ({ m, ally: true })),
        ...foeActive.filter(f => f.hp > 0).map(f => ({ m: f, ally: false })),
      ].map(x => ({ ...x, spe: simStats(x.m).spe * (x.m.status === 'paralysis' ? .25 : 1) }))
        .sort((a, b) => b.spe - a.spe || rnd() - .5);
      let lostAlly = false;
      for (const { m: actor, ally } of actors) {
        if (actor.hp <= 0) continue;
        const opposing = (ally ? foeActive : active).filter(x => x.hp > 0);
        if (!opposing.length) break;
        // target: allies pick the best damage-to-hp ratio (the game's Dn), foes pick a random ally
        const target = ally
          ? (() => {
            let best = null, bestScore = -1;
            for (const f of opposing) {
              const mv = simGeneric(actor, [f]);
              if (!mv) continue;
              const eff = mv.typeless ? 1 : effRaw(mv.type, f.types);
              const score = Math.max(0, mv.power) * eff / Math.max(1, f.hp) * (.95 + rnd() * .1);
              if (!best || score > bestScore) { best = f; bestScore = score; }
            }
            return best || opposing[0];
          })()
          : rpick(opposing);
        const hitBefore = target.hp;
        const dealt = simAct(actor, target, opposing.map(x => x), ally ? 1 : spec.dmgMult);
        if (dealt) calm = 0;
        const dot = (actor._dmg || 0); actor._dmg = 0;
        if (dot) calm = 0;
        simDot(actor);
        if (actor._dmg) calm = 0;
        // the game's Mo(): in a horde, every foe that damages a living awake ally is answered at HORDE.RIPOSTE
        if (ally === false && spec.horde && hitBefore > target.hp && target.hp > 0 && actor.hp > 0
          && target.status !== 'sleep' && target.status !== 'freeze') {
          const rip = simRiposte(target, actor);
          if (rip) { calm = 0; spec.riposte = (spec.riposte || 0) + rip; }
        }
        if (target.hp <= 0 && ally) {
          if (xpTarget) awardXp(target, active, mons, spec.kind, false, spec);
          const next = foes.find(f => f.hp > 0 && !foeActive.includes(f));
          if (next) {
            const idx = foeActive.indexOf(target); foeActive[idx < 0 ? 0 : idx] = next;
          }
        }
        if (actor.hp <= 0 && !ally) {
          // a riposte can fell the attacker: same reward and refill as any foe going down
          if (xpTarget) awardXp(actor, active, mons, spec.kind, false, spec);
          const next = foes.find(f => f.hp > 0 && !foeActive.includes(f));
          if (next) {
            const idx = foeActive.indexOf(actor); foeActive[idx < 0 ? 0 : idx] = next;
          }
        }
        // the game sends the next mon as soon as one of ours falls, whoever felled it
        if (actor.hp <= 0 && ally || target.hp <= 0 && !ally) lostAlly = true;
      }
      if (lostAlly) {
        const next = queue.find(m => m.hp > 0 && !active.includes(m));
        if (next) {
          const idx = active.findIndex(m => m.hp <= 0); active[idx < 0 ? 0 : idx] = next;
        }
      }
      calm++;
    }
    return { won: foes.every(f => f.hp <= 0), at: spec.index };
  }
  /** XP for one defeated foe, to the whole team, with mid-run level-ups. */
  function awardXp(foe, active, mons, kind, stalled, spec) {
    const cfg = state.data.cfg;
    const base = (cfg.baseExp?.[foe.id]) || cfg.XP_BASE_REF;
    const trainerish = kind === 'trainer' || kind === 'gym';
    const share = xpLowFactor(cfg, foe.level) * xpLevelShare(foe.level) / cfg.XP_WINS_PER_LEVEL
      * Math.sqrt(base / cfg.XP_BASE_REF) * (trainerish ? 1.5 : 1)
      // v0.6: the league pays its own regional XP rate, and a Pinap berry buff adds on top
      * ((spec?.xpMult) ?? 1) * buffMult(state.data, saveForSim(), 'xp');
    const cap = state.events?.cap ?? cfg.MAX_LEVEL;
    for (const mon of mons) {
      if (mon.level >= cap) continue;
      const amount = share * (active.includes(mon) ? cfg.XP_ACTIVE_BONUS : 1);
      mon.xp = (mon.xp || 0) + amount;
      let guard = 0;
      while (mon.level < cap && mon.xp >= xpForNext(mon) && guard++ < 120) {
        mon.xp -= xpForNext(mon);
        // the game's Ct() hands the level's whole HP gain to the current HP
        // (h.hp = wt > 0 ? wt + (ks(h) - is) : 0), so a mon that survives a fight with 5 HP still walks
        // into the next one with the new levels' HP added, not with 5. A fainted mon stays down.
        const before = simHp(mon);
        mon.level++;
        const after = simHp(mon);
        if (mon.hp > 0) mon.hp = Math.min(after, mon.hp + Math.max(0, after - before));
      }
      // the game's pe: level evolutions with the daytime and party gates. A FLIP_EVOLUTIONS target
      // needs the flip interaction (the game's own ft channel), so a level alone never takes it.
      const flip = cfg.FLIP_EVOLUTIONS || {};
      let evo = 0;
      while (evo++ < 4) {
        const chain = (state.data.evo[mon.id] || []).filter(e => e.level != null && mon.level >= e.level && !flip[e.to]
          && daytimeMatches(state.data, saveForSim(), state.data.cfg.TIME_EVOLUTIONS?.[e.to])
          && (!e.weather || e.weather.includes(simConds?.weather))
          && (!e.party || mons.some(t => t.id === e.party)));
        const next = chain[0];
        if (!next || !state.data.species[next.to]) break;
        mon.id = next.to;
      }
    }
  }
  /** The game's XP_LOW knob: a wild under BELOW levels is worth up to MAX times the share, tapering to 1 at BELOW. */
  const xpLowFactor = (cfg, level) => {
    const low = cfg.XP_LOW;
    return low && level < low.BELOW ? 1 + ((low.MAX ?? 1) - 1) * Math.min(1, (low.BELOW - level) / (low.BELOW - 2)) : 1;
  };
  const xpBe = level => Math.floor(.8 * Math.pow(level, 2.4) + 10);
  function xpGrowth(level) {
    const cfg = state.data.cfg;
    const ratio = cfg.CHAPTER_TIME_RATIO || 1;
    const bands = [{ from: cfg.XP_GROWTH_FROM ?? 10, step: (state.data.regions[0]?.ace || [0, 8])[1] ?? 8 },
      ...state.data.regions.filter(r => r.base != null).map(r => ({ from: r.base, step: (r.ace || [0, 8])[1] ?? 8 }))]
      .sort((a, b) => a.from - b.from);
    let g = 1;
    for (let i = 0; i < bands.length; i++) {
      const to = Math.min(level, bands[i + 1]?.from ?? Infinity);
      if (to > bands[i].from) g *= Math.pow(Math.pow(ratio, 1 / bands[i].step) * (cfg.XP_GROWTH_EXTRA ?? 1), to - bands[i].from);
    }
    return g;
  }
  /* the game's Fe() puts the rank factor *inside* the floor
   * (xpBe × xpGrowth × XP_SCALE × Ye(region) × UNDERGROUND.RANK_XP^min(RANK_MAX,rank)); candyNeedFor
   * already mirrors that, the sim did not, so a rank-3 mon needed 3.4x less XP here than in the game and
   * the sim leveled up too fast. Same clamp as the candy path so the two panels agree. */
  const xpRankMult = mon => {
    const u = state.data.cfg.UNDERGROUND || {};
    const rank = Math.min(u.RANK_MAX ?? Infinity, Math.max(0, Math.floor(+(mon.rank || 0))));
    return Math.pow(u.RANK_XP ?? 1, rank);
  };
  const xpForNext = mon => Math.floor(xpBe(mon.level) * xpGrowth(mon.level) * (state.data.cfg.XP_SCALE ?? 3) * (state.data.cfg.REGION_XP?.[mon.reg] ?? 1) * xpRankMult(mon));
  function xpLevelShare(level) {   // the game's levelXp: base × the "start" factor
    const cfg = state.data.cfg;
    const ratio = cfg.CHAPTER_TIME_RATIO || 1;
    const bands = [{ from: cfg.XP_GROWTH_FROM ?? 10, step: (state.data.regions[0]?.ace || [0, 8])[1] ?? 8 },
      ...state.data.regions.filter(r => r.base != null).map(r => ({ from: r.base, step: (r.ace || [0, 8])[1] ?? 8 }))]
      .sort((a, b) => a.from - b.from);
    let g = 1;
    for (let i = 0; i < bands.length; i++) {
      const to = Math.min(level, bands[i + 1]?.from ?? Infinity);
      if (to > bands[i].from) g *= Math.pow(Math.pow(ratio, 1 / bands[i].step) * (cfg.XP_GROWTH_EXTRA ?? 1), to - bands[i].from);
    }
    const from = bands.find(b => level >= b.from);
    const back = from && bands.indexOf(from) > 0 ? Math.pow(Math.pow(ratio, 1 / from.step) * (cfg.XP_GROWTH_EXTRA ?? 1), level - from.from) : 1;
    return Math.floor(xpBe(level) * (g / (back || 1)));
  }

  /* --- candy leveling: the game's candy values, cap cost and plan -------- */
  /** The region candy XP is scaled to (the game's `no()`: the region link's
   *  source, else the highest unlocked chapter whose region is open). Regions
   *  open through travel; the bundle's own `open` flag only marks Kanto. */
  function currentRegion(data, save) {
    if (save?.link?.side === 'from') {
      const from = data.regions.find(r => r.key === save.link.from);
      if (from) return from;
    }
    const open = openRegionKeys(save);
    let u = Math.min(save?.adv?.unlocked ?? 0, data.chapters.length - 1);
    while (u > 0 && !open.has(regionOf(data, u)?.key)) u--;
    return regionOf(data, u) || data.regions[0];
  }

  /** A mon's stamped region (the game's `G(mon.reg)`): kanto2 is Johto, an
   *  unknown or missing region is Kanto. */
  function monRegion(data, mon) {
    const key = mon?.reg === 'kanto2' ? 'johto' : mon?.reg;
    return (data.regions || []).some(r => r.key === key) ? key : 'kanto';
  }

  const regionXpOf = (data, region) => data.cfg.REGION_XP?.[region?.key] ?? region?.xp ?? 1;

  /** XP one candy grants now (the game's `bs`): fixed per candy, scaled by the
   *  current region against Kanto. */
  function candyXpFor(data, save, id) {
    const c = data.cfg.EXP_CANDIES?.[id];
    const kanto = data.regions[0], now = currentRegion(data, save);
    if (!c || !kanto || !now) return 0;
    const ace = (r, badges) => (r.ace?.[0] ?? 0) + (r.ace?.[1] ?? 0) * badges;
    const at = (level, r) => xpBe(level) * xpGrowth(level) * regionXpOf(data, r);
    const den = at(ace(kanto, c.badges || 0), kanto);
    return den ? Math.round((c.xp || 0) * (data.cfg.EXP_CANDY_MULT ?? 1) * at(ace(now, c.badges || 0), now) / den) : 0;
  }

  /** XP the next level costs (the game's `Fe`): the current region, the rank
   *  factor inside the floor. */
  function candyNeedFor(data, save, mon) {
    const cfg = data.cfg;
    const rank = Math.min(cfg.UNDERGROUND?.RANK_MAX ?? Infinity, Math.max(0, Math.floor(+(mon.rank || 0))));
    const region = currentRegion(data, save);
    return Math.floor(xpBe(mon.level) * xpGrowth(mon.level) * (cfg.XP_SCALE ?? 3)
      * regionXpOf(data, region) * Math.pow(cfg.UNDERGROUND?.RANK_XP ?? 1, rank));
  }

  /** The cap of one region while a region link is on (the game's `regionCap`). */
  function regionCap(data, adv, regionKey) {
    const max = data.cfg.MAX_LEVEL;
    const next = nextGymOf(data, regionKey, adv);
    if (next != null) return Math.min(max, capOf(data, next));
    let m = 0;
    for (const ch of chaptersOf(data, regionKey)) if (aceOf(data, ch) != null) m = Math.max(m, capOf(data, ch));
    return Math.min(max, Math.max(m, data.cfg.LEAGUE_DONE_CAP ?? 100));
  }

  function monEffectiveCap(data, save, mon) {
    if (!save?.link) return levelCap(data, save);
    return regionCap(data, save.adv, monRegion(data, mon));
  }

  /** Rarity: each candy tier up costs CANDY_PREMIUM times more per XP than the one below (small < medium
   *  < XL < big < rare candy), so the planner spends common candies first and saves the rare ones. */
  const CANDY_PREMIUM = 2;
  /** One click costs as much as this many small candies: keeps "spend 250 small candies instead of one XL"
   *  from running away (every click is also half a second of waiting). */
  const CANDY_CLICK = 2;
  /** The most (count combinations of the big candies) the exact search visits. This is the stop
   *  condition, and it is deliberately a node count and not a clock: the same bag on the same level then
   *  always yields the same plan, however busy the machine is. */
  const CANDY_ENUM_MAX = 120000;
  /** Wall-clock watchdog for that search, in ms. The plan runs on the UI thread (优化糖果 button →
   *  runCandyPlan → readSave → planCandies → refreshUi are all synchronous), so an unbounded search would
   *  freeze the page. CANDY_ENUM_MAX decides the plan; this only catches a machine slow enough that the node
   *  bound itself would stall the page, so it sits deliberately far outside that bound - cutting a search short
   *  on the clock alone (cold JIT costs ~4x) would let the same bag answer two different plans. Only read,
   *  never written: the game's own timers are untouched. Past either budget the search stops and hands back the
   *  best plan found so far, which the caller weighs against the greedy. */
  const CANDY_PLAN_MS = 2000;
  /** The one clock the budget reads: never the game's own timers, and nothing is ever written back. */
  const perfNow = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  /** what the exact search optimizes. Every candy is one click on the game's own button (about
   *  half a second each), and the two goals genuinely disagree: a low level with a big bag costs ~6,000 small
   *  candies when no XP may be wasted, or a few hundred when it may. 'waste' is the default and the historical
   *  order (least waste, then rarity cost, then clicks); 'clicks' runs the same search but reads its
   *  comparison key the other way round (fewest candies, then rarity cost, then waste), so it eats XL / big
   *  and rare candies first. Picked from the candy row and remembered in `store`; it changes which legal plan
   *  is shown, never what the bag or the cap allows. */
  const CANDY_MODES = ['waste', 'clicks'];
  const candyModeNow = () => (CANDY_MODES.includes(state.candyMode) ? state.candyMode : CANDY_MODES[0]);

  /**
   * The exact candy order: `byClicks` picks which of the two goals the search optimizes —
   * false ranks plans by wasted XP then rarity cost then clicks, true by clicks then rarity cost then waste.
   * `types` are the exp candies of the bag, biggest XP first; the smallest one is solved in closed form for
   * every count of the bigger ones, and each rare candy stands in for exactly one level at the end. Returns
   * false when the bag cannot reach the cap and null when nothing was found before the search stopped; a
   * plan carries `partial` when the node or time budget cut the search short, so the caller can weigh it
   * against the plain greedy.
   */
  function solveCandies(types, rareCount, M, D, P, weight, rareWeight, byClicks) {
    const L = types.length, last = types[L - 1];
    const rMax = Math.min(rareCount, M);
    const rOf = T => { let r = rMax; while (r > 0 && P[r - 1] <= T) r--; return r; };
    const rc = rareWeight + CANDY_CLICK;
    let zero = null, waste = null, nodes = 0, stopped = false;
    const until = perfNow() + CANDY_PLAN_MS;
    const counts = new Array(L).fill(0);
    // one strict lexicographic order over the three keys, in the mode's priority
    const beats = (a, b) => !b || (byClicks
      ? (a.clicks !== b.clicks ? a.clicks < b.clicks
        : a.cost !== b.cost ? a.cost < b.cost : a.waste < b.waste)
      : (a.waste !== b.waste ? a.waste < b.waste
        : a.cost !== b.cost ? a.cost < b.cost : a.clicks < b.clicks));
    const leaf = (rest, cost, clicks) => {
      const ws = weight[last.id] + CANDY_CLICK;
      // zero waste: T in [P[rMax], D]; each r gives the smallest count of the small candy that reaches P[r]
      const seen = new Set();
      for (let r = 0; r <= rMax; r++) {
        const nS = Math.max(0, Math.ceil((P[r] - rest) / last.xp));
        if (seen.has(nS) || nS > last.n) continue;
        seen.add(nS);
        const T = rest + nS * last.xp;
        if (T > D || T < P[rMax]) continue;
        const rr = rOf(T);
        const cand = { cost: cost + nS * ws + rr * rc, clicks: clicks + nS + rr, waste: 0, nS, rr, counts: counts.slice() };
        if (beats(cand, zero)) zero = cand;
      }
      // a wasteful tail can never win when waste is the first key, but under 'clicks' it usually does:
      // fewer, fatter candies overshoot the cap on purpose
      if (zero && !byClicks) return;
      const nW = Math.max(0, Math.ceil((D - rest) / last.xp));
      if (nW > last.n) return;
      const cand = { cost: cost + nW * ws, clicks: clicks + nW, waste: rest + nW * last.xp - D, nS: nW, rr: 0, counts: counts.slice() };
      if (beats(cand, waste)) waste = cand;
    };
    const dfs = (i, rest, cost, clicks) => {
      // the budgets are checked on the way down: past either one the tree is abandoned, but the best plan
      // visited so far is still returned (marked partial) instead of being thrown away
      if (++nodes > CANDY_ENUM_MAX || ((nodes & 1023) === 0 && perfNow() > until)) { stopped = true; return; }
      if (i === L - 1) { counts[i] = 0; leaf(rest, cost, clicks); return; }
      const t = types[i], w = weight[t.id] + CANDY_CLICK;
      const top = Math.min(t.n, Math.floor(Math.max(0, D - rest) / t.xp) + 1);
      for (let x = 0; x <= top; x++) {
        counts[i] = x;
        const r2 = rest + x * t.xp;
        dfs(i + 1, r2, cost + x * w, clicks + x);
        if (stopped) return;
        if (r2 > D) break;                 // more of this candy only adds waste
      }
      counts[i] = 0;
    };
    dfs(0, 0, 0, 0);
    // 'waste' keeps a zero-waste plan whenever it found one; 'clicks' weighs the two buckets by its own key
    const pick = byClicks && zero && waste ? (beats(zero, waste) ? zero : waste) : (zero || waste);
    if (!pick) return stopped ? null : false;
    const use = {};
    for (let i = 0; i < L - 1; i++) if (pick.counts[i]) use[types[i].id] = pick.counts[i];
    if (pick.nS) use[last.id] = pick.nS;
    return { use, rareUse: pick.rr, waste: pick.waste, partial: stopped };
  }

  /**
   * Cheapest candy order for one mon. Level-ups carry XP and the cap drops the
   * overshoot, so the XP from (level, xp) to the cap is one fixed total
   * D = Σ need(L) − xp whichever candy grants it: the exp candies are a bounded
   * subset-sum over the bag, and a rare candy is an exact one-level finisher.
   * Waste 0 first (rare candies finish the tail), then the smallest total ≥ D,
   * then the fewest candies. `trace` holds the level and xp after each candy:
   * the runner checks the save against it, step by step. `mode` overrides the panel setting
   * for one call: 'clicks' ranks the same legal plans by fewest candies instead of least wasted XP.
   */
  function planCandies(data, save, mon, mode) {
    const cfg = data.cfg;
    const byClicks = (mode || candyModeNow()) === 'clicks';
    const cap = monEffectiveCap(data, save, mon);
    const out = {
      capped: true, cap, reachable: false, wasteXp: 0, missingXp: 0, clicks: 0, mode: byClicks ? 'clicks' : 'waste',
      from: { level: mon.level, xp: Math.round(mon.xp || 0) }, to: null,
      steps: [], trace: [], evolutions: [], inventory: {},
    };
    const st = { id: mon.id, level: mon.level, xp: Math.round(mon.xp || 0) };
    const need = level => candyNeedFor(data, save, { ...mon, level });
    const evolve = () => {
      // the game's pe: level evolutions behind the daytime and party gates
      const team = (save.team || []).map(u => monByUid(save, u)).filter(Boolean).concat([{ id: st.id, level: st.level }]);
      for (let guard = 0; guard < 4; guard++) {
        const next = (data.evo[st.id] || []).find(e => e.level != null && st.level >= e.level
          && daytimeMatches(data, save, cfg.TIME_EVOLUTIONS?.[e.to])
          && (!e.party || team.some(t => t.id === e.party)));
        if (!next || !data.species[next.to]) break;
        out.evolutions.push({ from: st.id, to: next.to, level: st.level });
        st.id = next.to;
      }
    };
    const gain = amount => {
      st.xp += amount;
      let guard = 0;
      while (st.level < cap && st.xp >= need(st.level) && guard++ < 200) {
        st.xp -= need(st.level); st.level++; evolve();
      }
      if (st.level >= cap) st.xp = 0;
    };
    // the game applies a pending level as soon as it has the XP: start from there
    let guard = 0;
    while (st.level < cap && st.xp >= need(st.level) && guard++ < 500) { st.xp -= need(st.level); st.level++; evolve(); }
    if (st.level >= cap) { st.xp = 0; out.to = { level: st.level, xp: 0 }; return out; }
    out.capped = false;

    const M = cap - st.level;
    const needs = [];
    let D = -st.xp;
    for (let L = st.level; L < cap; L++) { const n = need(L); needs.push(n); D += n; }
    // P[r]: XP still needed to stand at level cap-r; P[0] = D, P[M] = -xp
    const P = [D];
    for (let r = 1; r <= M; r++) P.push(P[r - 1] - needs[M - r]);

    const counts = {};
    for (const id of Object.keys(cfg.EXP_CANDIES || {}))
      counts[id] = Math.max(0, Math.floor(+(save.items?.[id] || 0)));
    const rareCount = Math.max(0, Math.floor(+(save.items?.['rare-candy'] || 0)));
    out.inventory = { ...counts, 'rare-candy': rareCount };
    const types = Object.keys(counts)
      .filter(id => counts[id] > 0)
      .map(id => ({ id, xp: candyXpFor(data, save, id), n: counts[id] }))
      .filter(t => t.xp > 0)
      .sort((a, b) => b.xp - a.xp);

    let use = {}, rareUse = 0, waste = 0, missing = 0, reachable = false;
    const totalXp = types.reduce((sum, t) => sum + t.xp * t.n, 0);
    // rarity weights, in small candies: XP × PREMIUM^tier (tiers by XP over every candy the game defines);
    // a rare candy is one level of XP (the mean over the levels left) at the top tier
    const tiers = Object.keys(cfg.EXP_CANDIES || {}).map(id => ({ id, xp: candyXpFor(data, save, id) }))
      .filter(t => t.xp > 0).sort((a, b) => a.xp - b.xp);
    const xpSmall = tiers[0]?.xp || 1;
    const weight = {};
    tiers.forEach((t, i) => { weight[t.id] = t.xp / xpSmall * Math.pow(CANDY_PREMIUM, i); });
    const rareWeight = needs.reduce((a, b) => a + b, 0) / Math.max(1, needs.length) / xpSmall * Math.pow(CANDY_PREMIUM, tiers.length);
    // the plain greedy is the safety net: never over the bag, not always optimal
    const greedyPlan = () => {
      use = {}; rareUse = 0; waste = 0; missing = 0; reachable = false;
      let T = 0;
      for (const t of types) {
        const n = Math.min(t.n, Math.floor((D - T) / t.xp));
        if (n > 0) { use[t.id] = n; T += n * t.xp; }
      }
      const pick = types.filter(t => (use[t.id] || 0) < t.n).sort((a, b) => a.xp - b.xp)[0];
      if (T >= D) { waste = T - D; reachable = true; }
      else if (pick && T + pick.xp >= D) { use[pick.id] = (use[pick.id] || 0) + 1; waste = T + pick.xp - D; reachable = true; }
      else missing = D - T;
    };
    // the objective the exact search optimizes, so a plan the budget cut short can be weighed against the
    // plain greedy instead of always losing to it - on the same key the mode chose
    const costOf = (u, r) => types.reduce((c, t) => c + (u[t.id] || 0) * (weight[t.id] + CANDY_CLICK), 0)
      + r * (rareWeight + CANDY_CLICK);
    const clicksOf = (u, r) => types.reduce((c, t) => c + (u[t.id] || 0), 0) + r;
    const rank = (w, cost, clicks) => ({ w, cost, clicks });
    const wins = (a, b) => byClicks
      ? (a.clicks !== b.clicks ? a.clicks < b.clicks
        : a.cost !== b.cost ? a.cost < b.cost : a.w < b.w)
      : (a.w !== b.w ? a.w < b.w
        : a.cost !== b.cost ? a.cost < b.cost : a.clicks < b.clicks);
    if (types.length) {
      const sol = solveCandies(types, rareCount, M, D, P, weight, rareWeight, byClicks);
      if (sol === null) {
        // shortcut: too many count combinations for the exact search: the plain greedy
        greedyPlan();
      } else if (sol) {
        use = sol.use; rareUse = sol.rareUse; waste = sol.waste; reachable = true;
        if (sol.partial) {
          // out of node or time budget: keep the best plan the search proved and take the better of it
          // and the greedy (this point may already be past the search budget)
          const kept = { use, rareUse, rank: rank(waste, costOf(use, rareUse), clicksOf(use, rareUse)) };
          greedyPlan();
          const greedyWins = reachable && wins(rank(waste, costOf(use, rareUse), clicksOf(use, rareUse)), kept.rank);
          if (!greedyWins) {
            use = kept.use; rareUse = kept.rareUse; waste = kept.rank.w; reachable = true; missing = 0;
          }
        }
      } else {
        // short of the cap: report how far the whole bag gets
        use = { ...counts };
        rareUse = rareCount;
        let rr = M;
        while (rr > 0 && P[rr - 1] <= totalXp) rr--;
        missing = rareCount > 0 && rr > rareCount ? D - P[rr - rareCount] : D - totalXp;
      }
    } else if (rareCount >= M) {
      rareUse = M; reachable = true;
    } else {
      // no exp candies here, and the rares stop short of the cap
      rareUse = rareCount;
      missing = rareCount > 0 ? D - P[M - rareCount] : D;
    }

    // safety net: never name a candy the bag cannot supply, whatever built the plan
    if (rareUse > rareCount || types.some(t => (use[t.id] || 0) > t.n)) {
      log('warn', 'candy: plan over the bag, greedy fallback', { use, rareUse });
      greedyPlan();
    }
    for (const t of types) {
      const n = use[t.id] || 0;
      if (!n) continue;
      out.steps.push({ id: t.id, count: n });
      for (let i = 0; i < n; i++) { gain(t.xp); out.trace.push({ id: t.id, level: st.level, xp: st.xp }); }
    }
    if (rareUse) {
      out.steps.push({ id: 'rare-candy', count: rareUse });
      for (let i = 0; i < rareUse; i++) {
        gain(need(st.level) - st.xp);
        out.trace.push({ id: 'rare-candy', level: st.level, xp: st.xp });
      }
    }
    out.reachable = reachable;
    out.wasteXp = waste;
    out.missingXp = missing;
    // one number for the row: every step is one click on the game's own candy button
    out.clicks = out.steps.reduce((n, s) => n + s.count, 0);
    out.to = { level: st.level, xp: st.xp };
    return out;
  }

  /** The counter move the boss really uses in a zone fight: the zone's own, else the median-power
   *  STAB move it can hurt the target with (the game's yn), else the off-type fallback (the game's Zn). */
  function zoneCounterMove(mon, target, zone, eng, data) {
    const asMove = key => {
      const mv = data.moves[key];
      return mv ? { key, type: mv.type, cat: mv.cat, power: eng.movePower(key, mon), acc: eng.moveAcc(key, mon) } : null;
    };
    if (zone.counter && data.moves[zone.counter]) return asMove(zone.counter);
    const own = data.species[mon.id]?.types || [];
    const targetTypes = data.species[target.id]?.types || target.types || [];
    const learn = state.learnAll?.learnAll?.[mon.id] || [];
    const stab = [...new Set(learn
      .filter(([lv, key]) => lv <= mon.level && !data.cfg.MOVE_BLACKLIST.includes(key) && data.moves[key]
        && eng.movePower(key, mon) > 0 && own.includes(data.moves[key].type)
        && effRaw(data.moves[key].type, targetTypes) !== 0)
      .map(([, key]) => key))]
      .sort((a, b) => eng.movePower(a, mon) - eng.movePower(b, mon));
    if (stab.length) return asMove(stab[(stab.length - 1) >> 1]);
    const key = state.learnAll ? gameCounterKey(mon, target, null, eng, data, state.learnAll, {}) : null;
    return key ? asMove(key) : null;
  }

  /* ------------------------------------------------------------------ *
   * 6c. Legendary fights (roaming legendaries and their elite versions)
   * ------------------------------------------------------------------ */
  /** Build the boss (a legend zone) with the knobs the game uses for that fight. */
  function legendBoss(zone, tier, team, eng, data) {
    const cfg = data.cfg;
    const sp = data.species[zone.id];
    if (!sp) return null;
    const level = zone.level || 100;
    const mon = { id: zone.id, level, types: sp.types };
    const maxHp = eng.maxHp(mon);
    // the game's ts(team): shiny counts as a full 1, otherwise level/MAX_LEVEL × RANK_STAT^rank, and the
    // mean of those is raised to LEGEND_ZONE.AURA (hp × aura, power × aura² downstream)
    const rankStat = cfg.RANK_STAT ?? 1, rankMax = cfg.UNDERGROUND?.RANK_MAX ?? 5;
    const aura = team.length
      ? Math.pow(team.reduce((a, c) => a + (c.proj.shiny ? 1 : Math.max(1,
          Math.min(c.proj.level, cfg.MAX_LEVEL) / cfg.MAX_LEVEL * Math.pow(rankStat, Math.min(rankMax, Math.floor(c.proj.rank || c.mon?.rank || 0)))))
        , 0) / team.length, cfg.LEGEND_ZONE?.AURA || 1)
      : 1;
    // the game's eliteKnobs (a.LegendZones.eliteKnobs): for an elite fight the row's own hp/power
    // are NOT used — the knob is ELITE.BASE × ELITE_ADJ[id][tier-1] × ELITE_CHROMA[id] (✦ only)
    // × ELITE.HP/POWER[tier], and CONFIG.ELITE.HP/POWER are 1 for every tier since the v0.6 rework.
    const E = cfg.ELITE || {};
    const eliteHp = tier ? (E.HP?.[tier] ?? 1) : 1;
    const elitePower = tier ? (E.POWER?.[tier] ?? 1) : 1;
    const chroma = tier === 6;                       // the ✦ row: same shape, tier 6 in the game's log
    const adjOf = (tbl, ids) => { for (const i of ids) { const r = tbl && tbl[i]; if (r) return r; } return null; };
    const ids = [zone.formId, zone.id, state.legBoss].filter(x => x != null);
    const adj = tier ? (adjOf(data.legends?.eliteAdj, ids) || [1, 1]) : [1, 1];
    const chr = chroma ? (adjOf(data.legends?.eliteChroma, ids) || [1, 1]) : [1, 1];
    const adjRow = Array.isArray(adj[Math.max(0, (chroma ? 5 : tier) - 1)]) ? adj[Math.max(0, (chroma ? 5 : tier) - 1)] : [1, 1];
    const baseHp = E.BASE?.hp ?? cfg.LEGEND_ZONE?.HP ?? 3;
    const basePower = E.BASE?.power ?? cfg.LEGEND_ZONE?.POWER ?? .5;
    const hpKnob = tier ? baseHp * adjRow[0] * chr[0] * eliteHp : (zone.hp ?? cfg.LEGEND_ZONE?.HP ?? 3) * aura;
    const powerKnob = tier ? basePower * adjRow[1] * chr[1] * elitePower
      : (zone.power ?? cfg.LEGEND_ZONE?.POWER ?? .5) * aura * aura;
    const hp = Math.floor(maxHp * (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * (cfg.TEAM_SIZE - 1)) * hpKnob);
    const resist = tier ? (E.RESIST?.[chroma ? 5 : tier] ?? E.RESIST?.[tier] ?? 1) : 1;
    const burst = zone.burst ? data.moves[zone.burst] : null;

    // the raw hit on one target is constant for a zone: memoize it per projected mon
    const memo = (eng.hitMemo ||= new Map());
    const zoneKey = zone.id + '|' + (zone.dmgMult ?? 1);
    const perZone = memo.get(zoneKey) || memo.set(zoneKey, new WeakMap()).get(zoneKey);
    const rawHit = target => {
      let v = perZone.get(target);
      if (v == null) { v = rawHitOf(target); perZone.set(target, v); }
      return v;
    };
    const damageTo = target => rawHit(target) * powerKnob;
    const rawHitOf = target => {
      const main = eng.bestDamage(mon, target);
      // the real fight's counter: the zone's move, else the median-power STAB move (the game's yn)
      const cm = zoneCounterMove(mon, target, zone, eng, data);
      const c = cm ? eng.moveDamage(mon, target, cm) : 0;
      // no zone burst move: the game bursts with the boss's best move against the team
      const b = burst ? eng.moveDamage(mon, target, { type: burst.type, cat: burst.cat, power: eng.movePower(zone.burst), acc: eng.moveAcc(zone.burst) }) : main;
      const lz = cfg.LEGEND_ZONE || {};
      // the counter and the burst come from the boss's rage handler, which hardcodes ENEMY_DAMAGE.static
      // (=1); only its ordinary hit eats the fight kind's own multiplier (a Mega chapter boss is kind wild).
      const dm = zone.dmgMult ?? 1;
      return main / cfg.TEAM_SIZE * dm + (lz.COUNTER ?? .3) * c + (cfg.TEAM_SIZE / (lz.RAGE ?? 8)) * (lz.BURST ?? 1) * b;
    };

    return { zone, mon, types: sp.types, level, maxHp, hp, resist, powerKnob, damageTo, aura };
  }

  /** The game's Ma(): the divisor of one boss DoT tick, per elite tier. */
  const bossHurt = tier => {
    const cfg = state.data.cfg;
    return tier ? (cfg.ELITE?.HURT?.[tier] ?? cfg.BOSS_STATUS?.HURT ?? 60) : (cfg.BOSS_STATUS?.HURT ?? 60);
  };
  /** The game's aa(): elite bosses only resist statuses harder, never direct damage. */
  const bossResist = tier => tier ? (state.data.cfg.ELITE?.RESIST?.[tier] ?? 1) : 1;

  /** The game's Ja(): the expected status damage one mon brings to the boss.
   *  Land chances come from the 30% status-move rule and the STATUS.capOf caps,
   *  the DoT tick from the boss's HURT divisor, the resist from ELITE.RESIST. */
  // shortcut: the 30% status turn is folded into a per-round land rate (the mon still attacks every round);
  // upgrade to a per-turn move choice if the odds need it.
  const statusPlanMemo = new WeakMap();
  function legendStatusPlan(c, boss, tier, eng, data) {
    let per = statusPlanMemo.get(c);
    if (!per) statusPlanMemo.set(c, per = new Map());
    const key = boss.mon.id + '|' + tier;
    let base = per.get(key);
    if (!base) per.set(key, base = legendStatusBase(c, boss, tier, eng, data));
    const tick = boss.hp / bossHurt(tier);
    return { land: base.land, dot: tick * base.dotP, para: tick * base.paraP };
  }
  /** The part of the plan that depends on the mon and the boss's species only (not on the boss's HP). */
  function legendStatusBase(c, boss, tier, eng, data) {
    const cfg = data.cfg;
    if (!cfg.BOSS_STATUS) return { land: {}, dotP: 0, paraP: 0 };
    // the game's Ja(): a boss immune to both poison and burn earns no status credit at all
    if (!canStatus(boss.mon, 'poison') && !canStatus(boss.mon, 'burn')) return { land: {}, dotP: 0, paraP: 0 };
    const canLand = { poison: 0, burn: 0, paralysis: 0 };
    const sm = simStatusMove(c.proj, boss.mon);            // the game's dt(): its status move
    const atk = eng.bestMove(c.proj, boss.types, boss.mon);          // the game's un(): its attack
    if (sm && sm.status in canLand) canLand[sm.status] += (cfg.STATUS_MOVE_CHANCE ?? .3) * sm.chance / 100;
    const sec = atk && data.statusMoves?.[atk.key];
    if (sec && sec[0] in canLand && canStatus(boss.mon, sec[0]))
      canLand[sec[0]] += (1 - (cfg.STATUS_MOVE_CHANCE ?? .3)) * (atk.acc / 100) * Math.min(sec[1], statusCap(atk.key)) / 100;
    for (const k of Object.keys(canLand)) canLand[k] = Math.min(1, canLand[k] * bossResist(tier));
    // the game's js(): the share of the DOT_TURNS ticks its land chance actually yields
    const expect = (p, turns) => p > 0 ? turns * p / (turns * p + 1) : 0;
    return {
      land: canLand,
      dotP: expect(canLand.poison + canLand.burn, cfg.BOSS_STATUS.DOT_TURNS ?? 4),
      paraP: expect(canLand.paralysis, cfg.STATUS_FX?.PARA_TURNS ?? 3),
    };
  }

  /** The game's qa(): one mon's expected contribution to a boss fight. */
  function legendParts(c, boss, tier, eng, data) {
    const mv = eng.bestMove(c.proj, boss.types, boss.mon);
    let dps = 0;
    if (mv) dps = eng.damage(c.proj, boss.mon, mv, eng.typeEff(mv.type, boss.types)) * (mv.acc / 100);
    const alive = Math.min(400, c.hp / Math.max(1, boss.damageTo(c.proj)));
    const st = legendStatusPlan(c, boss, tier, eng, data);
    return { value: dps * alive, dps, alive, dot: st.dot, para: st.para, land: st.land };
  }

  /** The game's st() team score: Σ value + the best dots × STATUS_TEAM, minus the para cost. */
  function legendTeamScore(parts, data) {
    const cfg = data.cfg;
    const coef = cfg.STATUS_TEAM || [1, .5];
    const dots = parts.map(p => p.dot).sort((a, b) => b - a);
    let dotCred = 0;
    dots.forEach((d, i) => { dotCred += d * (coef[i] ?? 0); });
    const para = parts.reduce((a, p) => a + p.para, 0);
    return parts.reduce((a, p) => a + p.value, 0) + dotCred - (dotCred > 0 ? (cfg.STATUS_PARA_COST ?? 1) * para : 0);
  }

  /** Land chances of the living team, the one source of the shared fight policy. */
  function legendStatusRates(plans) {
    let pDot = 1, pPara = 1;
    for (const p of plans) {
      pDot *= 1 - (p.land.poison || 0) - (p.land.burn || 0);
      pPara *= 1 - (p.land.paralysis || 0);
    }
    return { pDot: 1 - pDot, pPara: 1 - pPara };
  }

  /** One round of the game's boss status: DoT, paralysis block, expiries.
   *  `roll` drives the 200-run odds; without it the expected share is used. */
  function legendStatusRound(st, rates, tick, cfg, roll) {
    const bs = cfg.BOSS_STATUS;
    if (!bs) return { dot: 0, blunt: 1 };
    if (!roll) {
      return {
        dot: tick * rates.pDot,
        blunt: 1 - (bs.PARA_BLOCK ?? .2) * rates.pPara,
      };
    }
    if (!st.status) {
      if (Math.random() < rates.pDot) { st.status = 'poison'; st.bit = 0; }
      else if (Math.random() < rates.pPara) { st.status = 'paralysis'; st.bit = 0; }
    }
    let dot = 0, blunt = 1;
    if (st.status === 'poison' || st.status === 'burn') {
      dot = tick;
      st.bit = (st.bit || 0) + 1;
      if (st.bit >= (bs.DOT_TURNS ?? 4)) { delete st.status; delete st.bit; }
    } else if (st.status === 'paralysis') {
      blunt = 1 - (bs.PARA_BLOCK ?? .2);
      st.bit = (st.bit || 0) + 1;
      if (st.bit >= (cfg.STATUS_FX?.PARA_TURNS ?? 3)) { delete st.status; delete st.bit; }
    }
    return { dot, blunt };
  }

  /** One legendary fight with the game's rolls (used for the win chance). */
  /** The per-mon constants of one boss fight (move, damage, the boss's hit on it, status plan): computed once. */
  function legendPrep(team, boss, tier, eng, data) {
    return team.map(c => {
      const mv = eng.bestMove(c.proj, boss.types, boss.mon);
      const base = mv ? eng.damage(c.proj, boss.mon, mv, eng.typeEff(mv.type, boss.types)) : 0;
      return {
        c, hp: c.hpCur != null ? c.hpCur : c.hp, base, acc: mv ? mv.acc / 100 : 0,
        hit: boss.damageTo(c.proj), plan: legendStatusPlan(c, boss, tier, eng, data),
      };
    });
  }

  function legendFightOnce(team, boss, tier, eng, data, prep = legendPrep(team, boss, tier, eng, data)) {
    const cfg = data.cfg;
    const alive = prep.map(p => ({ ...p }));
    const st = {};
    const tick = boss.hp / bossHurt(tier);
    let bossHp = boss.hp, rounds = 0;
    while (bossHp > 0 && alive.length && rounds < 400) {
      let dps = 0;
      for (const a of alive) {
        if (!a.base || Math.random() > a.acc) continue;                 // no move / miss
        let d = a.base / 0.925;                                         // undo the average roll
        d *= 0.85 + Math.random() * 0.15;                               // damage roll
        if (Math.random() < 1 / 24) d *= 1.5;                           // crit
        dps += d;
      }
      const status = legendStatusRound(st, legendStatusRates(alive.map(a => a.plan)), tick, cfg, true);
      bossHp -= dps + status.dot;
      rounds++;
      for (const a of alive) a.hp -= a.hit / 0.925 * status.blunt * (0.85 + Math.random() * 0.15);
      for (let i = alive.length - 1; i >= 0; i--) if (alive[i].hp <= 0) alive.splice(i, 1);
    }
    return { win: bossHp <= 0, rounds };
  }

  /** Seconds of one fight: the game runs a round in ~2.5 s at its fast speed (measured). */
  const SEC_PER_ROUND = 2.5;
  const CAPTURE_SEC = 2.5;

  /** Victory chance, run time and the expected attempts / total time to catch the boss. */
  function legendOdds(zone, tier, team, eng, data, save, runs = 200) {
    const boss = legendBoss(zone, tier, team, eng, data);
    if (!boss || !team.length) return null;
    let wins = 0, roundsSum = 0;
    const prep = legendPrep(team, boss, tier, eng, data);
    for (let i = 0; i < runs; i++) {
      const r = legendFightOnce(team, boss, tier, eng, data, prep);
      if (r.win) { wins++; roundsSum += r.rounds; }
    }
    const winChance = wins / runs;
    const rounds = wins ? roundsSum / wins : 0;

    const cfg = data.cfg;
    const sp = data.species[zone.id];
    const buffEntry = save?.buffs?.capture;
    const buff = buffEntry && buffEntry.until > Date.now()
      ? (cfg.BUFF_BERRIES?.[buffEntry.key]?.mult ?? 1) : 1;
    const rate = sp
      ? (legendSp(sp) ? (cfg.LEGENDARY_CAPTURE_RATE ?? 3) : (sp.captureRate ?? 45) * (cfg.CAPTURE_BONUS ?? .6)) / 255
      : 0;
    const pCatch = Math.min((cfg.CAPTURE_MAX ?? .6) * buff, rate * buff);

    const speed = save?.adv?.speed ?? 1;
    const secPerRound = SEC_PER_ROUND * (4 / Math.max(1, speed));
    const runMs = (rounds * secPerRound + CAPTURE_SEC) * 1000;
    const q = winChance * pCatch;
    const pity = cfg.RAID_PITY ?? 150;
    // expected attempts, capped by the raid pity
    let expected = 0;
    if (q > 0) {
      for (let i = 0; i < pity; i++) expected += Math.pow(1 - q, i);
    } else expected = pity;
    const fails = q > 0 ? Math.pow(1 - q, pity) : 1;
    return {
      winChance, rounds: Math.round(rounds), pCatch, attempts: expected,
      runMs, totalMs: expected * runMs, guaranteed: fails, speed
    };
  }

  /** One legendary fight: the boss hits the whole team every round. */
  function simulateLegend(team, boss, tier, eng, data) {
    const cfg = data.cfg;
    const alive = legendPrep(team, boss, tier, eng, data);
    const tick = boss.hp / bossHurt(tier);
    const st = {};
    let bossHp = boss.hp, rounds = 0, dealt = 0;
    while (bossHp > 0 && alive.length && rounds < 400) {
      let dps = 0;
      for (const a of alive) dps += a.base * a.acc;
      const status = legendStatusRound(st, legendStatusRates(alive.map(a => a.plan)), tick, cfg, false);
      const hit = dps + status.dot;
      bossHp -= hit;
      dealt += hit;
      rounds++;
      for (const a of alive) a.hp -= a.hit * status.blunt;
      for (let i = alive.length - 1; i >= 0; i--) if (alive[i].hp <= 0) alive.splice(i, 1);
    }
    const teamHp = team.reduce((a, c) => a + (c.hpCur != null ? c.hpCur : c.hp), 0);
    const perRound = team.length ? team.reduce((a, c) => a + boss.damageTo(c.proj), 0) / team.length : 0;
    return {
      win: bossHp <= 0,
      roundsKill: bossHp <= 0 ? rounds : Infinity,
      roundsDie: perRound > 0 ? teamHp / perRound : 999,
      hpLeft: Math.max(0, bossHp),
      dealt
    };
  }

  function evaluateLegendTeam(team, zone, tier, eng, data) {
    const boss = legendBoss(zone, tier, team, eng, data);
    if (!boss) return 0;
    const res = simulateLegend(team, boss, tier, eng, data);
    if (state.preset === 'offense') return res.dealt / Math.max(1, boss.hp);
    return fightScore(res, state.preset);
  }

  /** Greedy team builder for one legendary boss: the game's own counterTeam (st). */
  function pickLegendTeam(cands, zone, tier, eng, data, size = 6) {
    const boss = legendBoss(zone, tier, cands.slice(0, 6), eng, data);
    if (!boss) return [];
    const parts = new Map();
    const partOf = c => {
      if (!parts.has(c)) parts.set(c, legendParts(c, boss, tier, eng, data));
      return parts.get(c);
    };
    const pool = cands.slice()
      .sort((a, b) => (partOf(b).value + partOf(b).dot) - (partOf(a).value + partOf(a).dot))
      .slice(0, 80);
    const chosen = [];
    const usedSpecies = new Set();
    const usedUids = new Set();
    const maxLegends = tier ? (data.cfg.ELITE?.LEGENDS ?? 1) : Infinity;
    const isLegend = c => legendSp(c.species);
    while (chosen.length < size) {
      let best = null, bestScore = -Infinity;
      const legends = chosen.filter(isLegend).length;
      for (const cand of pool) {
        if (chosen.includes(cand) || usedUids.has(cand.mon.uid) || usedSpecies.has(cand.species.id)) continue;
        if (legends >= maxLegends && isLegend(cand)) continue;
        const sc = legendTeamScore(chosen.map(partOf).concat([partOf(cand)]), data);
        if (sc > bestScore) { bestScore = sc; best = cand; }
      }
      if (!best) break;
      chosen.push(best);
      usedSpecies.add(best.species.id);
      usedUids.add(best.mon.uid);
    }
    return chosen;
  }

  /** Swap one slot at a time on the greedy team (the chapter search's shape), on the fight score. */
  function refineLegendTeam(team, cands, zone, tier, eng, data, budgetMs = 1500) {
    const boss = legendBoss(zone, tier, team.length ? team : cands.slice(0, 6), eng, data);
    if (!boss || !team.length) return { team, gain: 0 };
    const parts = new Map();
    const partOf = c => {
      if (!parts.has(c)) parts.set(c, legendParts(c, boss, tier, eng, data));
      return parts.get(c);
    };
    const pool = cands.slice()
      .sort((a, b) => (partOf(b).value + partOf(b).dot) - (partOf(a).value + partOf(a).dot))
      .slice(0, 30);
    const maxLegends = tier ? (data.cfg.ELITE?.LEGENDS ?? 1) : Infinity;
    const key = t => t.map(c => c.mon.uid).join('|');
    const legal = t => new Set(t.map(c => c.species.id)).size === t.length
      && (maxLegends === Infinity || t.filter(c => legendSp(c.species)).length <= maxLegends);
    let best = team.slice();
    let bestScore = evaluateLegendTeam(best, zone, tier, eng, data);
    const base = bestScore;
    const seen = new Set([key(best)]);
    const started = Date.now();
    while (Date.now() - started < budgetMs) {
      let improved = false;
      for (let slot = 0; slot < best.length && Date.now() - started < budgetMs; slot++) {
        for (const cand of pool) {
          if (Date.now() - started >= budgetMs) break;
          if (best.some(c => c.mon.uid === cand.mon.uid)) continue;
          const trial = best.slice();
          trial[slot] = cand;
          const k = key(trial);
          if (seen.has(k) || !legal(trial)) continue;
          seen.add(k);
          const sc = evaluateLegendTeam(trial, zone, tier, eng, data);
          if (sc > bestScore + 1e-9) { best = trial; bestScore = sc; improved = true; }
        }
      }
      if (!improved) break;
    }
    return { team: best, gain: base > 0 ? bestScore / base - 1 : 0 };
  }

  /* ------------------------------------------------------------------ *
   * 6d. The elite raid chart: every legend zone as one playable chronology
   *     (row order from the game's own gates, carry picks from the rows already
   *     cleared). Both builders are pure so the selftest can drive them.
   * ------------------------------------------------------------------ */
  const ELITE_ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
  const ZH_REGION = { kanto: '关都', johto: '城都', hoenn: '丰缘', sinnoh: '神奥', unova: '合众' , kalos: '卡洛斯'};
  const capText = s => ZH_REGION[s] || (s ? String(s)[0].toUpperCase() + String(s).slice(1) : '');
  const ZH_CHAPTER = {"Badge Roche":"灰色徽章","Boulder Badge":"灰色徽章","Badge Cascade":"蓝色徽章","Cascade Badge":"蓝色徽章","Badge Foudre":"橙色徽章","Thunder Badge":"橙色徽章","Badge Prisme":"彩虹徽章","Rainbow Badge":"彩虹徽章","Badge Âme":"粉红徽章","Soul Badge":"粉红徽章","Badge Marais":"金色徽章","Marsh Badge":"金色徽章","Badge Volcan":"深红徽章","Volcano Badge":"深红徽章","Badge Terre":"绿色徽章","Earth Badge":"绿色徽章","Route Victoire":"冠军之路","Victory Road":"冠军之路","Conseil 4 : Olga":"四天王：科拿","Elite Four: Lorelei":"四天王：科拿","Conseil 4 : Aldo":"四天王：希巴","Elite Four: Bruno":"四天王：希巴","Conseil 4 : Agatha":"四天王：菊子","Elite Four: Agatha":"四天王：菊子","Conseil 4 : Peter":"四天王：阿渡","Elite Four: Lance":"四天王：阿渡","Maître de la Ligue":"联盟冠军","League Champion":"联盟冠军","Badge Zéphyr":"飞翼徽章","Zephyr Badge":"飞翼徽章","Badge Essaim":"昆虫徽章","Hive Badge":"昆虫徽章","Badge Plaine":"平原徽章","Plain Badge":"平原徽章","Badge Brume":"雾徽章","Fog Badge":"雾徽章","Badge Choc":"冲击徽章","Storm Badge":"冲击徽章","Badge Minéral":"钢铁徽章","Mineral Badge":"钢铁徽章","Lac Colère":"愤怒之湖","Lake of Rage":"愤怒之湖","Badge Glacier":"冰河徽章","Glacier Badge":"冰河徽章","Tour Radio":"广播塔","Radio Tower":"广播塔","Badge Lever":"升龙徽章","Rising Badge":"升龙徽章","Conseil 4 : Clément":"四天王：一树","Elite Four: Will":"四天王：一树","Conseil 4 : Koga":"四天王：阿桔","Elite Four: Koga":"四天王：阿桔","Conseil 4 : Marion":"四天王：梨花","Elite Four: Karen":"四天王：梨花","Mont Argenté":"白银山","Mt. Silver":"白银山","Badge Roche (Hoenn)":"原石徽章","Stone Badge":"原石徽章","Badge Poing":"拳头徽章","Knuckle Badge":"拳头徽章","Badge Dynamo":"发电徽章","Dynamo Badge":"发电徽章","Badge Chaleur":"热量徽章","Heat Badge":"热量徽章","Mont Chimnée":"烟囱山","Mt. Chimney":"烟囱山","Badge Balance":"平衡徽章","Balance Badge":"平衡徽章","Badge Plume":"羽毛徽章","Feather Badge":"羽毛徽章","Mont Mémoria":"送神山","Mt. Pyre":"送神山","Badge Esprit":"心灵徽章","Mind Badge":"心灵徽章","La crise":"危机","The Crisis":"危机","Badge Pluie":"雨滴徽章","Rain Badge":"雨滴徽章","Conseil 4 : Damien":"四天王：花月","Elite Four: Sidney":"四天王：花月","Conseil 4 : Spectra":"四天王：芙蓉","Elite Four: Phoebe":"四天王：芙蓉","Conseil 4 : Glacia":"四天王：波妮","Elite Four: Glacia":"四天王：波妮","Conseil 4 : Aragon":"四天王：源治","Elite Four: Drake":"四天王：源治","Badge Charbon":"煤炭徽章","Coal Badge":"煤炭徽章","Badge Forêt":"森林徽章","Forest Badge":"森林徽章","Badge Fantôme":"遗迹徽章","Relic Badge":"遗迹徽章","Badge Pavé":"铺石徽章","Cobble Badge":"铺石徽章","Badge Palustre":"湿地徽章","Fen Badge":"湿地徽章","Badge Mine":"矿山徽章","Mine Badge":"矿山徽章","Les Lacs":"三座湖","The Lakes":"三座湖","Badge Glaçon":"冰河徽章","Icicle Badge":"冰河徽章","QG Galaxie":"银河队基地","Galactic HQ":"银河队基地","Monde Distorsion":"毁坏的世界","Distortion World":"毁坏的世界","Badge Phare":"灯塔徽章","Beacon Badge":"灯塔徽章","Conseil 4 : Aaron":"四天王：阿柳","Elite Four: Aaron":"四天王：阿柳","Conseil 4 : Terry":"四天王：菊野","Elite Four: Bertha":"四天王：菊野","Conseil 4 : Adrien":"四天王：大叶","Elite Four: Flint":"四天王：大叶","Conseil 4 : Lucio":"四天王：悟松","Elite Four: Lucian":"四天王：悟松","Mont Abrupt":"严酷山","Stark Mountain":"严酷山","Badge Triple":"三元徽章","Trio Badge":"三元徽章","Badge Basique":"基础徽章","Basic Badge":"基础徽章","Badge Élytre":"甲虫徽章","Insect Badge":"甲虫徽章","Château Enfoui":"古代城","Relic Castle":"古代城","Badge Volt":"伏特徽章","Bolt Badge":"伏特徽章","Badge Sismique":"震动徽章","Quake Badge":"震动徽章","Badge Jet":"喷射徽章","Jet Badge":"喷射徽章","Badge Stalactite":"冰柱徽章","Freeze Badge":"冰柱徽章","Tour Dragospire":"龙螺旋之塔","Dragonspiral Tower":"龙螺旋之塔","Badge Mythe":"传说徽章","Legend Badge":"传说徽章","Conseil 4 : Anis":"四天王：婉龙","Elite Four: Shauntal":"四天王：婉龙","Conseil 4 : Pieris":"四天王：越橘","Elite Four: Grimsley":"四天王：越橘","Conseil 4 : Percila":"四天王：嘉德丽雅","Elite Four: Caitlin":"四天王：嘉德丽雅","Conseil 4 : Kunz":"四天王：连武","Elite Four: Marshal":"四天王：连武","Palais de N":"N的城堡","N's Castle":"N的城堡","Ghetis":"魁奇思","Ghetsis":"魁奇思","Grotte Cyclopéenne":"巨人洞窟","Giant Chasm":"巨人洞窟","Badge Coléoptère":"虫虫徽章","Bug Badge":"虫虫徽章","Illumis":"密阿雷市","Lumiose City":"密阿雷市","Palais Chaydeuvre":"巴尔法姆香殿","Parfum Palace":"巴尔法姆香殿","Badge Mur":"岩壁徽章","Cliff Badge":"岩壁徽章","Badge Lutte":"战斗徽章","Rumble Badge":"战斗徽章","Badge Végétal":"植物徽章","Plant Badge":"植物徽章","Badge Tension":"电压徽章","Voltage Badge":"电压徽章","Badge Nymphe":"妖精徽章","Fairy Badge":"妖精徽章","Badge Psychisme":"超能徽章","Psychic Badge":"超能徽章","Team Flare":"闪焰队","Badge Iceberg":"冰山徽章","Iceberg Badge":"冰山徽章","Conseil 4 : Malva":"四天王：帕琦拉","Elite Four: Malva":"四天王：帕琦拉","Conseil 4 : Narcisse":"四天王：志米","Elite Four: Siebold":"四天王：志米","Conseil 4 : Thyméo":"四天王：雁铠","Elite Four: Wikstrom":"四天王：雁铠","Conseil 4 : Dracéna":"四天王：朵拉塞娜","Elite Four: Drasna":"四天王：朵拉塞娜","Après la Ligue":"打败联盟后","After the League":"打败联盟后","Maître Sinnoh":"神奥冠军","Sinnoh Champion":"神奥冠军","Roche":"灰色","Boulder":"灰色","Cascade":"蓝色","Foudre":"橙色","Thunder":"橙色","Prisme":"彩虹","Rainbow":"彩虹","Âme":"粉红","Soul":"粉红","Marais":"金色","Marsh":"金色","Volcan":"深红","Volcano":"深红","Terre":"绿色","Earth":"绿色","Maître":"冠军","Champion":"冠军","Zéphyr":"飞翼","Zephyr":"飞翼","Essaim":"昆虫","Hive":"昆虫","Plaine":"平原","Plain":"平原","Brume":"雾","Fog":"雾","Choc":"冲击","Storm":"冲击","Minéral":"钢铁","Mineral":"钢铁","Glacier":"冰河","Lever":"升龙","Rising":"升龙","Maître Johto":"城都冠军","Johto Champion":"城都冠军","Légende":"传说","Legend":"传说","Roche (Hoenn)":"原石","Stone":"原石","Poing":"拳头","Knuckle":"拳头","Dynamo":"发电","Chaleur":"热量","Heat":"热量","Balance":"平衡","Plume":"羽毛","Feather":"羽毛","Maître Hoenn":"丰缘冠军","Hoenn Champion":"丰缘冠军","Esprit":"心灵","Mind":"心灵","Pluie":"下雨","Rain":"下雨","Charbon":"煤炭","Coal":"煤炭","Forêt":"森林","Forest":"森林","Fantôme":"遗迹","Relic":"遗迹","Pavé":"铺石","Cobble":"铺石","Palustre":"湿地","Fen":"湿地","Mine":"矿山","Glaçon":"冰河","Icicle":"冰河","Phare":"灯塔","Beacon":"灯塔","Triple":"三元","Trio":"三元","Basique":"基础","Basic":"基础","Élytre":"甲虫","Insect":"甲虫","Maître Unys":"合众冠军","Unova Champion":"合众冠军","Volt":"伏特","Bolt":"伏特","Sismique":"震动","Quake":"震动","Jet":"喷射","Stalactite":"冰柱","Freeze":"冰柱","Mythe":"传说","Coléoptère":"虫虫","Bug":"虫虫","Mur":"岩壁","Cliff":"岩壁","Lutte":"战斗","Rumble":"战斗","Végétal":"植物","Plant":"植物","Tension":"电压","Voltage":"电压","Nymphe":"妖精","Fairy":"妖精","Psychisme":"超能","Psychic":"超能","Iceberg":"冰山","Maître Kalos":"卡洛斯冠军","Kalos Champion":"卡洛斯冠军"};
  // 章节名汉化：优先游戏自带简中 UI 包（window.I18N），回退静态表（FR/EN 双键，源自官方语言包）
  const zhChapterName = n => {
    if (!n) return n;
    const live = window.I18N && window.I18N['zh-Hans'];
    return (live && live[n]) || ZH_CHAPTER[n] || ZH_CHAPTER[englishText(n)] || n;
  };
  // 已解析章节数据里的中文章节名（数据未就绪时回退空串）
  const chapLabelAt = i => zhChapterName(state.data?.chapters?.[i]?.name || '');
  // 徽章名：游戏 UI 的键是 'Badge <FR>'（灰色徽章、虫虫徽章）；冠军/传说类徽章没有 Badge 前缀键，退回裸键
  const zhBadgeName = b => {
    if (!b) return b;
    const full = zhChapterName('Badge ' + b);
    if (full !== 'Badge ' + b) return full;
    const bare = zhChapterName(b);
    // 冠军徽章的官方名本身已含地区（卡洛斯冠军），其余裸键补单位：传说 → 传说徽章
    return bare === b ? b : /冠军$/.test(bare) ? bare : bare + '徽章';
  };
  // 地区内章节序号（游戏「神奥 · 第6章」口径）：该地区章节列表中的位置 + 1
  const chapterLocalNo = (data, index) => {
    const reg = (data && data.chapters && data.chapters[index] && data.chapters[index].reg) || 'kanto';
    return chaptersOf(data, reg).indexOf(index) + 1;
  };
  // 仪表盘章节标签：全局章节号后补「(地区·第M章)」，避免把全局序号误读为地区内序号（口径同章节优化器头部）
  const chapterRegionTag = (data, index) => {
    const ch = data && data.chapters && data.chapters[index];
    if (!ch) return '';
    const local = chapterLocalNo(data, index);
    return local > 0 ? '(' + capText(ch.reg || 'kanto') + '·第' + local + '章)' : '';
  };

  /** The dex row of a species or of a form the dex literal leaves out (Kyurem-W, Giratina-O…). */
  function eliteSpecies(data, id) {
    const sp = data.species?.[id];
    if (sp) return sp;
    const f = data.forms?.[id];
    if (!f) return null;
    const base = data.species?.[f.base];
    const stats = f.stats || base?.stats;
    const types = f.types || base?.types;
    return stats && types ? { id, name: f.form, types, stats } : null;
  }

  /** Tier I boss HP, damage knob and the chart's difficulty score for one zone. */
  function eliteChartRow(data, zone) {
    const sp = eliteSpecies(data, zone.id);
    if (!sp?.stats) return null;
    const lv = zone.level || 100;
    // the game's maxHp at level 100, then the team factor, the zone's hp knob and the tier-I elite HP knob
    const hpStat = Math.floor(2 * sp.stats.hp * lv / 100) + lv + 10;
    const scale = Math.min(data.cfg.HP_LEVEL_MAX ?? 2.5, 1 + (data.cfg.HP_LEVEL_SCALE ?? 1.5) * lv / 100);
    const maxHp = Math.floor(hpStat * scale * (data.cfg.HP_BOOST ?? 1.1));
    const team = 1 + (data.cfg.ENEMY_HP_PER_ALLY ?? .7) * ((data.cfg.TEAM_SIZE ?? 6) - 1);
    const bossHp = Math.floor(maxHp * team * (zone.hp ?? data.cfg.LEGEND_ZONE?.HP ?? 3) * (data.cfg.ELITE?.HP?.[1] ?? 1));
    // eliteKnobs: the row's own power/hp knobs; ELITE.POWER[tier] is 1.65 at every tier
    const powK = (zone.power ?? data.cfg.LEGEND_ZONE?.POWER ?? .5) * (data.cfg.ELITE?.POWER?.[1] ?? 1.65);
    return { zone, bossHp, powK, score: bossHp * Math.max(sp.stats.atk, sp.stats.spa) * powK, types: sp.types, spe: sp.stats.spe };
  }

  /** Every elite condition nested in a zone's cond (kind "elite" only: owns and items do not reorder). */
  function eliteDeps(zone, byId, forms) {
    const deps = new Map();
    const add = (id, tier) => {
      if (id == null || !byId.has(id)) return;
      deps.set(id, Math.max(deps.get(id) || 0, tier || 0));
    };
    const walk = c => {
      if (!c) return;
      if (Array.isArray(c)) return c.forEach(walk);
      if (c.kind === 'all' || c.kind === 'any') return (c.list || []).forEach(walk);
      if (c.kind === 'elite') add(c.zone, c.tier || 1);
    };
    walk(zone.cond);
    const base = forms?.[zone.id]?.base;
    if (base != null) add(base, 0);
    return deps;
  }

  /** The gem a zone's elite pays: the boss's first type at rank 3. */
  function eliteGemOf(zone, data) {
    const sp = eliteSpecies(data, zone.id);
    const type = sp?.types?.[0] || 'normal';
    const E = data.cfg.ELITE || {};
    const tiers = E.TIERS || [1, 2, 3, 4, 5];
    const itemAt = t => Object.values(E.ITEMS || {}).some(pair => pair[0] === zone.id && pair[1] === t);
    const count = tiers.filter(t => !itemAt(t) && E.REWARDS?.[t] === 'gem').length;
    return { type, key: type + ':3', count };
  }

  /** A short English reading of the zone's cond, for the row's needs line. */
  function eliteNeeds(zone, data) {
    const name = id => pokeName(data, id);
    const clause = c => {
      if (!c) return '';
      if (Array.isArray(c)) return c.map(clause).filter(Boolean).join(' + ');
      if (c.kind === 'all') return (c.list || []).map(clause).filter(Boolean).join(' + ');
      if (c.kind === 'any') return (c.list || []).map(clause).filter(Boolean).join(' 或 ');
      if (c.kind === 'owns') return (c.ids || []).map(name).join(' + ') + ' 已捕获';
      if (c.kind === 'league') return capText(c.region) + ' 联盟';
      if (c.kind === 'dex') return capText(zone.region) + ' 图鉴';
      if (c.kind === 'item') return displayItem(c.item);
      // a counted gate (Zygarde's cells): the game shows the amount, so the line has to carry it
      if (c.kind === 'items') return (c.need || 1) + ' 枚 ' + displayItem(c.item);
      if (c.kind === 'stat') return '累计' + (c.field === 'ko' ? '击倒 ' + (c.need || 0) + ' 只' : ' ' + (c.field || '指标') + ' ' + (c.need || 0) + ' 次');
      if (c.kind === 'elite') return name(c.zone) + ' 精英 ' + (ELITE_ROMAN[c.tier] || c.tier);
      if (c.kind === 'type') return '图鉴中有' + zhTypes([c.type]) + '属性';
      if (c.kind === 'types') return '图鉴中有' + zhTypes(c.types) + '属性';
      if (c.kind === 'count') return '捕获 ' + c.need + ' 只';
      if (c.kind === 'tally') return c.need + ' ' + (c.field || '胜场');
      return '';
    };
    const text = clause(zone.cond);
    return text ? '需要 ' + text : '仅需基础捕获';
  }

  /** Type effectiveness from the parsed chart (the engine's clamp, without needing the engine). */
  function eliteEff(data, type, types) {
    let m = 1;
    for (const t of types || []) m *= data.chart?.[type]?.[t] ?? 1;
    return Math.max(data.cfg.TYPE_EFF_MIN ?? 0, Math.min(data.cfg.TYPE_EFF_MAX ?? 4, m));
  }

  /** The game's type bubbles label the halves ×½ / ×¼ (its own "Peu efficace ×½" string since v0.6.1);
   *  the script's multiplier text uses the same face instead of 0.5 / 0.25. */
  const effLabel = v => '×' + (v === .5 ? '½' : v === .25 ? '¼' : v);

  /** The best legendary carry among the rows already placed.
   *  T1: a STAB that hits the boss ×2 or more. T2: a plug that resists its STAB.
   *  Otherwise the regular six, with the types that hit ×2. */
  function carryFor(pool, boss, data) {
    const off = p => Math.max(0, ...(p.types || []).map(t => eliteEff(data, t, boss.types)));
    const back = p => Math.max(0, ...(boss.types || []).map(t => eliteEff(data, t, p.types)));
    const t1 = [], t2 = [];
    pool.forEach((p, i) => {
      const o = off(p), b = back(p);
      if (o >= 2) t1.push({ p, i, o, b });
      else if (b <= .5) t2.push({ p, i, o, b });
    });
    const first = list => list.sort((a, b) => a.b - b.b || b.o - a.o || b.p.spe - a.p.spe || a.i - b.i)[0];
    const pick = first(t1) || first(t2);
    if (pick) {
      const hit = (pick.p.types || []).reduce((best, t) => eliteEff(data, t, boss.types) > eliteEff(data, best, boss.types) ? t : best, pick.p.types?.[0]);
      const hits = eliteEff(data, hit, boss.types);
      const backText = pick.b === 0 ? '免疫其伤害' : pick.b < 1 ? '受击 ' + effLabel(pick.b)
        : pick.b === 1 ? '受击 ×1' : '对拼，受击 ' + effLabel(pick.b);
      return t1.length
        ? { kind: 'T1', mon: pick.p.zone.id, from: pick.p.zone.id, hits, back: pick.b, text: `第2回合上 ${pokeName(data, pick.p.zone.id)}：其${zhTypes([hit])}属性打击 ${effLabel(hits)}，${backText}` }
        : { kind: 'T2', mon: pick.p.zone.id, from: pick.p.zone.id, hits, back: pick.b, text: `第2回合上 ${pokeName(data, pick.p.zone.id)}：抗其本系招式，由常规队员输出` };
    }
    const types = Object.keys(data.chart || {})
      .map(t => ({ t, e: eliteEff(data, t, boss.types) }))
      .filter(x => x.e >= 2)
      .sort((a, b) => b.e - a.e)
      .slice(0, 3)
      .map(x => x.t);
    return { kind: 'regular', mon: null, types, text: types.length ? `常规六只：首发 ${zhTypes(types)} 本系` : '常规六只：无属性可打 ×2，堆耐久' };
  }

  /** The 50 legend zones as one order: lowest score first, as far as the gates allow.
   *  Only elite conditions and form bases hold a row back; ownership stays a note. */
  function eliteChronology(data, legends) {
    const zones = legends?.zones || [];
    const byId = new Map(zones.map(z => [z.id, z]));
    const baseOf = id => data.forms?.[id]?.base ?? null;
    const family = new Map();
    for (const z of zones) {
      const b = baseOf(z.id);
      if (b != null) family.set(b, (family.get(b) || []).concat(z));
    }
    const rows = [];
    for (const z of zones) {
      const r = eliteChartRow(data, z);
      if (!r) continue;
      const deps = new Map();
      const addDeps = src => {
        for (const [id, tier] of eliteDeps(src, byId, data.forms)) deps.set(id, Math.max(deps.get(id) || 0, tier));
      };
      addDeps(z);
      const base = baseOf(z.id);
      // the two Kyurem forms share the dna-splicers family: neither opens before both Elite I
      if (base != null) for (const sib of family.get(base) || []) addDeps(sib);
      rows.push({ ...r, deps, needs: eliteNeeds(z, data), gem: eliteGemOf(z, data) });
    }
    const placed = new Set();
    const ordered = [];
    while (ordered.length < rows.length) {
      const ready = rows.filter(r => !placed.has(r.zone.id) && [...r.deps.keys()].every(id => placed.has(id)));
      if (!ready.length) break;
      ready.sort((a, b) => a.score - b.score || a.zone.id - b.zone.id);
      placed.add(ready[0].zone.id);
      ordered.push(ready[0]);
    }
    if (ordered.length < rows.length) {
      const left = rows.filter(r => !placed.has(r.zone.id)).sort((a, b) => a.score - b.score || a.zone.id - b.zone.id);
      log('warn', 'elite chart: dependency cycle, appending by score', { ids: left.map(r => r.zone.id) });
      ordered.push(...left);
    }
    ordered.forEach((r, i) => {
      r.rank = i + 1;
      r.wave = i < 14 ? 1 : i < 30 ? 2 : i < 43 ? 3 : 4;
      r.carry = carryFor(ordered.slice(0, i), r, data);
    });
    return ordered;
  }

  /** The five tier chips of one zone: done, next, or still ahead. */
  // the ✦ fight is one row above rank V: reaching it means every named tier is cleared
  const eliteTierChips = t => t >= 6 ? [1, 2, 3, 4, 5].map(() => 'done') : [1, 2, 3, 4, 5].map(i => i <= t ? 'done' : i === t + 1 ? 'next' : 'todo');
  const eliteProgressOf = (save, id) => +(save?.elite?.[id]?.t || 0);

  /* ------------------------------------------------------------------ *
   * 6e. The game's own Optimize, for the elite zone picker
   *     A direct port of the bundle's Jt -> counterTeam greed: the pool
   *     filter (r), the species dedupe (De), the counterParts value (wt,
   *     Oa, $n, Ea) and the four teamApart passes (Kn). Only the elite
   *     zone context is reproduced; the gold button runs this.
   * ------------------------------------------------------------------ */
  /** The allowed side of the game's can(mon,"zone",zoneId): the zone's region and the mon's must sit on the same side of the link target. */
  function gameCanJoinZone(save, mon, zoneRegion, data) {
    const link = save?.link;
    if (!link) return true;
    const norm = key => {
      const k = key === 'kanto2' ? 'johto' : key;
      return data.regions.some(r => r.key === k) ? k : 'kanto';
    };
    const to = norm(link.to);
    return (norm(zoneRegion) === to) === (norm(mon?.reg) === to);
  }

  /** The game's movePower: SIGNATURE_POWER wins while the picker's mon carries no `.learn` (the game's aa). */
  const gameMovePower = (key, cfg, learn) => cfg.SIGNATURE_POWER?.[key] ?? learn.movePower(key);
  /** The game's moveAcc: the same accuracy curve, on the game's power (the game's Ue). */
  const gameMoveAcc = (key, cfg, learn, data) => {
    const power = gameMovePower(key, cfg, learn);
    if (power <= 0) return data.moves[key]?.acc || 100;
    const [o, r, l] = cfg.ACC_CURVE || [40, 150, 80];
    return 100 - (100 - l) * Math.min(1, Math.max(0, (power - o) / (r - o)));
  };

  /** The game's TASTES.eff curve for one like value (I). */
  function gameTasteEff(T, value) {
    const max = T?.MAX ?? 25;
    const r = Math.min(Math.max(+value || 0, 0), max) / max;
    const lin = T?.LIN ?? .4;
    return (T?.CAP ?? .2) * ((1 - lin) * (1 - (1 - r) ** 2) + lin * r);
  }

  /** The game's TASTES.mult: one stat's multiplier, hp excluded. */
  function gameTasteMult(cfg, taste, stat) {
    const T = cfg?.TASTES;
    if (!T || !taste || !['atk', 'def', 'spa', 'spd', 'spe'].includes(stat)) return 1;
    return 1 + gameTasteEff(T, taste.up?.[stat] || 0) - (stat === taste.h ? (T.DIS0 ?? .2) : 0);
  }

  /** The game's night test: the daytime clock, with a forced-day chapter pinned to day. */
  function gameNight(data, save, at = Date.now()) {
    return daytimeIndex(data, save, at) === 2;
  }

  /** The weather the game's mn reads for one story node: pinned weather, none indoors, else the chapter/step table. */
  function gameStepWeather(data, save, node, at = Date.now()) {
    if (!node) return null;
    if (node.weather !== undefined) return node.weather;
    if (node.indoor) return null;
    const ch = node.ch ?? save?.adv?.chapter;
    if (node.name !== 'Parc de la pension') {
      const fixed = data.chapters?.[ch]?.weather;
      if (fixed) {
        const slot = Math.floor(at / (data.cfg.WEATHER?.SLOT_MS ?? 3600000));
        return Array.isArray(fixed) ? fixed[slot % fixed.length] : fixed;
      }
    }
    return weatherAt(data, save, { ch, step: node }, at);
  }

  /** The weather the game's mn reads at the current adventure node (none when the picker has no active node). */
  function gameNodeWeather(data, save, at = Date.now()) {
    const adv = save?.adv;
    return gameStepWeather(data, save, adv?.nodes?.[adv.node], at);
  }

  /** The game's Ea with one fixed move, before the 0.925 roll (the engine's moveDamage keeps it). */
  function gameEaFixed(att, def, key, eng, data, learn) {
    const mv = data.moves[key];
    if (!mv) return 0;
    const power = gameMovePower(key, data.cfg, learn);
    if (power <= 0) return 0;
    return eng.moveDamage(att, def, { type: mv.type, cat: mv.cat, power, acc: gameMoveAcc(key, data.cfg, learn, data) }) / 0.925;
  }

  /** The game's mn per-move multiplier: the node's weather damage table times the night bonus (Be). */
  function gameMnFactor(type, conds, cfg) {
    const w = conds?.weather;
    const base = conds?.weatherDamage?.[type]
      ?? (w != null ? cfg?.WEATHER?.TYPES?.[w]?.damage?.[type] : null)
      ?? 1;
    return base * (conds?.night ? (cfg?.NIGHT_DAMAGE?.[type] ?? 1) : 1);
  }

  /** The game's mn: the best damaging move with the weather/night factor (its own argmax, not Ea's). */
  function gameMnMove(att, def, eng, data, learn, conds) {
    let best = null;
    for (const [lv, key] of learn.learnAll[att.id] || []) {
      if (lv > att.level) continue;
      if (data.cfg.MOVE_BLACKLIST.includes(key)) continue;
      if (gameMovePower(key, data.cfg, learn) <= 0) continue;
      const mv = data.moves[key];
      const value = gameEaFixed(att, def, key, eng, data, learn) * gameMnFactor(mv.type, conds, data.cfg);
      if (!best || value > best.value) best = { key, value, acc: gameMoveAcc(key, data.cfg, learn, data) };
    }
    return best;
  }

  /** The game's Ea: the max damage per attack, no weather factor; Ditto copies the foe's species (Zs = 132). */
  function gameEa(att, def, eng, data, learn) {
    const a = att.id === 132 && def.id !== 132 ? { ...att, id: def.id } : att;
    let best = 0;
    for (const [lv, key] of learn.learnAll[a.id] || []) {
      if (lv > a.level) continue;
      if (data.cfg.MOVE_BLACKLIST.includes(key)) continue;
      if (gameMovePower(key, data.cfg, learn) <= 0) continue;
      const value = gameEaFixed(a, def, key, eng, data, learn);
      if (value > best) best = value;
    }
    return best;
  }

  /** The game's Gs: the zone's counter move, else the boss's weakest off-type attack that is not its best one. */
  function gameCounterKey(boss, target, configured, eng, data, learn, conds) {
    if (configured && data.moves[configured]) return configured;
    const best = gameMnMove(boss, target, eng, data, learn, conds);
    const targetTypes = data.species[target.id]?.types || [];
    const bossTypes = data.species[boss.id]?.types || [];
    const list = (learn.learnAll[boss.id] || [])
      .filter(([lv, key]) => lv <= boss.level && !data.cfg.MOVE_BLACKLIST.includes(key) && data.moves[key]
        && gameMovePower(key, data.cfg, learn) > 0 && key !== best?.key
        && effRaw(data.moves[key].type, targetTypes) !== 0)
      .map(([, key]) => key);
    const offType = list.filter(key => !bossTypes.includes(data.moves[key].type));
    const pick = (offType.length ? offType : list).slice()
      .sort((a, b) => gameMovePower(a, data.cfg, learn) - gameMovePower(b, data.cfg, learn))[0];
    return pick || best?.key || null;
  }

  /** The game's Oa: the boss's expected riposte per round against one mon. */
  function gameRiposte(boss, target, zone, eng, data, learn, conds) {
    const cfg = data.cfg, lz = cfg.LEGEND_ZONE || {}, team = cfg.TEAM_SIZE ?? 6;
    const counter = gameCounterKey(boss, target, zone.counter, eng, data, learn, conds);
    const best = gameMnMove(boss, target, eng, data, learn, conds);
    const burst = zone.burst || best?.key || null;
    return gameEa(boss, target, eng, data, learn) / team
      + (lz.COUNTER ?? .3) * (counter ? gameEaFixed(boss, target, counter, eng, data, learn) : 0)
      + team / (lz.RAGE ?? 8) * (lz.BURST ?? 1) * (burst ? gameEaFixed(boss, target, burst, eng, data, learn) : 0);
  }

  /** The game's bs: the last status move the mon can land on the boss, with its landing chance. */
  function gameStatusMove(att, boss, data, learn) {
    let found = null;
    const bossTypes = data.species[boss.id]?.types || [];
    for (const [lv, key] of learn.learnAll[att.id] || []) {
      if (lv > att.level) continue;
      if (gameMovePower(key, data.cfg, learn) > 0) continue;
      const info = data.statusMoves?.[key], mv = data.moves[key];
      if (!info || !mv || !canStatus(boss, info[0])) continue;
      if (effRaw(mv.type, bossTypes) === 0) continue;
      found = { key, status: info[0], chance: Math.min(mv.acc || info[1], gameStatusCap(key, data)) };
    }
    return found;
  }

  /** The game's capOf: signature 75, damaging 30, pure status 75. */
  const gameStatusCap = (key, data) => ['spore', 'sacred-fire', 'nuzzle', 'zap-cannon', 'inferno', 'dynamic-punch'].includes(key)
    ? 75 : (data.moves[key]?.power ? 30 : 75);

  /** The game's $n: the DoT and paralysis credit one mon brings, scaled by the boss's rounds survived. */
  function gameStatusParts(att, boss, eng, data, learn, conds) {
    const cfg = data.cfg;
    if (!cfg.BOSS_STATUS) return { dot: 0, para: 0 };
    if (!canStatus(boss.mon, 'poison') && !canStatus(boss.mon, 'burn')) return { dot: 0, para: 0 };
    const tier = boss.tier;
    const resist = tier ? (cfg.ELITE?.RESIST?.[tier] ?? 1) : 1;
    const ra = { poison: 0, burn: 0, paralysis: 0 };
    const sm = gameStatusMove(att, boss.mon, data, learn);
    const chance = sm ? (cfg.STATUS_MOVE_CHANCE ?? .3) : 0;
    if (sm && sm.status in ra) ra[sm.status] += chance * sm.chance / 100;
    const atk = gameMnMove(att, boss.mon, eng, data, learn, conds);
    const info = atk ? data.statusMoves?.[atk.key] : null;
    if (info && info[0] in ra && canStatus(boss.mon, info[0]))
      ra[info[0]] += (1 - chance) * (atk.acc / 100) * Math.min(info[1], gameStatusCap(atk.key, data)) / 100;
    const sr = cfg.STATUS_RESIST || { STEP: .6, FLOOR: .25, EDGE_LANDS: 6 };
    const edges = sr.EDGE_LANDS ?? 6;
    let landSum = 0;
    for (let k = 0; k < edges; k++) landSum += Math.max(sr.FLOOR ?? .25, Math.pow(sr.STEP ?? .6, k));
    const paraLand = landSum / Math.max(1, edges);
    const fade = cfg.BOSS_STATUS.FADE?.paralysis;
    const paraTurns = fade?.length
      ? Array.from({ length: edges }, (_, k) => fade[Math.min(k + 1, fade.length) - 1]).reduce((a, b) => a + b, 0) / edges
      : (cfg.STATUS_FX?.PARA_TURNS ?? 3);
    const tick = boss.hp / boss.hurt;
    const share = (p, turns, land) => {
      const on = p * land;
      return turns ? turns * on / (turns * on + 1) : Math.min(1, on / (cfg.STATUS_SURE ?? .15));
    };
    return {
      dot: tick * share(ra.poison + ra.burn, cfg.BOSS_STATUS.DOT_TURNS ?? 4, resist),
      para: tick * share(ra.paralysis, paraTurns, resist * paraLand),
    };
  }

  /** One pool mon's counterParts against the boss (the game's wt). */
  function gamePart(cand, boss, eng, data, learn, conds) {
    const ea = gameEa(cand.proj, boss.mon, eng, data, learn);
    const na = cand.hp / Math.max(1, gameRiposte(boss.mon, cand.proj, boss.zone, eng, data, learn, conds));
    const st = gameStatusParts(cand.proj, boss, eng, data, learn, conds);
    return {
      uid: cand.mon.uid, id: cand.species.id,
      legend: legendSp(cand.species),
      value: ea * na, dot: st.dot * na, para: st.para * na, cand,
    };
  }

  /** The game's Ye: Σ value + the sorted dots × STATUS_TEAM, minus the para cost. */
  function gameTeamScore(parts, cfg) {
    const coef = cfg.STATUS_TEAM || [1, .5];
    const dot = parts.map(p => p.dot).sort((a, b) => b - a)
      .reduce((sum, d, i) => sum + d * (coef[i] ?? 0), 0);
    const para = parts.reduce((sum, p) => sum + p.para, 0);
    return parts.reduce((sum, p) => sum + p.value, 0) + dot - (dot > 0 ? (cfg.STATUS_PARA_COST ?? 1) * para : 0);
  }

  /** The game's wn: greedy argmax over the parts, legendaries capped once the picks reach the cap. */
  function gameCounterTeam(parts, size, legendCap, cfg) {
    const chosen = [], pool = parts.slice();
    while (chosen.length < size && pool.length) {
      let idx = -1, best = -Infinity;
      const legendsFull = chosen.filter(p => p.legend).length >= legendCap;
      pool.forEach((p, i) => {
        if (legendsFull && p.legend) return;
        const score = gameTeamScore([...chosen, p], cfg);
        if (score > best) { best = score; idx = i; }
      });
      if (idx < 0) break;
      chosen.push(pool.splice(idx, 1)[0]);
    }
    return chosen;
  }

  /** The game's Kn: the configured species pairs that may not share a team. */
  const gameTeamApart = (cfg, a, b) => !!a && !!b && (cfg.TEAM_APART || []).some(([head, list]) =>
    a.id === head && list.includes(b.id) || b.id === head && list.includes(a.id));

  /** The game's Jt loop: four greedy passes, each dropping the first conflicting mon of the returned team. */
  function gameTeamApartLoop(parts, size, legendCap, cfg) {
    let pool = parts.slice();
    for (let pass = 0; pass < 4; pass++) {
      const picked = gameCounterTeam(pool, size, legendCap, cfg);
      const at = picked.findIndex((p, i) => picked.slice(0, i).some(q => gameTeamApart(cfg, p, q)));
      if (at < 0) return picked;
      const drop = picked[at].uid;
      pool = pool.filter(p => p.uid !== drop);
    }
    return [];
  }

  /** The game's elite zone ctx boss: raw stats at MAX_LEVEL, the elite rank multiplier, the ELITE.HP knob. */
  function gameLegendBoss(zone, tier, eng, data) {
    const cfg = data.cfg, sp = data.species[zone.id];
    if (!sp) return null;
    const rank = Math.min(cfg.UNDERGROUND?.RANK_MAX ?? 5, Math.max(0, Math.floor(+tier || 0)));
    const mon = { id: zone.id, level: cfg.MAX_LEVEL, types: sp.types, foe: true, statMult: Math.pow(cfg.RANK_STAT ?? 1, rank) };
    const hpKnob = (zone.hp ?? cfg.LEGEND_ZONE?.HP ?? 3) * (tier ? (cfg.ELITE?.HP?.[tier] ?? 1) : 1);
    const hp = Math.floor(eng.maxHp(mon) * (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * ((cfg.TEAM_SIZE ?? 6) - 1)) * hpKnob);
    const hurt = tier ? (cfg.ELITE?.HURT?.[tier] ?? cfg.BOSS_STATUS?.HURT ?? 60) : (cfg.BOSS_STATUS?.HURT ?? 60);
    return { mon, hp, hurt, zone, tier };
  }

  /** The game's pool: all mons in r.mons (stash included), the zone rule, no sort, one per species family. */
  function gameLegendPool(save, data, eng, zone) {
    const cfg = data.cfg, pool = [], seen = new Set();
    const away = awayUids(save);
    // the game's allMons is r.mons and keeps the link stash team, which the picker grid also shows
    for (const uid of save.link?.stash?.team || []) away.delete(uid);
    const singles = data.formSingles || {}, singleBases = singles.bases || {}, singleOf = singles.of || {};
    // the game's Gn: a single:!0 family collapses to its base id, everything else keeps "sp:"+id
    const speciesKey = id => {
      const base = singleOf[id] ?? id;
      return singleBases[base] ? base : 'sp:' + id;
    };
    for (const m of save.mons || []) {
      if (away.has(m.uid)) continue;
      const sp = data.species[m.id];
      if (!sp) continue;
      if (!gameCanJoinZone(save, m, zone.region, data)) continue;
      const key = speciesKey(sp.id);
      if (seen.has(key)) continue;
      seen.add(key);
      const rank = Math.min(cfg.UNDERGROUND?.RANK_MAX ?? 5, Math.max(0, Math.floor(+m.rank || 0)));
      const mult = (typeof m.statMult === 'number' ? m.statMult : 1) * Math.pow(cfg.RANK_STAT ?? 1, rank);
      const proj = {
        id: sp.id, shiny: m.shiny, status: null, types: sp.types, level: Math.min(+m.level || 1, cfg.MAX_LEVEL),
        statMult: {
          hp: mult,
          atk: mult * gameTasteMult(cfg, m.taste, 'atk'), def: mult * gameTasteMult(cfg, m.taste, 'def'),
          spa: mult * gameTasteMult(cfg, m.taste, 'spa'), spd: mult * gameTasteMult(cfg, m.taste, 'spd'),
          spe: mult * gameTasteMult(cfg, m.taste, 'spe'),
        },
        hpMult: m.hpMult,
      };
      pool.push({
        mon: m, base: { id: sp.id, shiny: m.shiny, status: m.status, types: sp.types },
        proj, species: sp, hp: eng.maxHp(proj),
      });
    }
    return pool;
  }

  /** The game's default Optimize for an elite zone picker: the team in the game's pick order, [] when it gives up. */
  function gameLegendTeam(ctx, save) {
    const data = state.data, eng = state.engine, learn = state.learnAll;
    if (!data || !eng || !learn || !ctx?.zone || !(ctx.tier > 0)) return [];
    const boss = gameLegendBoss(ctx.zone, ctx.tier, eng, data);
    if (!boss) return [];
    const pool = gameLegendPool(save, data, eng, ctx.zone);
    if (!pool.length) return [];
    const at = Date.now();
    const conds = {
      night: gameNight(data, save, at),
      weather: gameNodeWeather(data, save, at),
      weatherDamage: save?.adv?.nodes?.[save.adv.node]?.weatherDamage || null,
    };
    const cache = new Map();
    const partOf = c => {
      if (!cache.has(c)) cache.set(c, gamePart(c, boss, eng, data, learn, conds));
      return cache.get(c);
    };
    const picked = gameTeamApartLoop(pool.map(partOf), data.cfg.TEAM_SIZE ?? 6, data.cfg.ELITE?.LEGENDS ?? 1, data.cfg);
    return picked.map(p => p.cand);
  }

  /* ------------------------------------------------------------------ *
   * 7. Roamer hunt: restart the roaming legendary's chapter until caught
   * ------------------------------------------------------------------ */
  const HUNT_GRACE_MS = 4000;
  /** Chapters whose loop switch this script turned on (in-memory; the save itself holds the loop). */
  const HUNT_LOOPS = new Set();

  /** The key the game files a chapter's loop under: a league is one loop ("L", or "L:<region>"), any other chapter its index. */
  function loopKeyOf(ch) {
    const c = state.data?.chapters?.[ch];
    return c?.league ? (c.reg && c.reg !== 'kanto' ? 'L:' + c.reg : 'L') : ch;
  }
  /** Is this chapter's loop on in the save (a league's loop is under "L", not under its chapter index)? */
  const hasLoop = (save, ch) => !!save?.adv?.loops?.includes(loopKeyOf(ch));
  /** The map lists a league as one row, data-ch="L"; every other chapter is its own row. */
  const chapterRowKey = ch => (state.data?.chapters?.[ch]?.league ? 'L' : String(ch));
  /** The run is on this chapter (any league member counts for the league). */
  function onChapter(save, ch) {
    const cur = save?.adv?.chapter;
    if (cur == null) return false;
    if (cur === ch) return true;
    return !!state.data?.chapters?.[ch]?.league && leagueChapters(state.data, ch).includes(cur);
  }
  const HUNT_RESTART_WINDOW_MS = 12000;      // 10-14 s window, drawn once per restart
  const HUNT_RESTARTS_PER_HOUR = 120;
  const HUNT_REST_MS = 10 * 60 * 1000;

  /**
   * Server-polite restart pacing: one restart per 10-14 s and at most 120 per rolling hour.
   * `canRestart` consumes a slot when it answers yes, so two immediate checks answer yes then no.
   * `nextAllowedAt` is drawn once per restart; the 700 ms poll cannot re-roll it.
   * `restUntil` pauses only the restart acts; the poll and the UI keep running.
   */
  const huntPacing = {
    lastRestartAt: 0,
    nextAllowedAt: 0,
    restarts: [],
    restUntil: 0,
    canRestart(now = Date.now()) {
      if (this.restUntil) {
        if (now < this.restUntil) return { ok: false, why: 'rest', until: this.restUntil };
        // the 10-minute block is over: the rolling window drains on its own and the cap
        // re-arms in 10-minute blocks until the count genuinely drops below 120
        this.restUntil = 0;
      }
      this.restarts = this.restarts.filter(t => now - t < 3600000);
      if (this.restarts.length >= HUNT_RESTARTS_PER_HOUR) {
        this.restUntil = now + HUNT_REST_MS;
        return { ok: false, why: 'rest', until: this.restUntil };
      }
      if (now < this.nextAllowedAt) return { ok: false, why: 'gap', waitMs: Math.ceil(this.nextAllowedAt - now) };
      const gap = HUNT_RESTART_WINDOW_MS + (Math.random() * 4000 - 2000);
      this.lastRestartAt = now;
      this.nextAllowedAt = now + gap;
      this.restarts.push(now);
      return { ok: true, gap };
    },
    state(now = Date.now()) {
      this.restarts = this.restarts.filter(t => now - t < 3600000);
      return {
        lastRestartAt: this.lastRestartAt,
        nextAllowedAt: this.nextAllowedAt,
        restartsLastHour: this.restarts.length,
        resting: this.restUntil > now,
        restUntil: this.restUntil > now ? this.restUntil : 0,
      };
    },
  };

  /** Pure placement re-check: gone | stop-timer | retarget | ok. Used at every restart and stale pass. */
  function huntPlacement(save, hunt, now = Date.now()) {
    const at = save?.roam?.at?.[hunt?.id];
    if (!at) return { act: 'stop-gone' };
    if (+at.until <= now) return { act: 'stop-timer' };
    if (+at.ch !== hunt.ch) return { act: 'retarget', ch: +at.ch };
    return { act: 'ok', ch: +at.ch };
  }

  /**
   * Pure hunt state machine. `hunt` is {id, ch, sawFight, graceAt, lastRuns, lastNode}; never mutated here.
   * Acts: stop-caught | stop-gone | stop-timer | stop-event | retarget | restart | fight | resolve | wait
   */
  function huntDecision(save, hunt, now = Date.now()) {
    const adv = save?.adv;
    if (!adv || !hunt || hunt.id == null) return { act: 'wait', why: 'no save' };
    const roam = save.roam || {};
    const caught = Array.isArray(roam.caught) ? roam.caught : [];
    if (caught.includes(hunt.id) || caught.includes(+hunt.id)) return { act: 'stop-caught' };
    if (adv.event || adv.zone || adv.league || adv.tower) return { act: 'stop-event', why: 'event / zone / league / tower active' };
    const battleRoam = adv.battle?.roam;
    if (battleRoam != null && +battleRoam === +hunt.id) return { act: 'fight' };
    // the one capture roll is written a moment after the battle flag clears
    if (hunt.sawFight) {
      if (!hunt.graceAt || now - hunt.graceAt < HUNT_GRACE_MS) return { act: 'wait', why: 'grace' };
      return { act: 'resolve' };
    }
    if (adv.chapter !== hunt.ch) {
      const p = huntPlacement(save, hunt, now);
      return p.act === 'ok' ? { act: 'restart', ch: hunt.ch } : p;
    }
    // A same-chapter rebuild (the game's loop restarts the pass, or a wipe) re-rolls the
    // roamer mark without checking the placement: re-check it on the first poll that sees it.
    if (!hunt.sawFight && ((adv.runs ?? 0) > (hunt.lastRuns ?? 0) || (adv.node ?? 0) < (hunt.lastNode ?? 0))) {
      const p = huntPlacement(save, hunt, now);
      return p.act === 'ok' ? { act: 'wait', why: 'stale-pass' } : p;
    }
    return { act: 'wait' };
  }

  /** The roamers currently out (`save.roam.at`); hunting-expired placements last. */
  function roamList(save, now = Date.now()) {
    const at = save?.roam?.at || {};
    return Object.entries(at)
      .map(([id, r]) => ({ id: +id, ch: +r.ch, until: +r.until }))
      .filter(r => Number.isFinite(r.id) && Number.isFinite(r.ch) && Number.isFinite(r.until))
      .sort((a, b) => (a.until > now ? 0 : 1) - (b.until > now ? 0 : 1) || a.id - b.id);
  }

  const mmss = ms => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  /** Open the game's Progress (map) screen; never mid-battle, never while an optimizer drives the UI. */
  async function gotoMapScreen(tries = 30, alive = null) {
    const ready = () => !!document.querySelector('#screen-map.active') && !!document.querySelector('#screen-map .map-body');
    const dead = () => !!alive && !alive();
    log('debug', 'hunt: opening the map screen');
    for (let i = 0; i < tries; i++) {
      if (dead()) return false;
      if (ready()) { state.waiting = null; return true; }
      if (state.busy) { await sleep(500); continue; }
      const cont = findContinueBtn();
      if (cont) {
        if (dead()) return false;
        cont.click();
        await sleep(500);
        continue;
      }
      const save = readSave();
      if (save?.adv?.battle) { state.waiting = '捕捉：等待当前战斗结束…'; await sleep(1000); continue; }
      const btn = document.querySelector('.side-nav [data-screen="map"], #side [data-screen="map"]') || document.querySelector('#chapter-btn');
      if (btn) {
        if (dead()) return false;
        btn.click();
        await sleep(500);
      } else await sleep(300);
    }
    if (dead()) return false;
    state.waiting = null;
    const ok = ready();
    log(ok ? 'debug' : 'warn', 'hunt: map screen ' + (ok ? 'open' : 'not reachable'));
    return ok;
  }

  /** The map shows one region at a time: switch to the chapter's region so its row exists. */
  async function openChapterRow(ch, alive = null) {
    const rowAt = () => document.querySelector(`.mp-row[data-ch="${chapterRowKey(ch)}"]`);
    const dead = () => !!alive && !alive();
    let row = null;
    for (let i = 0; i < 8 && !row; i++) {
      if (dead()) return null;
      row = rowAt();
      if (!row) await sleep(300);
    }
    if (row) return row;
    const reg = state.data ? (state.data.chapters?.[ch]?.reg || 'kanto') : null;
    // only used before state.data is parsed; add each new region key as the game opens it
    for (const key of reg ? [reg] : ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos']) {
      if (dead()) return null;
      const rg = document.querySelector(`.rg.open[data-rg="${key}"]`);
      if (!rg) continue;
      log('debug', 'hunt: opening region on the map', { region: key });
      if (dead()) return null;
      rg.click();
      await sleep(500);
      if (dead()) return null;
      row = rowAt();
      if (row) return row;
    }
    return null;
  }

  /** Turn on the chapter's own loop switch; report only what the save confirms. */
  async function ensureChapterLoop(ch, row, alive = null) {
    const dead = () => !!alive && !alive();
    if (dead()) return { loopSet: null, loopWas: false, clicked: false, aborted: true };
    const save = readSave();
    if (!save?.adv) return { loopSet: null, loopWas: false, clicked: false };
    if (hasLoop(save, ch)) return { loopSet: null, loopWas: true, clicked: false };
    const sw = row?.querySelector('.pg-loop[data-loop]');
    if (!sw) { log('warn', 'hunt: no loop switch on the chapter row', { ch }); return { loopSet: null, loopWas: false, clicked: false }; }
    if (dead()) return { loopSet: null, loopWas: false, clicked: false, aborted: true };
    sw.click();
    // the click is the toggle the game will save; keep the ownership even if we are stopped now
    HUNT_LOOPS.add(ch);
    await sleep(500);
    if (dead()) return { loopSet: null, loopWas: false, clicked: true, aborted: true };
    const after = readSave();
    if (hasLoop(after, ch)) {
      log('info', 'hunt: chapter loop on', { ch });
      return { loopSet: ch, loopWas: false, clicked: true };
    }
    HUNT_LOOPS.delete(ch);
    log('warn', 'hunt: the chapter loop did not turn on', { ch });
    return { loopSet: null, loopWas: false, clicked: true };
  }

  /**
   * Open chapter `ch` on the map screen and rebuild it from node 0.
   * `guards(save, ch)` re-checks the caller's own preconditions just before the
   * click (the hunt re-checks the roamer placement here). `alive()` is the
   * generation check: a stale chain never clicks or writes state.
   */
  async function restartChapterViaMap(ch, id, alive = null, guards = null) {
    const dead = () => !!alive && !alive();
    let loop = { loopSet: null, loopWas: false };
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    if (!await gotoMapScreen(30, alive)) return { ok: false, why: dead() ? 'aborted' : 'map', ...loop };
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    let row = await openChapterRow(ch, alive);
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    if (!row) { log('warn', 'hunt: chapter row not on the map', { ch }); return { ok: false, why: 'row', ...loop }; }
    const ensured = await ensureChapterLoop(ch, row, alive);
    loop = { loopSet: ensured.loopSet, loopWas: ensured.loopWas };
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    // toggling the switch re-renders the map body, so every previously queried row is stale
    if (ensured.clicked) row = await openChapterRow(ch, alive);
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    if (!row) { log('warn', 'hunt: chapter row lost after the loop toggle', { ch }); return { ok: false, why: 'row', ...loop }; }
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    row.click();
    let btn = null;
    for (let i = 0; i < 12 && !btn; i++) {
      if (dead()) return { ok: false, why: 'aborted', ...loop };
      // a league's buttons sit under its first member (restart) and "L" (go), not under the chapter index
      const lg = state.data?.chapters?.[ch]?.league;
      const first = lg ? leagueChapters(state.data, ch)[0] : ch;
      btn = document.querySelector(`.mp-restart[data-restart="${first}"]`)
        || document.querySelector(`.mp-go[data-go="${lg ? 'L' : ch}"]:not([disabled])`);
      if (!btn) await sleep(400);
    }
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    if (!btn) { log('warn', 'hunt: no restart button for the chapter', { ch }); return { ok: false, why: 'button', ...loop }; }
    const save = readSave();
    const guard = guards ? guards(save, ch) : null;
    if (guard) return { ok: false, ...guard, ...loop };
    if (!save?.adv) return { ok: false, why: 'map', ...loop };
    if (save.adv.event || save.adv.zone || save.adv.league || save.adv.tower) return { ok: false, why: 'event', ...loop };
    if (save.adv.battle) return { ok: false, why: 'battle', ...loop };
    if (dead()) return { ok: false, why: 'aborted', ...loop };
    log('info', 'hunt: restarting chapter', { ch, id, button: btn.classList.contains('mp-restart') ? 'restart' : 'go' });
    btn.click();
    for (let i = 0; i < 12; i++) {
      await sleep(500);
      if (dead()) return { ok: false, why: 'aborted', ...loop };
      const s = readSave();
      if (onChapter(s, ch) && s.adv.node === 0) {
        state.waiting = null;
        return { ok: true, ch, runs: s.adv.runs ?? 0, ...loop };
      }
    }
    log('warn', 'hunt: the chapter did not restart', { ch });
    return { ok: false, why: 'verify', ...loop };
  }

  /** Turn a script-set chapter loop off; false when it stays on (or the chain is stale). */
  async function dropChapterLoop(ch, alive = null) {
    const dead = () => !!alive && !alive();
    if (ch == null) return false;
    const save = readSave();
    if (!save?.adv) return false;
    if (!hasLoop(save, ch)) {
      HUNT_LOOPS.delete(ch);
      return true;
    }
    for (let i = 0; i < 3; i++) {
      if (dead()) return false;
      if (!await gotoMapScreen(30, alive)) {
        if (!dead()) log('warn', 'hunt: map screen unavailable for loop cleanup', { ch });
        return false;
      }
      if (dead()) return false;
      const row = await openChapterRow(ch, alive);
      if (dead()) return false;
      if (!row) { log('warn', 'hunt: chapter row unavailable for loop cleanup', { ch }); return false; }
      const sw = row.querySelector('.pg-loop[data-loop]');
      if (!sw) break;
      const before = readSave();
      if (!before?.adv) return false;
      if (!hasLoop(before, ch)) {
        HUNT_LOOPS.delete(ch);
        return true;
      }
      if (dead()) return false;
      sw.click();
      await sleep(500);
      if (dead()) return false;
      const after = readSave();
      if (!hasLoop(after, ch)) {
        HUNT_LOOPS.delete(ch);
        log('info', 'hunt: chapter loop off', { ch });
        return true;
      }
    }
    log('warn', 'hunt: could not turn the hunt loop off', { ch });
    return false;
  }

  /** Sequential, generation-guarded cleanup; resolves to the first chapter it could not turn off. */
  async function drainChapterLoops(loops, alive = null) {
    let stuck = null;
    for (const ch of loops) {
      if (alive && !alive()) return null;
      if (!await dropChapterLoop(ch, alive)) {
        if (alive && !alive()) return null;
        stuck = stuck == null ? ch : stuck;
      }
    }
    return stuck;
  }

  /** What the three runners below share: the loops this script switched on (HUNT_LOOPS) and the
   *  generation guard around the UI work they chain. The game owns the loop flag in the save, so
   *  every runner only ever claims, drains and reports; nothing here is persisted. */
  class LoopRunner {
    /** Forget the loops the game already dropped, and inherit ours when our chapter still has one. */
    claimLoops(own, save) {
      if (!save?.adv) return;
      for (const old of [...HUNT_LOOPS]) {
        if (old !== own && !hasLoop(save, old)) HUNT_LOOPS.delete(old);
      }
      // a loop this script set on this chapter survives the run that set it
      if (hasLoop(save, own) && HUNT_LOOPS.has(own)) this.loopOn = own;
    }
    /** The loops this script switched on, except the chapter the run about to start owns. */
    otherLoops(own) { return [...HUNT_LOOPS].filter(old => old !== own); }
    /** Everything this run is responsible for: the shared set plus the loop it left switched on. */
    ownedLoops() {
      const owned = new Set(HUNT_LOOPS);
      if (this.loopOn != null) owned.add(this.loopOn);
      return owned;
    }
    /** Sequential, generation-guarded cleanup; resolves to the first chapter it could not turn off. */
    async drainOwned(loops, gen) {
      return drainChapterLoops(loops, () => gen === this.gen);
    }
    warnLoopStuck(gen) {
      if (gen !== this.gen) return;
      this.last = '循环仍开启 — 请在地图上关闭';
      refreshUi();
    }
    /** One chain of map work started while `working` is set, cleared only by its own generation. */
    runGuarded(gen, work) {
      return work().finally(() => { if (gen === this.gen) this.working = false; });
    }
  }

  /** 700 ms poll: decide, then drive the map screen. One hunt at a time, never persisted. */
  class RoamerHunt extends LoopRunner {
    constructor() {
      super();
      this.id = null;
      this.ch = null;
      this.running = false;
      this.attempts = 0;
      this.sawFight = false;
      this.graceAt = 0;
      this.loopOn = null;
      this.lastRuns = 0;
      this.lastNode = 0;
      this.gen = 0;
      this.status = 'idle';
      this.last = '';
      this.working = false;
      this.timer = null;
    }
    start(id, ch) {
      if (this.running) return;
      const gen = ++this.gen;
      Object.assign(this, {
        id: +id, ch: +ch, running: true, attempts: 0, sawFight: false, graceAt: 0,
        loopOn: null, lastRuns: 0, lastNode: 0,
        status: 'restarting', last: '启动中', working: true
      });
      const own = this.ch;
      this.claimLoops(own, readSave());
      log('info', 'hunt: started', { id: this.id, ch: this.ch });
      refreshUi();
      this.timer = setInterval(() => { this.poll().catch(e => logError('hunt: poll', e)); }, 700);
      // leftover loops from a previous hunt are drained before this hunt drives the map
      this.runGuarded(gen, () => this.drainOwned(this.otherLoops(own), gen)
        .then(stuck => this.restart(this.ch, true, gen).then(() => { if (stuck != null) this.warnLoopStuck(gen); }))
        .catch(e => logError('hunt: start', e)));
    }
    stop(why = 'stopped', status = 'stopped') {
      if (!this.running) return;
      const gen = ++this.gen;
      this.running = false;
      this.working = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.status = status;
      this.last = why;
      const owned = this.ownedLoops();
      this.loopOn = null;
      log('info', 'hunt: stopped', { why, id: this.id, attempts: this.attempts });
      refreshUi();
      if (owned.size) {
        this.drainOwned([...owned], gen)
          .then(stuck => { if (stuck != null) this.warnLoopStuck(gen); })
          .catch(e => logError('hunt: loop cleanup', e));
      }
    }
    async poll() {
      if (!this.running || this.working || state.busy) return;
      const gen = this.gen;
      const save = readSave();
      if (!save?.adv) return;
      const now = Date.now();
      const active = save.adv.battle?.roam != null && +save.adv.battle.roam === this.id;
      if (this.sawFight && !active && !this.graceAt) this.graceAt = now;
      const d = huntDecision(save, this, now);
      switch (d.act) {
        case 'stop-caught':
          this.stop('已捕获！', 'caught'); return;
        case 'stop-gone':
          this.stop('游走神兽已不再出现'); return;
        case 'stop-timer':
          this.stop('出现计时已结束'); return;
        case 'stop-event':
          this.stop('活动 / 神兽区域 / 联盟 / 塔进行中'); return;
        case 'fight':
          if (!this.sawFight) {
            this.sawFight = true;
            this.graceAt = 0;
            this.status = 'fighting';
            this.last = '游走神兽战斗中';
            log('info', 'hunt: roamer fight started', { id: this.id });
            refreshUi();
          }
          break;
        case 'resolve': {
          const pace = huntPacing.canRestart(now);
          if (!pace.ok) { this.paced(pace); break; }
          this.attempts++;
          this.sawFight = false;
          this.graceAt = 0;
          this.status = 'missed';
          this.last = `未捕获（第 ${this.attempts} 次尝试）`;
          log('info', 'hunt: missed, restarting', { id: this.id, attempts: this.attempts });
          refreshUi();
          this.working = true;
          this.runGuarded(gen, () => this.restart(this.ch, false, gen, true).catch(e => logError('hunt: restart', e)));
          break;
        }
        case 'retarget': {
          const pace = huntPacing.canRestart(now);
          if (!pace.ok) { this.paced(pace); break; }
          const old = this.loopOn;
          this.ch = d.ch;
          this.sawFight = false;
          this.graceAt = 0;
          this.status = 'retarget';
          this.last = `游走神兽移至章节 ${d.ch}`;
          log('info', 'hunt: roamer moved, following', { id: this.id, ch: d.ch });
          refreshUi();
          this.working = true;
          const go = old != null && old !== d.ch
            ? this.dropLoop(old, gen).then(ok => this.restart(d.ch, false, gen, true).then(() => { if (!ok) this.warnLoopStuck(gen); }))
            : this.restart(d.ch, false, gen, true);
          this.runGuarded(gen, () => go.catch(e => logError('hunt: retarget', e)));
          break;
        }
        case 'restart': {
          const pace = huntPacing.canRestart(now);
          if (!pace.ok) { this.paced(pace); break; }
          this.working = true;
          this.runGuarded(gen, () => this.restart(this.ch, false, gen, true).catch(e => logError('hunt: restart', e)));
          break;
        }
        default:
          if (d.why === 'stale-pass') {
            this.status = 'waiting';
            this.last = '本轮已重启；游走神兽仍在';
            log('info', 'hunt: pass restarted, roamer still on the chapter', { id: this.id, ch: this.ch });
            refreshUi();
          } else if (huntPacing.state(now).resting) {
            this.paced({ why: 'rest' });
          } else if (this.status !== 'waiting') {
            this.status = 'waiting';
            this.last = '等待遭遇游走神兽';
            log('info', 'hunt: waiting for the roamer encounter', { id: this.id, ch: this.ch });
            refreshUi();
          }
      }
      // the baseline the next poll compares against: only when no restart is driving the screens
      if (!this.working) {
        this.lastRuns = save.adv.runs ?? 0;
        this.lastNode = save.adv.node ?? 0;
      }
    }
    /** Show a server-pacing pause without touching the hunt state machine. */
    paced(pace) {
      const resting = pace.why === 'rest';
      const status = resting ? 'resting (server pacing)' : 'waiting';
      const last = resting ? '10 分钟后自动恢复' : '等待服务器限速窗口';
      if (this.status === status && this.last === last) return;
      this.status = status;
      this.last = last;
      log('info', resting ? 'hunt: resting (server pacing)' : 'hunt: waiting for the server pacing window', { id: this.id });
      refreshUi();
    }
    /** Rebuild the hunt's chapter; stop when the placement says the hunt is over. */
    async restart(ch, first = false, gen = this.gen, paced = false) {
      if (!this.running || gen !== this.gen) return;
      if (!paced) {
        const pace = huntPacing.canRestart();
        if (!pace.ok) { this.paced(pace); return; }
      }
      this.status = 'restarting';
      this.last = `正在重启章节 ${ch}`;
      refreshUi();
      const res = await restartChapterViaMap(ch, this.id, () => gen === this.gen, save => {
        const at = save?.roam?.at?.[this.id];
        if (!at) return { why: 'gone' };
        if (+at.until <= Date.now()) return { why: 'timer' };
        if (+at.ch !== ch) return { why: 'moved', ch: +at.ch };
        return null;
      });
      if (gen !== this.gen) return;
      // only claim a loop the toggle actually set and the save confirmed (or a leftover of this script)
      if (res.loopSet != null) this.loopOn = res.loopSet;
      else if (res.loopWas && HUNT_LOOPS.has(ch)) this.loopOn = ch;
      if (res.ok) {
        this.sawFight = false;
        this.graceAt = 0;
        // the hunt's own restart must not look like a stale pass
        this.lastRuns = res.runs ?? 0;
        this.lastNode = 0;
        this.status = 'waiting';
        this.last = `章节 ${ch} 已重启${res.loopSet != null || res.loopWas ? ' · 循环已开' : ''}`;
        refreshUi();
        return;
      }
      if (res.why === 'timer') { this.stop('出现计时已结束'); return; }
      if (res.why === 'gone') { this.stop('游走神兽已不再出现'); return; }
      if (res.why === 'event') { this.stop('活动 / 神兽区域 / 联盟 / 塔进行中'); return; }
      if (res.why === 'moved' && res.ch != null && res.ch !== ch) {
        this.ch = res.ch;
        this.status = 'retarget';
        this.last = `游走神兽移至章节 ${res.ch}`;
        log('info', 'hunt: roamer moved, following', { id: this.id, ch: res.ch });
        refreshUi();
        const go = this.loopOn != null && this.loopOn !== res.ch
          ? this.dropLoop(ch, gen).then(ok => this.restart(res.ch, false, gen, true).then(() => { if (!ok) this.warnLoopStuck(gen); }))
          : this.restart(res.ch, false, gen, true);
        return go;
      }
      if (res.why === 'button' || res.why === 'row') {
        this.stop('地图上无法进入该章节');
        return;
      }
      // transient (map/battle/verify): force the next poll down the restart path again
      this.ch = null;
      this.status = 'waiting';
      this.last = first ? '重启失败；重试中' : '等待重试重启';
      log('warn', 'hunt: restart failed, retrying', { ch, why: res.why });
      refreshUi();
    }
    /** Turn a script-set chapter loop off; returns false when it stays on (or the chain is stale). */
    async dropLoop(ch, gen) {
      if (ch == null || gen !== this.gen) return false;
      const ok = await dropChapterLoop(ch, () => gen === this.gen);
      if (this.loopOn === ch && (ok || gen !== this.gen)) this.loopOn = null;
      return ok;
    }
  }

  /* ------------------------------------------------------------------ *
   * 7b. Zone looper: restart a chapter as soon as its story item's zones are done
   * ------------------------------------------------------------------ */
  const farmKey = t => t.ch + '|' + t.kind + '|' + t.item + (t.kind === 'find' ? '|' + t.once : '');

  /** The game's `owns` condition: current possession, not a dex entry of a released mon. */
  function ownsSpecies(save, id) {
    const has = m => m && +m.id === +id;
    if ((save?.mons || []).some(has)) return true;
    if ((save?.pension?.mons || []).some(p => has(p?.mon))) return true;
    return (save?.under?.slots || []).some(slot => (slot.mons || []).some(has));
  }

  /** Why a loot entry's hard conditions fail (or null); team/day/tide only make it harder. */
  function lootBlockedReason(save, cond) {
    if (!cond || typeof cond !== 'object') return null;
    const needs = [];
    if (Array.isArray(cond.owns) && !cond.owns.every(id => ownsSpecies(save, +id)))
      needs.push('拥有 ' + cond.owns.map(id => monRef(+id)).join(', '));
    if (cond.badge && !(save?.adv?.badges || []).includes(cond.badge)) {
      // 徽章名走 zhBadgeName：卡洛斯徽章（Coléoptère…）同样有 'Badge <FR>' 官方键
      const bn = zhBadgeName(cond.badge);
      needs.push(/徽章$|冠军$/.test(bn) ? bn : '徽章 ' + bn);
    }
    return needs.length ? '需要 ' + needs.join(' · ') : null;
  }

  /**
   * Every farmable story-item pickup of the unlocked chapters, one entry per pickup (a route candy included).
   * kind: 'loot' (repeatable roll), 'quest' (questFind, repeatable until upTo), 'find' (once).
   */
  function farmTargets(data, save) {
    const out = [];
    if (!data?.chapters || !save?.adv) return out;
    const unlocked = Math.min(data.chapters.length - 1, save.adv.unlocked ?? 0);
    for (let ch = 0; ch <= unlocked; ch++) {
      const steps = data.chapters[ch]?.steps;
      if (!Array.isArray(steps)) continue;
      const byItem = new Map();
      const add = (step, item, kind, fields = {}, key = item) => {
        let t = byItem.get(key);
        if (!t) {
          t = { ch, item, kind, p: fields.p, upTo: fields.upTo, once: fields.once, zones: [], steps: [], conds: [] };
          byItem.set(key, t);
        }
        if (!t.zones.includes(step.name)) t.zones.push(step.name);
        t.steps.push(step);
        if (kind === 'loot') t.conds.push(fields.cond ?? null);
      };
      for (const step of steps) {
        for (const [item, entry] of Object.entries(step.loot || {})) {
          if (item.startsWith('egg:')) continue;
          const cond = entry && typeof entry === 'object' ? entry : null;
          add(step, item, 'loot', { p: typeof entry === 'number' ? entry : cond?.p, cond });
        }
        if (step.questFind?.item) {
          const q = step.questFind;
          add(step, q.item, 'quest', { p: q.p, upTo: q.upTo, once: q.until });
        }
        if (step.kind === 'find' && step.item) add(step, step.item, 'find', { once: step.once });
        // shortcut: candy and find-step once ids are disjoint namespaces today, so farmKey values cannot shadow; if the game reuses an id across kinds in one chapter, the first option shadows the second (same goal, maybe a different zone boundary) — revisit then.
        // a route candy is a guaranteed one-time rare-candy find, one entry per candy
        if (step.candy) add(step, 'rare-candy', 'find', { once: step.candy }, 'candy:' + step.candy);
      }
      for (const t of byItem.values()) {
        // Rare Candies are one-time route/find pickups: never a farm target, keep them out of the list
        if (t.item === 'rare-candy') continue;
        t.phase = t.steps.some(s => s.night || s.day || s.tide);
        t.done = t.kind === 'loot' ? !!save.adv.gifts?.[t.item]
          : t.kind === 'quest' ? ((save.items?.[t.item] || 0) >= t.upTo || !!save.adv.gifts?.[t.once])
            : !!save.adv.gifts?.[t.once];
        if (t.kind === 'loot') {
          const reasons = t.conds.map(c => lootBlockedReason(save, c)).filter(Boolean);
          t.blocked = t.conds.length > 0 && reasons.length === t.conds.length;
          t.why = t.blocked ? reasons[0] : '';
        } else {
          t.blocked = false;
          t.why = '';
        }
        out.push(t);
      }
    }
    return out;
  }

  /**
   * The live nodes of a target item: every node of its zone(s), the node after them,
   * whether this pass can still drop the item, and whether the goal is already met.
   */
  function loopPlan(data, save, target) {
    const nodes = save?.adv?.nodes || [];
    const zoneIdxs = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (target.kind === 'loot' ? !!(n.loot && n.loot[target.item] != null) : target.zones.includes(n.name)) zoneIdxs.push(i);
    }
    const canYield = target.kind === 'loot'
      ? zoneIdxs.some(i => nodes[i].type === 'item' && !nodes[i].find)
      : target.kind === 'quest'
        ? zoneIdxs.some(i => nodes[i].find?.item === target.item)
        : true;
    const done = target.kind === 'loot' ? !!save?.adv?.gifts?.[target.item]
      : target.kind === 'quest' ? ((save?.items?.[target.item] || 0) >= target.upTo || !!save?.adv?.gifts?.[target.once])
        : !!save?.adv?.gifts?.[target.once];
    return { zoneIdxs, restartNode: zoneIdxs.length ? zoneIdxs[zoneIdxs.length - 1] + 1 : 0, canYield, done };
  }

  /**
   * Pure looper state machine. `loop` carries the target; never mutated here.
   * Acts: stop-obtained | stop-event | wait-paused | restart-drift | wait-phase |
   *       restart-fruitless | restart-zone | wait
   */
  function loopDecision(save, loop, plan, now = Date.now()) {
    const adv = save?.adv;
    const target = loop?.target;
    if (!adv || !target) return { act: 'wait', why: 'no save' };
    if (plan.done) return { act: 'stop-obtained' };
    if (adv.event || adv.zone || adv.league || adv.tower) return { act: 'stop-event', why: 'event / zone / league / tower active' };
    if (adv.paused) return { act: 'wait-paused' };
    if (adv.chapter !== target.ch) return { act: 'restart-drift', ch: target.ch };
    if (!plan.zoneIdxs.length && target.phase) return { act: 'wait-phase' };
    if (!plan.zoneIdxs.length || !plan.canYield) return { act: 'restart-fruitless' };
    if ((adv.node ?? 0) >= plan.restartNode) return { act: 'restart-zone' };
    return { act: 'wait' };
  }

  /** 700 ms poll: decide, then drive the map screen. One looper at a time, never persisted. */
  class ZoneLooper extends LoopRunner {
    constructor() {
      super();
      this.target = null;
      this.running = false;
      this.attempts = 0;
      this.loopOn = null;
      this.gen = 0;
      this.status = 'idle';
      this.last = '';
      this.working = false;
      this.timer = null;
    }
    start(target) {
      if (this.running || !target) return;
      const gen = ++this.gen;
      Object.assign(this, {
        target, running: true, attempts: 0, loopOn: null,
        status: 'restarting', last: '启动中', working: true
      });
      if (state.hunt?.running) state.hunt.stop('区域循环器已启动');
      const own = target.ch;
      this.claimLoops(own, readSave());
      log('info', 'loop: started', { ch: own, item: target.item, kind: target.kind });
      refreshUi();
      this.timer = setInterval(() => { this.poll().catch(e => logError('loop: poll', e)); }, 700);
      this.runGuarded(gen, () => this.drainOwned(this.otherLoops(own), gen)
        .then(stuck => this.restart(own, true, gen, false, '启动中')
          .then(() => { if (stuck != null) this.warnLoopStuck(gen); }))
        .catch(e => logError('loop: start', e)));
    }
    stop(why = 'stopped', status = 'stopped') {
      if (!this.running) return;
      const gen = ++this.gen;
      this.running = false;
      this.working = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.status = status;
      this.last = why;
      const owned = this.ownedLoops();
      this.loopOn = null;
      log('info', 'loop: stopped', { why, ch: this.target?.ch, item: this.target?.item, attempts: this.attempts });
      refreshUi();
      if (owned.size) {
        this.drainOwned([...owned], gen)
          .then(stuck => { if (stuck != null) this.warnLoopStuck(gen); })
          .catch(e => logError('loop: loop cleanup', e));
      }
    }
    async poll() {
      if (!this.running || this.working || state.busy) return;
      const gen = this.gen;
      const save = readSave();
      if (!save?.adv) return;
      const plan = loopPlan(state.data, save, this.target);
      const d = loopDecision(save, this, plan, Date.now());
      switch (d.act) {
        case 'stop-obtained':
          this.stop('道具已获得！', 'done');
          return;
        case 'stop-event':
          this.stop('活动 / 神兽区域 / 联盟 / 塔进行中');
          return;
        case 'wait-paused':
          this.setWait('冒险已暂停');
          break;
        case 'wait-phase':
          this.setWait('等待夜晚/白天/低潮');
          break;
        case 'restart-drift':
        case 'restart-zone':
        case 'restart-fruitless': {
          const pace = huntPacing.canRestart();
          if (!pace.ok) { this.paced(pace); break; }
          const reason = d.act === 'restart-drift' ? '章节偏离，正在重启'
            : d.act === 'restart-zone' ? '区域已刷完，正在重启'
              : '本轮无掉落，正在重启';
          this.status = 'restarting';
          this.last = reason;
          refreshUi();
          this.working = true;
          this.runGuarded(gen, () => this.restart(d.ch ?? this.target.ch, false, gen, true, reason).catch(e => logError('loop: restart', e)));
          break;
        }
        default:
          if (this.status !== 'waiting' || this.last === '等待重试重启') {
            this.status = 'waiting';
            this.last = '等待进入区域';
            refreshUi();
          }
      }
    }
    setWait(last) {
      if (this.status === 'waiting' && this.last === last) return;
      this.status = 'waiting';
      this.last = last;
      log('info', 'loop: ' + last, { ch: this.target?.ch, item: this.target?.item });
      refreshUi();
    }
    /** Show a server-pacing pause without touching the looper state machine. */
    paced(pace) {
      const resting = pace.why === 'rest';
      const status = resting ? 'resting (server pacing)' : 'waiting';
      const last = resting ? '10 分钟后自动恢复' : '等待服务器限速窗口';
      if (this.status === status && this.last === last) return;
      this.status = status;
      this.last = last;
      log('info', resting ? 'loop: resting (server pacing)' : 'loop: waiting for the server pacing window', { ch: this.target?.ch });
      refreshUi();
    }
    /** Rebuild the target chapter; stop when the run's guards say the loop is over. */
    async restart(ch, first = false, gen = this.gen, paced = false, reason = null) {
      if (!this.running || gen !== this.gen) return;
      if (!paced) {
        const pace = huntPacing.canRestart();
        if (!pace.ok) { this.paced(pace); return; }
      }
      this.attempts++;
      this.status = 'restarting';
      this.last = reason || `正在重启章节 ${ch}`;
      refreshUi();
      const res = await restartChapterViaMap(ch, null, () => gen === this.gen, save => {
        if (save?.adv?.event || save?.adv?.zone || save?.adv?.league || save?.adv?.tower) return { why: 'event' };
        if (save?.adv?.battle) return { why: 'battle' };
        return null;
      });
      if (gen !== this.gen) return;
      if (res.loopSet != null) this.loopOn = res.loopSet;
      else if (res.loopWas && HUNT_LOOPS.has(ch)) this.loopOn = ch;
      if (res.ok) {
        this.status = 'waiting';
        this.last = `章节 ${ch} 已重启${res.loopSet != null || res.loopWas ? ' · 循环已开' : ''}`;
        refreshUi();
        return;
      }
      if (res.why === 'event') { this.stop('活动 / 神兽区域 / 联盟 / 塔进行中'); return; }
      if (res.why === 'button' || res.why === 'row') { this.stop('地图上无法进入该章节'); return; }
      // transient (map/battle/verify): the next poll retries after the pacing window
      this.status = 'waiting';
      this.last = first ? '重启失败；重试中' : '等待重试重启';
      log('warn', 'loop: restart failed, retrying', { ch, why: res.why });
      refreshUi();
    }
  }

  /* ------------------------------------------------------------------ *
   * 7c. Pokémon hunter: wait for a special spawn's weather/phase window,
   *     then restart its chapter until the mon is caught
   * ------------------------------------------------------------------ */
  const SEASON_KEYS = ['spring', 'summer', 'autumn', 'winter'];
  const weatherCache = new WeakMap();

  /** The game's FNV-1a hash (U in the bundle), used by its weather roll. */
  function wHash(str) {
    let z = 2166136261;
    for (const c of str) z = Math.imul(z ^ c.charCodeAt(0), 16777619);
    z ^= z >>> 16; z = Math.imul(z, 2246822507);
    z ^= z >>> 13; z = Math.imul(z, 3266489909);
    z ^= z >>> 16;
    return (z >>> 0) / 4294967296;
  }

  /** A step's own climate (step.climate or its bg), with the region's off/weight tweaks. */
  function stepClimate(data, step, ch) {
    const W = data?.cfg?.WEATHER;
    if (!W || !step) return null;
    let z = (typeof step.climate === 'string' ? W.CLIMATES?.[step.climate] : step.climate) || W.CLIMATES?.[step.bg];
    if (!z) return null;
    const reg = data.chapters?.[ch]?.reg || 'kanto';
    const off = W.REGION_OFF?.[reg], extra = W.REGION_WEIGHTS?.[reg];
    if (off || extra) {
      z = { ...z };
      for (const k of off || []) delete z[k];
      for (const part of [extra?.all, extra?.[step.bg]])
        for (const [k, m] of Object.entries(part || {})) if (z[k]) z[k] *= m;
    }
    return Object.keys(z).length ? z : null;
  }

  /** The chapter's summed route climate: the pool the weather type is drawn from. */
  function chapterClimate(data, ch) {
    let z = null;
    for (const s of data?.chapters?.[ch]?.steps || []) {
      if (s.kind !== 'route' || s.indoor) continue;
      const c = stepClimate(data, s, ch);
      if (!c) continue;
      z ||= {};
      for (const [k, v] of Object.entries(c)) z[k] = (z[k] || 0) + v;
    }
    return z && Object.keys(z).length ? z : null;
  }

  /** The game re-aliases morning to day; only night matters to its spawn filters. */
  function phaseKey(data, ms) {
    return hourPhaseIndex(data, ms) === 2 ? 'night' : 'day';
  }

  const seasonAt = ms => {
    const d = new Date(ms);
    const DAY = 864e5;
    return SEASON_KEYS[Math.floor(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) / 3) % 4];
  };

  /** The weather the game computes for this node at this slot, or null (clear/indoor). */
  function weatherAt(data, save, target, slotMs) {
    const W = data?.cfg?.WEATHER;
    const ch = target?.ch;
    const stage = target?.stage || target;
    const step = stage?.step;
    if (!W || !step || ch == null) return null;
    // shortcut: fixed chapter weather and node-level weather overrides are not modelled
    // ("La crise" around Route 128 forces weather:["storm","sun"]; the Red Gyarados static forces "storm").
    // No hunter-visible target sits behind either today; if one does, the "now" status misreports its weather.
    // a placed roamer forces its chapter's weather while it is still out
    for (const [id, r] of Object.entries(save?.roam?.at || {}))
      if (+r.ch === +ch && +r.until > slotMs) {
        const forced = data.cfg.ROAMING?.WEATHER?.[id];
        if (forced) return forced;
      }
    const own = stepClimate(data, step, ch);
    if (!own || step.indoor) return null;
    let byStep = weatherCache.get(data);
    if (!byStep) weatherCache.set(data, byStep = new WeakMap());
    let bySlot = byStep.get(step);
    if (!bySlot) byStep.set(step, bySlot = new Map());
    const slot = Math.floor(slotMs / W.SLOT_MS);
    if (bySlot.has(slot)) return bySlot.get(slot);
    const B = chapterClimate(data, ch) || own;
    const key = 'ch' + ch;
    let run = 0;
    while (run < 64 && wHash(key + '|' + (slot - run)) < W.CHANCE) run++;
    let out = null;
    if (run % 2 === 1) {
      const night = phaseKey(data, slot * W.SLOT_MS) === 'night';
      const avail = Object.entries(B).filter(([k]) => !(night && W.TYPES?.[k]?.daylight));
      if (avail.length) {
        let v = wHash(slot + '|' + key) * avail.reduce((s, [, w]) => s + w, 0);
        let pick = avail[0][0];
        for (const [k, w] of avail) if ((v -= w) <= 0) { pick = k; break; }
        // the game tests the translation against the node's own climate, not the chapter pool
        const ok = k => own[k] && !(night && W.TYPES?.[k]?.daylight);
        out = ok(pick) ? pick : (W.TRANSLATE?.[pick] || []).find(ok) || null;
      }
    }
    bySlot.set(slot, out);
    return out;
  }

  /** One wild source: any of its conditions admits the slot; a season entry replaces them. */
  function sourceMatches(data, save, target, src, at) {
    const phase = phaseKey(data, at);
    if (src.notPhase && phase === src.notPhase) return false;
    if (src.seasons?.length) return src.seasons.includes(seasonAt(at));
    if (src.phases?.includes(phase)) return true;
    if (!src.weathers?.length) return false;
    const w = weatherAt(data, save, { ch: target.ch, step: src.step }, at);
    return !!w && src.weathers.includes(w);
  }

  /** The static path keeps the game's AND gates (night && skies && caught && chance). */
  function staticMatches(data, save, target, stage, at) {
    if (stage.phase && phaseKey(data, at) !== stage.phase) return false;
    if (stage.seasons && !stage.seasons.includes(seasonAt(at))) return false;
    if (stage.skies) {
      const w = weatherAt(data, save, { ch: target.ch, step: stage.step }, at);
      if (!w || !stage.skies.includes(w)) return false;
    }
    return true;
  }

  /** The first source/stage that admits this slot, or null. */
  function matchStage(data, save, target, at) {
    const stage = target?.stage;
    if (!stage) return null;
    if (stage.sources) {
      for (const src of stage.sources) if (sourceMatches(data, save, target, src, at)) return src;
      return null;
    }
    return staticMatches(data, save, target, stage, at) ? stage : null;
  }

  const slotMatches = (data, save, target, at) => !!matchStage(data, save, target, at);

  const windowOpen = (data, save, target, now = Date.now()) => {
    const W = data?.cfg?.WEATHER;
    return !!W && slotMatches(data, save, target, Math.floor(now / W.SLOT_MS) * W.SLOT_MS);
  };

  /** The next run of slots that satisfy one of the target's sources (72 h scan). */
  function nextWindow(data, save, target, now = Date.now(), count = 72) {
    const W = data?.cfg?.WEATHER;
    if (!W || !target?.stage) return null;
    const ms = W.SLOT_MS, start = Math.floor(now / ms);
    let from = null, src = null;
    for (let s = start; s < start + count; s++) {
      const at = s * ms;
      const hit = matchStage(data, save, target, at);
      if (hit) { if (from == null) { from = at; src = hit; } }
      else if (from != null) return { from, to: at, src };
    }
    return from == null ? null : { from, to: (start + count) * ms, src };
  }

  /** The stage to hunt: the one-time static until its gift is set, then the unlocked wild sources. */
  function pokeStage(target, save) {
    const gifts = save?.adv?.gifts || {};
    if (target?.static && !(target.static.once && gifts[target.static.once])) return target.static;
    const sources = (target?.sources || []).filter(s => s.locks.every(q => gifts[q]));
    return sources.length ? { kind: 'wild', sources } : null;
  }

  /** A display name for base species, form ids (absent from the dex literal) and Unown letters. */
  function pokeName(data, id) {
    if (id == null) return '';
    if (data?.species?.[id]) return displayName(id);
    const form = data?.forms?.[id];
    if (form) return zhFormOf(displayName(form.base), form.form);
    const u = UNOWN_IDS.indexOf(id);
    if (u > 0) return '未知图腾 ' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!?'[u - 1];
    return '#' + id;
  }

  /** "#645 雷电云": the dex number the panel always keeps, plus the name when a table knows it. */
  function monRef(id) {
    if (id == null) return '';
    const n = pokeName(state.data, id);
    return '#' + id + (n && n !== '#' + id ? ' ' + n : '');
  }

  /** Conditions for one source (or a static stage), in the same any-of reading the game uses. */
  const condsText = src => {
    if (!src) return '任意天气';
    if (Array.isArray(src.weathers) || Array.isArray(src.phases)) {
      if (src.seasons?.length) return src.seasons.map(zhCond).join('/');
      const pos = [...(src.phases || []), ...(src.weathers || [])].map(zhCond).join('/');
      const need = src.notPhase === 'day' ? 'night' : src.notPhase === 'night' ? 'day' : null;
      return [pos, need && !src.phases?.includes(need) ? zhCond(need) : null].filter(Boolean).join(' · ') || '任意天气';
    }
    return [src.skies?.map(zhCond).join('/'), src.phase && zhCond(src.phase), src.seasons?.map(zhCond).join('/')].filter(Boolean).join(' · ') || '任意天气';
  };
  const stageConds = stage => {
    if (!stage) return '任意天气';
    const list = stage.sources ? stage.sources.map(condsText) : [condsText(stage)];
    return [...new Set(list)].join(' 或 ') || '任意天气';
  };

  /**
   * The missing species with a weather/phase/season-only spawn, from the gated static
   * steps and the habitat tables. One entry per (species, chapter), sorted so an open
   * window comes first, then the soonest one.
   */
  function specialSpawns(data, save, now = Date.now()) {
    const out = [];
    const W = data?.cfg?.WEATHER;
    if (!data?.chapters || !save?.adv || !W) return out;
    const gifts = save.adv.gifts || {};
    const unlocked = Math.min(data.chapters.length - 1, save.adv.unlocked ?? 0);
    const by = new Map();
    const add = (ch, id, step, fields) => {
      const key = ch + '|' + id;
      let e = by.get(key);
      if (!e) { e = { id: +id, ch, zones: [], sources: [], static: null, wildLocked: [] }; by.set(key, e); }
      if (!e.zones.includes(step.name)) e.zones.push(step.name);
      if (fields.static) e.static = fields.static;
      if (fields.wild) e.sources.push(fields.wild);
    };
    for (let ch = 0; ch <= unlocked; ch++) {
      for (const step of data.chapters[ch]?.steps || []) {
        if (step.kind === 'static' && (step.skies || step.night || step.day) && step.id != null) {
          add(ch, step.id, step, { static: {
            step, skies: step.skies || null,
            phase: step.night ? 'night' : step.day ? 'day' : null, seasons: null,
            once: step.once || null, caught: step.caught || null,
            needs: step.needs || null, needN: step.needN || 1, after: step.after || null,
          } });
        }
        const key = zoneKeyOf(step);
        const rawHab = key && data.habitats?.[key];
        if (!rawHab) continue;
        // v0.6.1 SAFARI_DAYS: on a rotation day the game lists the habitat through ot() first, so the
        // other types are not just unweighted there, they are absent.
        const day = safariDay(data, step);
        const hab = day.active ? safariFilterHabitat(data, rawHab, day.type) : rawHab;
        const base = hab.base || {};
        const quests = Object.entries(hab).filter(([k]) => k.startsWith('quest:')).map(([k, ids]) => ({ key: k.slice(6), ids: ids || {} }));
        const locksOf = id => quests.filter(q => (q.ids[id] || 0) > 0 && !gifts[q.key]).map(q => q.key);
        // one source per step: the game's pool admits when any of its conds is active
        const groups = new Map();
        const groupOf = id => {
          let g = groups.get(id);
          if (!g) { g = { step, weathers: [], phases: [], seasons: [], notPhase: null, locks: locksOf(id) }; groups.set(id, g); }
          return g;
        };
        for (const [cond, table] of Object.entries(hab)) {
          if (cond === 'base' || cond.startsWith('quest:') || !table || typeof table !== 'object') continue;
          for (const [sid, weight] of Object.entries(table)) {
            const id = +sid;
            if (!(weight > 0) || (base[id] || 0) > 0 || !pokeName(data, id)) continue;
            if (cond === 'day' || cond === 'night') groupOf(id).phases.push(cond);
            else if (W.TYPES?.[cond]) groupOf(id).weathers.push(cond);
            else if (SEASON_KEYS.includes(cond)) groupOf(id).seasons.push(cond);
          }
        }
        // a zero-weight day/night entry suppresses the species in that phase
        for (const cond of ['day', 'night']) {
          const table = hab[cond];
          if (!table) continue;
          for (const [sid, weight] of Object.entries(table)) {
            const g = weight === 0 && groups.get(+sid);
            if (g) g.notPhase = cond;
          }
        }
        // shortcut: zero entries in weather/season tables on non-base ids are unmodeled, and the game's quest
        // exclusion set adds every key of an incomplete quest table even at weight 0 (locksOf needs weight > 0);
        // none in today's HABITATS, so revisit when such an entry appears.
        for (const [id, g] of groups) {
          if (g.seasons.length) { g.weathers = []; g.phases = []; } // the season entry overwrites the other conds
          add(ch, id, step, { wild: g });
        }
      }
    }
    for (const e of by.values()) {
      if (!pokeName(data, e.id) || save.dex?.[e.id]) continue;
      e.wildLocked = [...new Set(e.sources.flatMap(s => s.locks))];
      e.stage = pokeStage(e, save);
      let why = '';
      if (!e.stage) {
        const locked = e.wildLocked.filter(q => !gifts[q]);
        why = e.static && !locked.length ? '一次性遭遇已消耗，无野生途径'
          : '任务 ' + (locked.join('/') || '?') + ' 未解锁';
      } else if (e.stage === e.static) {
        const missing = (e.static.caught || []).filter(id => !save.dex?.[id]);
        if (missing.length) why = '需要 ' + missing.map(id => monRef(id)).join(', ');
        else if (e.static.needs && (save.items?.[e.static.needs] || 0) < e.static.needN) why = '需要 ' + e.static.needN + ' ' + displayItem(e.static.needs);
        else if (e.static.after && !gifts[e.static.after]) why = '需先完成 ' + e.static.after;
      }
      e.blocked = !!why;
      e.why = why;
      e.window = e.stage ? nextWindow(data, save, e, now) : null;
      e.open = !!e.window && e.window.from <= now;
      out.push(e);
    }
    return out.sort((a, b) => (b.open ? 1 : 0) - (a.open ? 1 : 0)
      || (a.window?.from ?? Infinity) - (b.window?.from ?? Infinity) || a.ch - b.ch || a.id - b.id);
  }

  const pokeKey = t => t.ch + '|' + t.id;

  /**
   * Pure hunter state machine. `poke` carries target, open, hunting, sawFight, graceAt; never mutated here.
   * Acts: stop-caught | stop-event | stop-burned | stop-locked | wait-paused | fight |
   *       resolve-missed | restart-drift | restart-fruitless | start | watch | wait-window | wait
   */
  function pokeDecision(save, poke, now = Date.now()) {
    const adv = save?.adv;
    const t = poke?.target;
    if (!adv || !t) return { act: 'wait', why: 'no save' };
    if (save.dex?.[t.id]) return { act: 'stop-caught' };
    if (adv.event || adv.zone || adv.league || adv.tower) return { act: 'stop-event', why: 'event / zone / league / tower active' };
    if (adv.paused) return { act: 'wait-paused' };
    const battle = adv.battle;
    if (battle && (battle.kind === 'wild' || battle.kind === 'static') && +battle.enemies?.[0]?.id === +t.id)
      return { act: 'fight' };
    if (poke.sawFight) {
      if (!poke.graceAt || now - poke.graceAt < HUNT_GRACE_MS) return { act: 'wait', why: 'grace' };
      return { act: 'resolve-missed' };
    }
    const stage = pokeStage(t, save);
    if (!stage) {
      const burned = !!(t.static?.once && save.adv.gifts?.[t.static.once]);
      const locked = (t.wildLocked || []).filter(q => !save.adv.gifts?.[q]);
      if (!burned || locked.length) return { act: 'stop-locked', why: '任务 ' + (locked.join('/') || '?') + ' 未解锁' };
      return { act: 'stop-burned' };
    }
    const mode = stage === t.static ? 'static' : 'wild';
    if (!poke.hunting) return poke.open ? { act: 'start', mode } : { act: 'wait-window', mode };
    // the player left the chapter by hand: only chase it back inside a window
    if (adv.chapter !== t.ch) return poke.open ? { act: 'restart-drift', ch: t.ch, mode } : { act: 'watch', mode };
    if (mode === 'static') {
      const hasNode = (adv.nodes || []).some(n => n.type === 'static' && +n.id === +t.id);
      if (!hasNode) return poke.open ? { act: 'restart-fruitless', mode } : { act: 'watch', mode };
      return { act: 'wait', mode };
    }
    return poke.open ? { act: 'wait', mode } : { act: 'watch', mode };
  }

  const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

  /** 700 ms poll: watch the weather, then drive the map only inside a window. */
  class PokemonHunter extends LoopRunner {
    constructor() {
      super();
      this.target = null;
      this.running = false;
      this.hunting = false;
      this.resume = null;
      this.open = false;
      this.attempts = 0;
      this.sawFight = false;
      this.graceAt = 0;
      this.loopOn = null;
      this.gen = 0;
      this.status = 'idle';
      this.last = '';
      this.working = false;
      this.timer = null;
      this.window = null;
      this.weather = null;
    }
    start(target) {
      if (this.running || !target) return;
      const gen = ++this.gen;
      Object.assign(this, {
        target, running: true, hunting: false, resume: null, attempts: 0, sawFight: false, graceAt: 0,
        loopOn: null, status: 'watching', last: '观察天气中', working: false,
      });
      this.claimLoops(target.ch, readSave());
      log('info', 'poke: started', { id: target.id, ch: target.ch, mode: target.stage === target.static ? 'static' : 'wild' });
      refreshUi();
      this.timer = setInterval(() => { this.poll().catch(e => logError('poke: poll', e)); }, 700);
      this.poll().catch(e => logError('poke: poll', e));
    }
    stop(why = 'stopped', status = 'stopped') {
      if (!this.running) return;
      const gen = ++this.gen;
      this.running = false;
      this.working = false;
      this.hunting = false;
      this.resume = null;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.status = status;
      this.last = why;
      const owned = this.ownedLoops();
      this.loopOn = null;
      log('info', 'poke: stopped', { why, id: this.target?.id, attempts: this.attempts });
      refreshUi();
      if (owned.size) {
        this.drainOwned([...owned], gen)
          .then(stuck => { if (stuck != null) this.warnLoopStuck(gen); })
          .catch(e => logError('poke: loop cleanup', e));
      }
    }
    async poll() {
      if (!this.running || this.working || state.busy) return;
      const gen = this.gen;
      const save = readSave();
      if (!save?.adv || !this.target) return;
      const now = Date.now();
      this.target.stage = pokeStage(this.target, save);
      this.open = windowOpen(state.data, save, this.target, now);
      this.window = nextWindow(state.data, save, this.target, now);
      const step = this.window?.src?.step || this.target.stage?.sources?.[0]?.step || this.target.stage?.step;
      this.weather = step ? weatherAt(state.data, save, { ch: this.target.ch, step }, now) : null;
      const active = !!save.adv.battle && (save.adv.battle.kind === 'wild' || save.adv.battle.kind === 'static')
        && +save.adv.battle.enemies?.[0]?.id === +this.target.id;
      if (active && !this.sawFight) {
        this.sawFight = true;
        this.graceAt = 0;
        this.status = 'fighting';
        this.last = '等待捕获结果';
        log('info', 'poke: target battle', { id: this.target.id, kind: save.adv.battle.kind });
        refreshUi();
      }
      if (this.sawFight && !active && !this.graceAt) this.graceAt = now;
      const d = pokeDecision(save, this, now);
      switch (d.act) {
        case 'stop-caught':
          this.stop('已捕获！', 'caught'); return;
        case 'stop-event':
          this.stop('活动 / 神兽区域 / 联盟 / 塔进行中'); return;
        case 'stop-burned':
          this.stop('一次性遭遇已消耗，且无野生途径'); return;
        case 'stop-locked':
          this.stop(d.why || '野生池仍未解锁'); return;
        case 'wait-paused':
          this.setWait('冒险已暂停'); break;
        case 'fight':
          break;
        case 'resolve-missed': {
          // the window closed while the fight ended: go back to watching, no restart slot spent
          if (!this.open) { await this.toWatch(gen); break; }
          const pace = huntPacing.canRestart(now);
          if (!pace.ok) { this.paced(pace); break; }
          this.attempts++;
          this.sawFight = false;
          this.graceAt = 0;
          this.status = 'missed';
          this.last = `未捕获（第 ${this.attempts} 次尝试）`;
          log('info', 'poke: missed, restarting', { id: this.target.id, attempts: this.attempts });
          refreshUi();
          this.working = true;
          this.runGuarded(gen, () => this.restart(this.target.ch, false, gen, true).catch(e => logError('poke: restart', e)));
          break;
        }
        case 'restart-drift':
        case 'restart-fruitless':
        case 'start': {
          const pace = huntPacing.canRestart(now);
          if (!pace.ok) { this.paced(pace); break; }
          if (d.act === 'start') {
            // the window is open: take the map over now, not while watching
            if (state.hunt?.running) state.hunt.stop('宝可梦捕捉器已启动');
            if (state.loop?.running) { this.resume = state.loop.target; state.loop.stop('宝可梦捕捉器已启动'); }
            this.hunting = true;
          }
          this.status = 'restarting';
          this.last = d.act === 'start' ? `出现窗口已开，正在重启章节 ${this.target.ch}`
            : d.act === 'restart-drift' ? '章节偏离，正在重启'
              : '本轮无特殊遭遇，正在重启';
          refreshUi();
          this.working = true;
          this.runGuarded(gen, () => this.restart(this.target.ch, false, gen, true).catch(e => logError('poke: restart', e)));
          break;
        }
        case 'watch':
          await this.toWatch(gen);
          break;
        default:
          if (this.hunting) this.setWait('等待特殊遭遇');
          else this.setWatch(now);
      }
    }
    /** Window closed: drain the script's loops, hand the map back, resume the item hunter. */
    async toWatch(gen) {
      if (gen !== this.gen) return;
      this.hunting = false;
      this.sawFight = false;
      this.graceAt = 0;
      const owned = this.ownedLoops();
      this.loopOn = null;
      this.setWatch(Date.now());
      if (!owned.size) { this.resumeLoop(gen); return; }
      this.working = true;
      try {
        const stuck = await this.drainOwned([...owned], gen);
        if (gen !== this.gen) return;
        if (stuck != null) this.warnLoopStuck(gen);
        this.resumeLoop(gen);
      } catch (e) { logError('poke: loop cleanup', e); }
      finally { if (gen === this.gen) this.working = false; }
      this.setWatch(Date.now());
    }
    resumeLoop(gen) {
      if (gen !== this.gen) return;
      const t = this.resume;
      this.resume = null;
      if (t && state.loop && !state.loop.running) state.loop.start(t);
    }
    setWatch(now) {
      const t = this.target;
      if (!t) return;
      const cur = this.weather || weatherAt(state.data, readSave(), t, now) || 'clear';
      const w = this.window;
      const conds = w?.src ? condsText(w.src) : stageConds(t.stage);
      const when = w ? hhmm(new Date(w.from)) + '（' + Math.max(0, Math.ceil((w.from - now) / 60000)) + ' 分钟后）' : '3 天内无出现窗口';
      const text = `观察中 · 当前 ${zhCond(cur)} · 下次 ${conds} ${when}`;
      if (this.status === 'watching' && this.last === text) return;
      this.status = 'watching';
      this.last = text;
      log('info', 'poke: watching the weather', { id: t.id, now: cur, next: w?.from || null });
      refreshUi();
    }
    setWait(text) {
      if (this.status === 'waiting' && this.last === text) return;
      this.status = 'waiting';
      this.last = text;
      log('info', 'poke: ' + text, { id: this.target?.id });
      refreshUi();
    }
    /** Show a server-pacing pause without touching the hunter state machine. */
    paced(pace) {
      const resting = pace.why === 'rest';
      const status = resting ? 'resting (server pacing)' : 'waiting';
      const last = resting ? '10 分钟后自动恢复' : '等待服务器限速窗口';
      if (this.status === status && this.last === last) return;
      this.status = status;
      this.last = last;
      log('info', resting ? 'poke: resting (server pacing)' : 'poke: waiting for the server pacing window', { id: this.target?.id });
      refreshUi();
    }
    /** Rebuild the target chapter; stop when a guard says the hunt cannot continue. */
    async restart(ch, first = false, gen = this.gen, paced = false) {
      if (!this.running || gen !== this.gen) return;
      if (!paced) {
        const pace = huntPacing.canRestart();
        if (!pace.ok) { this.paced(pace); return; }
      }
      this.status = 'restarting';
      this.last = `正在重启章节 ${ch}`;
      refreshUi();
      const res = await restartChapterViaMap(ch, this.target.id, () => gen === this.gen, save => {
        if (save?.adv?.event || save?.adv?.zone || save?.adv?.league || save?.adv?.tower) return { why: 'event' };
        if (save?.adv?.battle) return { why: 'battle' };
        return null;
      });
      if (gen !== this.gen) return;
      if (res.loopSet != null) this.loopOn = res.loopSet;
      else if (res.loopWas && HUNT_LOOPS.has(ch)) this.loopOn = ch;
      if (res.ok) {
        this.sawFight = false;
        this.graceAt = 0;
        this.status = this.hunting ? 'waiting' : 'watching';
        this.last = `章节 ${ch} 已重启${res.loopSet != null || res.loopWas ? ' · 循环已开' : ''}`;
        refreshUi();
        return;
      }
      if (res.why === 'event') { this.stop('活动 / 神兽区域 / 联盟 / 塔进行中'); return; }
      if (res.why === 'button' || res.why === 'row') { this.stop('地图上无法进入该章节'); return; }
      // transient (map/battle/verify): the next poll retries after the pacing window
      this.status = this.hunting ? 'waiting' : 'watching';
      this.last = first ? '重启失败；重试中' : '等待重试重启';
      log('warn', 'poke: restart failed, retrying', { ch, why: res.why });
      refreshUi();
    }
  }

  /* ------------------------------------------------------------------ *
   * 8. Team editing (drag & drop, the way the game does it)
   * ------------------------------------------------------------------ */
  /** Open the Team/PC screen (resuming the game first, and waiting out a running battle). */
  async function gotoTeamScreen(tries = 60) {
    const ready = () => !!document.querySelector('#screen-team.active') && document.querySelectorAll('#team-slots .slot').length > 0;
    log('debug', 'team screen: opening');
    for (let i = 0; i < tries; i++) {
      if (ready()) { state.waiting = null; return true; }
      const cont = findContinueBtn();
      if (cont) { log('debug', 'team screen: resuming the game'); cont.click(); await sleep(500); continue; }
      // the game refuses to switch screens while a battle runs: wait for it to end
      const save = readSave();
      if (save?.adv?.battle) { state.waiting = '等待当前战斗结束…'; await sleep(1000); continue; }
      const nav = document.querySelector('.side-nav [data-screen="team"], #side [data-screen="team"]');
      const btn = nav || [...document.querySelectorAll('button')].find(b => /^(team\/pc|队伍\/电脑)$/i.test(b.textContent.trim()));
      if (btn) { btn.click(); await sleep(600); }
      else await sleep(300);
    }
    state.waiting = null;
    const ok = ready();
    log(ok ? 'debug' : 'warn', 'team screen: ' + (ok ? 'open' : 'not reachable'));
    return ok;
  }

  const pcCellFor = uid => document.querySelector(`#pc-grid .pc-cell[data-uid="${uid}"]`);

  /** The text that finds a species in the game's search boxes whatever the game's language: its dex number.
   *  Both searches accept it (the picker: the dex number, a form's base; the Team/PC screen: the species id),
   *  while a name only matches in the language the game is showing. */
  const searchKey = (id, picker = false) => String(picker ? (state.data?.forms?.[id]?.base ?? id) : id);

  /** Poll instead of sleeping a fixed time: resolves as soon as fn() is truthy (or null after `ms`). */
  async function waitFor(fn, ms = 1500, step = 40) {
    const t0 = Date.now();
    for (;;) {
      const v = fn();
      if (v || Date.now() - t0 > ms) return v || null;
      await sleep(step);
    }
  }

  /** The PC grid is virtualised: search for the mon when it is not rendered. */
  async function findPcCell(uid, save) {
    let cell = pcCellFor(uid);
    if (cell) return cell;
    const mon = monByUid(save, uid);
    if (!mon) return null;
    const input = document.querySelector('#pc-search');
    if (!input) return null;
    input.value = searchKey(mon.id);
    syncInput(input);
    return waitFor(() => pcCellFor(uid));
  }

  async function clearPcSearch() {
    const input = document.querySelector('#pc-search');
    if (!input || !input.value) return;
    input.value = '';
    syncInput(input);
    await sleep(350);
  }

  /** The Team/PC screen keeps type/region/rarity/shiny/fav/evo/rank filters besides the search box.
   *  An active filter hides the target mon even when findPcCell searches its dex id, so reset them
   *  all before applying. The game renders each active filter as a removable pill in #pc-active
   *  (bundle: data-clear="type:X"/"region:X"/"tier:X"/"shiny"/"fav"/"evo"/"rank"/"q", plus "all"
   *  when more than one is on). Clicking a pill runs the game's own reset handler; "all" clears
   *  every filter (and the query) in one click. Re-query each pass: a click re-renders the row. */
  async function clearPcFilters() {
    const active = document.querySelector('#pc-active');
    if (active) {
      let last = -1;
      for (let i = 0; i < 24; i++) {
        const all = active.querySelector('[data-clear="all"]');
        if (all) { all.click(); await sleep(150); break; }
        const pills = active.querySelectorAll('[data-clear]');
        if (!pills.length || pills.length === last) break;   // none left, or a click made no progress
        last = pills.length;
        pills[0].click();
        await sleep(150);
      }
    }
    await clearPcSearch();
  }

  function dragToSlot(cell, slot) {
    const cb = cell.getBoundingClientRect(), sb = slot.getBoundingClientRect();
    const cx = cb.left + cb.width / 2, cy = cb.top + cb.height / 2;
    const tx = sb.left + sb.width / 2, ty = sb.top + sb.height / 2;
    const fire = (type, x, y, target) => target.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, clientX: x, clientY: y,
      pointerId: 1, pointerType: 'mouse', button: 0, buttons: type === 'pointerup' ? 0 : 1, isPrimary: true
    }));
    fire('pointerdown', cx, cy, cell);
    fire('pointermove', cx + 24, cy + 12, cell);
    fire('pointermove', tx, ty, document.body);
    fire('pointerup', tx, ty, document.body);
  }

  /** The game's live drop container: once the full team slots scroll out of view the sticky
   *  mini bar (#team-mini.show) takes over (bundle: ee()), and drops must land on ITS slots.
   *  Dragging to the off-screen #team-slots rects while the mini bar shows is silently ignored. */
  const teamContainer = () => {
    const mini = document.querySelector('#team-mini');
    return mini && mini.classList.contains('show') ? mini : document.querySelector('#team-slots');
  };

  async function applyTeam(team) {
    log('info', 'apply: start', { mons: team.length });
    if (!await gotoTeamScreen()) { state.waiting = null; return { ok: false, error: '队伍界面不可用' }; }
    if (!readSave()) return { ok: false, error: '无存档' };
    await clearPcFilters();   // 先清空 PC 筛选（类型/地区/稀有度/闪光等），否则目标精灵被筛掉、按图鉴号也检索不到
    const desired = team.slice(0, 6).map(t => t.mon.uid);
    const slotEls = () => { const c = teamContainer(); return c ? [...c.children] : []; };
    if (slotEls().length < 6) return { ok: false, error: '未找到队伍槽位' };
    let done = 0, same = 0, failed = 0;
    for (let i = 0; i < desired.length; i++) {
      const uid = desired[i];
      if ((readSave().team || [])[i] === uid) { same++; continue; }   // already in the right slot
      let placed = false;
      for (let attempt = 0; attempt < 2 && !placed; attempt++) {
        const cur = readSave();
        const teamUids = (cur.team || []).slice();
        if (teamUids[i] === uid) { placed = true; break; }
        const from = teamUids.indexOf(uid);
        let slots = slotEls();
        // a zero-height target means the container is not rendered: fall back to the top of the screen
        if (!slots[i] || !slots[i].getBoundingClientRect().height) {
          window.scrollTo(0, 0); await sleep(300); slots = slotEls();
        }
        if (!slots[i]) break;
        // already in the team -> swap the two slots, otherwise pull it from the PC
        const cell = from >= 0 ? slots[from] : await findPcCell(uid, cur);
        if (!cell) { log('warn', 'apply: mon not found in the PC', { slot: i, uid }); await clearPcSearch(); break; }
        dragToSlot(cell, slots[i]);
        await sleep(700);
        await clearPcSearch();
        placed = (readSave().team || [])[i] === uid;
        if (!placed) log('warn', 'apply: drop did not land, retrying', { slot: i, uid, attempt, mini: !!document.querySelector('#team-mini.show') });
      }
      if (placed) done++; else failed++;
    }
    state.waiting = null;
    log('info', 'apply: done', { placed: done, already: same, failed, of: desired.length });
    return { ok: true, done, same, failed };
  }

  /* ------------------------------------------------------------------ *
   * 8b. PokéAPI (pokeapi.co) cross-check and the game's moves panel
   * ------------------------------------------------------------------ */
  async function pokeApiSpecies(name) {
    const key = 'api:' + name;
    if (state.apiCache[key]) return state.apiCache[key];
    const cached = store.get(key, null);
    if (cached) { state.apiCache[key] = cached; return cached; }
    const data = await httpGetJson('https://pokeapi.co/api/v2/pokemon/' + encodeURIComponent(name));
    const out = {
      types: (data.types || []).map(t => t.type.name),
      stats: {
        hp: data.stats?.[0]?.base_stat, atk: data.stats?.[1]?.base_stat, def: data.stats?.[2]?.base_stat,
        spa: data.stats?.[3]?.base_stat, spd: data.stats?.[4]?.base_stat, spe: data.stats?.[5]?.base_stat
      },
      learn: (data.moves || [])
        .filter(m => m.move && m.move.name)
        .map(m => {
          const vg = (m.version_group_details || []).find(v => v.move_learn_method?.name === 'level-up')
            || (m.version_group_details || [])[0];
          return { key: m.move.name, level: vg?.level_learned_at ?? 0 };
        })
    };
    store.set(key, out);
    state.apiCache[key] = out;
    return out;
  }

  /** Open the game's own moves panel for a Pokémon (the authoritative learnset). */
  async function showMovesPanel(uid) {
    if (!await gotoTeamScreen()) return false;
    document.querySelector('.mvd-root .dc-x')?.click();
    document.querySelector('.modal-root .dc-x')?.click();
    await sleep(250);
    let cell = await findPcCell(uid, readSave() || { mons: [] });
    if (!cell) {
      await clearPcSearch();
      // already in the team: open its slot instead
      cell = document.querySelector(`#team-slots .slot[data-uid="${uid}"]`);
    }
    if (!cell) return false;
    cell.click();
    await sleep(600);
    const mv = document.querySelector('.modal-root .dc-move');
    if (mv) mv.click();
    await sleep(500);
    await clearPcSearch();
    return !!mv;
  }

  /* ------------------------------------------------------------------ *
   * 8c. Shiny raids: boss, DPS scores, fastest clear
   * ------------------------------------------------------------------ */
  /** The raid boss of the picker header ("Raid vs X" / FR "Raid contre X"). */
  function raidContext() {
    const headEl = pickHead();
    const head = headEl?.querySelector('h2');
    if (!head || !state.data?.cfg?.RAID) return null;
    const txt = head.textContent.replace(/\s+/g, ' ').trim();
    if (!/raid/i.test(txt)) return null;
    // the boss sprite in the header carries its dex id — the h2 name is localized, the id is not
    const m = txt.match(PICKER_VS_RE);
    const id = +(headEl.querySelector('img[data-id]')?.dataset.id || 0) || (m ? speciesIdByName(m[1].trim()) : null);
    if (!id || !state.data.species[id]) return null;
    return { id, name: state.data.species[id].name };
  }
  /** The boss as a sim mon: level 100, shiny, with the raid HP/power knobs. */
  function raidBoss(rc) {
    const cfg = state.data.cfg;
    const raid = cfg.RAID || {};
    const boss = raid.BOSS || { HP: 3.3, POWER: .7, BST_REF: 500, HP_EXP: 1.8, POWER_EXP: 1 };
    const sp = state.data.species[rc.id];
    const mon = { id: rc.id, level: raid.LEVEL ?? 100, shiny: true, types: sp.types };
    const bst = Object.values(sp.stats).reduce((a, b) => a + b, 0);
    const scale = boss.BST_REF / bst;
    const adj = boss.ADJ?.[rc.id] ?? 1;
    const hpPower = (raid.hpPower ?? boss.HP) * Math.pow(scale, boss.HP_EXP) * adj;
    const dmgMult = (raid.power ?? boss.POWER) * Math.pow(scale, boss.POWER_EXP) * adj;
    return { mon, hpPower, dmgMult, maxHp: Math.floor(state.engine.maxHp(mon) * (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * ((cfg.RAID?.MINE ?? 2) * (1 + (cfg.RAID?.ALLIES ?? 2)) - 1)) * hpPower) };
  }
  /** Damage per round a mon puts into the raid boss (expected, accuracy-weighted). */
  function raidDps(mon, boss) {
    const mv = state.engine.bestMove(mon, boss.mon.types, boss.mon);
    if (!mv) return 0;
    const eff = effRaw(mv.type, boss.mon.types);
    const dmg = state.engine.damage(mon, boss.mon, mv, eff);
    const acc = state.engine.moveAcc(mv.key, mon);
    const out = dmg * (acc / 100);
    if (!Number.isFinite(out)) log('warn', 'raid: dps NaN', { id: mon.id, level: mon.level, mv: mv.key, dmg, acc, eff, hasChart: !!state.chart, hasEngine: !!state.engine });
    return out;
  }
  /** Annotate the raid suggestions with their DPS:
   *  - the community species cards in the picker (rp-pk, with my best copy under each),
   *  - the ally rows in the modal (their two mons summed). */
  function annotateRaidSuggestions() {
    const boss = state.raidBoss;
    if (!boss) return;
    // the community species suggestions in the picker sidebar
    document.querySelectorAll('#evt-pick .rp-pk').forEach(card => {
      if (card.querySelector('.pcopt-atk')) return;
      const img = card.querySelector('img[data-id]');
      const id = parseInt(img?.dataset.id, 10);
      if (!id || !state.data.species[id]) return;
      // my best copy of this species (the game shows it under the card)
      const save = readSave();
      const mine = save.mons.filter(m => m.id === id && canJoinTeam(save, m)).sort((a, b) => b.level - a.level)[0];
      const dps = raidDps({ id, level: Math.min(mine?.level ?? 100, 100), shiny: !!mine?.shiny }, boss);
      const tag = document.createElement('span');
      tag.className = 'pcopt-atk';
      tag.textContent = '攻击 ' + (dps >= 1000 ? (dps / 1000).toFixed(1) + 'k' : Math.round(dps));
      tag.style.cssText = 'position:absolute;left:3px;top:3px;font-size:15px;padding:2px 7px;border-radius:4px;background:color-mix(in srgb,var(--c) 72%,#000c);color:#fff;z-index:2';
      card.style.position = 'relative';
      card.prepend(tag);
    });
    // the ally modal rows: total-DPS badge on the ally's avatar, never inside the row flow
    document.querySelectorAll('.modal-root.open .raid-pick').forEach(row => {
      if (row.dataset.pcoptDps) return;
      const mons = [...row.querySelectorAll('.rt-mon')].map(m => {
        const img = m.querySelector('img[data-id]');
        const lvTxt = m.querySelector('.rt-lv')?.textContent || '100';
        const level = parseInt((lvTxt.match(/\d+/) || [100])[0], 10) || 100;
        const id = parseInt(img?.dataset.id, 10);
        return id && state.data.species[id] ? { id, level, shiny: /shiny/.test(img?.src || '') } : null;
      }).filter(Boolean);
      if (!mons.length) return;
      const dps = mons.reduce((a, m) => a + raidDps(m, boss), 0);
      row.dataset.pcoptDps = String(Math.round(dps));
      const tag = document.createElement('span');
      tag.className = 'pcopt-atk';
      tag.textContent = '攻击 ' + (dps >= 1000 ? (dps / 1000).toFixed(1) + 'k' : Math.round(dps));
      tag.style.cssText = 'position:absolute;right:-3px;bottom:-3px;font-size:15px;padding:2px 6px;border-radius:4px;background:color-mix(in srgb,var(--c) 72%,#000c);color:#fff;z-index:2;pointer-events:none';
      const port = row.querySelector('.ra-port') || row;
      port.style.position = 'relative';
      port.appendChild(tag);
    });
  }
  /** The two survival-weighted raid picks: provisional by raw DPS, then dps × min(alive rounds, R).
   *  The raid boss has no counter/burst, so its per-round damage is its best hit over TEAM_SIZE,
   *  scaled by the raid's dmgMult. Every owned mon is a candidate, scored at RAID.LEVEL (100), like
   *  the legend pool: the game's picker has no level gate, the level only sets the projection. */
  function raidPicks(boss, save) {
    const cfg = state.data.cfg;
    const levelCap = cfg.RAID?.LEVEL ?? 100;
    const size = Math.max(1, cfg.RAID?.MINE ?? 2);
    const mine = save.mons
      .filter(m => state.data.species[m.id])
      .map(m => {
        try {
          const proj = { id: m.id, level: levelCap, shiny: m.shiny, rank: m.rank, taste: m.taste, types: state.data.species[m.id].types };
          const dps = raidDps(proj, boss);
          const incoming = state.engine.bestDamage(boss.mon, proj) / Math.max(1, cfg.TEAM_SIZE) * boss.dmgMult;
          return { mon: m, proj, dps, hp: state.engine.maxHp(proj), alive: incoming > 0 ? state.engine.maxHp(proj) / incoming : 999 };
        } catch (e) {
          logError('raid: dps failed for ' + m.id, e);
          return { mon: m, proj: { id: m.id, level: levelCap, shiny: m.shiny }, dps: 0, hp: 0, alive: 0 };
        }
      })
      .sort((a, b) => b.dps - a.dps);
    // one per species (the game's rule), keep the highest-dps copy
    const seen = new Set();
    const uniq = mine.filter(x => !seen.has(x.mon.id) && seen.add(x.mon.id));
    const team = uniq.slice(0, size);
    const rounds = boss.maxHp / Math.max(1, team.reduce((a, t) => a + t.dps, 0));
    const ranked = uniq.slice().sort((a, b) => raidRankScore(b, rounds) - raidRankScore(a, rounds));
    return { ranked, team: ranked.slice(0, size), dps: team.reduce((a, t) => a + t.dps, 0), rounds };
  }
  /** Survival-weighted raid score: raw DPS, held back by the rounds the boss needs to KO the mon. */
  const raidRankScore = (x, killRounds) => x.dps * Math.min(x.alive, killRounds);

  /** The fastest clear: my best 2 picks + the 2 best allies, applied through the game's UI. */
  async function fastestClear(rc) {
    const boss = state.raidBoss;
    const save = readSave();
    const picks = raidPicks(boss, save);
    const team = picks.team.map(x => ({
      mon: x.mon, dps: x.dps, species: state.data.species[x.mon.id],
      proj: x.proj, base: { id: x.mon.id }, hp: x.hp, alive: x.alive,
    }));
    setScores('raid:' + rc.id, picks.ranked.map(x => ({
      uid: x.mon.uid, id: x.mon.id, level: x.mon.level, shiny: !!x.mon.shiny, rank: x.mon.rank || 0, raw: raidRankScore(x, picks.rounds),
    })));
    state.raidTeam = { key: 'raid:' + rc.id, team };
    const myDps = picks.dps;
    log('debug', 'raid: dps check', { myDps, perMon: team.map(t => [t.mon.id, Math.round(t.dps * 10) / 10]), levels: team.map(t => t.mon.level), alive: team.map(t => Math.round(t.alive * 10) / 10), bossHp: boss.maxHp, hpPower: boss.hpPower, dmgMult: boss.dmgMult });
    state.evtOdds = { key: 'raid:' + rc.id, text: `队伍 DPS ${myDps >= 1000 ? (myDps / 1000).toFixed(1) + 'k' : Math.round(myDps)} · ${displayName(rc.id)} ${Math.round(boss.maxHp / Math.max(1, myDps))} 回合` };
    log('info', 'raid: fastest clear', { boss: displayName(rc.id), picks: team.map(t => displayName(t.mon.id) + ' ' + Math.round(t.dps || 0)) });
    await applyToEventPicker(team);
    // allies: walk the game's ally slots and take the best row of each modal
    const allyDps = [];
    const grpButtons = [...document.querySelectorAll('#screen-raid .rc-grp')];
    for (const grp of grpButtons.slice(1)) {
      grp.click();
      let modal = null;
      for (let i = 0; i < 20; i++) { await sleep(250); modal = document.querySelector('.modal-root.open'); if (modal?.querySelector('.raid-pick')) break; }
      if (!modal) break;
      annotateRaidSuggestions();
      await sleep(300);
      const rows = [...modal.querySelectorAll('.raid-pick')]
        .map(row => ({ row, dps: parseFloat(row.dataset.pcoptDps || '0') }))
        .sort((a, b) => b.dps - a.dps);
      if (!rows.length) break;
      allyDps.push(rows[0].dps);
      log('info', 'raid: ally picked', { dps: rows[0].dps });
      rows[0].row.click();
      await sleep(600);
      modal.querySelector('.dc-x')?.click();
      await sleep(500);
    }
    const slotDps = () => [...document.querySelectorAll('#screen-raid .rc-grp')].slice(1).reduce((sum, grp) =>
      sum + [...grp.querySelectorAll('.rt-mon')].map(m => {
        const img = m.querySelector('img[data-id]');
        const lv = parseInt(((m.querySelector('.rt-lv')?.textContent || '100').match(/\d+/) || [100])[0], 10) || 100;
        const id = parseInt(img?.dataset.id, 10);
        return id && state.data.species[id] ? { id, level: lv, shiny: /shiny/.test(img?.src || '') } : null;
      }).filter(Boolean).reduce((a, mon) => a + raidDps(mon, boss), 0), 0);
    const walkDps = allyDps.reduce((a, b) => a + b, 0);
    const allyTotal = Math.max(walkDps, slotDps());
    const total = myDps + allyTotal;
    state.evtOdds = { key: 'raid:' + rc.id, text: `队伍 DPS ${total >= 1000 ? (total / 1000).toFixed(1) + 'k' : Math.round(total)}（我方 ${Math.round(myDps)} + 队友 ${Math.round(allyTotal)}）· ${displayName(rc.id)} ${Math.round(boss.maxHp / Math.max(1, total))} 回合击破` };
    refreshUi();
  }

  /* ------------------------------------------------------------------ *
   * 8d. Inside the game: my controls next to its own "Optimize" button
   * ------------------------------------------------------------------ */
  function speciesIdByName(name) {
    const lang = i18n();
    for (const [k, v] of Object.entries(lang?.pokemon || {})) {
      if ((Array.isArray(v) ? v[0] : v) === name) return +k;
    }
    for (const [k, sp] of Object.entries(state.data?.species || {})) {
      if (sp.name === name) return +k;
    }
    return null;
  }

  /** The elite tier a picker header names: "Elite I vs Zapdos", "Élite 1 contre Zapdos". 0 outside elite. */
  function eliteTier(txt) {
    // v0.6's ✦ (chromatic) elite sits one row above rank V; the game logs it as tier 6
    if (/(?:[eé]lite|精英)\s*[✦✧]|[✦✧]\s*(?:[eé]lite|精英)/i.test(txt)) return 6;
    const m = txt.match(/(?:elite|élite|精英)\s*([IVX]+|\d+)\b/i);
    if (!m) return 0;
    const roman = { I: 1, V: 5, X: 10 };
    if (/^\d+$/.test(m[1])) return +m[1];
    const s = m[1].toUpperCase();
    let n = 0;
    for (let i = 0; i < s.length; i++) n += roman[s[i]] < roman[s[i + 1]] ? -roman[s[i]] : roman[s[i]];
    return n;
  }

  /** What the game's team picker is open for (the boss and the elite tier, from its header). */
  function pickerContext() {
    const headEl = pickHead();
    const head = headEl?.querySelector('h2');
    if (!head || !state.legends || !state.data) return null;
    const txt = head.textContent.replace(/\s+/g, ' ').trim();
    const m = txt.match(PICKER_VS_RE);
    // same as raids: the header sprite carries the boss id, the name is localized
    const id = +(headEl.querySelector('img[data-id]')?.dataset.id || 0) || (m ? speciesIdByName(m[1].trim()) : null);
    if (id == null) return null;
    const zone = state.legends.zones.find(z => z.id === id);
    if (!zone) return null;
    return { zone, tier: eliteTier(txt) };
  }

  /** The underground team picker ("Équipe N · Souterrain" / "Team N · Underground"): the theme
   *  is matched structurally on its opponent types, so both language packs work. */
  function undergroundContext() {
    const headEl = pickHead();
    const head = headEl?.querySelector('h2');
    const U = state.data?.cfg?.UNDERGROUND;
    if (!head || !U) return null;
    const txt = head.textContent.replace(/\s+/g, ' ').trim();
    if (!/souterrain|underground|地下通道/i.test(txt)) return null;
    const label = headEl.querySelector('.ug-theme')?.textContent.trim() || '';
    const themes = U.THEMES || [];
    const badges = [...headEl.querySelectorAll('.ug-foes .type[data-type]')].map(el => el.dataset.type);
    const theme = (badges.length ? themes.find(t => (t.types || []).length === badges.length && t.types.every(x => badges.includes(x))) : null)
      || themes.find(t => t.name === label) || themes.find(t => t.key === label) || null;
    // the picker's team key is "under:<bay>"; the header names the bay from 1
    const bay = (txt.match(/(?:équipe|equipe|team|队伍)\s*(\d+)/i) || [])[1];
    const bayIdx = bay ? +bay - 1 : null;
    return theme ? { theme, size: U.TEAM ?? 3, bay: bayIdx, eventKey: bayIdx != null ? 'under:' + bayIdx : null } : null;
  }

  /** The theme's guards, the game's guardsOf: the top-BST final species of the open dex with its types. */
  function undergroundFoes(theme, data, save) {
    const U = data.cfg.UNDERGROUND;
    const bst = sp => Object.values(sp.stats || {}).reduce((a, b) => a + b, 0);
    const finalOnly = id => !(data.evo[id] || []).some(e => data.species[e.to]);
    // the game reads every finished region's dex; the furthest open dex is a safe stand-in
    const open = data.regions.filter(r => r.dex && (save?.adv?.unlocked ?? 0) >= firstChapterOf(data, r.key));
    const hi = Math.max(151, ...open.map(r => r.dex[1]));
    const pick = (lo, top) => Object.values(data.species)
      .filter(sp => sp.id >= lo && sp.id <= top && !legendSp(sp) && !sp.baby && !sp.unique
        && finalOnly(sp.id) && sp.types.some(t => (theme.types || []).includes(t)))
      .sort((a, b) => bst(b) - bst(a))
      .slice(0, U.GUARD_POOL ?? 10);
    const list = pick(387, 493);
    const guards = list.length ? list : pick(1, hi);
    return guards.map(sp => ({
      // the game's guard node: statMult = GUARD_MULT on every stat (HP included), not only on HP
      id: sp.id, level: data.cfg.MAX_LEVEL, weight: 2, kind: 'static', source: theme.name,
      statMult: U.GUARD_MULT ?? 2, hpMult: 1, damageMult: data.cfg.ENEMY_DAMAGE?.static ?? 1,
    }));
  }

  /** CONFIG.UNDERGROUND has no region field: the game hardcodes which side of the link this
   *  activity belongs to. can(mon,'region','sinnoh') in the module's own E() (@1257327) and in the
   *  team editor's allow (@2837412); even the wallet runs on t.groupOf('sinnoh') (@1253913), and
   *  SCENE/PLACE are 'sinnoh-souterrains-sinnoh' / 'Souterrains'. */
  const UNDERGROUND_REGION = 'sinnoh';

  /**
   * The game's Underground.E(mon) (@1257327) for the whole PC at once, minus the two checks
   * projectCandidates already does (in $.mons / away). Everything here is what the game's own
   * picker greys out with a lockToast:
   *  - "En run à la Fabrique de Bonbons." -> R(): a.CandyRun.run().mons[].src; the state is
   *    $.candy (@1341513) and de() (@1345293) returns whatever it holds, with no day reset, so the
   *    raw list is the faithful mirror;
   *  - "Déjà parti aujourd'hui." -> xe().used[], and xe() (@1255452) clears the map the moment the
   *    Paris day changes, so marks under a stale under.day must not exclude anything today.
   * (The editor's third lock, "Éq. {n}", is the same slot membership awayUids already covers.)
   */
  function undergroundBlocked(save, at = Date.now()) {
    const out = new Set();
    for (const m of save?.candy?.run?.mons || []) if (m?.src) out.add(m.src);
    const used = underDay(save, at)?.used || {};
    for (const [uid, on] of Object.entries(used)) if (on) out.add(uid);
    return out;
  }

  /** Epoch ms of the next Paris midnight — the game's P().dayEnds(), where the underground quota rolls.
   *  Read through the same Europe/Paris calendar parisDayIndex counts on: the wall clock is shifted back
   *  by its own offset, so a DST day (23 or 25 hours) lands on the right instant. */
  function parisDayEnds(at = Date.now()) {
    const f = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Paris', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const p = Object.fromEntries(f.formatToParts(at).map(x => [x.type, x.value]));
    const offset = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - at;
    return (parisDayIndex(at) + 1) * 864e5 - offset;
  }

  /**
   * One mon's lock on the underground team editor (bundle @2848500), in the game's own order:
   *   inCandy -> "Fabrique"; the other bay's map Nt -> "Éq. {n}"; today().used -> "⏱ {dayEnds - now}".
   * The bay being edited is missing from Nt by construction, so its own team is never locked, and the
   * region gate is the editor's allow(): a mon on the other side of the link is not listed at all
   * rather than greyed out — that is undergroundLockedRows' filter, not a lock.
   */
  function undergroundLock(save, uid, bay, at = Date.now()) {
    const key = String(uid);
    if ((save?.candy?.run?.mons || []).some(m => String(m?.src) === key)) {
      return { tag: '糖厂', why: '这只宝可梦正在糖果工厂里跑图，这趟远征期间都派不了。' };
    }
    const slots = save?.under?.slots || [];
    for (let i = 0; i < slots.length; i++) {
      if (i === bay) continue;
      if ((slots[i]?.mons || []).some(m => String(m?.uid) === key)) {
        return { tag: `队 ${i + 1}`, why: `这只宝可梦已经在远征队 ${i + 1} 里，同一只不能同时上两条远征。` };
      }
    }
    const used = underDay(save, at)?.used || {};
    if (used[key] || used[uid]) {
      const left = Math.max(0, parisDayEnds(at) - at);
      return {
        tag: `⏱ ${Math.floor(left / 36e5)}时${Math.floor(left % 36e5 / 6e4)}分`,
        why: '今天已经派出过了，巴黎日切前不能再次派出（还剩 ' + Math.ceil(left / 6e4) + ' 分钟）。',
      };
    }
    return null;
  }

  /** The mons the game still shows on this screen but greys out: owned, in the PC (pension / market /
   *  trade rows are not in allMons() at all), on the Sinnoh side of the link, and locked by one of the
   *  rules above. One row per species — the grid keeps one cell per species anyway — strongest copy. */
  function undergroundLockedRows(save, data, bay, at = Date.now()) {
    if (!save?.mons || !data?.species) return [];
    const away = awayUids(save, { linkStash: false });
    const bays = new Set();
    for (const slot of save.under?.slots || []) for (const m of slot?.mons || []) if (m?.uid != null) bays.add(String(m.uid));
    const out = new Map();
    for (const m of save.mons) {
      const sp = data.species[m.id];
      if (!sp || !canUseForRegion(save, m, UNDERGROUND_REGION)) continue;
      if (away.has(m.uid) && !bays.has(String(m.uid))) continue;
      const lock = undergroundLock(save, m.uid, bay, at);
      if (!lock) continue;
      const cur = out.get(m.id);
      if (!cur || (m.level ?? 0) > (cur.mon.level ?? 0)) out.set(m.id, { mon: m, species: sp, lock });
    }
    return [...out.values()].sort((a, b) => (b.mon.level ?? 0) - (a.mon.level ?? 0));
  }

  /** The six veins are the game's own coinages and are not in the language pack: name them by key,
   *  fall back to the shipped label so a renamed or added theme still reads. */
  const ZH_UG_THEME = { flooded: '水漫坑道', volcanic: '火山坑道', crystal: '水晶坑道', dark: '幽暗坑道', ancient: '远古坑道', galleries: '岩层回廊' };
  const zhUgTheme = th => th ? (ZH_UG_THEME[th.key] || th.name || th.key) : '';

  /** H() plus Me(): the underground record with the day rolled. The game zeroes sent/used lazily the
   *  moment the Paris key moves, so a save from yesterday must read as a full quota and nobody locked.
   *  Read-only: nothing here writes back, the game rolls it on its own next write. */
  function underDay(save, at = Date.now()) {
    const under = save?.under;
    if (!under) return null;
    const stamp = under.day ? Date.parse(under.day + 'T00:00:00Z') : NaN;
    return Number.isFinite(stamp) && parisDayIndex(stamp) === parisDayIndex(at)
      ? under : { ...under, sent: 0, used: {} };
  }

  /** Y()/be()/fa()/ee()/Ve()/j()/W(): what may still be sent today, how many bays exist, what the next
   *  bay costs and which start depths the record has opened. Every knob has the shipped fallback so a
   *  renamed constant leaves a stale number on screen instead of hiding the card. */
  function underQuota(save, at = Date.now()) {
    const U = state.data?.cfg?.UNDERGROUND, today = underDay(save, at);
    if (!U || !today) return null;
    const bought = Math.min(+today.extra || 0, (U.SLOT_BUY || []).length);
    const sent = +today.sent || 0;
    const perDay = (U.PER_DAY ?? 8) + (U.PER_BOUGHT || []).slice(0, bought).reduce((a, n) => a + (+n || 0), 0);
    const best = +today.best || 0;
    return {
      bought, perDay, sent, best, left: Math.max(0, perDay - sent),
      bays: Math.max((U.SLOTS || 0) + bought, (today.slots || []).length),
      slots: today.slots || [], next: today.next || {}, miles: today.miles || {},
      gain: (U.PER_BOUGHT || [])[bought] ?? 0, price: (U.SLOT_BUY || [])[bought] ?? null,
      badge: U.OPEN_BADGE || null, open: (save?.adv?.badges || []).includes(U.OPEN_BADGE),
      starts: [1, ...(U.START_FLOORS || []).filter(f => best >= f)], cap: U.FLOORS ?? 1000,
    };
  }

  /** fe()/ce()/ne() and the per-floor rolls the node builder hangs on a depth: the guard cadence, the
   *  camp chance and the extra fights that fade in between EXTRA_FIGHTS.FROM and .TO. `scale` is the
   *  whole enemy stat multiplier — the deep-floor curve, the guard multiplier and RANK_STAT^rank, which
   *  is how the engine itself prices a ranked foe. */
  function underFloor(floor) {
    const cfg = state.data?.cfg || {}, U = cfg.UNDERGROUND;
    if (!U) return null;
    const f = Math.max(1, Math.floor(+floor || 1)), fr = U.FOE_RANKS, top = U.RANK_MAX ?? 5;
    let band = null;
    if (fr && f >= fr.FROM) {
      const v = (f - fr.FROM) / (fr.EVERY ?? 50);
      band = v >= top ? { low: top, high: top, p: 1 } : { low: Math.floor(v), high: Math.min(top, Math.floor(v) + 1), p: v % 1 };
    }
    const rank = band ? band.low + band.p : 0;
    const every = U.GUARD_EVERY ?? 10, gm = U.GUARD_MULT ?? 2, guard = every > 0 && f % every === 0;
    const deep = fr ? 1 + Math.max(0, f - (fr.FROM + top * (fr.EVERY ?? 50))) * (fr.AFTER || 0) : 1;
    const ef = U.EXTRA_FIGHTS;
    return {
      floor: f, guard, band, deep, rank, camp: U.CAMP ?? .17,
      level: Math.min(100, Math.round((U.LV0 ?? 30) + (f - 1) * (U.STEP ?? .7))),
      statMult: deep,
      extra: ef && f > ef.FROM ? (ef.MAX ?? 0) * Math.min(1, (f - ef.FROM) / Math.max(1, (ef.TO ?? 1) - ef.FROM)) : 0,
      scale: deep * (guard ? gm : 1) * Math.pow(cfg.RANK_STAT ?? 1, rank),
    };
  }

  /** The floor where fe() stops climbing — the game derives it from the same two knobs. */
  function underLevelCap() {
    const U = state.data?.cfg?.UNDERGROUND;
    return U ? Math.ceil((100 - (U.LV0 ?? 30)) / (U.STEP ?? .7)) + 1 : null;
  }

  /** V() and K(): one floor's wall time. WALL_FROM only lists the start depths that differ from
   *  WALL_MS, and the slow index is how many members were still standing on the previous floor. */
  function underWallMs(from, alive) {
    const U = state.data?.cfg?.UNDERGROUND;
    if (!U) return null;
    const base = U.WALL_FROM && +U.WALL_FROM[from] > 0 ? +U.WALL_FROM[from] : (U.WALL_MS ?? 45e3);
    const slow = (U.WALL_SLOW || [1, 1, 1, 1])[Math.max(0, Math.min(3, Math.floor(+alive || 0)))] ?? 1;
    return base * slow;
  }
  /** FLOOR_EXTRA on top of the wall, back in ms: what one cleared floor costs on the run's clock. */
  function underFloorMs(from, alive) {
    const U = state.data?.cfg?.UNDERGROUND, w = underWallMs(from, alive);
    return w == null ? null : ((U.FLOOR_EXTRA ?? .83) + w / (U.STEP_MS ?? 2800)) * (U.STEP_MS ?? 2800);
  }

  /** Re()×Ce(): the drop multiplier a run carries. The stored lm only counts while it still equals
   *  the live LOOT_MULT, which is how the game decides a dispatched run keeps its bonus. */
  function underMult(from, lm) {
    const U = state.data?.cfg?.UNDERGROUND;
    if (!U) return null;
    const g = +U.LOOT_MULT || 1;
    return ((U.START_BONUS && +U.START_BONUS[from]) || 1) * (+lm === g ? g : 1);
  }

  /** Je(): which LOOT.BANDS row a floor pays at. */
  function underBand(floor) {
    const bands = state.data?.cfg?.UNDERGROUND?.LOOT?.BANDS || [];
    let i = 0;
    bands.forEach((b, n) => { if (+floor >= +b) i = n; });
    return i;
  }

  /** What the floors a run has yet to clear pay, from..to inclusive: FIGHT on every one and GUARD_SHARDS
   *  on the guard floors, plus the wall and guard rolls behind them. The game carries a random remainder
   *  (Ae), so these are the guaranteed figures only — items, geodes, plates and fossils stay inside the rolls. */
  function underExpect(from, to, mult) {
    const U = state.data?.cfg?.UNDERGROUND, L = U?.LOOT;
    if (!L || !(+to >= +from)) return null;
    const m = +mult || 1, every = U.GUARD_EVERY ?? 10;
    let money = 0, shards = 0, rolls = 0, guards = 0, extra = 0;
    for (let f = +from; f <= +to; f++) {
      const b = underBand(f), guard = every > 0 && f % every === 0;
      money += (L.FIGHT?.[b] || 0) * m;
      rolls += (L.WALL_ROLLS ?? 2) + (guard ? (L.GUARD_ROLLS ?? 2) : 0);
      if (guard) { shards += (L.GUARD_SHARDS?.[b] || 0) * m; guards++; }
      extra += underFloor(f)?.extra || 0;
    }
    return { money, shards, rolls, guards, extra };
  }

  /** The loot rows of the floors already walked, read the way the game's own tally does: one array per
   *  floor number, the floors before the start depth empty. */
  function underTaken(res, floor) {
    const out = { money: 0, shards: 0, items: 0, geodes: 0, plates: 0, fossils: 0 };
    for (const rows of (Array.isArray(res?.loot) ? res.loot : []).slice(0, Math.max(0, Math.floor(+floor || 0)))) {
      for (const x of rows || []) {
        if (!x) continue;
        if (x.k === 'money') out.money += +x.n || 0;
        else if (x.k === 'shards') out.shards += +x.n || 0;
        else if (x.k === 'item') out.items++;
        else if (x.k === 'geode') out.geodes++;
        else if (x.k === 'plate') out.plates++;
        else if (x.k === 'fossil') out.fossils++;
      }
    }
    return out;
  }

  /** Mt(): how deep a dispatched team is right now. res.at holds the cumulative STEP_MS ticks of each
   *  floor, so the live depth is just how many marks the elapsed ticks have passed; a finished run
   *  reports the planned depth, and only a player recall counts as pulled out early. */
  function underProgress(slot, at = Date.now()) {
    const U = state.data?.cfg?.UNDERGROUND;
    if (!slot || !U) return null;
    const step = U.STEP_MS ?? 2800, marks = Array.isArray(slot.res?.at) ? slot.res.at : [];
    const recalled = slot.recalled != null;
    const done = recalled || at >= (slot.end ?? Infinity);
    const ticks = ((recalled ? +slot.recalled : at) - (+slot.start || at)) / step;
    let floor = 0;
    while (floor < marks.length && marks[floor] <= ticks) floor++;
    if (done && !recalled) floor = +slot.res?.floors || 0;
    return {
      floor, done, recalled, goal: +slot.res?.floors || 0,
      next: floor < marks.length ? (+slot.start || at) + marks[floor] * step : null,
      ends: slot.end != null ? +slot.end : null,
    };
  }

  /** Dashboard signature slice for the expedition card: the depth of every bay (what the card prints)
   *  and the countdown to its next floor in 10-second buckets, so the panel repaints when a number on
   *  screen changes and stays put otherwise. */
  function underUiSig(save, at = Date.now()) {
    const q = underQuota(save, at);
    if (!q || !q.open) return '';
    return [q.left, q.best, q.bays, q.price, itemCount(save, 'event-shard'), q.sent,
      ...q.slots.map((s, i) => {
        const p = underProgress(s, at) || {};
        return [(s.bay == null ? i : s.bay), p.floor, p.goal, p.done ? 1 : '', p.recalled ? 1 : '',
          p.next ? Math.ceil(Math.max(0, p.next - at) / 1e4) : ''].join('~');
      })].join(';');
  }

  function oddsText(o) {
    if (!o) return '';
    if (o.winChance < 0.02) return `胜率 ~0% · 当前队伍还无法取胜`;
    return `胜率 ${Math.max(1, Math.round(o.winChance * 100))}% · ${o.rounds} 回合 ≈ ${fmtTime(o.runMs)}/次`
      + ` · 捕获 ${(o.pCatch * 100).toFixed(1)}%/次`
      + ` · 约 ${o.attempts < 10 ? o.attempts.toFixed(1) : Math.round(o.attempts)} 次 ≈ ${fmtTime(o.totalMs)}`
      + (o.attempts > (state.data?.cfg?.RAID_PITY ?? 150) * 0.9 ? '（保底）' : '');
  }

  /** Drag a PC cell of the game's picker into one of its team slots. */
  async function applyToEventPicker(team) {
    const slots = $$('#evt-team .slot');
    if (!slots.length) return 0;
    const input = document.querySelector('#evt-search');
    let done = 0;
    // a drag cannot remove a slot: a shorter team leaves the old trailing mons where the game's own write would clear them
    for (let i = 0; i < Math.min(team.length, slots.length); i++) {
      const uid = team[i].mon.uid;
      const slot = $$('#evt-team .slot')[i];
      if (!slot) break;
      if (slot.dataset.uid === uid) { done++; continue; }        // already in that slot
      // already in the team -> drag its slot; otherwise pull it from the PC
      let cell = $$('#evt-team .slot').find(s => s.dataset.uid === uid)
        || document.querySelector(`#evt-pc .pc-cell[data-uid="${uid}"]`);
      if (!cell && input) {
        const mon = monByUid(readSave(), uid);
        input.value = mon ? searchKey(mon.id, true) : '';
        syncInput(input);
        cell = await waitFor(() => document.querySelector(`#evt-pc .pc-cell[data-uid="${uid}"]`));
      }
      if (!cell) continue;
      dragToSlot(cell, slot);
      await sleep(600);
      done++;
    }
    if (input && input.value) { input.value = ''; syncInput(input); }
    return done;
  }

  /** Add my controls beside the game's own "Optimize" button, inside its team picker.
   *  Raids get the fastest-clear button + DPS badges; legend zones get the odds + team. */
  async function injectPickerUi() {
    const head = pickHead();
    if (!head) return;
    if (!state.engine) { try { await ensureData(); } catch { return; } }
    if (!head.isConnected) return;
    const rc = raidContext();
    if (rc) {
      state.raidBoss = raidBoss(rc);
      mountRaidBox(rc);
      mountHeaderButton('raid', '⚡ 最快通关', '用 DPS 最高的选择填满我的槽位和队友',
        () => runRaidClear(rc), state.raidBusy);
      annotateRaidSuggestions();
      markRecommended(); markScores();
      return;
    }
    const ctx = pickerContext();
    if (ctx) {
      mountLegendBox(ctx);
      if (ctx.tier > 0) mountEliteOptButton(ctx);
      mountHeaderButton('legend', '✨ 优化+', '模拟战斗（克制、爆发、异常状态）并优化队伍',
        () => runLegendOptimizer(), state.busy);
      markRecommended(); markScores();
      return;
    }
    const ug = undergroundContext();
    if (ug) {
      mountUndergroundBox(ug);
      mountHeaderButton('underground', '⛏ 优化+', '对抗该主题守卫（属性 ×2）的最佳 3 只队伍',
        () => runUndergroundOptimizer(), state.busy);
      markRecommended(); markScores();
      return;
    }
    /* The picker overlay is shared by every activity, but the filter bar and the PC grid live
     * outside the header the game rewrites, so an unmodelled picker (candy factory, Pokébloc boss,
     * elite league …) has to tear down what the previous session injected: score chips, the 评分 ↓
     * chip and the sorted grid. Without this the chip stays on screen with nothing left to sort. */
    state.raidBoss = null;
    markRecommended(); markScores();
  }

  /* ------------------------------------------------------------------ *
   * 9. UI
   * ------------------------------------------------------------------ */
  const state = {
    data: null, chart: null, chartSource: '', engine: null, learnAll: null,
    events: null, team: null,
    preset: 'offense', errors: [], busy: false, eligible: 0,
    apiCache: {}, info: {}, legends: null, legBoss: null, legTier: 0, legTeam: null, waiting: null,
    evtOdds: null, loading: null,
    league: false, leagueInfo: null, legOdds: null,
    segments: null, switching: false, selfClick: false, manual: null,
    hunt: null, huntSel: null, loop: null, loopSel: null,
    lastMonUid: null, candy: null, candyClick: null, candyGate: null, candyMode: 'waste',
    farmGen: 0, farmBusy: false, farmStatus: '', dashTab: 'farm',
    scores: null, scoreSort: false, raidTeam: null, raidBusy: false, mvd: null, tplMsg: '', gemAll: false,
    megaThreat: null
  };

  /** A button run starts: clear the old errors and show the busy state. */
  const startRun = () => { state.busy = true; state.errors = []; refreshUi(); };
  /** The save every run needs; reports the missing-save error and returns null when there is none. */
  function requireSave() {
    const save = readSave();
    if (!save) { state.errors = ['未找到存档']; state.busy = false; refreshUi(); }
    return save;
  }

  /* ===== 汉化名称数据（PokeAPI 官方简体中文名 + 手工补充；仅供显示，不参与任何逻辑比较） ===== */
  const ZH_SPECIES = {"1":"妙蛙种子","2":"妙蛙草","3":"妙蛙花","4":"小火龙","5":"火恐龙","6":"喷火龙","7":"杰尼龟","8":"卡咪龟","9":"水箭龟","10":"绿毛虫","11":"铁甲蛹","12":"巴大蝶","13":"独角虫","14":"铁壳蛹","15":"大针蜂","16":"波波","17":"比比鸟","18":"大比鸟","19":"小拉达","20":"拉达","21":"烈雀","22":"大嘴雀","23":"阿柏蛇","24":"阿柏怪","25":"皮卡丘","26":"雷丘","27":"穿山鼠","28":"穿山王","29":"尼多兰","30":"尼多娜","31":"尼多后","32":"尼多朗","33":"尼多力诺","34":"尼多王","35":"皮皮","36":"皮可西","37":"六尾","38":"九尾","39":"胖丁","40":"胖可丁","41":"超音蝠","42":"大嘴蝠","43":"走路草","44":"臭臭花","45":"霸王花","46":"派拉斯","47":"派拉斯特","48":"毛球","49":"摩鲁蛾","50":"地鼠","51":"三地鼠","52":"喵喵","53":"猫老大","54":"可达鸭","55":"哥达鸭","56":"猴怪","57":"火暴猴","58":"卡蒂狗","59":"风速狗","60":"蚊香蝌蚪","61":"蚊香君","62":"蚊香泳士","63":"凯西","64":"勇基拉","65":"胡地","66":"腕力","67":"豪力","68":"怪力","69":"喇叭芽","70":"口呆花","71":"大食花","72":"玛瑙水母","73":"毒刺水母","74":"小拳石","75":"隆隆石","76":"隆隆岩","77":"小火马","78":"烈焰马","79":"呆呆兽","80":"呆壳兽","81":"小磁怪","82":"三合一磁怪","83":"大葱鸭","84":"嘟嘟","85":"嘟嘟利","86":"小海狮","87":"白海狮","88":"臭泥","89":"臭臭泥","90":"大舌贝","91":"刺甲贝","92":"鬼斯","93":"鬼斯通","94":"耿鬼","95":"大岩蛇","96":"催眠貘","97":"引梦貘人","98":"大钳蟹","99":"巨钳蟹","100":"霹雳电球","101":"顽皮雷弹","102":"蛋蛋","103":"椰蛋树","104":"卡拉卡拉","105":"嘎啦嘎啦","106":"飞腿郎","107":"快拳郎","108":"大舌头","109":"瓦斯弹","110":"双弹瓦斯","111":"独角犀牛","112":"钻角犀兽","113":"吉利蛋","114":"蔓藤怪","115":"袋兽","116":"墨海马","117":"海刺龙","118":"角金鱼","119":"金鱼王","120":"海星星","121":"宝石海星","122":"魔墙人偶","123":"飞天螳螂","124":"迷唇姐","125":"电击兽","126":"鸭嘴火兽","127":"凯罗斯","128":"肯泰罗","129":"鲤鱼王","130":"暴鲤龙","131":"拉普拉斯","132":"百变怪","133":"伊布","134":"水伊布","135":"雷伊布","136":"火伊布","137":"多边兽","138":"菊石兽","139":"多刺菊石兽","140":"化石盔","141":"镰刀盔","142":"化石翼龙","143":"卡比兽","144":"急冻鸟","145":"闪电鸟","146":"火焰鸟","147":"迷你龙","148":"哈克龙","149":"快龙","150":"超梦","151":"梦幻","152":"菊草叶","153":"月桂叶","154":"大竺葵","155":"火球鼠","156":"火岩鼠","157":"火暴兽","158":"小锯鳄","159":"蓝鳄","160":"大力鳄","161":"尾立","162":"大尾立","163":"咕咕","164":"猫头夜鹰","165":"芭瓢虫","166":"安瓢虫","167":"圆丝蛛","168":"阿利多斯","169":"叉字蝠","170":"灯笼鱼","171":"电灯怪","172":"皮丘","173":"皮宝宝","174":"宝宝丁","175":"波克比","176":"波克基古","177":"天然雀","178":"天然鸟","179":"咩利羊","180":"茸茸羊","181":"电龙","182":"美丽花","183":"玛力露","184":"玛力露丽","185":"树才怪","186":"蚊香蛙皇","187":"毽子草","188":"毽子花","189":"毽子棉","190":"长尾怪手","191":"向日种子","192":"向日花怪","193":"蜻蜻蜓","194":"乌波","195":"沼王","196":"太阳伊布","197":"月亮伊布","198":"黑暗鸦","199":"呆呆王","200":"梦妖","201":"未知图腾","202":"果然翁","203":"麒麟奇","204":"榛果球","205":"佛烈托斯","206":"土龙弟弟","207":"天蝎","208":"大钢蛇","209":"布鲁","210":"布鲁皇","211":"千针鱼","212":"巨钳螳螂","213":"壶壶","214":"赫拉克罗斯","215":"狃拉","216":"熊宝宝","217":"圈圈熊","218":"熔岩虫","219":"熔岩蜗牛","220":"小山猪","221":"长毛猪","222":"太阳珊瑚","223":"铁炮鱼","224":"章鱼桶","225":"信使鸟","226":"巨翅飞鱼","227":"盔甲鸟","228":"戴鲁比","229":"黑鲁加","230":"刺龙王","231":"小小象","232":"顿甲","233":"多边兽２型","234":"惊角鹿","235":"图图犬","236":"无畏小子","237":"战舞郎","238":"迷唇娃","239":"电击怪","240":"鸭嘴宝宝","241":"大奶罐","242":"幸福蛋","243":"雷公","244":"炎帝","245":"水君","246":"幼基拉斯","247":"沙基拉斯","248":"班基拉斯","249":"洛奇亚","250":"凤王","251":"时拉比","252":"木守宫","253":"森林蜥蜴","254":"蜥蜴王","255":"火稚鸡","256":"力壮鸡","257":"火焰鸡","258":"水跃鱼","259":"沼跃鱼","260":"巨沼怪","261":"土狼犬","262":"大狼犬","263":"蛇纹熊","264":"直冲熊","265":"刺尾虫","266":"甲壳茧","267":"狩猎凤蝶","268":"盾甲茧","269":"毒粉蛾","270":"莲叶童子","271":"莲帽小童","272":"乐天河童","273":"橡实果","274":"长鼻叶","275":"狡猾天狗","276":"傲骨燕","277":"大王燕","278":"长翅鸥","279":"大嘴鸥","280":"拉鲁拉丝","281":"奇鲁莉安","282":"沙奈朵","283":"溜溜糖球","284":"雨翅蛾","285":"蘑蘑菇","286":"斗笠菇","287":"懒人獭","288":"过动猿","289":"请假王","290":"土居忍士","291":"铁面忍者","292":"脱壳忍者","293":"咕妞妞","294":"吼爆弹","295":"爆音怪","296":"幕下力士","297":"铁掌力士","298":"露力丽","299":"朝北鼻","300":"向尾喵","301":"优雅猫","302":"勾魂眼","303":"大嘴娃","304":"可可多拉","305":"可多拉","306":"波士可多拉","307":"玛沙那","308":"恰雷姆","309":"落雷兽","310":"雷电兽","311":"正电拍拍","312":"负电拍拍","313":"电萤虫","314":"甜甜萤","315":"毒蔷薇","316":"溶食兽","317":"吞食兽","318":"利牙鱼","319":"巨牙鲨","320":"吼吼鲸","321":"吼鲸王","322":"呆火驼","323":"喷火驼","324":"煤炭龟","325":"跳跳猪","326":"噗噗猪","327":"晃晃斑","328":"大颚蚁","329":"超音波幼虫","330":"沙漠蜻蜓","331":"刺球仙人掌","332":"梦歌仙人掌","333":"青绵鸟","334":"七夕青鸟","335":"猫鼬斩","336":"饭匙蛇","337":"月石","338":"太阳岩","339":"泥泥鳅","340":"鲶鱼王","341":"龙虾小兵","342":"铁螯龙虾","343":"天秤偶","344":"念力土偶","345":"触手百合","346":"摇篮百合","347":"太古羽虫","348":"太古盔甲","349":"丑丑鱼","350":"美纳斯","351":"飘浮泡泡","352":"变隐龙","353":"怨影娃娃","354":"诅咒娃娃","355":"夜巡灵","356":"彷徨夜灵","357":"热带龙","358":"风铃铃","359":"阿勃梭鲁","360":"小果然","361":"雪童子","362":"冰鬼护","363":"海豹球","364":"海魔狮","365":"帝牙海狮","366":"珍珠贝","367":"猎斑鱼","368":"樱花鱼","369":"古空棘鱼","370":"爱心鱼","371":"宝贝龙","372":"甲壳龙","373":"暴飞龙","374":"铁哑铃","375":"金属怪","376":"巨金怪","377":"雷吉洛克","378":"雷吉艾斯","379":"雷吉斯奇鲁","380":"拉帝亚斯","381":"拉帝欧斯","382":"盖欧卡","383":"固拉多","384":"烈空坐","385":"基拉祈","386":"代欧奇希斯","387":"草苗龟","388":"树林龟","389":"土台龟","390":"小火焰猴","391":"猛火猴","392":"烈焰猴","393":"波加曼","394":"波皇子","395":"帝王拿波","396":"姆克儿","397":"姆克鸟","398":"姆克鹰","399":"大牙狸","400":"大尾狸","401":"圆法师","402":"音箱蟀","403":"小猫怪","404":"勒克猫","405":"伦琴猫","406":"含羞苞","407":"罗丝雷朵","408":"头盖龙","409":"战槌龙","410":"盾甲龙","411":"护城龙","412":"结草儿","413":"结草贵妇","414":"绅士蛾","415":"三蜜蜂","416":"蜂女王","417":"帕奇利兹","418":"泳圈鼬","419":"浮潜鼬","420":"樱花宝","421":"樱花儿","422":"无壳海兔","423":"海兔兽","424":"双尾怪手","425":"飘飘球","426":"随风球","427":"卷卷耳","428":"长耳兔","429":"梦妖魔","430":"乌鸦头头","431":"魅力喵","432":"东施喵","433":"铃铛响","434":"臭鼬噗","435":"坦克臭鼬","436":"铜镜怪","437":"青铜钟","438":"盆才怪","439":"魔尼尼","440":"小福蛋","441":"聒噪鸟","442":"花岩怪","443":"圆陆鲨","444":"尖牙陆鲨","445":"烈咬陆鲨","446":"小卡比兽","447":"利欧路","448":"路卡利欧","449":"沙河马","450":"河马兽","451":"钳尾蝎","452":"龙王蝎","453":"不良蛙","454":"毒骷蛙","455":"尖牙笼","456":"荧光鱼","457":"霓虹鱼","458":"小球飞鱼","459":"雪笠怪","460":"暴雪王","461":"玛狃拉","462":"自爆磁怪","463":"大舌舔","464":"超甲狂犀","465":"巨蔓藤","466":"电击魔兽","467":"鸭嘴炎兽","468":"波克基斯","469":"远古巨蜓","470":"叶伊布","471":"冰伊布","472":"天蝎王","473":"象牙猪","474":"多边兽乙型","475":"艾路雷朵","476":"大朝北鼻","477":"黑夜魔灵","478":"雪妖女","479":"洛托姆","480":"由克希","481":"艾姆利多","482":"亚克诺姆","483":"帝牙卢卡","484":"帕路奇亚","485":"席多蓝恩","486":"雷吉奇卡斯","487":"骑拉帝纳","488":"克雷色利亚","489":"霏欧纳","490":"玛纳霏","491":"达克莱伊","492":"谢米","493":"阿尔宙斯","494":"比克提尼","495":"藤藤蛇","496":"青藤蛇","497":"君主蛇","498":"暖暖猪","499":"炒炒猪","500":"炎武王","501":"水水獭","502":"双刃丸","503":"大剑鬼","504":"探探鼠","505":"步哨鼠","506":"小约克","507":"哈约克","508":"长毛狗","509":"扒手猫","510":"酷豹","511":"花椰猴","512":"花椰猿","513":"爆香猴","514":"爆香猿","515":"冷水猴","516":"冷水猿","517":"食梦梦","518":"梦梦蚀","519":"豆豆鸽","520":"咕咕鸽","521":"高傲雉鸡","522":"斑斑马","523":"雷电斑马","524":"石丸子","525":"地幔岩","526":"庞岩怪","527":"滚滚蝙蝠","528":"心蝙蝠","529":"螺钉地鼠","530":"龙头地鼠","531":"差不多娃娃","532":"搬运小匠","533":"铁骨土人","534":"修建老匠","535":"圆蝌蚪","536":"蓝蟾蜍","537":"蟾蜍王","538":"投摔鬼","539":"打击鬼","540":"虫宝包","541":"宝包茧","542":"保姆虫","543":"百足蜈蚣","544":"车轮球","545":"蜈蚣王","546":"木棉球","547":"风妖精","548":"百合根娃娃","549":"裙儿小姐","550":"野蛮鲈鱼","551":"黑眼鳄","552":"混混鳄","553":"流氓鳄","554":"火红不倒翁","555":"达摩狒狒","556":"沙铃仙人掌","557":"石居蟹","558":"岩殿居蟹","559":"滑滑小子","560":"头巾混混","561":"象征鸟","562":"哭哭面具","563":"迭失棺","564":"原盖海龟","565":"肋骨海龟","566":"始祖小鸟","567":"始祖大鸟","568":"破破袋","569":"灰尘山","570":"索罗亚","571":"索罗亚克","572":"泡沫栗鼠","573":"奇诺栗鼠","574":"哥德宝宝","575":"哥德小童","576":"哥德小姐","577":"单卵细胞球","578":"双卵细胞球","579":"人造细胞卵","580":"鸭宝宝","581":"舞天鹅","582":"迷你冰","583":"多多冰","584":"双倍多多冰","585":"四季鹿","586":"萌芽鹿","587":"电飞鼠","588":"盖盖虫","589":"骑士蜗牛","590":"哎呀球菇","591":"败露球菇","592":"轻飘飘","593":"胖嘟嘟","594":"保姆曼波","595":"电电虫","596":"电蜘蛛","597":"种子铁球","598":"坚果哑铃","599":"齿轮儿","600":"齿轮组","601":"齿轮怪","602":"麻麻小鱼","603":"麻麻鳗","604":"麻麻鳗鱼王","605":"小灰怪","606":"大宇怪","607":"烛光灵","608":"灯火幽灵","609":"水晶灯火灵","610":"牙牙","611":"斧牙龙","612":"双斧战龙","613":"喷嚏熊","614":"冻原熊","615":"几何雪花","616":"小嘴蜗","617":"敏捷虫","618":"泥巴鱼","619":"功夫鼬","620":"师父鼬","621":"赤面龙","622":"泥偶小人","623":"泥偶巨人","624":"驹刀小兵","625":"劈斩司令","626":"爆炸头水牛","627":"毛头小鹰","628":"勇士雄鹰","629":"秃鹰丫头","630":"秃鹰娜","631":"熔蚁兽","632":"铁蚁","633":"单首龙","634":"双首暴龙","635":"三首恶龙","636":"燃烧虫","637":"火神蛾","638":"勾帕路翁","639":"代拉基翁","640":"毕力吉翁","641":"龙卷云","642":"雷电云","643":"莱希拉姆","644":"捷克罗姆","645":"土地云","646":"酋雷姆","647":"凯路迪欧","648":"美洛耶塔","649":"盖诺赛克特","650":"哈力栗","651":"胖胖哈力","652":"布里卡隆","653":"火狐狸","654":"长尾火狐","655":"妖火红狐","656":"呱呱泡蛙","657":"呱头蛙","658":"甲贺忍蛙","659":"掘掘兔","660":"掘地兔","661":"小箭雀","662":"火箭雀","663":"烈箭鹰","664":"粉蝶虫","665":"粉蝶蛹","666":"彩粉蝶","667":"小狮狮","668":"火炎狮","669":"花蓓蓓","670":"花叶蒂","671":"花洁夫人","672":"坐骑小羊","673":"坐骑山羊","674":"顽皮熊猫","675":"霸道熊猫","676":"多丽米亚","677":"妙喵","678":"超能妙喵","679":"独剑鞘","680":"双剑鞘","681":"坚盾剑怪","682":"粉香香","683":"芳香精","684":"绵绵泡芙","685":"胖甜妮","686":"好啦鱿","687":"乌贼王","688":"龟脚脚","689":"龟足巨铠","690":"垃垃藻","691":"毒藻龙","692":"铁臂枪虾","693":"钢炮臂虾","694":"伞电蜥","695":"光电伞蜥","696":"宝宝暴龙","697":"怪颚龙","698":"冰雪龙","699":"冰雪巨龙","700":"仙子伊布","701":"摔角鹰人","702":"咚咚鼠","703":"小碎钻","704":"黏黏宝","705":"黏美儿","706":"黏美龙","707":"钥圈儿","708":"小木灵","709":"朽木妖","710":"南瓜精","711":"南瓜怪人","712":"冰宝","713":"冰岩怪","714":"嗡蝠","715":"音波龙","716":"哲尔尼亚斯","717":"伊裴尔塔尔","718":"基格尔德","719":"蒂安希","720":"胡帕","721":"波尔凯尼恩","722":"木木枭","723":"投羽枭","724":"狙射树枭","725":"火斑喵","726":"炎热喵","727":"炽焰咆哮虎","728":"球球海狮","729":"花漾海狮","730":"西狮海壬","731":"小笃儿","732":"喇叭啄鸟","733":"铳嘴大鸟","734":"猫鼬少","735":"猫鼬探长","736":"强颚鸡母虫","737":"虫电宝","738":"锹农炮虫","739":"好胜蟹","740":"好胜毛蟹","741":"花舞鸟","742":"萌虻","743":"蝶结萌虻","744":"岩狗狗","745":"鬃岩狼人","746":"弱丁鱼","747":"好坏星","748":"超坏星","749":"泥驴仔","750":"重泥挽马","751":"滴蛛","752":"滴蛛霸","753":"伪螳草","754":"兰螳花","755":"睡睡菇","756":"灯罩夜菇","757":"夜盗火蜥","758":"焰后蜥","759":"童偶熊","760":"穿着熊","761":"甜竹竹","762":"甜舞妮","763":"甜冷美后","764":"花疗环环","765":"智挥猩","766":"投掷猴","767":"胆小虫","768":"具甲武者","769":"沙丘娃","770":"噬沙堡爷","771":"拳海参","772":"属性：空","773":"银伴战兽","774":"小陨星","775":"树枕尾熊","776":"爆焰龟兽","777":"托戈德玛尔","778":"谜拟丘","779":"磨牙彩皮鱼","780":"老翁龙","781":"破破舵轮","782":"心鳞宝","783":"鳞甲龙","784":"杖尾鳞甲龙","785":"卡璞・鸣鸣","786":"卡璞・蝶蝶","787":"卡璞・哞哞","788":"卡璞・鳍鳍","789":"科斯莫古","790":"科斯莫姆","791":"索尔迦雷欧","792":"露奈雅拉","793":"虚吾伊德","794":"爆肌蚊","795":"费洛美螂","796":"电束木","797":"铁火辉夜","798":"纸御剑","799":"恶食大王","800":"奈克洛兹玛","801":"玛机雅娜","802":"玛夏多","803":"毒贝比","804":"四颚针龙","805":"垒磊石","806":"砰头小丑","807":"捷拉奥拉","808":"美录坦","809":"美录梅塔","810":"敲音猴","811":"啪咚猴","812":"轰擂金刚猩","813":"炎兔儿","814":"腾蹴小将","815":"闪焰王牌","816":"泪眼蜥","817":"变涩蜥","818":"千面避役","819":"贪心栗鼠","820":"藏饱栗鼠","821":"稚山雀","822":"蓝鸦","823":"钢铠鸦","824":"索侦虫","825":"天罩虫","826":"以欧路普","827":"狡小狐","828":"猾大狐","829":"幼棉棉","830":"白蓬蓬","831":"毛辫羊","832":"毛毛角羊","833":"咬咬龟","834":"暴噬龟","835":"来电汪","836":"逐电犬","837":"小炭仔","838":"大炭车","839":"巨炭山","840":"啃果虫","841":"苹裹龙","842":"丰蜜龙","843":"沙包蛇","844":"沙螺蟒","845":"古月鸟","846":"刺梭鱼","847":"戽斗尖梭","848":"电音婴","849":"颤弦蝾螈","850":"烧火蚣","851":"焚焰蚣","852":"拳拳蛸","853":"八爪武师","854":"来悲茶","855":"怖思壶","856":"迷布莉姆","857":"提布莉姆","858":"布莉姆温","859":"捣蛋小妖","860":"诈唬魔","861":"长毛巨魔","862":"堵拦熊","863":"喵头目","864":"魔灵珊瑚","865":"葱游兵","866":"踏冰人偶","867":"迭失板","868":"小仙奶","869":"霜奶仙","870":"列阵兵","871":"啪嚓海胆","872":"雪吞虫","873":"雪绒蛾","874":"巨石丁","875":"冰砌鹅","876":"爱管侍","877":"莫鲁贝可","878":"铜象","879":"大王铜象","880":"雷鸟龙","881":"雷鸟海兽","882":"鳃鱼龙","883":"鳃鱼海兽","884":"铝钢龙","885":"多龙梅西亚","886":"多龙奇","887":"多龙巴鲁托","888":"苍响","889":"藏玛然特","890":"无极汰那","891":"熊徒弟","892":"武道熊师","893":"萨戮德","894":"雷吉艾勒奇","895":"雷吉铎拉戈","896":"雪暴马","897":"灵幽马","898":"蕾冠王","899":"诡角鹿","900":"劈斧螳螂","901":"月月熊","902":"幽尾玄鱼","903":"大狃拉","904":"万针鱼","905":"眷恋云","906":"新叶喵","907":"蒂蕾喵","908":"魔幻假面喵","909":"呆火鳄","910":"炙烫鳄","911":"骨纹巨声鳄","912":"润水鸭","913":"涌跃鸭","914":"狂欢浪舞鸭","915":"爱吃豚","916":"飘香豚","917":"团珠蛛","918":"操陷蛛","919":"豆蟋蟀","920":"烈腿蝗","921":"布拨","922":"布土拨","923":"巴布土拨","924":"一对鼠","925":"一家鼠","926":"狗仔包","927":"麻花犬","928":"迷你芙","929":"奥利纽","930":"奥利瓦","931":"怒鹦哥","932":"盐石宝","933":"盐石垒","934":"盐石巨灵","935":"炭小侍","936":"红莲铠骑","937":"苍炎刃鬼","938":"光蚪仔","939":"电肚蛙","940":"电海燕","941":"大电海燕","942":"偶叫獒","943":"獒教父","944":"滋汁鼹","945":"涂标客","946":"纳噬草","947":"怖纳噬草","948":"原野水母","949":"陆地水母","950":"毛崖蟹","951":"热辣娃","952":"狠辣椒","953":"虫滚泥","954":"虫甲圣","955":"飘飘雏","956":"超能艳鸵","957":"小锻匠","958":"巧锻匠","959":"巨锻匠","960":"海地鼠","961":"三海地鼠","962":"下石鸟","963":"波普海豚","964":"海豚侠","965":"噗隆隆","966":"普隆隆姆","967":"摩托蜥","968":"拖拖蚓","969":"晶光芽","970":"晶光花","971":"墓仔狗","972":"墓扬犬","973":"缠红鹤","974":"走鲸","975":"浩大鲸","976":"轻身鳕","977":"吃吼霸","978":"米立龙","979":"弃世猴","980":"土王","981":"奇麒麟","982":"土龙节节","983":"仆刀将军","984":"雄伟牙","985":"吼叫尾","986":"猛恶菇","987":"振翼发","988":"爬地翅","989":"沙铁皮","990":"铁辙迹","991":"铁包袱","992":"铁臂膀","993":"铁脖颈","994":"铁毒蛾","995":"铁荆棘","996":"凉脊龙","997":"冻脊龙","998":"戟脊龙","999":"索财灵","1000":"赛富豪","1001":"古简蜗","1002":"古剑豹","1003":"古鼎鹿","1004":"古玉鱼","1005":"轰鸣月","1006":"铁武者","1007":"故勒顿","1008":"密勒顿","1009":"波荡水","1010":"铁斑叶","1011":"裹蜜虫","1012":"斯魔茶","1013":"来悲粗茶","1014":"够赞狗","1015":"愿增猿","1016":"吉雉鸡","1017":"厄诡椪","1018":"铝钢桥龙","1019":"蜜集大蛇","1020":"破空焰","1021":"猛雷鼓","1022":"铁磐岩","1023":"铁头壳","1024":"太乐巴戈斯","1025":"桃歹郎"};
  const ZH_MOVES = {"pound":"拍击","karate-chop":"空手劈","double-slap":"连环巴掌","comet-punch":"连续拳","mega-punch":"百万吨重拳","pay-day":"聚宝功","fire-punch":"火焰拳","ice-punch":"冰冻拳","thunder-punch":"雷电拳","scratch":"抓","vice-grip":"夹住","guillotine":"极落钳","razor-wind":"旋风刀","swords-dance":"剑舞","cut":"居合劈","gust":"起风","wing-attack":"翅膀攻击","whirlwind":"吹飞","fly":"飞翔","bind":"绑紧","slam":"摔打","vine-whip":"藤鞭","stomp":"踩踏","double-kick":"二连踢","mega-kick":"百万吨重踢","jump-kick":"飞踢","rolling-kick":"回旋踢","sand-attack":"泼沙","headbutt":"头锤","horn-attack":"角撞","fury-attack":"乱击","horn-drill":"角钻","tackle":"撞击","body-slam":"泰山压顶","wrap":"紧束","take-down":"猛撞","thrash":"大闹一番","double-edge":"舍身冲撞","tail-whip":"摇尾巴","poison-sting":"毒针","twineedle":"双针","pin-missile":"飞弹针","leer":"瞪眼","bite":"咬住","growl":"叫声","roar":"吼叫","sing":"唱歌","supersonic":"超音波","sonic-boom":"音爆","disable":"定身法","acid":"溶解液","ember":"火花","flamethrower":"喷射火焰","mist":"白雾","water-gun":"水枪","hydro-pump":"水炮","surf":"冲浪","ice-beam":"冰冻光束","blizzard":"暴风雪","psybeam":"幻象光线","bubble-beam":"泡沫光线","aurora-beam":"极光束","hyper-beam":"破坏光线","peck":"啄","drill-peck":"啄钻","submission":"深渊翻滚","low-kick":"踢倒","counter":"双倍奉还","seismic-toss":"地球上投","strength":"怪力","absorb":"吸取","mega-drain":"超级吸取","leech-seed":"寄生种子","growth":"生长","razor-leaf":"飞叶快刀","solar-beam":"日光束","poison-powder":"毒粉","stun-spore":"麻痹粉","sleep-powder":"催眠粉","petal-dance":"花瓣舞","string-shot":"吐丝","dragon-rage":"龙之怒","fire-spin":"火焰旋涡","thunder-shock":"电击","thunderbolt":"十万伏特","thunder-wave":"电磁波","thunder":"打雷","rock-throw":"落石","earthquake":"地震","fissure":"地裂","dig":"挖洞","toxic":"剧毒","confusion":"念力","psychic":"精神强念","hypnosis":"催眠术","meditate":"瑜伽姿势","agility":"高速移动","quick-attack":"电光一闪","rage":"愤怒","teleport":"瞬间移动","night-shade":"黑夜魔影","mimic":"模仿","screech":"刺耳声","double-team":"影子分身","recover":"自我再生","harden":"变硬","minimize":"变小","smokescreen":"烟幕","confuse-ray":"奇异之光","withdraw":"缩入壳中","defense-curl":"变圆","barrier":"屏障","light-screen":"光墙","haze":"黑雾","reflect":"反射壁","focus-energy":"聚气","bide":"忍耐","metronome":"挥指","mirror-move":"鹦鹉学舌","self-destruct":"玉石俱碎","egg-bomb":"炸蛋","lick":"舌舔","smog":"浊雾","sludge":"污泥攻击","bone-club":"骨棒","fire-blast":"大字爆炎","waterfall":"攀瀑","clamp":"贝壳夹击","swift":"高速星星","skull-bash":"火箭头锤","spike-cannon":"尖刺加农炮","constrict":"缠绕","amnesia":"瞬间失忆","kinesis":"折弯汤匙","soft-boiled":"生蛋","high-jump-kick":"飞膝踢","glare":"大蛇瞪眼","dream-eater":"食梦","poison-gas":"毒瓦斯","barrage":"投球","leech-life":"汲取","lovely-kiss":"恶魔之吻","sky-attack":"神鸟猛击","transform":"变身","bubble":"泡沫","dizzy-punch":"迷昏拳","spore":"蘑菇孢子","flash":"闪光","psywave":"精神波","splash":"跃起","acid-armor":"溶化","crabhammer":"蟹钳锤","explosion":"大爆炸","fury-swipes":"乱抓","bonemerang":"骨头回力镖","rest":"睡觉","rock-slide":"岩崩","hyper-fang":"终结门牙","sharpen":"棱角化","conversion":"纹理","tri-attack":"三重攻击","super-fang":"愤怒门牙","slash":"劈开","substitute":"替身","struggle":"挣扎","sketch":"写生","triple-kick":"三连踢","thief":"小偷","spider-web":"蛛网","mind-reader":"心之眼","nightmare":"恶梦","flame-wheel":"火焰轮","snore":"打鼾","curse":"咒术","flail":"抓狂","conversion-2":"纹理２","aeroblast":"气旋攻击","cotton-spore":"棉孢子","reversal":"绝处逢生","spite":"怨恨","powder-snow":"细雪","protect":"守住","mach-punch":"音速拳","scary-face":"可怕面孔","feint-attack":"出奇一击","sweet-kiss":"天使之吻","belly-drum":"腹鼓","sludge-bomb":"污泥炸弹","mud-slap":"掷泥","octazooka":"章鱼桶炮","spikes":"撒菱","zap-cannon":"电磁炮","foresight":"识破","destiny-bond":"同命","perish-song":"终焉之歌","icy-wind":"冰冻之风","detect":"看穿","bone-rush":"骨棒乱打","lock-on":"锁定","outrage":"逆鳞","sandstorm":"沙暴","giga-drain":"终极吸取","endure":"挺住","charm":"撒娇","rollout":"滚动","false-swipe":"点到为止","swagger":"虚张声势","milk-drink":"喝牛奶","spark":"电光","fury-cutter":"连斩","steel-wing":"钢翼","mean-look":"黑色目光","attract":"迷人","sleep-talk":"梦话","heal-bell":"治愈铃声","return":"报恩","present":"礼物","frustration":"迁怒","safeguard":"神秘守护","pain-split":"分担痛楚","sacred-fire":"神圣之火","magnitude":"震级","dynamic-punch":"爆裂拳","megahorn":"超级角击","dragon-breath":"龙息","baton-pass":"接棒","encore":"再来一次","pursuit":"追打","rapid-spin":"高速旋转","sweet-scent":"甜甜香气","iron-tail":"铁尾","metal-claw":"金属爪","vital-throw":"借力摔","morning-sun":"晨光","synthesis":"光合作用","moonlight":"月光","hidden-power":"觉醒力量","cross-chop":"十字劈","twister":"龙卷风","rain-dance":"求雨","sunny-day":"大晴天","crunch":"咬碎","mirror-coat":"镜面反射","psych-up":"自我暗示","extreme-speed":"神速","ancient-power":"原始之力","shadow-ball":"暗影球","future-sight":"预知未来","rock-smash":"碎岩","whirlpool":"潮旋","beat-up":"围攻","fake-out":"击掌奇袭","uproar":"吵闹","stockpile":"蓄力","spit-up":"喷出","swallow":"吞下","heat-wave":"热风","hail":"冰雹","torment":"无理取闹","flatter":"吹捧","will-o-wisp":"磷火","memento":"临别礼物","facade":"硬撑","focus-punch":"真气拳","smelling-salts":"清醒","follow-me":"看我嘛","nature-power":"自然之力","charge":"充电","taunt":"挑衅","helping-hand":"帮助","trick":"戏法","role-play":"扮演","wish":"祈愿","assist":"借助","ingrain":"扎根","superpower":"蛮力","magic-coat":"魔法反射","recycle":"回收利用","revenge":"报复","brick-break":"劈瓦","yawn":"哈欠","knock-off":"拍落","endeavor":"蛮干","eruption":"喷火","skill-swap":"特性互换","imprison":"封印","refresh":"焕然一新","grudge":"怨念","snatch":"化为己用","secret-power":"秘密之力","dive":"潜水","arm-thrust":"猛推","camouflage":"保护色","tail-glow":"萤火","luster-purge":"洁净光芒","mist-ball":"薄雾球","feather-dance":"羽毛舞","teeter-dance":"摇晃舞","blaze-kick":"火焰踢","mud-sport":"玩泥巴","ice-ball":"冰球","needle-arm":"尖刺臂","slack-off":"偷懒","hyper-voice":"巨声","poison-fang":"剧毒牙","crush-claw":"撕裂爪","blast-burn":"爆炸烈焰","hydro-cannon":"加农水炮","meteor-mash":"彗星拳","astonish":"惊吓","weather-ball":"气象球","aromatherapy":"芳香治疗","fake-tears":"假哭","air-cutter":"空气利刃","overheat":"过热","odor-sleuth":"气味侦测","rock-tomb":"岩石封锁","silver-wind":"银色旋风","metal-sound":"金属音","grass-whistle":"草笛","tickle":"挠痒","cosmic-power":"宇宙力量","water-spout":"喷水","signal-beam":"信号光束","shadow-punch":"暗影拳","extrasensory":"神通力","sky-uppercut":"冲天拳","sand-tomb":"流沙深渊","sheer-cold":"绝对零度","muddy-water":"浊流","bullet-seed":"种子机关枪","aerial-ace":"燕返","icicle-spear":"冰锥","iron-defense":"铁壁","block":"挡路","howl":"长嚎","dragon-claw":"龙爪","frenzy-plant":"疯狂植物","bulk-up":"健美","bounce":"弹跳","mud-shot":"泥巴射击","poison-tail":"毒尾","covet":"渴望","volt-tackle":"伏特攻击","magical-leaf":"魔法叶","water-sport":"玩水","calm-mind":"冥想","leaf-blade":"叶刃","dragon-dance":"龙之舞","rock-blast":"岩石爆击","shock-wave":"电击波","water-pulse":"水之波动","doom-desire":"破灭之愿","psycho-boost":"精神突进","roost":"羽栖","gravity":"重力","miracle-eye":"奇迹之眼","wake-up-slap":"唤醒巴掌","hammer-arm":"臂锤","gyro-ball":"陀螺球","healing-wish":"治愈之愿","brine":"盐水","natural-gift":"自然之恩","feint":"佯攻","pluck":"啄食","tailwind":"顺风","acupressure":"点穴","metal-burst":"金属爆炸","u-turn":"急速折返","close-combat":"近身战","payback":"以牙还牙","assurance":"恶意追击","embargo":"查封","fling":"投掷","psycho-shift":"精神转移","trump-card":"王牌","heal-block":"回复封锁","wring-out":"绞紧","power-trick":"力量戏法","gastro-acid":"胃液","lucky-chant":"幸运咒语","me-first":"抢先一步","copycat":"仿效","power-swap":"力量互换","guard-swap":"防守互换","punishment":"惩罚","last-resort":"珍藏","worry-seed":"烦恼种子","sucker-punch":"突袭","toxic-spikes":"毒菱","heart-swap":"心灵互换","aqua-ring":"水流环","magnet-rise":"电磁飘浮","flare-blitz":"闪焰冲锋","force-palm":"发劲","aura-sphere":"波导弹","rock-polish":"岩石打磨","poison-jab":"毒击","dark-pulse":"恶之波动","night-slash":"暗袭要害","aqua-tail":"水流尾","seed-bomb":"种子炸弹","air-slash":"空气之刃","x-scissor":"十字剪","bug-buzz":"虫鸣","dragon-pulse":"龙之波动","dragon-rush":"龙之俯冲","power-gem":"力量宝石","drain-punch":"吸取拳","vacuum-wave":"真空波","focus-blast":"真气弹","energy-ball":"能量球","brave-bird":"勇鸟猛攻","earth-power":"大地之力","switcheroo":"掉包","giga-impact":"终极冲击","nasty-plot":"诡计","bullet-punch":"子弹拳","avalanche":"雪崩","ice-shard":"冰砾","shadow-claw":"暗影爪","thunder-fang":"雷电牙","ice-fang":"冰冻牙","fire-fang":"火焰牙","shadow-sneak":"影子偷袭","mud-bomb":"泥巴炸弹","psycho-cut":"精神利刃","zen-headbutt":"意念头锤","mirror-shot":"镜光射击","flash-cannon":"加农光炮","rock-climb":"攀岩","defog":"清除浓雾","trick-room":"戏法空间","draco-meteor":"流星群","discharge":"放电","lava-plume":"喷烟","leaf-storm":"飞叶风暴","power-whip":"强力鞭打","rock-wrecker":"岩石炮","cross-poison":"十字毒刃","gunk-shot":"垃圾射击","iron-head":"铁头","magnet-bomb":"磁铁炸弹","stone-edge":"尖石攻击","captivate":"诱惑","stealth-rock":"隐形岩","grass-knot":"打草结","chatter":"喋喋不休","judgment":"制裁光砾","bug-bite":"虫咬","charge-beam":"充电光束","wood-hammer":"木槌","aqua-jet":"水流喷射","attack-order":"攻击指令","defend-order":"防御指令","heal-order":"回复指令","head-smash":"双刃头锤","double-hit":"二连击","roar-of-time":"时光咆哮","spacial-rend":"亚空裂斩","lunar-dance":"新月舞","crush-grip":"捏碎","magma-storm":"熔岩风暴","dark-void":"暗黑洞","seed-flare":"种子闪光","ominous-wind":"奇异之风","shadow-force":"暗影潜袭","hone-claws":"磨爪","wide-guard":"广域防守","guard-split":"防守平分","power-split":"力量平分","wonder-room":"奇妙空间","psyshock":"精神冲击","venoshock":"毒液冲击","autotomize":"身体轻量化","rage-powder":"愤怒粉","telekinesis":"意念移物","magic-room":"魔法空间","smack-down":"击落","storm-throw":"山岚摔","flame-burst":"烈焰溅射","sludge-wave":"污泥波","quiver-dance":"蝶舞","heavy-slam":"重磅冲撞","synchronoise":"同步干扰","electro-ball":"电球","soak":"浸水","flame-charge":"蓄能焰袭","coil":"盘蜷","low-sweep":"下盘踢","acid-spray":"酸液炸弹","foul-play":"移花接木","simple-beam":"单纯光束","entrainment":"找伙伴","after-you":"您先请","round":"轮唱","echoed-voice":"回声","chip-away":"逐步击破","clear-smog":"清除之烟","stored-power":"辅助力量","quick-guard":"快速防守","ally-switch":"交换场地","scald":"热水","shell-smash":"破壳","heal-pulse":"治愈波动","hex":"祸不单行","sky-drop":"自由落体","shift-gear":"换档","circle-throw":"巴投","incinerate":"烧净","quash":"延后","acrobatics":"杂技","reflect-type":"镜面属性","retaliate":"报仇","final-gambit":"搏命","bestow":"传递礼物","inferno":"烈火深渊","water-pledge":"水之誓约","fire-pledge":"火之誓约","grass-pledge":"草之誓约","volt-switch":"伏特替换","struggle-bug":"虫之抵抗","bulldoze":"重踏","frost-breath":"冰息","dragon-tail":"龙尾","work-up":"自我激励","electroweb":"电网","wild-charge":"疯狂伏特","drill-run":"直冲钻","dual-chop":"二连劈","heart-stamp":"爱心印章","horn-leech":"木角","sacred-sword":"圣剑","razor-shell":"贝壳刃","heat-crash":"高温重压","leaf-tornado":"青草搅拌器","steamroller":"疯狂滚压","cotton-guard":"棉花防守","night-daze":"暗黑爆破","psystrike":"精神击破","tail-slap":"扫尾拍打","hurricane":"暴风","head-charge":"爆炸头突击","gear-grind":"齿轮飞盘","searing-shot":"火焰弹","techno-blast":"高科技光炮","relic-song":"古老之歌","secret-sword":"神秘之剑","glaciate":"冰封世界","bolt-strike":"雷击","blue-flare":"青焰","fiery-dance":"火之舞","freeze-shock":"冰冻伏特","ice-burn":"极寒冷焰","snarl":"大声咆哮","icicle-crash":"冰柱坠击","v-create":"Ｖ热焰","fusion-flare":"交错火焰","fusion-bolt":"交错闪电","flying-press":"飞身重压","mat-block":"掀榻榻米","belch":"打嗝","rototiller":"耕地","sticky-web":"黏黏网","fell-stinger":"致命针刺","phantom-force":"潜灵奇袭","trick-or-treat":"万圣夜","noble-roar":"战吼","ion-deluge":"等离子浴","parabolic-charge":"抛物面充电","forests-curse":"森林咒术","petal-blizzard":"落英缤纷","freeze-dry":"冷冻干燥","disarming-voice":"魅惑之声","parting-shot":"抛下狠话","topsy-turvy":"颠倒","draining-kiss":"吸取之吻","crafty-shield":"戏法防守","flower-shield":"鲜花防守","grassy-terrain":"青草场地","misty-terrain":"薄雾场地","electrify":"输电","play-rough":"嬉闹","fairy-wind":"妖精之风","moonblast":"月亮之力","boomburst":"爆音波","fairy-lock":"妖精之锁","kings-shield":"王者盾牌","play-nice":"和睦相处","confide":"密语","diamond-storm":"钻石风暴","steam-eruption":"蒸汽爆炸","hyperspace-hole":"异次元洞","water-shuriken":"飞水手里剑","mystical-fire":"魔法火焰","spiky-shield":"尖刺防守","aromatic-mist":"芳香薄雾","eerie-impulse":"怪异电波","venom-drench":"毒液陷阱","powder":"粉尘","geomancy":"大地掌控","magnetic-flux":"磁场操控","happy-hour":"欢乐时光","electric-terrain":"电气场地","dazzling-gleam":"魔法闪耀","celebrate":"庆祝","hold-hands":"牵手","baby-doll-eyes":"圆瞳","nuzzle":"蹭蹭脸颊","hold-back":"手下留情","infestation":"纠缠不休","power-up-punch":"增强拳","oblivion-wing":"归天之翼","thousand-arrows":"千箭齐发","thousand-waves":"千波激荡","lands-wrath":"大地神力","light-of-ruin":"破灭之光","origin-pulse":"根源波动","precipice-blades":"断崖之剑","dragon-ascent":"画龙点睛","hyperspace-fury":"异次元猛攻","breakneck-blitz--physical":"究极无敌大冲撞","breakneck-blitz--special":"究极无敌大冲撞","all-out-pummeling--physical":"全力无双激烈拳","all-out-pummeling--special":"全力无双激烈拳","supersonic-skystrike--physical":"极速俯冲轰烈撞","supersonic-skystrike--special":"极速俯冲轰烈撞","acid-downpour--physical":"强酸剧毒灭绝雨","acid-downpour--special":"强酸剧毒灭绝雨","tectonic-rage--physical":"地隆啸天大终结","tectonic-rage--special":"地隆啸天大终结","continental-crush--physical":"毁天灭地巨岩坠","continental-crush--special":"毁天灭地巨岩坠","savage-spin-out--physical":"绝对捕食回旋斩","savage-spin-out--special":"绝对捕食回旋斩","never-ending-nightmare--physical":"无尽暗夜之诱惑","never-ending-nightmare--special":"无尽暗夜之诱惑","corkscrew-crash--physical":"超绝螺旋连击","corkscrew-crash--special":"超绝螺旋连击","inferno-overdrive--physical":"超强极限爆焰弹","inferno-overdrive--special":"超强极限爆焰弹","hydro-vortex--physical":"超级水流大漩涡","hydro-vortex--special":"超级水流大漩涡","bloom-doom--physical":"绚烂缤纷花怒放","bloom-doom--special":"绚烂缤纷花怒放","gigavolt-havoc--physical":"终极伏特狂雷闪","gigavolt-havoc--special":"终极伏特狂雷闪","shattered-psyche--physical":"至高精神破坏波","shattered-psyche--special":"至高精神破坏波","subzero-slammer--physical":"激狂大地万里冰","subzero-slammer--special":"激狂大地万里冰","devastating-drake--physical":"究极巨龙震天地","devastating-drake--special":"究极巨龙震天地","black-hole-eclipse--physical":"黑洞吞噬万物灭","black-hole-eclipse--special":"黑洞吞噬万物灭","twinkle-tackle--physical":"可爱星星飞天撞","twinkle-tackle--special":"可爱星星飞天撞","catastropika":"皮卡皮卡必杀击","shore-up":"集沙","first-impression":"迎头一击","baneful-bunker":"碉堡","spirit-shackle":"缝影","darkest-lariat":"ＤＤ金勾臂","sparkling-aria":"泡影的咏叹调","ice-hammer":"冰锤","floral-healing":"花疗","high-horsepower":"十万马力","strength-sap":"吸取力量","solar-blade":"日光刃","leafage":"树叶","spotlight":"聚光灯","toxic-thread":"毒丝","laser-focus":"磨砺","gear-up":"辅助齿轮","throat-chop":"深渊突刺","pollen-puff":"花粉团","anchor-shot":"掷锚","psychic-terrain":"精神场地","lunge":"猛扑","fire-lash":"火焰鞭","power-trip":"嚣张","burn-up":"燃尽","speed-swap":"速度互换","smart-strike":"修长之角","purify":"净化","revelation-dance":"觉醒之舞","core-enforcer":"核心惩罚者","trop-kick":"热带踢","instruct":"号令","beak-blast":"鸟嘴加农炮","clanging-scales":"鳞片噪音","dragon-hammer":"龙锤","brutal-swing":"狂舞挥打","aurora-veil":"极光幕","sinister-arrow-raid":"遮天蔽日暗影箭","malicious-moonsault":"极恶飞跃粉碎击","oceanic-operetta":"海神庄严交响乐","guardian-of-alola":"巨人卫士・阿罗拉","soul-stealing-7-star-strike":"七星夺魂腿","stoked-sparksurfer":"驾雷驭电戏冲浪","pulverizing-pancake":"认真起来大爆击","extreme-evoboost":"九彩升华齐聚顶","genesis-supernova":"起源超新星大爆炸","shell-trap":"陷阱甲壳","fleur-cannon":"花朵加农炮","psychic-fangs":"精神之牙","stomping-tantrum":"跺脚","shadow-bone":"暗影之骨","accelerock":"冲岩","liquidation":"水流裂破","prismatic-laser":"棱镜镭射","spectral-thief":"暗影偷盗","sunsteel-strike":"流星闪冲","moongeist-beam":"暗影之光","tearful-look":"泪眼汪汪","zing-zap":"麻麻刺刺","natures-madness":"自然之怒","multi-attack":"多属性攻击","10-000-000-volt-thunderbolt":"千万伏特","mind-blown":"惊爆大头","plasma-fists":"等离子闪电拳","photon-geyser":"光子喷涌","light-that-burns-the-sky":"焚天灭世炽光爆","searing-sunraze-smash":"日光回旋下苍穹","menacing-moonraze-maelstrom":"月华飞溅落灵霄","lets-snuggle-forever":"亲密无间大乱揍","splintered-stormshards":"狼啸石牙飓风暴","clangorous-soulblaze":"炽魂热舞烈音爆","zippy-zap":"电电加速","splishy-splash":"滔滔冲浪","floaty-fall":"飘飘坠落","pika-papow":"闪闪雷光","bouncy-bubble":"活活气泡","buzzy-buzz":"麻麻电击","sizzly-slide":"熊熊火爆","glitzy-glow":"哗哗气场","baddy-bad":"坏坏领域","sappy-seed":"茁茁炸弹","freezy-frost":"冰冰霜冻","sparkly-swirl":"亮亮风暴","veevee-volley":"砰砰击破","double-iron-bash":"钢拳双击","max-guard":"极巨防壁","dynamax-cannon":"极巨炮","snipe-shot":"狙击","jaw-lock":"紧咬不放","stuff-cheeks":"大快朵颐","no-retreat":"背水一战","tar-shot":"沥青射击","magic-powder":"魔法粉","dragon-darts":"龙箭","teatime":"茶会","octolock":"蛸固","bolt-beak":"电喙","fishious-rend":"鳃咬","court-change":"换场","max-flare":"极巨火爆","max-flutterby":"极巨虫蛊","max-lightning":"极巨闪电","max-strike":"极巨攻击","max-knuckle":"极巨拳斗","max-phantasm":"极巨幽魂","max-hailstorm":"极巨寒冰","max-ooze":"极巨酸毒","max-geyser":"极巨水流","max-airstream":"极巨飞冲","max-starfall":"极巨妖精","max-wyrmwind":"极巨龙骑","max-mindstorm":"极巨超能","max-rockfall":"极巨岩石","max-quake":"极巨大地","max-darkness":"极巨恶霸","max-overgrowth":"极巨草原","max-steelspike":"极巨钢铁","clangorous-soul":"魂舞烈音爆","body-press":"扑击","decorate":"装饰","drum-beating":"鼓击","snap-trap":"捕兽夹","pyro-ball":"火焰球","behemoth-blade":"巨兽斩","behemoth-bash":"巨兽弹","aura-wheel":"气场轮","breaking-swipe":"广域破坏","branch-poke":"木枝突刺","overdrive":"破音","apple-acid":"苹果酸","grav-apple":"万有引力","spirit-break":"灵魂冲击","strange-steam":"神奇蒸汽","life-dew":"生命水滴","obstruct":"拦堵","false-surrender":"假跪真撞","meteor-assault":"流星突击","eternabeam":"无极光束","steel-beam":"铁蹄光线","expanding-force":"广域战力","steel-roller":"铁滚轮","scale-shot":"鳞射","meteor-beam":"流星光束","shell-side-arm":"臂贝武器","misty-explosion":"薄雾炸裂","grassy-glide":"青草滑梯","rising-voltage":"电力上升","terrain-pulse":"大地波动","skitter-smack":"爬击","burning-jealousy":"妒火","lash-out":"泄愤","poltergeist":"灵骚","corrosive-gas":"腐蚀气体","coaching":"指导","flip-turn":"快速折返","triple-axel":"三旋击","dual-wingbeat":"双翼","scorching-sands":"热沙大地","jungle-healing":"丛林治疗","wicked-blow":"暗冥强击","surging-strikes":"水流连打","thunder-cage":"雷电囚笼","dragon-energy":"巨龙威能","freezing-glare":"冰冷视线","fiery-wrath":"怒火中烧","thunderous-kick":"雷鸣蹴击","glacial-lance":"雪矛","astral-barrage":"星碎","eerie-spell":"诡异咒语","dire-claw":"克命爪","psyshield-bash":"屏障猛攻","power-shift":"力量转换","stone-axe":"岩斧","springtide-storm":"阳春风暴","mystical-power":"神秘之力","raging-fury":"大愤慨","wave-crash":"波动冲","chloroblast":"叶绿爆震","mountain-gale":"冰山风","victory-dance":"胜利之舞","headlong-rush":"突飞猛扑","barb-barrage":"毒千针","esper-wing":"气场之翼","bitter-malice":"冤冤相报","shelter":"闭关","triple-arrows":"三连箭","infernal-parade":"群魔乱舞","ceaseless-edge":"秘剑・千重涛","bleakwind-storm":"枯叶风暴","wildbolt-storm":"鸣雷风暴","sandsear-storm":"热沙风暴","lunar-blessing":"新月祈祷","take-heart":"勇气填充","tera-blast":"太晶爆发","silk-trap":"线阱","axe-kick":"下压踢","last-respects":"扫墓","lumina-crash":"琉光冲激","order-up":"上菜","jet-punch":"喷射拳","spicy-extract":"辣椒精华","spin-out":"疾速转轮","population-bomb":"鼠数儿","ice-spinner":"冰旋","glaive-rush":"巨剑突击","revival-blessing":"复生祈祷","salt-cure":"盐腌","triple-dive":"三连钻","mortal-spin":"晶光转转","doodle":"描绘","fillet-away":"甩肉","kowtow-cleave":"仆刀","flower-trick":"千变万花","torch-song":"闪焰高歌","aqua-step":"流水旋舞","raging-bull":"怒牛","make-it-rain":"淘金潮","psyblade":"精神剑","hydro-steam":"水蒸气","ruination":"大灾难","collision-course":"全开猛撞","electro-drift":"闪电猛冲","shed-tail":"断尾","chilly-reception":"冷笑话","tidy-up":"大扫除","snowscape":"雪景","pounce":"虫扑","trailblaze":"起草","chilling-water":"泼冷水","hyper-drill":"强力钻","twin-beam":"双光束","rage-fist":"愤怒之拳","armor-cannon":"铠农炮","bitter-blade":"悔念剑","double-shock":"电光双击","gigaton-hammer":"巨力锤","comeuppance":"复仇","aqua-cutter":"水波刀","blazing-torque":"灼热暴冲","wicked-torque":"黑暗暴冲","noxious-torque":"剧毒暴冲","combat-torque":"格斗暴冲","magical-torque":"魔法暴冲","blood-moon":"血月","matcha-gotcha":"刷刷茶炮","syrup-bomb":"糖浆炸弹","ivy-cudgel":"棘藤棒","electro-shot":"电光束","tera-starstorm":"晶光星群","fickle-beam":"随机光","burning-bulwark":"火焰守护","thunderclap":"迅雷","mighty-cleave":"强刃攻击","tachyon-cutter":"迅子利刃","hard-press":"硬压","dragon-cheer":"龙声鼓舞","alluring-voice":"魅诱之声","temper-flare":"豁出去","supercell-slam":"闪电强袭","psychic-noise":"精神噪音","upper-hand":"快手还击","malignant-chain":"邪毒锁链","nihil-light":"归无之光","shadow-rush":"黑暗猛撞","shadow-blast":"黑暗气旋","shadow-blitz":"黑暗突击","shadow-bolt":"黑暗十万伏特","shadow-break":"黑暗碎击","shadow-chill":"黑暗急冻","shadow-end":"黑暗终结","shadow-fire":"黑暗烈焰","shadow-rave":"黑暗狂欢","shadow-storm":"黑暗暴风","shadow-wave":"黑暗波动","shadow-down":"黑暗降防","shadow-half":"黑暗半减","shadow-hold":"黑暗束缚","shadow-mist":"黑暗黑雾","shadow-panic":"黑暗恐慌","shadow-shed":"黑暗消除","shadow-sky":"黑暗天空","karatechop":"空手劈","doubleslap":"连环巴掌","cometpunch":"连续拳","megapunch":"百万吨重拳","payday":"聚宝功","firepunch":"火焰拳","icepunch":"冰冻拳","thunderpunch":"雷电拳","vicegrip":"夹住","razorwind":"旋风刀","swordsdance":"剑舞","wingattack":"翅膀攻击","vinewhip":"藤鞭","doublekick":"二连踢","megakick":"百万吨重踢","jumpkick":"飞踢","rollingkick":"回旋踢","sandattack":"泼沙","hornattack":"角撞","furyattack":"乱击","horndrill":"角钻","bodyslam":"泰山压顶","takedown":"猛撞","doubleedge":"舍身冲撞","tailwhip":"摇尾巴","poisonsting":"毒针","pinmissile":"飞弹针","sonicboom":"音爆","watergun":"水枪","hydropump":"水炮","icebeam":"冰冻光束","bubblebeam":"泡沫光线","aurorabeam":"极光束","hyperbeam":"破坏光线","drillpeck":"啄钻","lowkick":"踢倒","seismictoss":"地球上投","megadrain":"超级吸取","leechseed":"寄生种子","razorleaf":"飞叶快刀","solarbeam":"日光束","poisonpowder":"毒粉","stunspore":"麻痹粉","sleeppowder":"催眠粉","petaldance":"花瓣舞","stringshot":"吐丝","dragonrage":"龙之怒","firespin":"火焰旋涡","thundershock":"电击","thunderwave":"电磁波","rockthrow":"落石","quickattack":"电光一闪","nightshade":"黑夜魔影","doubleteam":"影子分身","confuseray":"奇异之光","defensecurl":"变圆","lightscreen":"光墙","focusenergy":"聚气","mirrormove":"鹦鹉学舌","selfdestruct":"玉石俱碎","eggbomb":"炸蛋","boneclub":"骨棒","fireblast":"大字爆炎","skullbash":"火箭头锤","spikecannon":"尖刺加农炮","softboiled":"生蛋","highjumpkick":"飞膝踢","dreameater":"食梦","poisongas":"毒瓦斯","leechlife":"汲取","lovelykiss":"恶魔之吻","skyattack":"神鸟猛击","dizzypunch":"迷昏拳","acidarmor":"溶化","furyswipes":"乱抓","rockslide":"岩崩","hyperfang":"终结门牙","triattack":"三重攻击","superfang":"愤怒门牙","triplekick":"三连踢","spiderweb":"蛛网","mindreader":"心之眼","flamewheel":"火焰轮","conversion2":"纹理２","cottonspore":"棉孢子","powdersnow":"细雪","machpunch":"音速拳","scaryface":"可怕面孔","feintattack":"出奇一击","sweetkiss":"天使之吻","bellydrum":"腹鼓","sludgebomb":"污泥炸弹","mudslap":"掷泥","zapcannon":"电磁炮","destinybond":"同命","perishsong":"终焉之歌","icywind":"冰冻之风","bonerush":"骨棒乱打","lockon":"锁定","gigadrain":"终极吸取","falseswipe":"点到为止","milkdrink":"喝牛奶","furycutter":"连斩","steelwing":"钢翼","meanlook":"黑色目光","sleeptalk":"梦话","healbell":"治愈铃声","painsplit":"分担痛楚","sacredfire":"神圣之火","dynamicpunch":"爆裂拳","dragonbreath":"龙息","batonpass":"接棒","rapidspin":"高速旋转","sweetscent":"甜甜香气","irontail":"铁尾","metalclaw":"金属爪","vitalthrow":"借力摔","morningsun":"晨光","hiddenpower":"觉醒力量","crosschop":"十字劈","raindance":"求雨","sunnyday":"大晴天","mirrorcoat":"镜面反射","psychup":"自我暗示","extremespeed":"神速","ancientpower":"原始之力","shadowball":"暗影球","futuresight":"预知未来","rocksmash":"碎岩","beatup":"围攻","fakeout":"击掌奇袭","spitup":"喷出","heatwave":"热风","willowisp":"磷火","focuspunch":"真气拳","smellingsalts":"清醒","followme":"看我嘛","naturepower":"自然之力","helpinghand":"帮助","roleplay":"扮演","magiccoat":"魔法反射","brickbreak":"劈瓦","knockoff":"拍落","skillswap":"特性互换","secretpower":"秘密之力","armthrust":"猛推","tailglow":"萤火","lusterpurge":"洁净光芒","mistball":"薄雾球","featherdance":"羽毛舞","teeterdance":"摇晃舞","blazekick":"火焰踢","mudsport":"玩泥巴","iceball":"冰球","needlearm":"尖刺臂","slackoff":"偷懒","hypervoice":"巨声","poisonfang":"剧毒牙","crushclaw":"撕裂爪","blastburn":"爆炸烈焰","hydrocannon":"加农水炮","meteormash":"彗星拳","weatherball":"气象球","faketears":"假哭","aircutter":"空气利刃","odorsleuth":"气味侦测","rocktomb":"岩石封锁","silverwind":"银色旋风","metalsound":"金属音","grasswhistle":"草笛","cosmicpower":"宇宙力量","waterspout":"喷水","signalbeam":"信号光束","shadowpunch":"暗影拳","skyuppercut":"冲天拳","sandtomb":"流沙深渊","sheercold":"绝对零度","muddywater":"浊流","bulletseed":"种子机关枪","aerialace":"燕返","iciclespear":"冰锥","irondefense":"铁壁","dragonclaw":"龙爪","frenzyplant":"疯狂植物","bulkup":"健美","mudshot":"泥巴射击","poisontail":"毒尾","volttackle":"伏特攻击","magicalleaf":"魔法叶","watersport":"玩水","calmmind":"冥想","leafblade":"叶刃","dragondance":"龙之舞","rockblast":"岩石爆击","shockwave":"电击波","waterpulse":"水之波动","doomdesire":"破灭之愿","psychoboost":"精神突进","miracleeye":"奇迹之眼","wakeupslap":"唤醒巴掌","hammerarm":"臂锤","gyroball":"陀螺球","healingwish":"治愈之愿","naturalgift":"自然之恩","metalburst":"金属爆炸","uturn":"急速折返","closecombat":"近身战","psychoshift":"精神转移","trumpcard":"王牌","healblock":"回复封锁","wringout":"绞紧","powertrick":"力量戏法","gastroacid":"胃液","luckychant":"幸运咒语","mefirst":"抢先一步","powerswap":"力量互换","guardswap":"防守互换","lastresort":"珍藏","worryseed":"烦恼种子","suckerpunch":"突袭","toxicspikes":"毒菱","heartswap":"心灵互换","aquaring":"水流环","magnetrise":"电磁飘浮","flareblitz":"闪焰冲锋","forcepalm":"发劲","aurasphere":"波导弹","rockpolish":"岩石打磨","poisonjab":"毒击","darkpulse":"恶之波动","nightslash":"暗袭要害","aquatail":"水流尾","seedbomb":"种子炸弹","airslash":"空气之刃","xscissor":"十字剪","bugbuzz":"虫鸣","dragonpulse":"龙之波动","dragonrush":"龙之俯冲","powergem":"力量宝石","drainpunch":"吸取拳","vacuumwave":"真空波","focusblast":"真气弹","energyball":"能量球","bravebird":"勇鸟猛攻","earthpower":"大地之力","gigaimpact":"终极冲击","nastyplot":"诡计","bulletpunch":"子弹拳","iceshard":"冰砾","shadowclaw":"暗影爪","thunderfang":"雷电牙","icefang":"冰冻牙","firefang":"火焰牙","shadowsneak":"影子偷袭","mudbomb":"泥巴炸弹","psychocut":"精神利刃","zenheadbutt":"意念头锤","mirrorshot":"镜光射击","flashcannon":"加农光炮","rockclimb":"攀岩","trickroom":"戏法空间","dracometeor":"流星群","lavaplume":"喷烟","leafstorm":"飞叶风暴","powerwhip":"强力鞭打","rockwrecker":"岩石炮","crosspoison":"十字毒刃","gunkshot":"垃圾射击","ironhead":"铁头","magnetbomb":"磁铁炸弹","stoneedge":"尖石攻击","stealthrock":"隐形岩","grassknot":"打草结","bugbite":"虫咬","chargebeam":"充电光束","woodhammer":"木槌","aquajet":"水流喷射","attackorder":"攻击指令","defendorder":"防御指令","healorder":"回复指令","headsmash":"双刃头锤","doublehit":"二连击","roaroftime":"时光咆哮","spacialrend":"亚空裂斩","lunardance":"新月舞","crushgrip":"捏碎","magmastorm":"熔岩风暴","darkvoid":"暗黑洞","seedflare":"种子闪光","ominouswind":"奇异之风","shadowforce":"暗影潜袭","honeclaws":"磨爪","wideguard":"广域防守","guardsplit":"防守平分","powersplit":"力量平分","wonderroom":"奇妙空间","ragepowder":"愤怒粉","magicroom":"魔法空间","smackdown":"击落","stormthrow":"山岚摔","flameburst":"烈焰溅射","sludgewave":"污泥波","quiverdance":"蝶舞","heavyslam":"重磅冲撞","electroball":"电球","flamecharge":"蓄能焰袭","lowsweep":"下盘踢","acidspray":"酸液炸弹","foulplay":"移花接木","simplebeam":"单纯光束","afteryou":"您先请","echoedvoice":"回声","chipaway":"逐步击破","clearsmog":"清除之烟","storedpower":"辅助力量","quickguard":"快速防守","allyswitch":"交换场地","shellsmash":"破壳","healpulse":"治愈波动","skydrop":"自由落体","shiftgear":"换档","circlethrow":"巴投","reflecttype":"镜面属性","finalgambit":"搏命","waterpledge":"水之誓约","firepledge":"火之誓约","grasspledge":"草之誓约","voltswitch":"伏特替换","strugglebug":"虫之抵抗","frostbreath":"冰息","dragontail":"龙尾","workup":"自我激励","wildcharge":"疯狂伏特","drillrun":"直冲钻","dualchop":"二连劈","heartstamp":"爱心印章","hornleech":"木角","sacredsword":"圣剑","razorshell":"贝壳刃","heatcrash":"高温重压","leaftornado":"青草搅拌器","cottonguard":"棉花防守","nightdaze":"暗黑爆破","tailslap":"扫尾拍打","headcharge":"爆炸头突击","geargrind":"齿轮飞盘","searingshot":"火焰弹","technoblast":"高科技光炮","relicsong":"古老之歌","secretsword":"神秘之剑","boltstrike":"雷击","blueflare":"青焰","fierydance":"火之舞","freezeshock":"冰冻伏特","iceburn":"极寒冷焰","iciclecrash":"冰柱坠击","vcreate":"Ｖ热焰","fusionflare":"交错火焰","fusionbolt":"交错闪电","flyingpress":"飞身重压","matblock":"掀榻榻米","stickyweb":"黏黏网","fellstinger":"致命针刺","phantomforce":"潜灵奇袭","trickortreat":"万圣夜","nobleroar":"战吼","iondeluge":"等离子浴","paraboliccharge":"抛物面充电","forestscurse":"森林咒术","petalblizzard":"落英缤纷","freezedry":"冷冻干燥","disarmingvoice":"魅惑之声","partingshot":"抛下狠话","topsyturvy":"颠倒","drainingkiss":"吸取之吻","craftyshield":"戏法防守","flowershield":"鲜花防守","grassyterrain":"青草场地","mistyterrain":"薄雾场地","playrough":"嬉闹","fairywind":"妖精之风","fairylock":"妖精之锁","kingsshield":"王者盾牌","playnice":"和睦相处","diamondstorm":"钻石风暴","steameruption":"蒸汽爆炸","hyperspacehole":"异次元洞","watershuriken":"飞水手里剑","mysticalfire":"魔法火焰","spikyshield":"尖刺防守","aromaticmist":"芳香薄雾","eerieimpulse":"怪异电波","venomdrench":"毒液陷阱","magneticflux":"磁场操控","happyhour":"欢乐时光","electricterrain":"电气场地","dazzlinggleam":"魔法闪耀","holdhands":"牵手","babydolleyes":"圆瞳","holdback":"手下留情","poweruppunch":"增强拳","oblivionwing":"归天之翼","thousandarrows":"千箭齐发","thousandwaves":"千波激荡","landswrath":"大地神力","lightofruin":"破灭之光","originpulse":"根源波动","precipiceblades":"断崖之剑","dragonascent":"画龙点睛","hyperspacefury":"异次元猛攻","breakneckblitzphysical":"究极无敌大冲撞","breakneckblitzspecial":"究极无敌大冲撞","alloutpummelingphysical":"全力无双激烈拳","alloutpummelingspecial":"全力无双激烈拳","supersonicskystrikephysical":"极速俯冲轰烈撞","supersonicskystrikespecial":"极速俯冲轰烈撞","aciddownpourphysical":"强酸剧毒灭绝雨","aciddownpourspecial":"强酸剧毒灭绝雨","tectonicragephysical":"地隆啸天大终结","tectonicragespecial":"地隆啸天大终结","continentalcrushphysical":"毁天灭地巨岩坠","continentalcrushspecial":"毁天灭地巨岩坠","savagespinoutphysical":"绝对捕食回旋斩","savagespinoutspecial":"绝对捕食回旋斩","neverendingnightmarephysical":"无尽暗夜之诱惑","neverendingnightmarespecial":"无尽暗夜之诱惑","corkscrewcrashphysical":"超绝螺旋连击","corkscrewcrashspecial":"超绝螺旋连击","infernooverdrivephysical":"超强极限爆焰弹","infernooverdrivespecial":"超强极限爆焰弹","hydrovortexphysical":"超级水流大漩涡","hydrovortexspecial":"超级水流大漩涡","bloomdoomphysical":"绚烂缤纷花怒放","bloomdoomspecial":"绚烂缤纷花怒放","gigavolthavocphysical":"终极伏特狂雷闪","gigavolthavocspecial":"终极伏特狂雷闪","shatteredpsychephysical":"至高精神破坏波","shatteredpsychespecial":"至高精神破坏波","subzeroslammerphysical":"激狂大地万里冰","subzeroslammerspecial":"激狂大地万里冰","devastatingdrakephysical":"究极巨龙震天地","devastatingdrakespecial":"究极巨龙震天地","blackholeeclipsephysical":"黑洞吞噬万物灭","blackholeeclipsespecial":"黑洞吞噬万物灭","twinkletacklephysical":"可爱星星飞天撞","twinkletacklespecial":"可爱星星飞天撞","shoreup":"集沙","firstimpression":"迎头一击","banefulbunker":"碉堡","spiritshackle":"缝影","darkestlariat":"ＤＤ金勾臂","sparklingaria":"泡影的咏叹调","icehammer":"冰锤","floralhealing":"花疗","highhorsepower":"十万马力","strengthsap":"吸取力量","solarblade":"日光刃","toxicthread":"毒丝","laserfocus":"磨砺","gearup":"辅助齿轮","throatchop":"深渊突刺","pollenpuff":"花粉团","anchorshot":"掷锚","psychicterrain":"精神场地","firelash":"火焰鞭","powertrip":"嚣张","burnup":"燃尽","speedswap":"速度互换","smartstrike":"修长之角","revelationdance":"觉醒之舞","coreenforcer":"核心惩罚者","tropkick":"热带踢","beakblast":"鸟嘴加农炮","clangingscales":"鳞片噪音","dragonhammer":"龙锤","brutalswing":"狂舞挥打","auroraveil":"极光幕","sinisterarrowraid":"遮天蔽日暗影箭","maliciousmoonsault":"极恶飞跃粉碎击","oceanicoperetta":"海神庄严交响乐","guardianofalola":"巨人卫士・阿罗拉","soulstealing7starstrike":"七星夺魂腿","stokedsparksurfer":"驾雷驭电戏冲浪","pulverizingpancake":"认真起来大爆击","extremeevoboost":"九彩升华齐聚顶","genesissupernova":"起源超新星大爆炸","shelltrap":"陷阱甲壳","fleurcannon":"花朵加农炮","psychicfangs":"精神之牙","stompingtantrum":"跺脚","shadowbone":"暗影之骨","prismaticlaser":"棱镜镭射","spectralthief":"暗影偷盗","sunsteelstrike":"流星闪冲","moongeistbeam":"暗影之光","tearfullook":"泪眼汪汪","zingzap":"麻麻刺刺","naturesmadness":"自然之怒","multiattack":"多属性攻击","10000000voltthunderbolt":"千万伏特","mindblown":"惊爆大头","plasmafists":"等离子闪电拳","photongeyser":"光子喷涌","lightthatburnsthesky":"焚天灭世炽光爆","searingsunrazesmash":"日光回旋下苍穹","menacingmoonrazemaelstrom":"月华飞溅落灵霄","letssnuggleforever":"亲密无间大乱揍","splinteredstormshards":"狼啸石牙飓风暴","clangoroussoulblaze":"炽魂热舞烈音爆","zippyzap":"电电加速","splishysplash":"滔滔冲浪","floatyfall":"飘飘坠落","pikapapow":"闪闪雷光","bouncybubble":"活活气泡","buzzybuzz":"麻麻电击","sizzlyslide":"熊熊火爆","glitzyglow":"哗哗气场","baddybad":"坏坏领域","sappyseed":"茁茁炸弹","freezyfrost":"冰冰霜冻","sparklyswirl":"亮亮风暴","veeveevolley":"砰砰击破","doubleironbash":"钢拳双击","maxguard":"极巨防壁","dynamaxcannon":"极巨炮","snipeshot":"狙击","jawlock":"紧咬不放","stuffcheeks":"大快朵颐","noretreat":"背水一战","tarshot":"沥青射击","magicpowder":"魔法粉","dragondarts":"龙箭","boltbeak":"电喙","fishiousrend":"鳃咬","courtchange":"换场","maxflare":"极巨火爆","maxflutterby":"极巨虫蛊","maxlightning":"极巨闪电","maxstrike":"极巨攻击","maxknuckle":"极巨拳斗","maxphantasm":"极巨幽魂","maxhailstorm":"极巨寒冰","maxooze":"极巨酸毒","maxgeyser":"极巨水流","maxairstream":"极巨飞冲","maxstarfall":"极巨妖精","maxwyrmwind":"极巨龙骑","maxmindstorm":"极巨超能","maxrockfall":"极巨岩石","maxquake":"极巨大地","maxdarkness":"极巨恶霸","maxovergrowth":"极巨草原","maxsteelspike":"极巨钢铁","clangoroussoul":"魂舞烈音爆","bodypress":"扑击","drumbeating":"鼓击","snaptrap":"捕兽夹","pyroball":"火焰球","behemothblade":"巨兽斩","behemothbash":"巨兽弹","aurawheel":"气场轮","breakingswipe":"广域破坏","branchpoke":"木枝突刺","appleacid":"苹果酸","gravapple":"万有引力","spiritbreak":"灵魂冲击","strangesteam":"神奇蒸汽","lifedew":"生命水滴","falsesurrender":"假跪真撞","meteorassault":"流星突击","steelbeam":"铁蹄光线","expandingforce":"广域战力","steelroller":"铁滚轮","scaleshot":"鳞射","meteorbeam":"流星光束","shellsidearm":"臂贝武器","mistyexplosion":"薄雾炸裂","grassyglide":"青草滑梯","risingvoltage":"电力上升","terrainpulse":"大地波动","skittersmack":"爬击","burningjealousy":"妒火","lashout":"泄愤","corrosivegas":"腐蚀气体","flipturn":"快速折返","tripleaxel":"三旋击","dualwingbeat":"双翼","scorchingsands":"热沙大地","junglehealing":"丛林治疗","wickedblow":"暗冥强击","surgingstrikes":"水流连打","thundercage":"雷电囚笼","dragonenergy":"巨龙威能","freezingglare":"冰冷视线","fierywrath":"怒火中烧","thunderouskick":"雷鸣蹴击","glaciallance":"雪矛","astralbarrage":"星碎","eeriespell":"诡异咒语","direclaw":"克命爪","psyshieldbash":"屏障猛攻","powershift":"力量转换","stoneaxe":"岩斧","springtidestorm":"阳春风暴","mysticalpower":"神秘之力","ragingfury":"大愤慨","wavecrash":"波动冲","mountaingale":"冰山风","victorydance":"胜利之舞","headlongrush":"突飞猛扑","barbbarrage":"毒千针","esperwing":"气场之翼","bittermalice":"冤冤相报","triplearrows":"三连箭","infernalparade":"群魔乱舞","ceaselessedge":"秘剑・千重涛","bleakwindstorm":"枯叶风暴","wildboltstorm":"鸣雷风暴","sandsearstorm":"热沙风暴","lunarblessing":"新月祈祷","takeheart":"勇气填充","terablast":"太晶爆发","silktrap":"线阱","axekick":"下压踢","lastrespects":"扫墓","luminacrash":"琉光冲激","orderup":"上菜","jetpunch":"喷射拳","spicyextract":"辣椒精华","spinout":"疾速转轮","populationbomb":"鼠数儿","icespinner":"冰旋","glaiverush":"巨剑突击","revivalblessing":"复生祈祷","saltcure":"盐腌","tripledive":"三连钻","mortalspin":"晶光转转","filletaway":"甩肉","kowtowcleave":"仆刀","flowertrick":"千变万花","torchsong":"闪焰高歌","aquastep":"流水旋舞","ragingbull":"怒牛","makeitrain":"淘金潮","hydrosteam":"水蒸气","collisioncourse":"全开猛撞","electrodrift":"闪电猛冲","shedtail":"断尾","chillyreception":"冷笑话","tidyup":"大扫除","chillingwater":"泼冷水","hyperdrill":"强力钻","twinbeam":"双光束","ragefist":"愤怒之拳","armorcannon":"铠农炮","bitterblade":"悔念剑","doubleshock":"电光双击","gigatonhammer":"巨力锤","aquacutter":"水波刀","blazingtorque":"灼热暴冲","wickedtorque":"黑暗暴冲","noxioustorque":"剧毒暴冲","combattorque":"格斗暴冲","magicaltorque":"魔法暴冲","bloodmoon":"血月","matchagotcha":"刷刷茶炮","syrupbomb":"糖浆炸弹","ivycudgel":"棘藤棒","electroshot":"电光束","terastarstorm":"晶光星群","ficklebeam":"随机光","burningbulwark":"火焰守护","mightycleave":"强刃攻击","tachyoncutter":"迅子利刃","hardpress":"硬压","dragoncheer":"龙声鼓舞","alluringvoice":"魅诱之声","temperflare":"豁出去","supercellslam":"闪电强袭","psychicnoise":"精神噪音","upperhand":"快手还击","malignantchain":"邪毒锁链","nihillight":"归无之光","shadowrush":"黑暗猛撞","shadowblast":"黑暗气旋","shadowblitz":"黑暗突击","shadowbolt":"黑暗十万伏特","shadowbreak":"黑暗碎击","shadowchill":"黑暗急冻","shadowend":"黑暗终结","shadowfire":"黑暗烈焰","shadowrave":"黑暗狂欢","shadowstorm":"黑暗暴风","shadowwave":"黑暗波动","shadowdown":"黑暗降防","shadowhalf":"黑暗半减","shadowhold":"黑暗束缚","shadowmist":"黑暗黑雾","shadowpanic":"黑暗恐慌","shadowshed":"黑暗消除","shadowsky":"黑暗天空"};
  const ZH_ITEMS = {"master-ball":"大师球","ultra-ball":"高级球","great-ball":"超级球","poke-ball":"精灵球","safari-ball":"狩猎球","net-ball":"捕网球","dive-ball":"潜水球","nest-ball":"巢穴球","repeat-ball":"重复球","timer-ball":"计时球","luxury-ball":"豪华球","premier-ball":"纪念球","dusk-ball":"黑暗球","heal-ball":"治愈球","quick-ball":"先机球","cherish-ball":"贵重球","potion":"伤药","antidote":"解毒药","burn-heal":"灼伤药","ice-heal":"解冻药","awakening":"解眠药","paralyze-heal":"解麻药","full-restore":"全复药","max-potion":"全满药","hyper-potion":"厉害伤药","super-potion":"好伤药","full-heal":"万灵药","revive":"活力碎片","max-revive":"活力块","fresh-water":"美味之水","soda-pop":"劲爽汽水","lemonade":"果汁牛奶","moomoo-milk":"哞哞鲜奶","energy-powder":"元气粉","energy-root":"元气根","heal-powder":"万能粉","revival-herb":"复活草","ether":"ＰＰ单项小补剂","max-ether":"ＰＰ单项全补剂","elixir":"ＰＰ多项小补剂","max-elixir":"ＰＰ多项全补剂","lava-cookie":"釜炎仙贝","berry-juice":"树果汁","sacred-ash":"圣灰","hp-up":"ＨＰ增强剂","protein":"攻击增强剂","iron":"防御增强剂","carbos":"速度增强剂","calcium":"特攻增强剂","rare-candy":"神奇糖果","pp-up":"ＰＰ提升剂","zinc":"特防增强剂","pp-max":"ＰＰ极限提升剂","old-gateau":"森之羊羹","guard-spec":"能力防守","dire-hit":"要害攻击","x-attack":"力量强化","x-defense":"防御强化","x-speed":"速度强化","x-accuracy":"命中强化","x-sp-atk":"特攻强化","x-sp-def":"特防强化","poke-doll":"皮皮玩偶","fluffy-tail":"向尾喵的尾巴","blue-flute":"蓝色玻璃哨","yellow-flute":"黄色玻璃哨","red-flute":"红色玻璃哨","black-flute":"黑色玻璃哨","white-flute":"白色玻璃哨","shoal-salt":"浅滩海盐","shoal-shell":"浅滩贝壳","red-shard":"红色碎片","blue-shard":"蓝色碎片","yellow-shard":"黄色碎片","green-shard":"绿色碎片","super-repel":"白银喷雾","max-repel":"黄金喷雾","escape-rope":"离洞绳","repel":"除虫喷雾","sun-stone":"日之石","moon-stone":"月之石","fire-stone":"火之石","thunder-stone":"雷之石","water-stone":"水之石","leaf-stone":"叶之石","tiny-mushroom":"小蘑菇","big-mushroom":"大蘑菇","pearl":"珍珠","big-pearl":"大珍珠","stardust":"星星沙子","star-piece":"星星碎片","nugget":"金珠","heart-scale":"心之鳞片","honey":"甜甜蜜","growth-mulch":"速速肥","damp-mulch":"湿湿肥","stable-mulch":"久久肥","gooey-mulch":"粘粘肥","root-fossil":"根状化石","claw-fossil":"爪子化石","helix-fossil":"贝壳化石","dome-fossil":"甲壳化石","old-amber":"秘密琥珀","armor-fossil":"盾甲化石","skull-fossil":"头盖化石","rare-bone":"贵重骨头","shiny-stone":"光之石","dusk-stone":"暗之石","dawn-stone":"觉醒之石","oval-stone":"浑圆之石","odd-keystone":"楔石","adamant-orb":"金刚宝珠","lustrous-orb":"白玉宝珠","cheri-berry":"樱子果","chesto-berry":"零余果","pecha-berry":"桃桃果","rawst-berry":"莓莓果","aspear-berry":"利木果","leppa-berry":"苹野果","oran-berry":"橙橙果","persim-berry":"柿仔果","lum-berry":"木子果","sitrus-berry":"文柚果","figy-berry":"勿花果","wiki-berry":"异奇果","mago-berry":"芒芒果","aguav-berry":"乐芭果","iapapa-berry":"芭亚果","razz-berry":"蔓莓果","bluk-berry":"墨莓果","nanab-berry":"蕉香果","wepear-berry":"西梨果","pinap-berry":"凰梨果","pomeg-berry":"榴石果","kelpsy-berry":"藻根果","qualot-berry":"比巴果","hondew-berry":"哈密果","grepa-berry":"萄葡果","tamato-berry":"茄番果","cornn-berry":"玉黍果","magost-berry":"岳竹果","rabuta-berry":"茸丹果","nomel-berry":"檬柠果","spelon-berry":"刺角果","pamtre-berry":"椰木果","watmel-berry":"瓜西果","durin-berry":"金枕果","belue-berry":"靛莓果","occa-berry":"巧可果","passho-berry":"千香果","wacan-berry":"烛木果","rindo-berry":"罗子果","yache-berry":"番荔果","chople-berry":"莲蒲果","kebia-berry":"通通果","shuca-berry":"腰木果","coba-berry":"棱瓜果","payapa-berry":"福禄果","tanga-berry":"扁樱果","charti-berry":"草蚕果","kasib-berry":"佛柑果","haban-berry":"莓榴果","colbur-berry":"刺耳果","babiri-berry":"霹霹果","chilan-berry":"灯浆果","liechi-berry":"枝荔果","ganlon-berry":"龙睛果","salac-berry":"沙鳞果","petaya-berry":"龙火果","apicot-berry":"杏仔果","lansat-berry":"兰萨果","starf-berry":"星桃果","enigma-berry":"谜芝果","micle-berry":"奇秘果","custap-berry":"释陀果","jaboca-berry":"嘉珍果","rowap-berry":"雾莲果","bright-powder":"光粉","white-herb":"白色香草","macho-brace":"强制锻炼器","exp-share":"学习装置","quick-claw":"先制之爪","soothe-bell":"安抚之铃","mental-herb":"心灵香草","choice-band":"讲究头带","kings-rock":"王者之证","silver-powder":"银粉","amulet-coin":"护符金币","cleanse-tag":"洁净之符","soul-dew":"心之水滴","deep-sea-tooth":"深海之牙","deep-sea-scale":"深海鳞片","smoke-ball":"烟雾球","everstone":"不变之石","focus-band":"气势头带","lucky-egg":"幸运蛋","scope-lens":"焦点镜","metal-coat":"金属膜","leftovers":"吃剩的东西","dragon-scale":"龙之鳞片","light-ball":"电气球","soft-sand":"柔软沙子","hard-stone":"硬石头","miracle-seed":"奇迹种子","black-glasses":"黑色眼镜","black-belt":"黑带","magnet":"磁铁","mystic-water":"神秘水滴","sharp-beak":"锐利鸟嘴","poison-barb":"毒针","never-melt-ice":"不融冰","spell-tag":"咒术之符","twisted-spoon":"弯曲的汤匙","charcoal":"木炭","dragon-fang":"龙之牙","silk-scarf":"丝绸围巾","up-grade":"升级数据","shell-bell":"贝壳之铃","sea-incense":"海潮薰香","lax-incense":"悠闲薰香","lucky-punch":"吉利拳","metal-powder":"金属粉","thick-club":"粗骨头","stick":"大葱","red-scarf":"红色头巾","blue-scarf":"蓝色头巾","pink-scarf":"粉红头巾","green-scarf":"绿色头巾","yellow-scarf":"黄色头巾","wide-lens":"广角镜","muscle-band":"力量头带","wise-glasses":"博识眼镜","expert-belt":"达人带","light-clay":"光之黏土","life-orb":"生命宝珠","power-herb":"强力香草","toxic-orb":"剧毒宝珠","flame-orb":"火焰宝珠","quick-powder":"速度粉","focus-sash":"气势披带","zoom-lens":"对焦镜","metronome":"节拍器","iron-ball":"黑色铁球","lagging-tail":"后攻之尾","destiny-knot":"红线","black-sludge":"黑色污泥","icy-rock":"冰冷岩石","smooth-rock":"沙沙岩石","heat-rock":"炽热岩石","damp-rock":"潮湿岩石","grip-claw":"紧缠钩爪","choice-scarf":"讲究围巾","sticky-barb":"附着针","power-bracer":"力量护腕","power-belt":"力量腰带","power-lens":"力量镜","power-band":"力量束带","power-anklet":"力量护踝","power-weight":"力量负重","shed-shell":"美丽空壳","big-root":"大根茎","choice-specs":"讲究眼镜","flame-plate":"火球石板","splash-plate":"水滴石板","zap-plate":"雷电石板","meadow-plate":"碧绿石板","icicle-plate":"冰柱石板","fist-plate":"拳头石板","toxic-plate":"剧毒石板","earth-plate":"大地石板","sky-plate":"蓝天石板","mind-plate":"神奇石板","insect-plate":"玉虫石板","stone-plate":"岩石石板","spooky-plate":"妖怪石板","draco-plate":"龙之石板","dread-plate":"恶颜石板","iron-plate":"钢铁石板","odd-incense":"奇异薰香","rock-incense":"岩石薰香","full-incense":"饱腹薰香","wave-incense":"涟漪薰香","rose-incense":"花朵薰香","luck-incense":"幸运薰香","pure-incense":"洁净薰香","protector":"护具","electirizer":"电力增幅器","magmarizer":"熔岩增幅器","dubious-disc":"可疑补丁","reaper-cloth":"灵界之布","razor-claw":"锐利之爪","razor-fang":"锐利之牙","tm01":"招式学习器０１","tm02":"招式学习器０２","tm03":"招式学习器０３","tm04":"招式学习器０４","tm05":"招式学习器０５","tm06":"招式学习器０６","tm07":"招式学习器０７","tm08":"招式学习器０８","tm09":"招式学习器０９","tm10":"招式学习器１０","tm11":"招式学习器１１","tm12":"招式学习器１２","tm13":"招式学习器１３","tm14":"招式学习器１４","tm15":"招式学习器１５","tm16":"招式学习器１６","tm17":"招式学习器１７","tm18":"招式学习器１８","tm19":"招式学习器１９","tm20":"招式学习器２０","tm21":"招式学习器２１","tm22":"招式学习器２２","tm23":"招式学习器２３","tm24":"招式学习器２４","tm25":"招式学习器２５","tm26":"招式学习器２６","tm27":"招式学习器２７","tm28":"招式学习器２８","tm29":"招式学习器２９","tm30":"招式学习器３０","tm31":"招式学习器３１","tm32":"招式学习器３２","tm33":"招式学习器３３","tm34":"招式学习器３４","tm35":"招式学习器３５","tm36":"招式学习器３６","tm37":"招式学习器３７","tm38":"招式学习器３８","tm39":"招式学习器３９","tm40":"招式学习器４０","tm41":"招式学习器４１","tm42":"招式学习器４２","tm43":"招式学习器４３","tm44":"招式学习器４４","tm45":"招式学习器４５","tm46":"招式学习器４６","tm47":"招式学习器４７","tm48":"招式学习器４８","tm49":"招式学习器４９","tm50":"招式学习器５０","tm51":"招式学习器５１","tm52":"招式学习器５２","tm53":"招式学习器５３","tm54":"招式学习器５４","tm55":"招式学习器５５","tm56":"招式学习器５６","tm57":"招式学习器５７","tm58":"招式学习器５８","tm59":"招式学习器５９","tm60":"招式学习器６０","tm61":"招式学习器６１","tm62":"招式学习器６２","tm63":"招式学习器６３","tm64":"招式学习器６４","tm65":"招式学习器６５","tm66":"招式学习器６６","tm67":"招式学习器６７","tm68":"招式学习器６８","tm69":"招式学习器６９","tm70":"招式学习器７０","tm71":"招式学习器７１","tm72":"招式学习器７２","tm73":"招式学习器７３","tm74":"招式学习器７４","tm75":"招式学习器７５","tm76":"招式学习器７６","tm77":"招式学习器７７","tm78":"招式学习器７８","tm79":"招式学习器７９","tm80":"招式学习器８０","tm81":"招式学习器８１","tm82":"招式学习器８２","tm83":"招式学习器８３","tm84":"招式学习器８４","tm85":"招式学习器８５","tm86":"招式学习器８６","tm87":"招式学习器８７","tm88":"招式学习器８８","tm89":"招式学习器８９","tm90":"招式学习器９０","tm91":"招式学习器９１","tm92":"招式学习器９２","hm01":"秘传学习器０１","hm02":"秘传学习器０２","hm03":"秘传学习器０３","hm04":"秘传学习器０４","hm05":"秘传学习器０５","hm06":"秘传学习器０６","hm07":"秘传学习器０７","explorer-kit":"探险套装","loot-sack":"宝物袋","rule-book":"规则书","poke-radar":"宝可追踪","point-card":"点数卡","journal":"冒险笔记","seal-case":"贴纸盒","fashion-case":"饰品盒","seal-bag":"贴纸袋","pal-pad":"朋友手册","works-key":"发电厂钥匙","old-charm":"古代护符","galactic-key":"银河队钥匙","red-chain":"红色锁链","town-map":"城镇地图","vs-seeker":"对战搜寻器","coin-case":"代币盒","old-rod":"破旧钓竿","good-rod":"好钓竿","super-rod":"厉害钓竿","sprayduck":"可达鸭喷壶","poffin-case":"宝芬盒","suite-key":"房间钥匙","oaks-letter":"大木的信","lunar-wing":"新月之羽","member-card":"会员卡","azure-flute":"天界之笛","ss-ticket":"船票","contest-pass":"华丽大赛参加证","magma-stone":"火山镇石","parcel":"包裹","coupon-1":"兑换券１","coupon-2":"兑换券２","coupon-3":"兑换券３","storage-key":"仓库钥匙","secret-potion":"秘传之药","griseous-orb":"白金宝珠","vs-recorder":"对战记录器","gracidea":"葛拉西蒂亚花","secret-key":"秘密钥匙","apricorn-box":"球果盒","berry-pots":"树果种植盆","squirt-bottle":"杰尼龟喷壶","lure-ball":"诱饵球","level-ball":"等级球","moon-ball":"月亮球","heavy-ball":"沉重球","fast-ball":"速度球","friend-ball":"友友球","love-ball":"甜蜜球","park-ball":"公园球","sport-ball":"竞赛球","red-apricorn":"红球果","blue-apricorn":"蓝球果","yellow-apricorn":"黄球果","green-apricorn":"绿球果","pink-apricorn":"粉球果","white-apricorn":"白球果","black-apricorn":"黑球果","dowsing-machine":"探宝器","rage-candy-bar":"愤怒馒头","red-orb":"朱红色宝珠","blue-orb":"靛蓝色宝珠","jade-orb":"草绿色宝珠","enigma-stone":"谜之水晶","unown-report":"未知图腾笔记","blue-card":"蓝卡","slowpoke-tail":"美味尾巴","clear-bell":"透明铃铛","card-key":"钥匙卡","basement-key":"地下钥匙","red-scale":"红色鳞片","lost-item":"遗失物","pass":"磁浮列车自由票","machine-part":"机械零件","silver-wing":"银色之羽","rainbow-wing":"虹色之羽","mystery-egg":"神奇蛋","gb-sounds":"ＧＢ播放器","tidal-bell":"海声铃铛","data-card-01":"数据卡０１","data-card-02":"数据卡０２","data-card-03":"数据卡０３","data-card-04":"数据卡０４","data-card-05":"数据卡０５","data-card-06":"数据卡０６","data-card-07":"数据卡０７","data-card-08":"数据卡０８","data-card-09":"数据卡０９","data-card-10":"数据卡１０","data-card-11":"数据卡１１","data-card-12":"数据卡１２","data-card-13":"数据卡１３","data-card-14":"数据卡１４","data-card-15":"数据卡１５","data-card-16":"数据卡１６","data-card-17":"数据卡１７","data-card-18":"数据卡１８","data-card-19":"数据卡１９","data-card-20":"数据卡２０","data-card-21":"数据卡２１","data-card-22":"数据卡２２","data-card-23":"数据卡２３","data-card-24":"数据卡２４","data-card-25":"数据卡２５","data-card-26":"数据卡２６","data-card-27":"数据卡２７","lock-capsule":"上锁的容器","photo-album":"相册","mach-bike":"音速自行车","acro-bike":"越野自行车","wailmer-pail":"吼吼鲸喷壶","soot-sack":"集灰袋","letter":"给大吾的信","eon-ticket":"无限船票","scanner":"探测器","go-goggles":"ＧＯＧＯ护目镜","meteorite":"陨石","devon-scope":"得文侦测镜","poke-flute":"宝可梦之笛","gold-teeth":"金假牙","lift-key":"电梯钥匙","silph-scope":"西尔佛检视镜","tm-case":"招式学习器盒","tea":"茶","douse-drive":"水流卡带","shock-drive":"闪电卡带","burn-drive":"火焰卡带","chill-drive":"冰冻卡带","sweet-heart":"心形甜点","greet-mail":"初次邮件","favored-mail":"喜爱邮件","rsvp-mail":"邀请邮件","thanks-mail":"感谢邮件","inquiry-mail":"询问邮件","like-mail":"推荐邮件","reply-mail":"回复邮件","bridge-mail-s":"桥梁邮件Ｓ","bridge-mail-d":"桥梁邮件Ｈ","bridge-mail-t":"桥梁邮件Ｃ","bridge-mail-v":"桥梁邮件Ｖ","bridge-mail-m":"桥梁邮件Ｗ","prism-scale":"美丽鳞片","eviolite":"进化奇石","float-stone":"轻石","rocky-helmet":"凸凸头盔","air-balloon":"气球","red-card":"红牌","ring-target":"标靶","binding-band":"紧绑束带","absorb-bulb":"球根","cell-battery":"充电电池","eject-button":"逃脱按键","fire-gem":"火之宝石","water-gem":"水之宝石","electric-gem":"电之宝石","grass-gem":"草之宝石","ice-gem":"冰之宝石","fighting-gem":"格斗宝石","poison-gem":"毒之宝石","ground-gem":"地面宝石","flying-gem":"飞行宝石","psychic-gem":"超能力宝石","bug-gem":"虫之宝石","rock-gem":"岩石宝石","ghost-gem":"幽灵宝石","dark-gem":"恶之宝石","steel-gem":"钢之宝石","health-wing":"体力之羽","muscle-wing":"肌力之羽","resist-wing":"抵抗之羽","genius-wing":"智力之羽","clever-wing":"精神之羽","swift-wing":"瞬发之羽","pretty-wing":"美丽之羽","cover-fossil":"背盖化石","plume-fossil":"羽毛化石","liberty-pass":"自由船票","pass-orb":"释出之玉","dream-ball":"梦境球","poke-toy":"宝可尾草","prop-case":"物品箱","dragon-skull":"龙之骨","balm-mushroom":"芳香蘑菇","big-nugget":"巨大金珠","pearl-string":"丸子珍珠","comet-shard":"彗星碎片","relic-copper":"古代铜币","relic-silver":"古代银币","relic-gold":"古代金币","relic-vase":"古代之壶","relic-band":"古代手镯","relic-statue":"古代石像","relic-crown":"古代王冠","casteliacone":"飞云冰淇淋","dire-hit-2":"要害攻击２","x-speed-2":"速度强化２","x-sp-atk-2":"特攻强化２","x-sp-def-2":"特防强化２","x-defense-2":"防御强化２","x-attack-2":"力量强化２","x-accuracy-2":"命中强化２","x-speed-3":"速度强化３","x-sp-atk-3":"特攻强化３","x-sp-def-3":"特防强化３","x-defense-3":"防御强化３","x-attack-3":"力量强化３","x-accuracy-3":"命中强化３","x-speed-6":"速度强化６","x-sp-atk-6":"特攻强化６","x-sp-def-6":"特防强化６","x-defense-6":"防御强化６","x-attack-6":"力量强化６","x-accuracy-6":"命中强化６","ability-urge":"？？？","item-drop":"？？？","item-urge":"？？？","reset-urge":"？？？","dire-hit-3":"要害攻击３","light-stone":"光明石","dark-stone":"黑暗石","tm93":"招式学习器９３","tm94":"招式学习器９４","tm95":"招式学习器９５","xtransceiver":"即时通讯器","gram-1":"配送物品１","gram-2":"配送物品２","gram-3":"配送物品３","dragon-gem":"龙之宝石","normal-gem":"一般宝石","medal-box":"奖牌盒","dna-splicers":"基因之楔","permit":"许可证","oval-charm":"圆形护符","shiny-charm":"闪耀护符","plasma-card":"等离子卡","grubby-hanky":"脏手帕","colress-machine":"阿克罗玛机器","dropped-item":"遗忘物","reveal-glass":"现形镜","weakness-policy":"弱点保险","assault-vest":"突击背心","pixie-plate":"妖精石板","ability-capsule":"特性胶囊","whipped-dream":"泡沫奶油","sachet":"香袋","luminous-moss":"光苔","snowball":"雪球","safety-goggles":"防尘护目镜","rich-mulch":"硕果肥","surprise-mulch":"吃惊肥","boost-mulch":"劲劲肥","amaze-mulch":"超效肥","gengarite":"耿鬼进化石","gardevoirite":"沙奈朵进化石","ampharosite":"电龙进化石","venusaurite":"妙蛙花进化石","charizardite-x":"喷火龙进化石Ｘ","blastoisinite":"水箭龟进化石","mewtwonite-x":"超梦进化石Ｘ","mewtwonite-y":"超梦进化石Ｙ","blazikenite":"火焰鸡进化石","medichamite":"恰雷姆进化石","houndoominite":"黑鲁加进化石","aggronite":"波士可多拉进化石","banettite":"诅咒娃娃进化石","tyranitarite":"班基拉斯进化石","scizorite":"巨钳螳螂进化石","pinsirite":"凯罗斯进化石","aerodactylite":"化石翼龙进化石","lucarionite":"路卡利欧进化石","abomasite":"暴雪王进化石","kangaskhanite":"袋兽进化石","gyaradosite":"暴鲤龙进化石","absolite":"阿勃梭鲁进化石","charizardite-y":"喷火龙进化石Ｙ","alakazite":"胡地进化石","heracronite":"赫拉克罗斯进化石","mawilite":"大嘴娃进化石","manectite":"雷电兽进化石","garchompite":"烈咬陆鲨进化石","roseli-berry":"洛玫果","kee-berry":"亚开果","maranga-berry":"香罗果","discount-coupon":"折价券","strange-souvenir":"神秘摆设","lumiose-galette":"密阿雷格雷派饼","jaw-fossil":"颚之化石","sail-fossil":"鳍之化石","fairy-gem":"妖精宝石","adventure-rules":"探险心得","elevator-key":"电梯钥匙","holo-caster":"全息影像通讯器","honor-of-kalos":"卡洛斯勋章","intriguing-stone":"似珍石","lens-case":"隐形眼镜盒","looker-ticket":"帅哥券","mega-ring":"超级环","power-plant-pass":"发电厂通行证","profs-letter":"博士的信","roller-skates":"轮滑鞋","sprinklotad":"莲叶童子喷壶","tmv-pass":"ＴＭＶ自由票","tm96":"招式学习器９６","tm97":"招式学习器９７","tm98":"招式学习器９８","tm99":"招式学习器９９","tm100":"招式学习器１００","latiasite":"拉帝亚斯进化石","latiosite":"拉帝欧斯进化石","common-stone":"常见石","makeup-bag":"化妆包","travel-trunk":"衣物箱","shalour-sable":"娑罗沙布蕾","mega-charm":"超级坠饰","mega-glove":"超级手套","devon-parts":"得文的物品","pokeblock-kit":"宝可方块套装","key-to-room-1":"１号客房的钥匙","key-to-room-2":"２号客房的钥匙","key-to-room-4":"４号客房的钥匙","key-to-room-6":"６号客房的钥匙","devon-scuba-gear":"得文潜水装备","contest-costume--jacket":"演出礼服","magma-suit":"熔岩装","aqua-suit":"海洋装","pair-of-tickets":"双人票","mega-bracelet":"超级手镯","mega-pendant":"超级吊坠","mega-glasses":"超级眼镜","mega-anchor":"超级船锚","mega-stickpin":"超级领针","mega-tiara":"超级头冠","mega-anklet":"超级脚镯","swampertite":"巨沼怪进化石","sceptilite":"蜥蜴王进化石","sablenite":"勾魂眼进化石","altarianite":"七夕青鸟进化石","galladite":"艾路雷朵进化石","audinite":"差不多娃娃进化石","metagrossite":"巨金怪进化石","sharpedonite":"巨牙鲨进化石","slowbronite":"呆壳兽进化石","steelixite":"大钢蛇进化石","pidgeotite":"大比鸟进化石","glalitite":"冰鬼护进化石","diancite":"蒂安希进化石","prison-bottle":"惩戒之壶","mega-cuff":"超级护腕","cameruptite":"喷火驼进化石","lopunnite":"长耳兔进化石","salamencite":"暴飞龙进化石","beedrillite":"大针蜂进化石","key-stone":"钥石","meteorite-shard":"陨石碎片","eon-flute":"无限之笛","normalium-z--held":"一般Ｚ","firium-z--held":"火Ｚ","waterium-z--held":"水Ｚ","electrium-z--held":"电Ｚ","grassium-z--held":"草Ｚ","icium-z--held":"冰Ｚ","fightinium-z--held":"格斗Ｚ","poisonium-z--held":"毒Ｚ","groundium-z--held":"地面Ｚ","flyinium-z--held":"飞行Ｚ","psychium-z--held":"超能力Ｚ","buginium-z--held":"虫Ｚ","rockium-z--held":"岩石Ｚ","ghostium-z--held":"幽灵Ｚ","dragonium-z--held":"龙Ｚ","darkinium-z--held":"恶Ｚ","steelium-z--held":"钢Ｚ","fairium-z--held":"妖精Ｚ","pikanium-z--held":"皮卡丘Ｚ","bottle-cap":"银色王冠","gold-bottle-cap":"金色王冠","z-ring":"Ｚ手环","decidium-z--held":"狙射树枭Ｚ","incinium-z--held":"炽焰咆哮虎Ｚ","primarium-z--held":"西狮海壬Ｚ","tapunium-z--held":"卡璞Ｚ","marshadium-z--held":"玛夏多Ｚ","aloraichium-z--held":"阿罗雷Ｚ","snorlium-z--held":"卡比兽Ｚ","eevium-z--held":"伊布Ｚ","mewnium-z--held":"梦幻Ｚ","pikashunium-z--held":"智皮卡Ｚ","forage-bag":"材料袋","fishing-rod":"钓竿","professors-mask":"博士的面罩","festival-ticket":"圆庆票","sparkling-stone":"光辉石","adrenaline-orb":"胆怯球","zygarde-cell":"基格尔德细胞","zygarde-cube":"基格尔德多面体","ice-stone":"冰之石","ride-pager":"骑行装置","beast-ball":"究极球","big-malasada":"大马拉萨达","red-nectar":"朱红色花蜜","yellow-nectar":"金黄色花蜜","pink-nectar":"桃粉色花蜜","purple-nectar":"兰紫色花蜜","sun-flute":"太阳之笛","moon-flute":"月亮之笛","enigmatic-card":"奇异卡片","terrain-extender":"大地膜","protective-pads":"部位护具","electric-seed":"电气种子","psychic-seed":"精神种子","misty-seed":"薄雾种子","grassy-seed":"青草种子","fighting-memory":"战斗存储碟","flying-memory":"飞翔存储碟","poison-memory":"毒存储碟","ground-memory":"大地存储碟","rock-memory":"岩石存储碟","bug-memory":"虫子存储碟","ghost-memory":"幽灵存储碟","steel-memory":"钢铁存储碟","fire-memory":"火焰存储碟","water-memory":"清水存储碟","grass-memory":"青草存储碟","electric-memory":"电子存储碟","psychic-memory":"精神存储碟","ice-memory":"冰雪存储碟","dragon-memory":"龙存储碟","dark-memory":"黑暗存储碟","fairy-memory":"妖精存储碟","bike--green":"自行车","storage-key--galactic-warehouse":"仓库钥匙","basement-key--goldenrod":"地下钥匙","xtransceiver--red":"即时通讯器","xtransceiver--yellow":"即时通讯器","dna-splicers--merge":"基因之楔","dna-splicers--split":"基因之楔","dropped-item--red":"遗忘物","dropped-item--yellow":"遗忘物","holo-caster--green":"全息影像通讯器","bike--yellow":"自行车","holo-caster--red":"全息影像通讯器","basement-key--new-mauville":"地下钥匙","storage-key--sea-mauville":"仓库钥匙","ss-ticket--hoenn":"船票","contest-costume--dress":"演出礼裙","meteorite--2":"陨石","meteorite--3":"陨石","meteorite--4":"陨石","normalium-z--bag":"一般Ｚ","firium-z--bag":"火Ｚ","waterium-z--bag":"水Ｚ","electrium-z--bag":"电Ｚ","grassium-z--bag":"草Ｚ","icium-z--bag":"冰Ｚ","fightinium-z--bag":"格斗Ｚ","poisonium-z--bag":"毒Ｚ","groundium-z--bag":"地面Ｚ","flyinium-z--bag":"飞行Ｚ","psychium-z--bag":"超能力Ｚ","buginium-z--bag":"虫Ｚ","rockium-z--bag":"岩石Ｚ","ghostium-z--bag":"幽灵Ｚ","dragonium-z--bag":"龙Ｚ","darkinium-z--bag":"恶Ｚ","steelium-z--bag":"钢Ｚ","fairium-z--bag":"妖精Ｚ","pikanium-z--bag":"皮卡丘Ｚ","decidium-z--bag":"狙射树枭Ｚ","incinium-z--bag":"炽焰咆哮虎Ｚ","primarium-z--bag":"西狮海壬Ｚ","tapunium-z--bag":"卡璞Ｚ","marshadium-z--bag":"玛夏多Ｚ","aloraichium-z--bag":"阿罗雷Ｚ","snorlium-z--bag":"卡比兽Ｚ","eevium-z--bag":"伊布Ｚ","mewnium-z--bag":"梦幻Ｚ","pikashunium-z--bag":"智皮卡Ｚ","solganium-z--held":"索尔迦雷欧Ｚ","lunalium-z--held":"露奈雅拉Ｚ","ultranecrozium-z--held":"究极奈克洛Ｚ","mimikium-z--held":"谜拟丘Ｚ","lycanium-z--held":"鬃岩狼人Ｚ","kommonium-z--held":"杖尾鳞甲龙Ｚ","solganium-z--bag":"索尔迦雷欧Ｚ","lunalium-z--bag":"露奈雅拉Ｚ","ultranecrozium-z--bag":"究极奈克洛Ｚ","mimikium-z--bag":"谜拟丘Ｚ","lycanium-z--bag":"鬃岩狼人Ｚ","kommonium-z--bag":"杖尾鳞甲龙Ｚ","z-power-ring":"Ｚ强力手环","pink-petal":"粉红花瓣","orange-petal":"橙色花瓣","blue-petal":"蓝色花瓣","red-petal":"红色花瓣","green-petal":"绿色花瓣","yellow-petal":"黄色花瓣","purple-petal":"紫色花瓣","rainbow-flower":"虹色之花","surge-badge":"桔色徽章","n-solarizer--merge":"奈克洛索尔合体器","n-lunarizer--merge":"奈克洛露奈合体器","n-solarizer--split":"奈克洛索尔合体器","n-lunarizer--split":"奈克洛露奈合体器","ilimas-normalium-z":"伊利马一般Ｚ","left-poke-ball":"留下的精灵球","roto-hatch":"孵蛋碰碰","roto-bargain":"优惠碰碰","roto-prize-money":"零花钱碰碰","roto-exp-points":"经验碰碰","roto-friendship":"亲密碰碰","roto-encounter":"相遇碰碰","roto-stealth":"隐身碰碰","roto-hp-restore":"ＨＰ回复碰碰","roto-pp-restore":"ＰＰ回复碰碰","roto-boost":"加油碰碰","roto-catch":"捕捉碰碰","autograph":"马志士的签名","pokemon-box":"宝可梦盒","medicine-pocket":"回复口袋","candy-jar":"糖果罐","power-up-pocket":"强化口袋","clothing-trunk":"换装箱","catching-pocket":"捕捉口袋","battle-pocket":"对战口袋","silver-razz-berry":"银色蔓莓果","golden-razz-berry":"金色蔓莓果","silver-nanab-berry":"银色蕉香果","golden-nanab-berry":"金色蕉香果","silver-pinap-berry":"银色凰梨果","golden-pinap-berry":"金色凰梨果","secret-key--letsgo":"秘密钥匙","ss-ticket--letsgo":"船票","parcel--letsgo":"包裹","card-key--letsgo":"钥匙卡","stretchy-spring":"松掉的弹簧","chalky-stone":"粉笔石","marble":"弹珠","lone-earring":"一边的耳环","beach-glass":"海边的玻璃","gold-leaf":"金色叶子","silver-leaf":"银色叶子","polished-mud-ball":"光滑泥球","tropical-shell":"南国贝壳","leaf-letter--pikachu":"树叶信","leaf-letter--eevee":"树叶信","small-bouquet":"小小花束","lure":"引虫香水","super-lure":"白银香水","max-lure":"黄金香水","pewter-crunchies":"深灰米果","health-candy":"元气糖果","mighty-candy":"力量糖果","tough-candy":"守护糖果","smart-candy":"知识糖果","courage-candy":"心灵糖果","quick-candy":"敏捷糖果","health-candy-l":"元气糖果Ｌ","mighty-candy-l":"力量糖果Ｌ","tough-candy-l":"守护糖果Ｌ","smart-candy-l":"知识糖果Ｌ","courage-candy-l":"心灵糖果Ｌ","quick-candy-l":"敏捷糖果Ｌ","health-candy-xl":"元气糖果ＸＬ","mighty-candy-xl":"力量糖果ＸＬ","tough-candy-xl":"守护糖果ＸＬ","smart-candy-xl":"知识糖果ＸＬ","courage-candy-xl":"心灵糖果ＸＬ","quick-candy-xl":"敏捷糖果ＸＬ","bulbasaur-candy":"妙蛙种子的糖果","charmander-candy":"小火龙的糖果","squirtle-candy":"杰尼龟的糖果","caterpie-candy":"绿毛虫的糖果","weedle-candy":"独角虫的糖果","pidgey-candy":"波波的糖果","rattata-candy":"小拉达的糖果","spearow-candy":"烈雀的糖果","ekans-candy":"阿柏蛇的糖果","pikachu-candy":"皮卡丘的糖果","sandshrew-candy":"穿山鼠的糖果","nidoran-f-candy":"尼多兰的糖果","nidoran-m-candy":"尼多朗的糖果","clefairy-candy":"皮皮的糖果","vulpix-candy":"六尾的糖果","jigglypuff-candy":"胖丁的糖果","zubat-candy":"超音蝠的糖果","oddish-candy":"走路草的糖果","paras-candy":"派拉斯的糖果","venonat-candy":"毛球的糖果","diglett-candy":"地鼠的糖果","meowth-candy":"喵喵的糖果","psyduck-candy":"可达鸭的糖果","mankey-candy":"猴怪的糖果","growlithe-candy":"卡蒂狗的糖果","poliwag-candy":"蚊香蝌蚪的糖果","abra-candy":"凯西的糖果","machop-candy":"腕力的糖果","bellsprout-candy":"喇叭芽的糖果","tentacool-candy":"玛瑙水母的糖果","geodude-candy":"小拳石的糖果","ponyta-candy":"小火马的糖果","slowpoke-candy":"呆呆兽的糖果","magnemite-candy":"小磁怪的糖果","farfetchd-candy":"大葱鸭的糖果","doduo-candy":"嘟嘟的糖果","seel-candy":"小海狮的糖果","grimer-candy":"臭泥的糖果","shellder-candy":"大舌贝的糖果","gastly-candy":"鬼斯的糖果","onix-candy":"大岩蛇的糖果","drowzee-candy":"催眠貘的糖果","krabby-candy":"大钳蟹的糖果","voltorb-candy":"霹雳电球的糖果","exeggcute-candy":"蛋蛋的糖果","cubone-candy":"卡拉卡拉的糖果","hitmonlee-candy":"飞腿郎的糖果","hitmonchan-candy":"快拳郎的糖果","lickitung-candy":"大舌头的糖果","koffing-candy":"瓦斯弹的糖果","rhyhorn-candy":"独角犀牛的糖果","chansey-candy":"吉利蛋的糖果","tangela-candy":"蔓藤怪的糖果","kangaskhan-candy":"袋兽的糖果","horsea-candy":"墨海马的糖果","goldeen-candy":"角金鱼的糖果","staryu-candy":"海星星的糖果","mr-mime-candy":"魔墙人偶的糖果","scyther-candy":"飞天螳螂的糖果","jynx-candy":"迷唇姐的糖果","electabuzz-candy":"电击兽的糖果","pinsir-candy":"凯罗斯的糖果","tauros-candy":"肯泰罗的糖果","magikarp-candy":"鲤鱼王的糖果","lapras-candy":"拉普拉斯的糖果","ditto-candy":"百变怪的糖果","eevee-candy":"伊布的糖果","porygon-candy":"多边兽的糖果","omanyte-candy":"菊石兽的糖果","kabuto-candy":"化石盔的糖果","aerodactyl-candy":"化石翼龙的糖果","snorlax-candy":"卡比兽的糖果","articuno-candy":"急冻鸟的糖果","zapdos-candy":"闪电鸟的糖果","moltres-candy":"火焰鸟的糖果","dratini-candy":"迷你龙的糖果","mewtwo-candy":"超梦的糖果","mew-candy":"梦幻的糖果","meltan-candy":"美录坦的糖果","magmar-candy":"鸭嘴火兽的糖果","endorsement":"推荐函","pokemon-box-link":"宝可梦盒","wishing-star":"许愿星","dynamax-band":"极巨腕带","fishing-rod--galar":"钓竿","rotom-bike":"洛托姆自行车","sausages":"粗绞肉香肠","bobs-food-tin":"饱伯罐头","bachs-food-tin":"巴哈罐头","tin-of-beans":"豆子罐头","bread":"吐司面包","pasta":"通心粉","mixed-mushrooms":"袋装蕈菇","smoke-poke-tail":"烟熏尾巴","large-leek":"粗枝大葱","fancy-apple":"特选苹果","brittle-bones":"细骨","pack-of-potatoes":"袋装土豆","pungent-root":"水边香草","salad-mix":"袋装蔬菜","fried-food":"炸物拼盘","boiled-egg":"水煮蛋","camping-gear":"露营组合","rusted-sword":"腐朽的剑","rusted-shield":"腐朽的盾","fossilized-bird":"化石鸟","fossilized-fish":"化石鱼","fossilized-drake":"化石龙","fossilized-dino":"化石海兽","strawberry-sweet":"草莓糖饰","love-sweet":"爱心糖饰","berry-sweet":"野莓糖饰","clover-sweet":"幸运草糖饰","flower-sweet":"花朵糖饰","star-sweet":"星星糖饰","ribbon-sweet":"蝴蝶结糖饰","sweet-apple":"甜甜苹果","tart-apple":"酸酸苹果","throat-spray":"爽喉喷雾","eject-pack":"避难背包","heavy-duty-boots":"厚底靴","blunder-policy":"打空保险","room-service":"客房服务","utility-umbrella":"万能伞","exp-candy-xs":"经验糖果ＸＳ","exp-candy-s":"经验糖果S","exp-candy-m":"经验糖果M","exp-candy-l":"经验糖果Ｌ","exp-candy-xl":"经验糖果XL","dynamax-candy":"极巨糖果","tr00":"招式记录００","tr01":"招式记录０１","tr02":"招式记录０２","tr03":"招式记录０３","tr04":"招式记录０４","tr05":"招式记录０５","tr06":"招式记录０６","tr07":"招式记录０７","tr08":"招式记录０８","tr09":"招式记录０９","tr10":"招式记录１０","tr11":"招式记录１１","tr12":"招式记录１２","tr13":"招式记录１３","tr14":"招式记录１４","tr15":"招式记录１５","tr16":"招式记录１６","tr17":"招式记录１７","tr18":"招式记录１８","tr19":"招式记录１９","tr20":"招式记录２０","tr21":"招式记录２１","tr22":"招式记录２２","tr23":"招式记录２３","tr24":"招式记录２４","tr25":"招式记录２５","tr26":"招式记录２６","tr27":"招式记录２７","tr28":"招式记录２８","tr29":"招式记录２９","tr30":"招式记录３０","tr31":"招式记录３１","tr32":"招式记录３２","tr33":"招式记录３３","tr34":"招式记录３４","tr35":"招式记录３５","tr36":"招式记录３６","tr37":"招式记录３７","tr38":"招式记录３８","tr39":"招式记录３９","tr40":"招式记录４０","tr41":"招式记录４１","tr42":"招式记录４２","tr43":"招式记录４３","tr44":"招式记录４４","tr45":"招式记录４５","tr46":"招式记录４６","tr47":"招式记录４７","tr48":"招式记录４８","tr49":"招式记录４９","tr50":"招式记录５０","tr51":"招式记录５１","tr52":"招式记录５２","tr53":"招式记录５３","tr54":"招式记录５４","tr55":"招式记录５５","tr56":"招式记录５６","tr57":"招式记录５７","tr58":"招式记录５８","tr59":"招式记录５９","tr60":"招式记录６０","tr61":"招式记录６１","tr62":"招式记录６２","tr63":"招式记录６３","tr64":"招式记录６４","tr65":"招式记录６５","tr66":"招式记录６６","tr67":"招式记录６７","tr68":"招式记录６８","tr69":"招式记录６９","tr70":"招式记录７０","tr71":"招式记录７１","tr72":"招式记录７２","tr73":"招式记录７３","tr74":"招式记录７４","tr75":"招式记录７５","tr76":"招式记录７６","tr77":"招式记录７７","tr78":"招式记录７８","tr79":"招式记录７９","tr80":"招式记录８０","tr81":"招式记录８１","tr82":"招式记录８２","tr83":"招式记录８３","tr84":"招式记录８４","tr85":"招式记录８５","tr86":"招式记录８６","tr87":"招式记录８７","tr88":"招式记录８８","tr89":"招式记录８９","tr90":"招式记录９０","tr91":"招式记录９１","tr92":"招式记录９２","tr93":"招式记录９３","tr94":"招式记录９４","tr95":"招式记录９５","tr96":"招式记录９６","tr97":"招式记录９７","tr98":"招式记录９８","tr99":"招式记录９９","tm00":"招式学习器００","lonely-mint":"怕寂寞薄荷","adamant-mint":"固执薄荷","naughty-mint":"顽皮薄荷","brave-mint":"勇敢薄荷","bold-mint":"大胆薄荷","impish-mint":"淘气薄荷","lax-mint":"乐天薄荷","relaxed-mint":"悠闲薄荷","modest-mint":"内敛薄荷","mild-mint":"慢吞吞薄荷","rash-mint":"马虎薄荷","quiet-mint":"冷静薄荷","calm-mint":"温和薄荷","gentle-mint":"温顺薄荷","careful-mint":"慎重薄荷","sassy-mint":"自大薄荷","timid-mint":"胆小薄荷","hasty-mint":"急躁薄荷","jolly-mint":"爽朗薄荷","naive-mint":"天真薄荷","serious-mint":"认真薄荷","wishing-piece":"许愿星块","cracked-pot":"破裂的茶壶","chipped-pot":"缺损的茶壶","hi-tech-earbuds":"厉害耳塞","fruit-bunch":"袋装果实","moomoo-cheese":"哞哞乳酪","spice-mix":"香料组合","fresh-cream":"鲜鲜奶油","packaged-curry":"即食咖喱","coconut-milk":"椰奶","instant-noodles":"即食面","precooked-burger":"即食肉排","gigantamix":"超极粉","wishing-chip":"许愿星碎片","rotom-bike--water-mode":"洛托姆自行车","catching-charm":"防晃护符","old-letter":"陈旧的信","band-autograph":"乐队的签名","sonias-book":"索妮亚的书","rotom-catalog":"洛托姆型录","dynamax-crystal-and458":"★And458","dynamax-crystal-and15":"★And15","dynamax-crystal-and337":"★And337","dynamax-crystal-and603":"★And603","dynamax-crystal-and390":"★And390","dynamax-crystal-sgr6879":"★Sgr6879","dynamax-crystal-sgr6859":"★Sgr6859","dynamax-crystal-sgr6913":"★Sgr6913","dynamax-crystal-sgr7348":"★Sgr7348","dynamax-crystal-sgr7121":"★Sgr7121","dynamax-crystal-sgr6746":"★Sgr6746","dynamax-crystal-sgr7194":"★Sgr7194","dynamax-crystal-sgr7337":"★Sgr7337","dynamax-crystal-sgr7343":"★Sgr7343","dynamax-crystal-sgr6812":"★Sgr6812","dynamax-crystal-sgr7116":"★Sgr7116","dynamax-crystal-sgr7264":"★Sgr7264","dynamax-crystal-sgr7597":"★Sgr7597","dynamax-crystal-del7882":"★Del7882","dynamax-crystal-del7906":"★Del7906","dynamax-crystal-del7852":"★Del7852","dynamax-crystal-psc596":"★Psc596","dynamax-crystal-psc361":"★Psc361","dynamax-crystal-psc510":"★Psc510","dynamax-crystal-psc437":"★Psc437","dynamax-crystal-psc8773":"★Psc8773","dynamax-crystal-lep1865":"★Lep1865","dynamax-crystal-lep1829":"★Lep1829","dynamax-crystal-boo5340":"★Boo5340","dynamax-crystal-boo5506":"★Boo5506","dynamax-crystal-boo5435":"★Boo5435","dynamax-crystal-boo5602":"★Boo5602","dynamax-crystal-boo5733":"★Boo5733","dynamax-crystal-boo5235":"★Boo5235","dynamax-crystal-boo5351":"★Boo5351","dynamax-crystal-hya3748":"★Hya3748","dynamax-crystal-hya3903":"★Hya3903","dynamax-crystal-hya3418":"★Hya3418","dynamax-crystal-hya3482":"★Hya3482","dynamax-crystal-hya3845":"★Hya3845","dynamax-crystal-eri1084":"★Eri1084","dynamax-crystal-eri472":"★Eri472","dynamax-crystal-eri1666":"★Eri1666","dynamax-crystal-eri897":"★Eri897","dynamax-crystal-eri1231":"★Eri1231","dynamax-crystal-eri874":"★Eri874","dynamax-crystal-eri1298":"★Eri1298","dynamax-crystal-eri1325":"★Eri1325","dynamax-crystal-eri984":"★Eri984","dynamax-crystal-eri1464":"★Eri1464","dynamax-crystal-eri1393":"★Eri1393","dynamax-crystal-eri850":"★Eri850","dynamax-crystal-tau1409":"★Tau1409","dynamax-crystal-tau1457":"★Tau1457","dynamax-crystal-tau1165":"★Tau1165","dynamax-crystal-tau1791":"★Tau1791","dynamax-crystal-tau1910":"★Tau1910","dynamax-crystal-tau1346":"★Tau1346","dynamax-crystal-tau1373":"★Tau1373","dynamax-crystal-tau1412":"★Tau1412","dynamax-crystal-cma2491":"★CMa2491","dynamax-crystal-cma2693":"★CMa2693","dynamax-crystal-cma2294":"★CMa2294","dynamax-crystal-cma2827":"★CMa2827","dynamax-crystal-cma2282":"★CMa2282","dynamax-crystal-cma2618":"★CMa2618","dynamax-crystal-cma2657":"★CMa2657","dynamax-crystal-cma2646":"★CMa2646","dynamax-crystal-uma4905":"★UMa4905","dynamax-crystal-uma4301":"★UMa4301","dynamax-crystal-uma5191":"★UMa5191","dynamax-crystal-uma5054":"★UMa5054","dynamax-crystal-uma4295":"★UMa4295","dynamax-crystal-uma4660":"★UMa4660","dynamax-crystal-uma4554":"★UMa4554","dynamax-crystal-uma4069":"★UMa4069","dynamax-crystal-uma3569":"★UMa3569","dynamax-crystal-uma3323":"★UMa3323","dynamax-crystal-uma4033":"★UMa4033","dynamax-crystal-uma4377":"★UMa4377","dynamax-crystal-uma4375":"★UMa4375","dynamax-crystal-uma4518":"★UMa4518","dynamax-crystal-uma3594":"★UMa3594","dynamax-crystal-vir5056":"★Vir5056","dynamax-crystal-vir4825":"★Vir4825","dynamax-crystal-vir4932":"★Vir4932","dynamax-crystal-vir4540":"★Vir4540","dynamax-crystal-vir4689":"★Vir4689","dynamax-crystal-vir5338":"★Vir5338","dynamax-crystal-vir4910":"★Vir4910","dynamax-crystal-vir5315":"★Vir5315","dynamax-crystal-vir5359":"★Vir5359","dynamax-crystal-vir5409":"★Vir5409","dynamax-crystal-vir5107":"★Vir5107","dynamax-crystal-ari617":"★Ari617","dynamax-crystal-ari553":"★Ari553","dynamax-crystal-ari546":"★Ari546","dynamax-crystal-ari951":"★Ari951","dynamax-crystal-ori1713":"★Ori1713","dynamax-crystal-ori2061":"★Ori2061","dynamax-crystal-ori1790":"★Ori1790","dynamax-crystal-ori1903":"★Ori1903","dynamax-crystal-ori1948":"★Ori1948","dynamax-crystal-ori2004":"★Ori2004","dynamax-crystal-ori1852":"★Ori1852","dynamax-crystal-ori1879":"★Ori1879","dynamax-crystal-ori1899":"★Ori1899","dynamax-crystal-ori1543":"★Ori1543","dynamax-crystal-cas21":"★Cas21","dynamax-crystal-cas168":"★Cas168","dynamax-crystal-cas403":"★Cas403","dynamax-crystal-cas153":"★Cas153","dynamax-crystal-cas542":"★Cas542","dynamax-crystal-cas219":"★Cas219","dynamax-crystal-cas265":"★Cas265","dynamax-crystal-cnc3572":"★Cnc3572","dynamax-crystal-cnc3208":"★Cnc3208","dynamax-crystal-cnc3461":"★Cnc3461","dynamax-crystal-cnc3449":"★Cnc3449","dynamax-crystal-cnc3429":"★Cnc3429","dynamax-crystal-cnc3627":"★Cnc3627","dynamax-crystal-cnc3268":"★Cnc3268","dynamax-crystal-cnc3249":"★Cnc3249","dynamax-crystal-com4968":"★Com4968","dynamax-crystal-crv4757":"★Crv4757","dynamax-crystal-crv4623":"★Crv4623","dynamax-crystal-crv4662":"★Crv4662","dynamax-crystal-crv4786":"★Crv4786","dynamax-crystal-aur1708":"★Aur1708","dynamax-crystal-aur2088":"★Aur2088","dynamax-crystal-aur1605":"★Aur1605","dynamax-crystal-aur2095":"★Aur2095","dynamax-crystal-aur1577":"★Aur1577","dynamax-crystal-aur1641":"★Aur1641","dynamax-crystal-aur1612":"★Aur1612","dynamax-crystal-pav7790":"★Pav7790","dynamax-crystal-cet911":"★Cet911","dynamax-crystal-cet681":"★Cet681","dynamax-crystal-cet188":"★Cet188","dynamax-crystal-cet539":"★Cet539","dynamax-crystal-cet804":"★Cet804","dynamax-crystal-cep8974":"★Cep8974","dynamax-crystal-cep8162":"★Cep8162","dynamax-crystal-cep8238":"★Cep8238","dynamax-crystal-cep8417":"★Cep8417","dynamax-crystal-cen5267":"★Cen5267","dynamax-crystal-cen5288":"★Cen5288","dynamax-crystal-cen551":"★Cen551","dynamax-crystal-cen5459":"★Cen5459","dynamax-crystal-cen5460":"★Cen5460","dynamax-crystal-cmi2943":"★CMi2943","dynamax-crystal-cmi2845":"★CMi2845","dynamax-crystal-equ8131":"★Equ8131","dynamax-crystal-vul7405":"★Vul7405","dynamax-crystal-umi424":"★UMi424","dynamax-crystal-umi5563":"★UMi5563","dynamax-crystal-umi5735":"★UMi5735","dynamax-crystal-umi6789":"★UMi6789","dynamax-crystal-crt4287":"★Crt4287","dynamax-crystal-lyr7001":"★Lyr7001","dynamax-crystal-lyr7178":"★Lyr7178","dynamax-crystal-lyr7106":"★Lyr7106","dynamax-crystal-lyr7298":"★Lyr7298","dynamax-crystal-ara6585":"★Ara6585","dynamax-crystal-sco6134":"★Sco6134","dynamax-crystal-sco6527":"★Sco6527","dynamax-crystal-sco6553":"★Sco6553","dynamax-crystal-sco5953":"★Sco5953","dynamax-crystal-sco5984":"★Sco5984","dynamax-crystal-sco6508":"★Sco6508","dynamax-crystal-sco6084":"★Sco6084","dynamax-crystal-sco5944":"★Sco5944","dynamax-crystal-sco6630":"★Sco6630","dynamax-crystal-sco6027":"★Sco6027","dynamax-crystal-sco6247":"★Sco6247","dynamax-crystal-sco6252":"★Sco6252","dynamax-crystal-sco5928":"★Sco5928","dynamax-crystal-sco6241":"★Sco6241","dynamax-crystal-sco6165":"★Sco6165","dynamax-crystal-tri544":"★Tri544","dynamax-crystal-leo3982":"★Leo3982","dynamax-crystal-leo4534":"★Leo4534","dynamax-crystal-leo4357":"★Leo4357","dynamax-crystal-leo4057":"★Leo4057","dynamax-crystal-leo4359":"★Leo4359","dynamax-crystal-leo4031":"★Leo4031","dynamax-crystal-leo3852":"★Leo3852","dynamax-crystal-leo3905":"★Leo3905","dynamax-crystal-leo3773":"★Leo3773","dynamax-crystal-gru8425":"★Gru8425","dynamax-crystal-gru8636":"★Gru8636","dynamax-crystal-gru8353":"★Gru8353","dynamax-crystal-lib5685":"★Lib5685","dynamax-crystal-lib5531":"★Lib5531","dynamax-crystal-lib5787":"★Lib5787","dynamax-crystal-lib5603":"★Lib5603","dynamax-crystal-pup3165":"★Pup3165","dynamax-crystal-pup3185":"★Pup3185","dynamax-crystal-pup3045":"★Pup3045","dynamax-crystal-cyg7924":"★Cyg7924","dynamax-crystal-cyg7417":"★Cyg7417","dynamax-crystal-cyg7796":"★Cyg7796","dynamax-crystal-cyg8301":"★Cyg8301","dynamax-crystal-cyg7949":"★Cyg7949","dynamax-crystal-cyg7528":"★Cyg7528","dynamax-crystal-oct7228":"★Oct7228","dynamax-crystal-col1956":"★Col1956","dynamax-crystal-col2040":"★Col2040","dynamax-crystal-col2177":"★Col2177","dynamax-crystal-gem2990":"★Gem2990","dynamax-crystal-gem2891":"★Gem2891","dynamax-crystal-gem2421":"★Gem2421","dynamax-crystal-gem2473":"★Gem2473","dynamax-crystal-gem2216":"★Gem2216","dynamax-crystal-gem2777":"★Gem2777","dynamax-crystal-gem2650":"★Gem2650","dynamax-crystal-gem2286":"★Gem2286","dynamax-crystal-gem2484":"★Gem2484","dynamax-crystal-gem2930":"★Gem2930","dynamax-crystal-peg8775":"★Peg8775","dynamax-crystal-peg8781":"★Peg8781","dynamax-crystal-peg39":"★Peg39","dynamax-crystal-peg8308":"★Peg8308","dynamax-crystal-peg8650":"★Peg8650","dynamax-crystal-peg8634":"★Peg8634","dynamax-crystal-peg8684":"★Peg8684","dynamax-crystal-peg8450":"★Peg8450","dynamax-crystal-peg8880":"★Peg8880","dynamax-crystal-peg8905":"★Peg8905","dynamax-crystal-oph6556":"★Oph6556","dynamax-crystal-oph6378":"★Oph6378","dynamax-crystal-oph6603":"★Oph6603","dynamax-crystal-oph6149":"★Oph6149","dynamax-crystal-oph6056":"★Oph6056","dynamax-crystal-oph6075":"★Oph6075","dynamax-crystal-ser5854":"★Ser5854","dynamax-crystal-ser7141":"★Ser7141","dynamax-crystal-ser5879":"★Ser5879","dynamax-crystal-her6406":"★Her6406","dynamax-crystal-her6148":"★Her6148","dynamax-crystal-her6410":"★Her6410","dynamax-crystal-her6526":"★Her6526","dynamax-crystal-her6117":"★Her6117","dynamax-crystal-her6008":"★Her6008","dynamax-crystal-per936":"★Per936","dynamax-crystal-per1017":"★Per1017","dynamax-crystal-per1131":"★Per1131","dynamax-crystal-per1228":"★Per1228","dynamax-crystal-per834":"★Per834","dynamax-crystal-per941":"★Per941","dynamax-crystal-phe99":"★Phe99","dynamax-crystal-phe338":"★Phe338","dynamax-crystal-vel3634":"★Vel3634","dynamax-crystal-vel3485":"★Vel3485","dynamax-crystal-vel3734":"★Vel3734","dynamax-crystal-aqr8232":"★Aqr8232","dynamax-crystal-aqr8414":"★Aqr8414","dynamax-crystal-aqr8709":"★Aqr8709","dynamax-crystal-aqr8518":"★Aqr8518","dynamax-crystal-aqr7950":"★Aqr7950","dynamax-crystal-aqr8499":"★Aqr8499","dynamax-crystal-aqr8610":"★Aqr8610","dynamax-crystal-aqr8264":"★Aqr8264","dynamax-crystal-cru4853":"★Cru4853","dynamax-crystal-cru4730":"★Cru4730","dynamax-crystal-cru4763":"★Cru4763","dynamax-crystal-cru4700":"★Cru4700","dynamax-crystal-cru4656":"★Cru4656","dynamax-crystal-psa8728":"★PsA8728","dynamax-crystal-tra6217":"★TrA6217","dynamax-crystal-cap7776":"★Cap7776","dynamax-crystal-cap7754":"★Cap7754","dynamax-crystal-cap8278":"★Cap8278","dynamax-crystal-cap8322":"★Cap8322","dynamax-crystal-cap7773":"★Cap7773","dynamax-crystal-sge7479":"★Sge7479","dynamax-crystal-car2326":"★Car2326","dynamax-crystal-car3685":"★Car3685","dynamax-crystal-car3307":"★Car3307","dynamax-crystal-car3699":"★Car3699","dynamax-crystal-dra5744":"★Dra5744","dynamax-crystal-dra5291":"★Dra5291","dynamax-crystal-dra6705":"★Dra6705","dynamax-crystal-dra6536":"★Dra6536","dynamax-crystal-dra7310":"★Dra7310","dynamax-crystal-dra6688":"★Dra6688","dynamax-crystal-dra4434":"★Dra4434","dynamax-crystal-dra6370":"★Dra6370","dynamax-crystal-dra7462":"★Dra7462","dynamax-crystal-dra6396":"★Dra6396","dynamax-crystal-dra6132":"★Dra6132","dynamax-crystal-dra6636":"★Dra6636","dynamax-crystal-cvn4915":"★CVn4915","dynamax-crystal-cvn4785":"★CVn4785","dynamax-crystal-cvn4846":"★CVn4846","dynamax-crystal-aql7595":"★Aql7595","dynamax-crystal-aql7557":"★Aql7557","dynamax-crystal-aql7525":"★Aql7525","dynamax-crystal-aql7602":"★Aql7602","dynamax-crystal-aql7235":"★Aql7235","max-honey":"极巨甜蜜","max-mushrooms":"极巨菇菇","galarica-twig":"伽勒豆蔻枝","galarica-cuff":"伽勒豆蔻手环","style-card":"时尚名人卡","armor-pass":"铠甲车票","rotom-bike--sparkling-white":"洛托姆自行车","rotom-bike--glistening-black":"洛托姆自行车","exp-charm":"经验护符","armorite-ore":"铠甲矿石","mark-charm":"证章护符","reins-of-unity--merge":"牵绊缰绳","reins-of-unity--split":"牵绊缰绳","galarica-wreath":"伽勒豆蔻花圈","legendary-clue-1":"传说笔记１","legendary-clue-2":"传说笔记２","legendary-clue-3":"传说笔记３","legendary-clue-question":"传说笔记？","crown-pass":"王冠车票","wooden-crown":"木雕王冠","radiant-petal":"光辉花瓣","white-mane-hair":"白色鬃毛","black-mane-hair":"黑色鬃毛","iceroot-carrot":"冰萝卜","shaderoot-carrot":"黑萝卜","dynite-ore":"极矿石","carrot-seeds":"萝卜种子","ability-patch":"特性膏药","reins-of-unity":"牵绊缰绳","adamant-crystal":"大金刚宝玉","lustrous-globe":"大白宝玉","griseous-core":"大白金宝玉","blank-plate":"净空石板","strange-ball":"奇异球","legend-plate":"传说石板","rotom-phone":"手机洛托姆","sandwich":"三明治","koraidons-poke-ball":"故勒顿的球","miraidons-poke-ball":"密勒顿的球","tera-orb":"太晶珠","scarlet-book":"朱之书","violet-book":"紫之书","kofus-wallet":"海岱的钱包","tiny-bamboo-shoot":"小竹笋","big-bamboo-shoot":"大竹笋","scroll-of-darkness":"恶之挂轴","scroll-of-waters":"水之挂轴","malicious-armor":"咒术之铠","normal-tera-shard":"一般太晶碎块","fire-tera-shard":"火太晶碎块","water-tera-shard":"水太晶碎块","electric-tera-shard":"电太晶碎块","grass-tera-shard":"草太晶碎块","ice-tera-shard":"冰太晶碎块","fighting-tera-shard":"格斗太晶碎块","poison-tera-shard":"毒太晶碎块","ground-tera-shard":"地面太晶碎块","flying-tera-shard":"飞行太晶碎块","psychic-tera-shard":"超能力太晶碎块","bug-tera-shard":"虫太晶碎块","rock-tera-shard":"岩石太晶碎块","ghost-tera-shard":"幽灵太晶碎块","dragon-tera-shard":"龙太晶碎块","dark-tera-shard":"恶太晶碎块","steel-tera-shard":"钢太晶碎块","fairy-tera-shard":"妖精太晶碎块","booster-energy":"驱劲能量","ability-shield":"特性护具","clear-amulet":"清净坠饰","mirror-herb":"模仿香草","punching-glove":"拳击手套","covert-cloak":"密探斗篷","loaded-dice":"机变骰子","baguette":"长棍面包","mayonnaise":"蛋黄酱","ketchup":"番茄酱","mustard":"黄芥末酱","butter":"黄油","peanut-butter":"花生酱","chili-sauce":"辣酱","salt":"盐","pepper":"胡椒","yogurt":"酸奶","whipped-cream":"鲜奶油","cream-cheese":"奶油芝士","jam":"莓果酱","marmalade":"橘子酱","olive-oil":"橄榄油","vinegar":"醋","sweet-herba-mystica":"秘传：甜味料","salty-herba-mystica":"秘传：咸味料","sour-herba-mystica":"秘传：酸味料","bitter-herba-mystica":"秘传：苦味料","spicy-herba-mystica":"秘传：辣味料","lettuce":"生菜","tomato":"番茄片","cherry-tomatoes":"小番茄块","cucumber":"小黄瓜片","pickle":"酸黄瓜片","onion":"洋葱片","red-onion":"红洋葱","green-bell-pepper":"青椒片","red-bell-pepper":"红椒片","yellow-bell-pepper":"黄椒片","avocado":"牛油果","bacon":"煎培根","ham":"火腿片","prosciutto":"生火腿","chorizo":"煎辣香肠","herbed-sausage":"香草香肠","hamburger":"汉堡排","klawf-stick":"毛崖蟹棒","smoked-fillet":"烟熏鱼片","fried-fillet":"炸鱼片","egg":"水煮蛋片","potato-tortilla":"烘蛋","tofu":"豆腐","rice":"米饭","noodles":"面条","potato-salad":"土豆沙拉","cheese":"芝士片","banana":"香蕉片","strawberry":"草莓片","apple":"苹果片","kiwi":"奇异果片","pineapple":"凤梨片","jalapeno":"小辣椒","horseradish":"辣根","curry-powder":"咖喱粉","wasabi":"芥末酱","watercress":"豆瓣菜","basil":"罗勒","venonat-fang":"毛球的牙","diglett-dirt":"地鼠的土","meowth-fur":"喵喵的毛","psyduck-down":"可达鸭的羽绒","mankey-fur":"猴怪的毛","growlithe-fur":"卡蒂狗的毛","slowpoke-claw":"呆呆兽的爪子","magnemite-screw":"小磁怪的螺丝","grimer-toxin":"臭泥的毒素","shellder-pearl":"大舌贝的珍珠","gastly-gas":"鬼斯的气体","drowzee-fur":"催眠貘的毛","voltorb-sparks":"霹雳电球的电力","scyther-claw":"飞天螳螂的爪子","tauros-hair":"肯泰罗的毛","magikarp-scales":"鲤鱼王的鳞片","ditto-goo":"百变怪的黏糊","eevee-fur":"伊布的毛","dratini-scales":"迷你龙的鳞片","pichu-fur":"皮丘的毛","igglybuff-fluff":"宝宝丁的毛","mareep-wool":"咩利羊的毛球","hoppip-leaf":"毽子草的叶片","sunkern-leaf":"向日种子的叶片","murkrow-bauble":"黑暗鸦的宝物","misdreavus-tears":"梦妖的眼泪","girafarig-fur":"麒麟奇的毛","pineco-husk":"榛果球的壳","dunsparce-scales":"土龙弟弟的鳞片","qwilfish-spines":"千针鱼的刺","heracross-claw":"赫拉克罗斯的爪子","sneasel-claw":"狃拉的爪子","teddiursa-claw":"熊宝宝的爪子","delibird-parcel":"信使鸟的行李","houndour-fang":"戴鲁比的牙","phanpy-nail":"小小象的爪子","stantler-hair":"惊角鹿的毛","larvitar-claw":"幼基拉斯的爪子","wingull-feather":"长翅鸥的羽毛","ralts-dust":"拉鲁拉丝的掉落物","surskit-syrup":"溜溜糖球的蜜","shroomish-spores":"蘑蘑菇的孢子","slakoth-fur":"懒人獭的毛","makuhita-sweat":"幕下力士的汗","azurill-fur":"露力丽的毛","sableye-gem":"勾魂眼的宝石","meditite-sweat":"玛沙那的汗","gulpin-mucus":"溶食兽的黏液","numel-lava":"呆火驼的熔岩","torkoal-coal":"煤炭龟的煤炭","spoink-pearl":"跳跳猪的珍珠","cacnea-needle":"刺球仙人掌的刺","swablu-fluff":"青绵鸟的羽毛","zangoose-claw":"猫鼬斩的爪子","seviper-fang":"饭匙蛇的牙","barboach-slime":"泥泥鳅的黏液","shuppet-scrap":"怨影娃娃的残片","tropius-leaf":"热带龙的叶片","snorunt-fur":"雪童子的毛","luvdisc-scales":"爱心鱼的鳞片","bagon-scales":"宝贝龙的鳞片","starly-feather":"姆克儿的羽毛","kricketot-shell":"圆法师的蜕壳","shinx-fang":"小猫怪的牙","combee-honey":"三蜜蜂的蜜","pachirisu-fur":"帕奇利兹的毛","buizel-fur":"泳圈鼬的毛","shellos-mucus":"无壳海兔的黏液","drifloon-gas":"飘飘球的气体","stunky-fur":"臭鼬噗的毛","bronzor-fragment":"铜镜怪的碎片","bonsly-tears":"盆才怪的眼泪","happiny-dust":"小福蛋的掉落物","spiritomb-fragment":"花岩怪的碎片","gible-scales":"圆陆鲨的鳞片","riolu-fur":"利欧路的毛","hippopotas-sand":"沙河马的沙","croagunk-poison":"不良蛙的毒素","finneon-scales":"荧光鱼的鳞片","snover-berries":"雪笠怪的果实","rotom-sparks":"洛托姆的电力","petilil-leaf":"百合根娃娃的叶片","basculin-fang":"野蛮鲈鱼的牙","sandile-claw":"黑眼鳄的爪子","zorua-fur":"索罗亚的毛","gothita-eyelash":"哥德宝宝的睫毛","deerling-hair":"四季鹿的毛","foongus-spores":"哎呀球菇的孢子","alomomola-mucus":"保姆曼波的黏液","tynamo-slime":"麻麻小鱼的黏液","axew-scales":"牙牙的鳞片","cubchoo-fur":"喷嚏熊的毛","cryogonal-ice":"几何雪花的冰","pawniard-blade":"驹刀小兵的刀","rufflet-feather":"毛头小鹰的羽毛","deino-scales":"单首龙的鳞片","larvesta-fuzz":"燃烧虫的毛","fletchling-feather":"小箭雀的羽毛","scatterbug-powder":"粉蝶虫的粉","litleo-tuft":"小狮狮的鬃毛","flabebe-pollen":"花蓓蓓的花粉","skiddo-leaf":"坐骑小羊的叶片","skrelp-kelp":"垃垃藻的碎藻","clauncher-claw":"铁臂枪虾的钳子","hawlucha-down":"摔角鹰人的羽绒","dedenne-fur":"咚咚鼠的毛","goomy-goo":"黏黏宝的黏液","klefki-key":"钥圈儿的钥匙","bergmite-ice":"冰宝的冰","noibat-fur":"嗡蝠的毛","yungoos-fur":"猫鼬少的毛","crabrawler-shell":"好胜蟹的壳","oricorio-feather":"花舞鸟的羽毛","rockruff-rock":"岩狗狗的岩石","mareanie-spike":"好坏星的刺","mudbray-mud":"泥驴仔的泥巴","fomantis-leaf":"伪螳草的叶片","salandit-gas":"夜盗火蜥的气体","bounsweet-sweat":"甜竹竹的汗","oranguru-fur":"智挥猩的毛","passimian-fur":"投掷猴的毛","sandygast-sand":"沙丘娃的沙","komala-claw":"树枕尾熊的爪子","mimikyu-scrap":"谜拟丘的残片","bruxish-tooth":"磨牙彩皮鱼的牙齿","chewtle-claw":"咬咬龟的爪子","skwovet-fur":"贪心栗鼠的毛","arrokuda-scales":"刺梭鱼的鳞片","rookidee-feather":"稚山雀的羽毛","toxel-sparks":"电音婴的电力","falinks-sweat":"列阵兵的汗","cufant-tarnish":"铜象的锈","rolycoly-coal":"小炭仔的煤炭","silicobra-sand":"沙包蛇的沙","indeedee-fur":"爱管侍的毛","pincurchin-spines":"啪嚓海胆的针","snom-thread":"雪吞虫的丝","impidimp-hair":"捣蛋小妖的毛","applin-juice":"啃果虫的果汁","sinistea-chip":"来悲茶的碎片","hatenna-dust":"迷布莉姆的掉落物","stonjourner-stone":"巨石丁的岩石","eiscue-down":"冰砌鹅的羽绒","dreepy-powder":"多龙梅西亚的粉","lechonk-hair":"爱吃豚的毛","tarountula-thread":"团珠蛛的丝","nymble-claw":"豆蟋蟀的爪子","rellor-mud":"虫滚泥的泥巴","greavard-wax":"墓仔狗的蜡","flittle-down":"飘飘雏的羽绒","wiglett-sand":"海地鼠的沙","dondozo-whisker":"吃吼霸的胡须","veluza-fillet":"轻身鳕的鱼片","finizen-mucus":"波普海豚的黏液","smoliv-oil":"迷你芙的油","capsakid-seed":"热辣娃的种子","tadbulb-mucus":"光蚪仔的黏液","varoom-fume":"噗隆隆的气体","orthworm-tarnish":"拖拖蚓的锈","tandemaus-fur":"一对鼠的毛","cetoddle-grease":"走鲸的油脂","frigibax-scales":"凉脊龙的鳞片","tatsugiri-scales":"米立龙的鳞片","cyclizar-scales":"摩托蜥的鳞片","pawmi-fur":"布拨的毛","wattrel-feather":"电海燕的羽毛","bombirdier-feather":"下石鸟的羽毛","squawkabilly-feather":"怒鹦哥的羽毛","flamigo-down":"缠红鹤的羽绒","klawf-claw":"毛崖蟹的钳子","nacli-salt":"盐石宝的盐","glimmet-crystal":"晶光芽的结晶","shroodle-ink":"滋汁鼹的墨汁","fidough-fur":"狗仔包的毛","maschiff-fang":"偶叫獒的牙","bramblin-twig":"纳噬草的枝条","gimmighoul-coin":"索财灵的硬币","tinkatink-hair":"小锻匠的毛","charcadet-soot":"炭小侍的煤灰","toedscool-flaps":"原野水母的薄片","wooper-slime":"乌波的黏液","tm101":"招式学习器１０１","tm102":"招式学习器１０２","tm103":"招式学习器１０３","tm104":"招式学习器１０４","tm105":"招式学习器１０５","tm106":"招式学习器１０６","tm107":"招式学习器１０７","tm108":"招式学习器１０８","tm109":"招式学习器１０９","tm110":"招式学习器１１０","tm111":"招式学习器１１１","tm112":"招式学习器１１２","tm113":"招式学习器１１３","tm114":"招式学习器１１４","tm115":"招式学习器１１５","tm116":"招式学习器１１６","tm117":"招式学习器１１７","tm118":"招式学习器１１８","tm119":"招式学习器１１９","tm120":"招式学习器１２０","tm121":"招式学习器１２１","tm122":"招式学习器１２２","tm123":"招式学习器１２３","tm124":"招式学习器１２４","tm125":"招式学习器１２５","tm126":"招式学习器１２６","tm127":"招式学习器１２７","tm128":"招式学习器１２８","tm129":"招式学习器１２９","tm130":"招式学习器１３０","tm131":"招式学习器１３１","tm132":"招式学习器１３２","tm133":"招式学习器１３３","tm134":"招式学习器１３４","tm135":"招式学习器１３５","tm136":"招式学习器１３６","tm137":"招式学习器１３７","tm138":"招式学习器１３８","tm139":"招式学习器１３９","tm140":"招式学习器１４０","tm141":"招式学习器１４１","tm142":"招式学习器１４２","tm143":"招式学习器１４３","tm144":"招式学习器１４４","tm145":"招式学习器１４５","tm146":"招式学习器１４６","tm147":"招式学习器１４７","tm148":"招式学习器１４８","tm149":"招式学习器１４９","tm150":"招式学习器１５０","tm151":"招式学习器１５１","tm152":"招式学习器１５２","tm153":"招式学习器１５３","tm154":"招式学习器１５４","tm155":"招式学习器１５５","tm156":"招式学习器１５６","tm157":"招式学习器１５７","tm158":"招式学习器１５８","tm159":"招式学习器１５９","tm160":"招式学习器１６０","tm161":"招式学习器１６１","tm162":"招式学习器１６２","tm163":"招式学习器１６３","tm164":"招式学习器１６４","tm165":"招式学习器１６５","tm166":"招式学习器１６６","tm167":"招式学习器１６７","tm168":"招式学习器１６８","tm169":"招式学习器１６９","tm170":"招式学习器１７０","tm171":"招式学习器１７１","picnic-set":"野餐组合","academy-bottle":"校园水壶","polka-dot-bottle":"圆点水壶","striped-bottle":"条纹水壶","diamond-bottle":"菱纹水壶","academy-cup":"校园水杯","striped-cup":"直条纹水杯","polka-dot-cup":"圆点水杯","flower-pattern-cup":"花朵水杯","academy-tablecloth":"校园桌巾","whimsical-tablecloth":"幻彩桌巾","leafy-tablecloth":"大自然桌巾","spooky-tablecloth":"鬼祟桌巾","academy-ball":"校园球","marill-ball":"玛力露球","yarn-ball":"毛线球","cyber-ball":"电竞球","gold-pick":"金色三明治签","silver-pick":"银色三明治签","red-flag-pick":"红旗子三明治签","blue-flag-pick":"蓝旗子三明治签","pika-pika-pick":"皮卡丘三明治签","winking-pika-pick":"眨眼皮卡丘三明治签","vee-vee-pick":"伊布三明治签","smiling-vee-pick":"笑脸伊布三明治签","blue-poke-ball-pick":"蓝珠珠三明治签","auspicious-armor":"庆祝之铠","leaders-crest":"头领凭证","pink-bottle":"粉红水壶","blue-bottle":"蓝色水壶","yellow-bottle":"黄色水壶","steel-bottle-r":"红纹不锈钢水壶","steel-bottle-y":"黄纹不锈钢水壶","steel-bottle-b":"蓝纹不锈钢水壶","silver-bottle":"银钛水壶","barred-cup":"横条纹水杯","diamond-pattern-cup":"菱纹水杯","fire-pattern-cup":"火焰水杯","pink-cup":"粉红水杯","blue-cup":"蓝色水杯","yellow-cup":"黄色水杯","pikachu-cup":"皮卡丘水杯","eevee-cup":"伊布水杯","slowpoke-cup":"呆呆兽水杯","silver-cup":"银钛水杯","exercise-ball":"瑜珈球","plaid-tablecloth-y":"黄色格子桌巾","plaid-tablecloth-b":"蓝色格子桌巾","plaid-tablecloth-r":"红色格子桌巾","bw-grass-tablecloth":"黑白草丛桌巾","battle-tablecloth":"对决桌巾","monstrous-tablecloth":"怪兽桌巾","striped-tablecloth":"条纹桌巾","diamond-tablecloth":"菱纹桌巾","polka-dot-tablecloth":"圆点桌巾","lilac-tablecloth":"紫色桌巾","mint-tablecloth":"浅绿桌巾","peach-tablecloth":"米色桌巾","yellow-tablecloth":"黄色桌巾","blue-tablecloth":"蓝色桌巾","pink-tablecloth":"粉红桌巾","gold-bottle":"金钛水壶","bronze-bottle":"铜钛水壶","gold-cup":"金钛水杯","bronze-cup":"铜钛水杯","green-poke-ball-pick":"绿珠珠三明治签","red-poke-ball-pick":"红珠珠三明治签","party-sparkler-pick":"烟花祝庆三明治签","heroic-sword-pick":"勇者之剑三明治签","magical-star-pick":"魔法星星三明治签","magical-heart-pick":"魔法甜心三明治签","parasol-pick":"阳伞三明治签","blue-sky-flower-pick":"晴空花三明治签","sunset-flower-pick":"夕阳花三明治签","sunrise-flower-pick":"朝霞花三明治签","blue-dish":"蓝色盘子","green-dish":"绿色盘子","orange-dish":"橘色盘子","red-dish":"红色盘子","white-dish":"白色盘子","yellow-dish":"黄色盘子","roto-stick":"洛拍棒","teal-style-card":"碧之时尚名人卡","teal-mask":"碧草面具","glimmering-charm":"晶耀护符","crystal-cluster":"结晶碎片","fairy-feather":"妖精之羽","wellspring-mask":"水井面具","hearthflame-mask":"火灶面具","cornerstone-mask":"础石面具","syrupy-apple":"蜜汁苹果","unremarkable-teacup":"凡作茶碗","masterpiece-teacup":"杰作茶碗","health-mochi":"体力粘糕","muscle-mochi":"肌力粘糕","resist-mochi":"抵抗粘糕","genius-mochi":"智力粘糕","clever-mochi":"精神粘糕","swift-mochi":"瞬发粘糕","fresh-start-mochi":"净空粘糕","ekans-fang":"阿柏蛇的牙","sandshrew-claw":"穿山鼠的爪子","cleffa-fur":"皮宝宝的毛","vulpix-fur":"六尾的毛","poliwag-slime":"蚊香蝌蚪的黏液","bellsprout-vine":"喇叭芽的藤蔓","geodude-fragment":"小拳石的碎片","koffing-gas":"瓦斯弹的气体","munchlax-fang":"小卡比兽的牙","sentret-fur":"尾立的毛","hoothoot-feather":"咕咕的羽毛","spinarak-thread":"圆丝蛛的丝","aipom-hair":"长尾怪手的毛","yanma-spike":"蜻蜻蜓的刺","gligar-fang":"天蝎的牙","slugma-lava":"熔岩虫的熔岩","swinub-hair":"小山猪的毛","poochyena-fang":"土狼犬的牙","lotad-leaf":"莲叶童子的叶片","seedot-stem":"橡实果的枝条","nosepass-fragment":"朝北鼻的碎片","volbeat-fluid":"电萤虫的汁液","illumise-fluid":"甜甜萤的汁液","corphish-shell":"龙虾小兵的壳","feebas-scales":"丑丑鱼的鳞片","duskull-fragment":"夜巡灵的碎片","chingling-fragment":"铃铛响的碎片","timburr-sweat":"搬运小匠的汗","sewaddle-leaf":"虫宝包的叶片","ducklett-feather":"鸭宝宝的羽毛","litwick-soot":"烛光灵的煤灰","mienfoo-claw":"功夫鼬的爪子","vullaby-feather":"秃鹰丫头的羽毛","carbink-jewel":"小碎钻的宝石","phantump-twig":"小木灵的枝条","grubbin-thread":"强颚鸡母虫的丝","cutiefly-powder":"萌虻的粉","jangmo-o-scales":"心鳞宝的鳞片","cramorant-down":"古月鸟的羽绒","morpeko-snack":"莫鲁贝可的种子","poltchageist-powder":"斯魔茶的粉","linking-cord":"联系绳","tm172":"招式学习器１７２","tm173":"招式学习器１７３","tm174":"招式学习器１７４","tm175":"招式学习器１７５","tm176":"招式学习器１７６","tm177":"招式学习器１７７","tm178":"招式学习器１７８","tm179":"招式学习器１７９","tm180":"招式学习器１８０","tm181":"招式学习器１８１","tm182":"招式学习器１８２","tm183":"招式学习器１８３","tm184":"招式学习器１８４","tm185":"招式学习器１８５","tm186":"招式学习器１８６","tm187":"招式学习器１８７","tm188":"招式学习器１８８","tm189":"招式学习器１８９","tm190":"招式学习器１９０","tm191":"招式学习器１９１","tm192":"招式学习器１９２","tm193":"招式学习器１９３","tm194":"招式学习器１９４","tm195":"招式学习器１９５","tm196":"招式学习器１９６","tm197":"招式学习器１９７","tm198":"招式学习器１９８","tm199":"招式学习器１９９","tm200":"招式学习器２００","tm201":"招式学习器２０１","tm202":"招式学习器２０２","tm203":"招式学习器２０３","tm204":"招式学习器２０４","tm205":"招式学习器２０５","tm206":"招式学习器２０６","tm207":"招式学习器２０７","tm208":"招式学习器２０８","tm209":"招式学习器２０９","tm210":"招式学习器２１０","tm211":"招式学习器２１１","tm212":"招式学习器２１２","tm213":"招式学习器２１３","tm214":"招式学习器２１４","tm215":"招式学习器２１５","tm216":"招式学习器２１６","tm217":"招式学习器２１７","tm218":"招式学习器２１８","tm219":"招式学习器２１９","tm220":"招式学习器２２０","tm221":"招式学习器２２１","tm222":"招式学习器２２２","tm223":"招式学习器２２３","tm224":"招式学习器２２４","tm225":"招式学习器２２５","tm226":"招式学习器２２６","tm227":"招式学习器２２７","tm228":"招式学习器２２８","tm229":"招式学习器２２９","lastrange-ball":"奇异球","lapoke-ball":"精灵球","lagreat-ball":"超级球","laultra-ball":"高级球","laheavy-ball":"沉重球","laleaden-ball":"超重球","lagigaton-ball":"巨重球","lafeather-ball":"飞羽球","lawing-ball":"飞翼球","lajet-ball":"飞梭球","laorigin-ball":"起源球","black-augurite":"黑奇石","peat-block":"泥炭块","metal-alloy":"复合金属","clefablite":"皮可西进化石","victreebelite":"大食花进化石","starminite":"宝石海星进化石","dragoninite":"快龙进化石","meganiumite":"大竺葵进化石","feraligite":"大力鳄进化石","skarmorite":"盔甲鸟进化石","froslassite":"雪妖女进化石","heatranite":"席多蓝恩进化石","darkranite":"达克莱伊进化石","emboarite":"炎武王进化石","excadrite":"龙头地鼠进化石","scolipite":"蜈蚣王进化石","scraftinite":"头巾混混进化石","eelektrossite":"麻麻鳗鱼王进化石","chandelurite":"水晶灯火灵进化石","chesnaughtite":"布里卡隆进化石","delphoxite":"妖火红狐进化石","greninjite":"甲贺忍蛙进化石","pyroarite":"火炎狮进化石","floettite":"花叶蒂进化石","malamarite":"乌贼王进化石","barbaracite":"龟足巨铠进化石","dragalgite":"毒藻龙进化石","hawluchanite":"摔角鹰人进化石","zygardite":"基格尔德进化石","drampanite":"老翁龙进化石","zeraorite":"捷拉奥拉进化石","falinksite":"列阵兵进化石","raichunite-x":"雷丘进化石Ｘ","raichunite-y":"雷丘进化石Ｙ","chimechite":"风铃铃进化石","absolite-z":"阿勃梭鲁进化石Ｚ","staraptite":"姆克鹰进化石","garchompite-z":"烈咬陆鲨进化石Ｚ","lucarionite-z":"路卡利欧进化石Ｚ","golurkite":"泥偶巨人进化石","meowsticite":"超能妙喵进化石","crabominite":"好胜毛蟹进化石","golisopite":"具甲武者进化石","magearnite":"玛机雅娜进化石","scovillainite":"狠辣椒进化石","baxcalibrite":"戟脊龙进化石","tatsugirinite":"米立龙进化石","glimmoranite":"晶光花进化石","cheri":"樱子果","chesto":"零余果","pecha":"桃桃果","rawst":"莓莓果","aspear":"利木果","leppa":"苹野果","oran":"橙橙果","persim":"柿仔果","lum":"木子果","sitrus":"文柚果","figy":"勿花果","wiki":"异奇果","mago":"芒芒果","aguav":"乐芭果","iapapa":"芭亚果","razz":"蔓莓果","bluk":"墨莓果","nanab":"蕉香果","wepear":"西梨果","pinap":"凰梨果","pomeg":"榴石果","kelpsy":"藻根果","qualot":"比巴果","hondew":"哈密果","grepa":"萄葡果","tamato":"茄番果","cornn":"玉黍果","magost":"岳竹果","rabuta":"茸丹果","nomel":"檬柠果","spelon":"刺角果","pamtre":"椰木果","watmel":"瓜西果","durin":"金枕果","belue":"靛莓果","occa":"巧可果","passho":"千香果","wacan":"烛木果","rindo":"罗子果","yache":"番荔果","chople":"莲蒲果","kebia":"通通果","shuca":"腰木果","coba":"棱瓜果","payapa":"福禄果","tanga":"扁樱果","charti":"草蚕果","kasib":"佛柑果","haban":"莓榴果","colbur":"刺耳果","babiri":"霹霹果","chilan":"灯浆果","liechi":"枝荔果","ganlon":"龙睛果","salac":"沙鳞果","petaya":"龙火果","apicot":"杏仔果","lansat":"兰萨果","starf":"星桃果","enigma":"谜芝果","micle":"奇秘果","custap":"释陀果","jaboca":"嘉珍果","rowap":"雾莲果","roseli":"洛玫果","kee":"亚开果","maranga":"香罗果","silver-razz":"银色蔓莓果","golden-razz":"金色蔓莓果","silver-nanab":"银色蕉香果","golden-nanab":"金色蕉莓果","silver-pinap":"银色凤梨果","golden-pinap":"金色凤梨果","link-cable":"连接电缆","event-shard":"地下碎片","coin":"硬币","exp-candy-big":"经验糖果特大"};
  const ZH_TYPES = {"normal":"一般","fighting":"格斗","flying":"飞行","poison":"毒","ground":"地面","rock":"岩石","bug":"虫","ghost":"幽灵","steel":"钢","fire":"火","water":"水","grass":"草","electric":"电","psychic":"超能力","ice":"冰","dragon":"龙","dark":"恶","fairy":"妖精","stellar":"星晶","unknown":"???","shadow":"暗"};
  const ZH_FORM = {"Origine":"起源形态","Origin":"起源形态","Alternative":"另类形态","Altered":"另类形态","Ciel":"天空形态","Sky":"天空形态","Terre":"大地形态","Land":"大地形态","Attaque":"攻击形态","Attack":"攻击形态","Défense":"防御形态","Defense":"防御形态","Vitesse":"速度形态","Speed":"速度形态","Noir":"暗黑","Black":"暗黑","Blanc":"焰白","White":"焰白","Aquatique":"水流","Douse":"水流","Foudre":"闪电","Shock":"闪电","Burn":"火焰","Chill":"冰冻","Totémique":"化身","Therian":"灵兽形态","Avatar":"化身形态","Incarnate":"化身形态","Chant":"歌声","Pirouette":"舞步","Step":"舞步","Zen":"达摩","Transcend":"达摩","Printemps":"春天","Été":"夏天","Automne":"秋天","Hiver":"冬天","Spring":"春天","Summer":"夏天","Autumn":"秋天","Winter":"冬天","Soleil":"太阳","Lune":"月亮","Héroïque":"英雄","Hero":"英雄","Normal":"一般","Combat":"格斗","Dragon":"龙","Ténèbres":"恶","Fée":"妖精","Acier":"钢","Psy":"超能力","Insecte":"虫","Roche":"岩石","Sol":"地面","Spectre":"幽灵","Glace":"冰","Électrik":"电","Vol":"飞行","Eau":"水","Feu":"火","Plante":"草","Poison":"毒","Forme Solaire":"太阳的样子","Sunny Form":"太阳的样子","Forme Eau de Pluie":"雨水的样子","Rainy Form":"雨水的样子","Forme Blizzard":"雪云的样子","Snowy Form":"雪云的样子","Forme Attaque":"攻击形态","Attack Forme":"攻击形态","Forme Défense":"防御形态","Defense Forme":"防御形态","Forme Vitesse":"速度形态","Speed Forme":"速度形态","Cape Sable":"砂土蓑衣","Sandy Cloak":"砂土蓑衣","Cape Déchet":"垃圾蓑衣","Trash Cloak":"垃圾蓑衣","Mer Orient":"东海","East Sea":"东海","Forme Chaleur":"加热形态","Heat Form":"加热形态","Forme Lavage":"清洗形态","Wash Form":"清洗形态","Forme Froid":"结冰形态","Frost Form":"结冰形态","Forme Hélice":"旋转形态","Fan Form":"旋转形态","Forme Tonte":"切割形态","Mow Form":"切割形态","Forme Originelle":"起源形态","Origin Forme":"起源形态","Forme Céleste":"天空形态","Sky Forme":"天空形态","Fire":"火","Water":"水","Grass":"草","Electric":"电","Ice":"冰","Fighting":"格斗","Ground":"地面","Flying":"飞行","Psychic":"超能力","Bug":"虫","Boulder":"灰色","Ghost":"幽灵","Dark":"恶","Steel":"钢","Forme Été":"夏天的样子","Summer Form":"夏天的样子","Forme Automne":"秋天的样子","Autumn Form":"秋天的样子","Forme Hiver":"冬天的样子","Winter Form":"冬天的样子","Forme Totémique":"灵兽形态","Therian Forme":"灵兽形态","Kyurem Noir":"暗黑酋雷姆","Black Kyurem":"暗黑酋雷姆","Kyurem Blanc":"焰白酋雷姆","White Kyurem":"焰白酋雷姆","Forme Danse":"舞步形态","Pirouette Forme":"舞步形态","Module Aqua":"水流卡带","Douse Drive":"水流卡带","Module Choc":"闪电卡带","Shock Drive":"闪电卡带","Module Pyro":"火焰卡带","Burn Drive":"火焰卡带","Module Cryo":"冰冻卡带","Chill Drive":"冰冻卡带","Méga":"超级","Mega":"超级","Femelle":"雌性的样子","Female":"雌性的样子","Fleur Jaune":"黄花","Yellow Flower":"黄花","Fleur Orange":"橙花","Orange Flower":"橙花","Fleur Bleue":"蓝花","Blue Flower":"蓝花","Fleur Blanche":"白花","White Flower":"白花","Taille Mini":"小尺寸","Small Size":"小尺寸","Taille Maxi":"大尺寸","Large Size":"大尺寸","Taille Ultra":"特大尺寸","Super Size":"特大尺寸","Motif Archipel":"群岛花纹","Archipelago Pattern":"群岛花纹","Motif Continent":"大陆花纹","Continental Pattern":"大陆花纹","Motif Monarchie":"高雅花纹","Elegant Pattern":"高雅花纹","Motif Fantaisie":"幻彩花纹","Fancy Pattern":"幻彩花纹","Motif Verdure":"庭园花纹","Garden Pattern":"庭园花纹","Motif Sécheresse":"荒野花纹","High Plains Pattern":"荒野花纹","Motif Blizzard":"冰雪花纹","Icy Snow Pattern":"冰雪花纹","Motif Jungle":"热带雨林花纹","Jungle Pattern":"热带雨林花纹","Motif Rivage":"大海花纹","Marine Pattern":"大海花纹","Motif Métropole":"摩登花纹","Modern Pattern":"摩登花纹","Motif Cyclone":"骤雨花纹","Monsoon Pattern":"骤雨花纹","Motif Soleil Levant":"大洋花纹","Ocean Pattern":"大洋花纹","Motif Poké Ball":"球球花纹","Poké Ball Pattern":"球球花纹","Motif Banquise":"雪国花纹","Polar Pattern":"雪国花纹","Motif Delta":"大河花纹","River Pattern":"大河花纹","Motif Sable":"沙尘花纹","Sandstorm Pattern":"沙尘花纹","Motif Mangrove":"热带草原花纹","Savanna Pattern":"热带草原花纹","Motif Zénith":"太阳花纹","Sun Pattern":"太阳花纹","Motif Glace":"雪原花纹","Tundra Pattern":"雪原花纹","Coupe Cœur":"心形造型","Heart Trim":"心形造型","Coupe Étoile":"星形造型","Star Trim":"星形造型","Coupe Diamant":"菱形造型","Diamond Trim":"菱形造型","Coupe Demoiselle":"淑女造型","Debutante Trim":"淑女造型","Coupe Madame":"贵妇造型","Matron Trim":"贵妇造型","Coupe Monsieur":"绅士造型","Dandy Trim":"绅士造型","Coupe Reine":"女王造型","La Reine Trim":"女王造型","Coupe Kabuki":"歌舞伎造型","Kabuki Trim":"歌舞伎造型","Coupe Pharaon":"国王造型","Pharaoh Trim":"国王造型","Temps Ensoleillé":"晴天形态","Sunshine Form":"晴天形态","Motif Bleu":"蓝条纹的样子","Blue-Striped Form":"蓝条纹的样子","Mode Transe":"达摩模式","Zen Mode":"达摩模式","Forme Assaut":"刀剑形态","Blade Forme":"刀剑形态","Hoopa Déchaîné":"解放胡帕","Hoopa Unbound":"解放胡帕","Méga X":"超级X","Mega X":"超级X","Méga Y":"超级Y","Mega Y":"超级Y","Primo":"原始回归","Primal":"原始回归","Troizépi":"刺刺耳","Spiky-eared":"刺刺耳","Spiky-Eared":"刺刺耳"};
  const ZH_ZONE = {"Labo du Prof. Chen":"大木博士的研究所","Professor Oak's Lab":"大木博士的研究所","Route 1":"1号道路","Jadielle":"常青市","Viridian City":"常青市","Route 2":"2号道路","Forêt de Jade":"常青森林","Viridian Forest":"常青森林","Argenta":"深灰市","Pewter City":"深灰市","Musée d'Argenta":"深灰博物馆","Pewter Museum":"深灰博物馆","Arène d'Argenta":"深灰道馆","Pewter Gym":"深灰道馆","Route 3":"3号道路","Centre Pokémon (Route 4)":"宝可梦中心（4号道路）","Pokémon Center (Route 4)":"宝可梦中心（4号道路）","Mont Sélénite":"月见山","Mt. Moon":"月见山","Route 4":"4号道路","Azuria":"华蓝市","Cerulean City":"华蓝市","Pont Pépite":"金球大桥","Nugget Bridge":"金球大桥","Arène d'Azuria":"华蓝道馆","Cerulean Gym":"华蓝道馆","Route 5":"5号道路","Route 6":"6号道路","Carmin sur Mer":"枯叶市","Vermilion City":"枯叶市","Océane":"圣特安努号","S.S. Anne":"圣特安努号","Route 11":"11号道路","Grotte Taupiqueur":"地鼠洞穴","Diglett's Cave":"地鼠洞穴","Arène de Carmin":"枯叶道馆","Vermilion Gym":"枯叶道馆","Route 9":"9号道路","Route 10":"10号道路","Grotte":"洞窟","Cave":"洞窟","Lavanville":"紫苑镇","Lavender Town":"紫苑镇","Route 8":"8号道路","Route 7":"7号道路","Céladopole":"玉虹市","Celadon City":"玉虹市","Manoir Céladon":"玉虹公寓","Celadon Mansion":"玉虹公寓","Arène de Céladopole":"玉虹道馆","Celadon Gym":"玉虹道馆","Tour Pokémon":"宝可梦塔","Pokémon Tower":"宝可梦塔","Route 12":"12号道路","Route 12-13":"12-13号道路","Route 14-15":"14-15号道路","Parmanie":"浅红市","Fuchsia City":"浅红市","Parc Safari":"狩猎地带","Safari Zone":"狩猎地带","Arène de Parmanie":"浅红道馆","Fuchsia Gym":"浅红道馆","Piste Cyclable":"自行车道","Cycling Road":"自行车道","Repaire Rocket":"火箭队基地","Rocket Hideout":"火箭队基地","Routes 7-8":"7-8号道路","Safrania":"金黄市","Saffron City":"金黄市","Dojo de Safrania":"格斗道场","Fighting Dojo":"格斗道场","Sylphe SARL":"西尔佛公司","Silph Co.":"西尔佛公司","Sylphe SARL 7e":"西尔佛公司7楼","Silph Co. 7F":"西尔佛公司7楼","Arène de Safrania":"金黄道馆","Saffron Gym":"金黄道馆","Routes 19-20":"19-20号道路","Centrale":"无人发电厂","Power Plant":"无人发电厂","Îles Écume":"双子岛","Seafoam Islands":"双子岛","Cramois'Île":"红莲岛","Cinnabar Island":"红莲岛","Labo de Cramois'Île":"红莲岛研究所","Cinnabar Lab":"红莲岛研究所","Manoir Pokémon":"宝可梦屋","Pokémon Mansion":"宝可梦屋","Arène de Cramois'Île":"红莲道馆","Cinnabar Gym":"红莲道馆","Route 21":"21号道路","Bourg Palette":"真新镇","Pallet Town":"真新镇","Route 22":"22号道路","Arène de Jadielle":"常青道馆","Viridian Gym":"常青道馆","Route 23":"23号道路","Route Victoire":"冠军之路","Victory Road":"冠军之路","Plateau Indigo":"石英高原","Indigo Plateau":"石英高原","Salle":"房间","Hall":"房间","Salle 4":"第4房间","Hall 4":"第4房间","Labo du Prof. Orme":"空木博士的研究所","Professor Elm's Lab":"空木博士的研究所","Bourg Geon":"若叶镇","New Bark Town":"若叶镇","Route 29":"29号道路","Ville Griotte":"吉花市","Cherrygrove City":"吉花市","Routes 30-31":"30-31号道路","Mauville":"桔梗市","Violet City":"桔梗市","Assistant du Prof. Orme":"空木博士的助手","Professor Elm's Aide":"空木博士的助手","Tour Chétiflor":"喇叭芽之塔","Sprout Tower":"喇叭芽之塔","Arène de Mauville":"桔梗道馆","Violet Gym":"桔梗道馆","Route 32":"32号道路","Ruines d'Alpha":"阿露福遗迹","Ruins of Alph":"阿露福遗迹","Caves Jumelles":"连接洞窟","Union Cave":"连接洞窟","Route 33":"33号道路","Écorcia":"桧皮镇","Azalea Town":"桧皮镇","Puits Ramoloss":"呆呆兽之井","Slowpoke Well":"呆呆兽之井","Arène d'Écorcia":"桧皮道馆","Azalea Gym":"桧皮道馆","Bois aux Chênes":"桐树林","Ilex Forest":"桐树林","Route 34":"34号道路","Pension de la Route 34":"34号道路培育屋","Route 34 Day Care":"34号道路培育屋","Doublonville":"满金市","Goldenrod City":"满金市","Maison de Léo":"正辉的家","Bill's House":"正辉的家","Route 35":"35号道路","Arène de Doublonville":"满金道馆","Goldenrod Gym":"满金道馆","Parc Naturel":"自然公园","National Park":"自然公园","Route 36":"36号道路","Route 37":"37号道路","Rosalia":"圆朱市","Ecruteak City":"圆朱市","Tour Cendrée":"烧焦塔","Burned Tower":"烧焦塔","Théâtre de Rosalia":"圆朱歌舞练场","Ecruteak Dance Theater":"圆朱歌舞练场","Arène de Rosalia":"圆朱道馆","Ecruteak Gym":"圆朱道馆","Route 38":"38号道路","Route 39":"39号道路","Oliville":"浅葱市","Olivine City":"浅葱市","Routes 40-41":"40-41号道路","Irisia":"湛蓝市","Cianwood City":"湛蓝市","Maison d'Irisia":"湛蓝市的民宅","Cianwood House":"湛蓝市的民宅","Arène d'Irisia":"湛蓝道馆","Cianwood Gym":"湛蓝道馆","Îles Tourbillon":"漩涡列岛","Whirl Islands":"漩涡列岛","Phare d'Oliville":"浅葱灯塔","Glitter Lighthouse":"浅葱灯塔","Arène d'Oliville":"浅葱道馆","Olivine Gym":"浅葱道馆","Route 42":"42号道路","Mont Creuset":"擂钵山","Mt. Mortar":"擂钵山","Acajou":"卡吉镇","Mahogany Town":"卡吉镇","Route 43":"43号道路","Lac Colère":"愤怒之湖","Lake of Rage":"愤怒之湖","Repaire Rocket B2":"火箭队基地B2","Rocket Hideout B2F":"火箭队基地B2","Arène d'Acajou":"卡吉道馆","Mahogany Gym":"卡吉道馆","Sous-sol":"地下室","Basement":"地下室","Tour Radio":"广播塔","Radio Tower":"广播塔","Tour Radio 5F":"广播塔5楼","Radio Tower 5F":"广播塔5楼","Route 44":"44号道路","Route de Glace":"冰之小径","Ice Path":"冰之小径","Ébènelle":"烟墨市","Blackthorn City":"烟墨市","Routes 45-46":"45-46号道路","Antre du Dragon":"龙之洞","Dragon's Den":"龙之洞","Arène d'Ébènelle":"烟墨道馆","Blackthorn Gym":"烟墨道馆","Route 26":"26号道路","Route 27":"27号道路","Route 28":"28号道路","Mont Argenté":"白银山","Mt. Silver":"白银山","Sommet":"山顶","Summit":"山顶","Sommet du Mont Argenté":"白银山山顶","Mt. Silver Summit":"白银山山顶","Labo du Prof. Seko":"小田卷博士的研究所","Professor Birch's Lab":"小田卷博士的研究所","Bourg-en-Vol":"未白镇","Littleroot Town":"未白镇","Route 101":"101号道路","Rosyères":"古辰镇","Oldale Town":"古辰镇","Routes 102-103":"102-103号道路","Clémenti-Ville":"橙华市","Petalburg City":"橙华市","Route 104":"104号道路","Bois Clémenti":"橙华森林","Petalburg Woods":"橙华森林","Mérouville":"卡那兹市","Rustboro City":"卡那兹市","Arène de Mérouville":"卡那兹道馆","Rustboro Gym":"卡那兹道馆","Route 116":"116号道路","Tunnel Mérazon":"卡绿隧道","Rusturf Tunnel":"卡绿隧道","Routes 105-106":"105-106号道路","Myokara":"武斗镇","Dewford Town":"武斗镇","Grotte Granite":"石之洞窟","Granite Cave":"石之洞窟","Arène de Myokara":"武斗道馆","Dewford Gym":"武斗道馆","Routes 107-108":"107-108号道路","Épave":"弃船","Abandoned Ship":"弃船","Route 109":"109号道路","Poivressel":"凯那市","Slateport City":"凯那市","Musée Océanographique":"海洋博物馆","Oceanic Museum":"海洋博物馆","Route 110":"110号道路","Lavandia":"紫堇市","Mauville City":"紫堇市","Arène de Lavandia":"紫堇道馆","Mauville Gym":"紫堇道馆","Route 117":"117号道路","Vergazon":"绿荫镇","Verdanturf Town":"绿荫镇","Route 112":"112号道路","Chemin Ardent":"火焰小径","Fiery Path":"火焰小径","Route 113":"113号道路","Autéquia":"秋叶镇","Fallarbor Town":"秋叶镇","Sentier Sinuroc":"凹凸山道","Jagged Pass":"凹凸山道","Vermilava":"釜炎镇","Lavaridge Town":"釜炎镇","Arène de Vermilava":"釜炎道馆","Lavaridge Gym":"釜炎道馆","Route 114":"114号道路","Chutes Météore":"流星瀑布","Meteor Falls":"流星瀑布","Mont Chimnée":"烟囱山","Mt. Chimney":"烟囱山","Désert de la Route 111":"111号道路沙漠","Route 111 Desert":"111号道路沙漠","Tour Mirage":"幻影之塔","Mirage Tower":"幻影之塔","New Lavandia":"新紫堇","New Mauville":"新紫堇","Devon SARL":"得文公司","Devon Corporation":"得文公司","Arène de Clémenti-Ville":"橙华道馆","Petalburg Gym":"橙华道馆","Route 118":"118号道路","Route 123":"123号道路","Route 119":"119号道路","Institut Météo":"天气研究所","Weather Institute":"天气研究所","Route 120":"120号道路","Cimetronelle":"茵郁市","Fortree City":"茵郁市","Arène de Cimetronelle":"茵郁道馆","Fortree Gym":"茵郁道馆","Route 121":"121号道路","Nénucrique":"水静市","Lilycove City":"水静市","Route 122":"122号道路","Mont Mémoria":"送神山","Mt. Pyre":"送神山","Sommet du Mont Mémoria":"送神山山顶","Mt. Pyre Summit":"送神山山顶","Planque Aqua":"海洋队基地","Aqua Hideout":"海洋队基地","Route 124":"124号道路","Algatia":"绿岭市","Mossdeep City":"绿岭市","Maison de Pierre Rochard":"大吾的家","Steven's House":"大吾的家","Route 125":"125号道路","Grotte Tréfonds":"浅滩洞穴","Shoal Cave":"浅滩洞穴","Salle de glace":"冰之间","Ice Room":"冰之间","Centre Spatial":"宇宙中心","Space Center":"宇宙中心","Arène d'Algatia":"绿岭道馆","Mossdeep Gym":"绿岭道馆","Planque Magma":"熔岩队基地","Magma Hideout":"熔岩队基地","Route 128":"128号道路","Fonds marins":"海底","Seafloor":"海底","Caverne Fondmer":"海底洞窟","Seafloor Cavern":"海底洞窟","Route 126":"126号道路","Grotte Origine":"觉醒祠堂","Cave of Origin":"觉醒祠堂","Route 127":"127号道路","Routes 129-131":"129-131号道路","Pacifiville":"暮水镇","Pacifidlog Town":"暮水镇","Routes 132-134":"132-134号道路","Atalanopolis":"琉璃市","Sootopolis City":"琉璃市","Arène d'Atalanopolis":"琉璃道馆","Sootopolis Gym":"琉璃道馆","Éternara":"彩幽市","Ever Grande City":"彩幽市","Ligue Pokémon":"宝可梦联盟","Pokémon League":"宝可梦联盟","Lac Vérité":"心齐湖","Lake Verity":"心齐湖","Bonaugure":"双叶镇","Twinleaf Town":"双叶镇","Route 201":"201号道路","Littorella":"真砂镇","Sandgem Town":"真砂镇","Route 202":"202号道路","Féli-Cité":"祝庆市","Jubilife City":"祝庆市","Route 203":"203号道路","Entrée de Charbourg":"黑金闸口","Oreburgh Gate":"黑金闸口","Charbourg":"黑金市","Oreburgh City":"黑金市","Mine de Charbourg":"黑金炭坑","Oreburgh Mine":"黑金炭坑","Musée Minier de Charbourg":"黑金炭坑博物馆","Oreburgh Mining Museum":"黑金炭坑博物馆","Arène de Charbourg":"黑金道馆","Oreburgh Gym":"黑金道馆","Route 204":"204号道路","Floraville":"花苑镇","Floaroma Town":"花苑镇","Pré de Floraville":"花苑花田","Floaroma Meadow":"花苑花田","Route 205 (sud)":"205号道路（南）","Route 205 (south)":"205号道路（南）","Les Éoliennes":"山谷发电厂","Valley Windworks":"山谷发电厂","Forêt Vestigion":"百代森林","Eterna Forest":"百代森林","Vieux Château":"森之洋馆","Old Chateau":"森之洋馆","Télé du Vieux Château":"森之洋馆的电视","Old Chateau TV":"森之洋馆的电视","Route 205 (est)":"205号道路（东）","Route 205 (east)":"205号道路（东）","Vestigion":"百代市","Eterna City":"百代市","Bâtiment Galaxie de Vestigion":"银河百代大楼","Galactic Eterna Building":"银河百代大楼","Arène de Vestigion":"百代道馆","Eterna Gym":"百代道馆","Route 206":"206号道路","Grotte Revêche":"迷幻洞窟","Wayward Cave":"迷幻洞窟","Route 207":"207号道路","Mont Couronné":"天冠山","Mt. Coronet":"天冠山","Route 208":"208号道路","Unionpolis":"家缘市","Hearthome City":"家缘市","Square Paisible":"互动广场","Amity Square":"互动广场","Arène d'Unionpolis":"家缘道馆","Hearthome Gym":"家缘道馆","Route 209":"209号道路","Tour Perdue":"迷失塔","Lost Tower":"迷失塔","Tour Sacrée":"灵魂之塔","Hallowed Tower":"灵魂之塔","Bonville":"随意镇","Solaceon Town":"随意镇","Ruines de Bonville":"随意遗迹","Solaceon Ruins":"随意遗迹","Route 210 (sud)":"210号道路（南）","Route 210 (south)":"210号道路（南）","Route 215":"215号道路","Voilaroc":"帷幕市","Veilstone City":"帷幕市","Arène de Voilaroc":"帷幕道馆","Veilstone Gym":"帷幕道馆","Hangar Galaxie":"银河仓库","Galactic Warehouse":"银河仓库","Route 214":"214号道路","Tunnel du Ruinemaniac":"遗迹迷隧道","Maniac Tunnel":"遗迹迷隧道","Hôtel Grand Lac":"湖畔大饭店","Hotel Grand Lake":"湖畔大饭店","Rive du Lac Courage":"立志湖畔","Valor Lakefront":"立志湖畔","Route 213":"213号道路","Verchamps":"野原市","Pastoria City":"野原市","Grand Marais":"大湿地","Great Marsh":"大湿地","Route 212 (sud)":"212号道路（南）","Route 212 (south)":"212号道路（南）","Jardin Trophée":"自豪的后院","Trophy Garden":"自豪的后院","Route 212 (nord)":"212号道路（北）","Route 212 (north)":"212号道路（北）","Arène de Verchamps":"野原道馆","Pastoria Gym":"野原道馆","Route 210 (nord)":"210号道路（北）","Route 210 (north)":"210号道路（北）","Célestia":"神和镇","Celestic Town":"神和镇","Route 211":"211号道路","Mont Couronné (Route 211)":"天冠山（211号道路）","Mt. Coronet (Route 211)":"天冠山（211号道路）","Route 218":"218号道路","Joliberges":"水脉市","Canalave City":"水脉市","Arène de Joliberges":"水脉道馆","Canalave Gym":"水脉道馆","Rivage de l'Île de Fer":"钢铁岛海岸","Iron Island Shore":"钢铁岛海岸","Île de Fer":"钢铁岛","Iron Island":"钢铁岛","Lac Courage asséché":"干涸的立志湖","Drained Lake Valor":"干涸的立志湖","Mont Couronné (Route 216)":"天冠山（216号道路）","Mt. Coronet (Route 216)":"天冠山（216号道路）","Route 216":"216号道路","Route 217":"217号道路","Frimapic":"雪峰市","Snowpoint City":"雪峰市","Rive du Lac Savoir":"睿智湖畔","Acuity Lakefront":"睿智湖畔","Lac Savoir":"睿智湖","Lake Acuity":"睿智湖","Arène de Frimapic":"雪峰道馆","Snowpoint Gym":"雪峰道馆","QG Galaxie":"银河队基地","Galactic HQ":"银河队基地","Mont Couronné enneigé":"积雪的天冠山","Snowy Mt. Coronet":"积雪的天冠山","Colonnes Lances":"枪之柱","Spear Pillar":"枪之柱","Source Adieu":"送行之泉","Sendoff Spring":"送行之泉","Monde Distorsion":"毁坏的世界","Distortion World":"毁坏的世界","Route 219":"219号道路","Chenal 220":"220号水路","Sea Route 220":"220号水路","Route 221":"221号道路","Route 222":"222号道路","Rivamar":"滨海市","Sunyshore City":"滨海市","Arène de Rivamar":"滨海道馆","Sunyshore Gym":"滨海道馆","Chenal 223":"223号水路","Sea Route 223":"223号水路","Aire de Combat":"战斗区","Fight Area":"战斗区","Route 225":"225号道路","Chenal 226":"226号水路","Sea Route 226":"226号水路","Route 227":"227号道路","Aire de Survie":"生存区","Survival Area":"生存区","Route 228":"228号道路","Mont Abrupt":"严酷山","Stark Mountain":"严酷山","Renouet":"鹿子镇","Nuvema Town":"鹿子镇","Arabelle":"唐草镇","Accumula Town":"唐草镇","Ogoesse":"三曜市","Striaton City":"三曜市","Vestiges du Rêve":"梦的遗址","Dreamyard":"梦的遗址","Arène d'Ogoesse":"三曜道馆","Striaton Gym":"三曜道馆","Veine Souterraine":"泉源洞穴","Wellspring Cave":"泉源洞穴","Route 3 (est)":"3号道路（东）","Route 3 (east)":"3号道路（东）","Maillard":"七宝市","Nacrene City":"七宝市","Musée de Maillard":"七宝博物馆","Nacrene Museum":"七宝博物馆","Arène de Maillard":"七宝道馆","Nacrene Gym":"七宝道馆","Forêt d'Empoigne":"矢车森林","Pinwheel Forest":"矢车森林","Forêt d'Empoigne (est)":"矢车森林（东）","Pinwheel Forest (east)":"矢车森林（东）","Pont Sagiciel":"天箭桥","Skyarrow Bridge":"天箭桥","Volucité":"飞云市","Castelia City":"飞云市","Arène de Volucité":"飞云道馆","Castelia Gym":"飞云道馆","Désert Délassant":"荒野名胜区","Desert Resort":"荒野名胜区","Château Enfoui":"古代城","Relic Castle":"古代城","Route 4 (nord)":"4号道路（北）","Route 4 (north)":"4号道路（北）","Méanville":"雷文市","Nimbasa City":"雷文市","Route 16":"16号道路","Arène de Méanville":"雷文道馆","Nimbasa Gym":"雷文道馆","Pont Yoneuve":"帆巴吊桥","Driftveil Drawbridge":"帆巴吊桥","Port Yoneuve":"帆巴市","Driftveil City":"帆巴市","Hangar Frigorifique":"冷冻仓库","Cold Storage":"冷冻仓库","Arène de Port Yoneuve":"帆巴道馆","Driftveil Gym":"帆巴道馆","Route 6 (nord)":"6号道路（北）","Route 6 (north)":"6号道路（北）","Grotte Électrolithe":"电气石洞穴","Chargestone Cave":"电气石洞穴","Grotte Parsemille":"吹寄洞穴","Mistralton Cave":"吹寄洞穴","Parsemille":"吹寄市","Mistralton City":"吹寄市","Arène de Parsemille":"吹寄道馆","Mistralton Gym":"吹寄道馆","Tour des Cieux":"天堂之塔","Celestial Tower":"天堂之塔","Route 7 (nord)":"7号道路（北）","Route 7 (north)":"7号道路（北）","Mont Foré":"罗斯山","Twist Mountain":"罗斯山","Flocombe":"雪花市","Icirrus City":"雪花市","Arène de Flocombe":"雪花道馆","Icirrus Gym":"雪花道馆","Tourbière Flocombe":"雪花湿地","Moor of Icirrus":"雪花湿地","Tour Dragospire":"龙螺旋之塔","Dragonspiral Tower":"龙螺旋之塔","Route 9 (est)":"9号道路（东）","Route 9 (east)":"9号道路（东）","Janusia":"双龙市","Opelucid City":"双龙市","Arène de Janusia":"双龙道馆","Opelucid Gym":"双龙道馆","Palais de N":"N的城堡","N's Castle":"N的城堡","Pont du Hameau":"村庄桥","Village Bridge":"村庄桥","Route 13":"13号道路","Vaguelone":"涟漪镇","Undella Town":"涟漪镇","Baie Vaguelone":"涟漪湾","Undella Bay":"涟漪湾","Route 14":"14号道路","Entrelasque":"笼目镇","Lacunosa Town":"笼目镇","Route 15":"15号道路","Forêt Blanche":"白森林","White Forest":"白森林","Ville Noire":"黑色市","Black City":"黑色市","Bois des Illusions":"迷幻森林","Lostlorn Forest":"迷幻森林","Grotte Cyclopéenne":"巨人洞窟","Giant Chasm":"巨人洞窟","Badge Roche":"灰色徽章","Boulder Badge":"灰色徽章","Badge Cascade":"蓝色徽章","Cascade Badge":"蓝色徽章","Badge Foudre":"橙色徽章","Thunder Badge":"橙色徽章","Badge Prisme":"彩虹徽章","Rainbow Badge":"彩虹徽章","Badge Âme":"粉红徽章","Soul Badge":"粉红徽章","Badge Marais":"金色徽章","Marsh Badge":"金色徽章","Badge Volcan":"深红徽章","Volcano Badge":"深红徽章","Badge Terre":"绿色徽章","Earth Badge":"绿色徽章","Conseil 4 : Olga":"四天王：科拿","Elite Four: Lorelei":"四天王：科拿","Conseil 4 : Aldo":"四天王：希巴","Elite Four: Bruno":"四天王：希巴","Conseil 4 : Agatha":"四天王：菊子","Elite Four: Agatha":"四天王：菊子","Conseil 4 : Peter":"四天王：阿渡","Elite Four: Lance":"四天王：阿渡","Maître de la Ligue":"联盟冠军","League Champion":"联盟冠军","Badge Zéphyr":"飞翼徽章","Zephyr Badge":"飞翼徽章","Badge Essaim":"昆虫徽章","Hive Badge":"昆虫徽章","Badge Plaine":"平原徽章","Plain Badge":"平原徽章","Badge Brume":"雾徽章","Fog Badge":"雾徽章","Badge Choc":"冲击徽章","Storm Badge":"冲击徽章","Badge Minéral":"钢铁徽章","Mineral Badge":"钢铁徽章","Badge Glacier":"冰河徽章","Glacier Badge":"冰河徽章","Badge Lever":"升龙徽章","Rising Badge":"升龙徽章","Conseil 4 : Clément":"四天王：一树","Elite Four: Will":"四天王：一树","Conseil 4 : Koga":"四天王：阿桔","Elite Four: Koga":"四天王：阿桔","Conseil 4 : Marion":"四天王：梨花","Elite Four: Karen":"四天王：梨花","Badge Roche (Hoenn)":"原石徽章","Stone Badge":"原石徽章","Badge Poing":"拳头徽章","Knuckle Badge":"拳头徽章","Badge Dynamo":"发电徽章","Dynamo Badge":"发电徽章","Badge Chaleur":"热量徽章","Heat Badge":"热量徽章","Badge Balance":"平衡徽章","Balance Badge":"平衡徽章","Badge Plume":"羽毛徽章","Feather Badge":"羽毛徽章","Badge Esprit":"心灵徽章","Mind Badge":"心灵徽章","La crise":"危机","The Crisis":"危机","Badge Pluie":"雨滴徽章","Rain Badge":"雨滴徽章","Conseil 4 : Damien":"四天王：花月","Elite Four: Sidney":"四天王：花月","Conseil 4 : Spectra":"四天王：芙蓉","Elite Four: Phoebe":"四天王：芙蓉","Conseil 4 : Glacia":"四天王：波妮","Elite Four: Glacia":"四天王：波妮","Conseil 4 : Aragon":"四天王：源治","Elite Four: Drake":"四天王：源治","Badge Charbon":"煤炭徽章","Coal Badge":"煤炭徽章","Badge Forêt":"森林徽章","Forest Badge":"森林徽章","Badge Fantôme":"遗迹徽章","Relic Badge":"遗迹徽章","Badge Pavé":"铺石徽章","Cobble Badge":"铺石徽章","Badge Palustre":"湿地徽章","Fen Badge":"湿地徽章","Badge Mine":"矿山徽章","Mine Badge":"矿山徽章","Les Lacs":"三座湖","The Lakes":"三座湖","Badge Glaçon":"冰河徽章","Icicle Badge":"冰河徽章","Badge Phare":"灯塔徽章","Beacon Badge":"灯塔徽章","Conseil 4 : Aaron":"四天王：阿柳","Elite Four: Aaron":"四天王：阿柳","Conseil 4 : Terry":"四天王：菊野","Elite Four: Bertha":"四天王：菊野","Conseil 4 : Adrien":"四天王：大叶","Elite Four: Flint":"四天王：大叶","Conseil 4 : Lucio":"四天王：悟松","Elite Four: Lucian":"四天王：悟松","Badge Triple":"三元徽章","Trio Badge":"三元徽章","Badge Basique":"基础徽章","Basic Badge":"基础徽章","Badge Élytre":"甲虫徽章","Insect Badge":"甲虫徽章","Badge Volt":"伏特徽章","Bolt Badge":"伏特徽章","Badge Sismique":"震动徽章","Quake Badge":"震动徽章","Badge Jet":"喷射徽章","Jet Badge":"喷射徽章","Badge Stalactite":"冰柱徽章","Freeze Badge":"冰柱徽章","Badge Mythe":"传说徽章","Legend Badge":"传说徽章","Conseil 4 : Anis":"四天王：婉龙","Elite Four: Shauntal":"四天王：婉龙","Conseil 4 : Pieris":"四天王：越橘","Elite Four: Grimsley":"四天王：越橘","Conseil 4 : Percila":"四天王：嘉德丽雅","Elite Four: Caitlin":"四天王：嘉德丽雅","Conseil 4 : Kunz":"四天王：连武","Elite Four: Marshal":"四天王：连武","Ghetis":"魁奇思","Ghetsis":"魁奇思","Bourg Croquis":"朝香镇","Vaniville Town":"朝香镇","Quarellis":"名水镇","Aquacorde Town":"名水镇","Forêt de Neuvartault":"白檀森林","Santalune Forest":"白檀森林","Neuvartault":"白檀市","Santalune City":"白檀市","Arène de Neuvartault":"白檀道馆","Santalune Gym":"白檀道馆","Badge Coléoptère":"虫虫徽章","Bug Badge":"虫虫徽章","Illumis":"密阿雷市","Lumiose City":"密阿雷市","Labo Platane":"布拉塔诺博士的研究所","Professor Sycamore's Lab":"布拉塔诺博士的研究所","Illumis (Avenue)":"密阿雷市（大道）","Lumiose City (Boulevard)":"密阿雷市（大道）","Illumis (Tour Prismatique)":"密阿雷市（棱镜塔）","Lumiose City (Prism Tower)":"密阿雷市（棱镜塔）","Fort-Vanitas":"古木镇","Camphrier Town":"古木镇","Palais Chaydeuvre":"巴尔法姆香殿","Parfum Palace":"巴尔法姆香殿","Cave Connecterre":"串连地洞","Connecting Cave":"串连地洞","Roche-sur-Gliffe":"古香镇","Ambrette Town":"古香镇","Grotte Étincelante":"闪耀洞窟","Glittering Cave":"闪耀洞窟","Relifac-le-Haut":"遥香市","Cyllage City":"遥香市","Arène de Relifac-le-Haut":"遥香道馆","Cyllage Gym":"遥香道馆","Badge Mur":"岩壁徽章","Cliff Badge":"岩壁徽章","Cromlac’h":"石香镇","Geosenge Town":"石香镇","Grotte Miroitante":"镜穴","Reflection Cave":"镜穴","Yantreizh":"娑罗市","Shalour City":"娑罗市","Arène de Yantreizh":"娑罗道馆","Shalour Gym":"娑罗道馆","Badge Lutte":"战斗徽章","Rumble Badge":"战斗徽章","Tour Maîtrise":"精练之塔","Tower of Mastery":"精练之塔","Baie Azur":"蔚蓝湾","Azure Bay":"蔚蓝湾","Port Tempères":"比翼市","Coumarine City":"比翼市","Arène de Port Tempères":"比翼道馆","Coumarine Gym":"比翼道馆","Badge Végétal":"植物徽章","Plant Badge":"植物徽章","Route 13 (nord)":"13号道路（北）","Route 13 (north)":"13号道路（北）","Centrale de Kalos":"卡洛斯发电厂","Kalos Power Plant":"卡洛斯发电厂","Arène d'Illumis":"密阿雷道馆","Lumiose Gym":"密阿雷道馆","Badge Tension":"电压徽章","Voltage Badge":"电压徽章","Romant-sous-Bois":"香薰市","Laverre City":"香薰市","Usine de Poké Balls":"精灵球工厂","Poké Ball Factory":"精灵球工厂","Arène de Romant-sous-Bois":"香薰道馆","Laverre Gym":"香薰道馆","Badge Nymphe":"妖精徽章","Fairy Badge":"妖精徽章","Hôtel Désolation":"荒废酒店","Lost Hotel":"荒废酒店","La Frescale":"连理镇","Dendemille Town":"连理镇","Caverne Gelée":"冰结洞窟","Frost Cavern":"冰结洞窟","Route 17":"17号道路","Flusselles":"百刻市","Anistar City":"百刻市","Arène de Flusselles":"百刻道馆","Anistar Gym":"百刻道馆","Badge Psychisme":"超能徽章","Psychic Badge":"超能徽章","Labos Lysandre":"弗拉达利研究所","Lysandre Labs":"弗拉达利研究所","Repaire Team Flare":"闪焰队秘密基地","Team Flare Secret HQ":"闪焰队秘密基地","Repaire Team Flare (fond)":"闪焰队秘密基地（深处）","Team Flare Secret HQ (depths)":"闪焰队秘密基地（深处）","Team Flare":"闪焰队","Route 18":"18号道路","Mozheim":"风絮镇","Couriway Town":"风絮镇","Route 19":"19号道路","Route 19 (ouest)":"19号道路（西）","Route 19 (west)":"19号道路（西）","Auffrac-les-Congères":"映雪市","Snowbelle City":"映雪市","Arène d'Auffrac-les-Congères":"映雪道馆","Snowbelle Gym":"映雪道馆","Badge Iceberg":"冰山徽章","Iceberg Badge":"冰山徽章","Route 20":"20号道路","Village Pokémon":"宝可梦村","Pokémon Village":"宝可梦村","Route Victoire (sommet)":"冠军之路（山顶）","Victory Road (summit)":"冠军之路（山顶）","Conseil 4 : Malva":"四天王：帕琦拉","Elite Four: Malva":"四天王：帕琦拉","Conseil 4 : Narcisse":"四天王：志米","Elite Four: Siebold":"四天王：志米","Conseil 4 : Thyméo":"四天王：雁铠","Elite Four: Wikstrom":"四天王：雁铠","Conseil 4 : Dracéna":"四天王：朵拉塞娜","Elite Four: Drasna":"四天王：朵拉塞娜","Salle du Maître":"冠军之间","Champion's Room":"冠军之间","Batisques":"奇楠市","Kiloude City":"奇楠市","Maison de Combat":"对战屋","Battle Maison":"对战屋","Safari des Amis":"朋友狩猎","Friend Safari":"朋友狩猎","Grotte Coda":"终结洞窟","Terminus Cave":"终结洞窟","Grotte Coda (fond)":"终结洞窟（深处）","Terminus Cave (depths)":"终结洞窟（深处）","Après la Ligue":"打败联盟后","After the League":"打败联盟后","Caverne Azurée":"华蓝洞窟","Cerulean Cave":"华蓝洞窟","Tour Ferraille":"锡之塔","Tin Tower":"锡之塔","Grotte Ardente":"炽热洞窟","Blazing Cave":"炽热洞窟","Île Lointaine":"遥远的孤岛","Faraway Island":"遥远的孤岛","Tour Carillon":"铃铛塔","Bell Tower":"铃铛塔","Ruines du Désert":"沙漠遗迹","Desert Ruins":"沙漠遗迹","Grotte de l'Île":"小岛横穴","Island Cave":"小岛横穴","Tombeau Antique":"古代墓穴","Ancient Tomb":"古代墓穴","Grotte Terra":"大地洞穴","Terra Cave":"大地洞穴","Grotte Marine":"海洋洞穴","Marine Cave":"海洋洞穴","Sommet des Vœux":"许愿山顶","Wishing Summit":"许愿山顶","Île Aurore":"诞生之岛","Birth Island":"诞生之岛","Caverne Savoir":"睿智洞窟","Acuity Cavern":"睿智洞窟","Caverne Courage":"立志洞窟","Valor Cavern":"立志洞窟","Grotte Retour":"归途洞窟","Turnback Cave":"归途洞窟","Cœur du Mont Abrupt":"严酷山深处","Heart of Stark Mountain":"严酷山深处","Temple de Frimapic":"雪峰神殿","Snowpoint Temple":"雪峰神殿","Salle Épreuve":"试练之室","Trial Chamber":"试练之室","Labo P2":"P2实验室","P2 Laboratory":"P2实验室","Île Liberté":"自由庭园岛","Liberty Garden":"自由庭园岛","Théâtre de Méanville":"雷文市音乐剧剧场","Nimbasa City Musical Theater":"雷文市音乐剧剧场","Autel Abondance":"丰饶之祠","Abundant Shrine":"丰饶之祠","Île Pleine Lune":"满月岛","Fullmoon Island":"满月岛","Île Nouvellune":"新月岛","Newmoon Island":"新月岛","Paradis Fleuri":"花之乐园","Flower Paradise":"花之乐园","Pilier Céleste":"天空柱","Sky Pillar":"天空柱","Salle Originelle":"起始之间","Hall of Origin":"起始之间","Île du Sud":"南方孤岛","Southern Island":"南方孤岛","Caverne Vérité":"心齐洞窟","Verity Cavern":"心齐洞窟"};
  // 属性即形态（FR 属性键→属性英文键）：与 zhTypes 同一官方属性名，保证领域准确与跨处一致
  const FORM_TYPE = { Normal:'normal', Combat:'fighting', Vol:'flying', Poison:'poison', Sol:'ground', Roche:'rock', Insecte:'bug', Spectre:'ghost', Acier:'steel', Feu:'fire', Eau:'water', Plante:'grass', 'Électrik':'electric', Psy:'psychic', Glace:'ice', Dragon:'dragon', 'Ténèbres':'dark', 'Fée':'fairy' };
  // 形态名：属性形态用官方属性名（同 zhTypes）；其余优先游戏简中包，回退官方静态表
  const zhFormName = f => {
    if (!f) return f;
    const tk = FORM_TYPE[f];
    if (tk) return ZH_TYPES[tk] || f;
    const live = window.I18N && window.I18N['zh-Hans'];
    return (live && live[f]) || ZH_FORM[f] || ZH_FORM[englishText(f)] || englishText(f) || f;
  };
  // 形态名合成：官方简中包对 Mega/原始回归用前缀式全名（超级妙蛙花、原始固拉多），皮丘刺刺耳同理
  // （刺刺耳皮丘）；其余形态沿用「本体·形态」后缀式（洛托姆·加热形态）。两处显示点都必须走这里。
  const FORM_AFFIX = {
    'Méga': ['超级', ''], 'Mega': ['超级', ''],
    'Méga X': ['超级', 'X'], 'Mega X': ['超级', 'X'], 'Mega-X': ['超级', 'X'],
    'Méga Y': ['超级', 'Y'], 'Mega Y': ['超级', 'Y'], 'Mega-Y': ['超级', 'Y'],
    'Primo': ['原始', ''], 'Primal': ['原始', ''],
    'Troizépi': ['刺刺耳', ''], 'Spiky-eared': ['刺刺耳', ''], 'Spiky-Eared': ['刺刺耳', ''],
  };
  function zhFormOf(baseZh, form) {
    if (!form) return baseZh || '';
    if (!baseZh) return zhFormName(form);
    const af = FORM_AFFIX[form] || FORM_AFFIX[englishText(form)];
    if (af) return af[0] + baseZh + af[1];
    const label = zhFormName(form);
    // 官方包已给出全名（暗黑酋雷姆、解放胡帕）时不再重复本体名
    if (label && label !== form && label.includes(baseZh)) return label;
    return baseZh + '·' + label;
  }
  // 区域/地点名：优先游戏简中包（官方地点名），回退静态表（FR/EN 双键）
  const zhZoneName = z => {
    if (!z) return z;
    const live = window.I18N && window.I18N['zh-Hans'];
    return (live && live[z]) || ZH_ZONE[z] || ZH_ZONE[englishText(z)] || englishText(z) || z;
  };
  // The ten keys are the game's weather set; the rest are dayparts, seasons and legacy labels the tables still mention.
  const ZH_COND = {"sun":"大晴天","rain":"下雨","storm":"雷暴雨","fog":"起雾","snow":"下雪","blizzard":"暴雪","ash":"火山灰","breeze":"微风","gale":"阵风","hail":"冰雹","sand":"沙暴","wind":"刮风","heat":"酷热","cold":"严寒","mist":"薄雾","cloud":"多云","clear":"晴朗","morning":"清晨","day":"白天","night":"夜晚","dawn":"黎明","dusk":"黄昏","spring":"春季","summer":"夏季","autumn":"秋季","winter":"冬季"};
  const ZH_WHY = {"rest":"服务器限速休息中","gap":"重启间隔等待","gone":"目标已消失","timer":"放置计时结束","moved":"目标已移动","event":"特殊事件进行中","battle":"战斗进行中","button":"按钮未找到","row":"章节行未找到","map":"地图不可用","verify":"校验失败","aborted":"已中止"};
  const ZH_LOOP = {"Legend Badge":"传说徽章","Kanto League":"关都联盟","Giant Chasm":"巨大洞穴","Kanto Victory Road":"关都冠军之路","Freeze Badge":"冰冻徽章","Balance Badge":"平衡徽章","Trio Badge":"三元徽章"};
  const ZH_STATUS = {idle:'待机',restarting:'重启中',waiting:'等待中',fighting:'战斗中',missed:'未捕获',retarget:'重新定位',watching:'观察中',caught:'已捕获',stopped:'已停止',done:'完成','resting (server pacing)':'休息中（服务器限速）'};
  const zhStatus = s => ZH_STATUS[s] || s;
  const zhCond = k => ZH_COND[k] || k;
  const zhTypes = arr => (arr || []).map(t => ZH_TYPES[t] || t).join('/');
  const zhWhy = w => ZH_WHY[w] || w;
  const zhLoop = l => ZH_LOOP[l] || l;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /** Names in the language the game is running in (the bundle only ships the French ones). */
  function i18n() {
    const data = window.I18N_DATA || {};
    return Object.values(data)[0] || null;
  }
  /** The game ships an English pack even in other languages: use it for every name. */
  function englishData() {
    return (window.I18N_DATA || {}).en || null;
  }
  async function ensureEnglish() {
    if (englishData()) return true;
    const load = async url => {
      const code = await httpGet(url);
      // eval in this scope: the pack sets window.I18N_DATA, which the Tampermonkey sandbox
      // cannot read back from the page — a page <script> would make the names unreachable
      (0, eval)(code);
      return url;
    };
    try {
      // the page may already carry the pack, else a cached URL, else the boot manifest lists every language bundle
      const onPage = document.querySelector('script[src*="lang-en"]')?.src;
      if (onPage) await load(onPage);
      else {
        const bundle = bundleUrl();
        const base = bundle || location.href;
        const cacheKey = 'enPack:' + bundle;
        let loaded = false;
        const cached = store.get(cacheKey, null);
        if (cached) {
          try { await load(cached); loaded = !!englishData(); } catch { loaded = false; }
          if (!loaded) store.set(cacheKey, null);
        }
        if (!loaded) {
          const boot = await httpGet(new URL('/boot.js', base).href);
          const m = boot.match(/bundle\/(lang-en\.[0-9a-z]+\.js)/);
          if (!m) { log('warn', 'names: no English pack in the boot manifest'); return false; }
          const url = new URL('/bundle/' + m[1], base).href;
          await load(url);
          store.set(cacheKey, url);
        }
      }
      log('info', 'names: English pack loaded');
    } catch (e) { logError('names: English pack', e); }
    if (englishData()) { refreshUi(); return true; }
    return false;
  }
  function displayName(id) {
    const zh = ZH_SPECIES[id];
    if (zh) return zh;
    const form = state.data?.forms?.[id];
    if (form && ZH_SPECIES[form.base]) return zhFormOf(ZH_SPECIES[form.base], form.form);
    const en = englishData()?.pokemon?.[id];
    const name = Array.isArray(en) ? en[0] : en;
    if (name) return name;
    const lang = i18n();
    const n = lang?.pokemon?.[id];
    return (Array.isArray(n) ? n[0] : n) || state.data?.species?.[id]?.name || ('#' + id);
  }
  function displayMove(key) {
    const zh = ZH_MOVES[key];
    if (zh) return zh;
    const en = englishData()?.moves?.[key];
    const name = Array.isArray(en) ? en[0] : en;
    if (name) return name;
    const lang = i18n();
    const n = lang?.moves?.[key];
    return (Array.isArray(n) ? n[0] : n) || state.data?.moves?.[key]?.name || key;
  }
  /** Story-item names: the bundle's French table, then the English pack's string map. */
  function displayItem(id) {
    const zh = ZH_ITEMS[id];
    if (zh) return zh;
    const fr = state.data?.itemNames?.[id];
    const en = englishData()?.items?.[id];
    const map = window.I18N?.en || window.I18n?.en;
    return en || (fr && map?.[fr]) || fr || id;
  }
  /** Chapter and zone names from the English pack when it has one. */
  const englishText = s => (window.I18N?.en || window.I18n?.en)?.[s] || s;

  const legendZones = () => (state.legends?.zones || []);


  function legendZone() {
    const zones = legendZones().filter(z => z.region === state.legRegion);
    if (!zones.length) return null;
    const cur = zones.find(z => String(z.id) === String(state.legBoss)) || zones[0];
    state.legBoss = String(cur.id);
    return cur;
  }



  /** The boss line of the open picker. Memoized per (zone, tier, save): the picker's
   *  mutation observer calls this on every DOM change, and the projection is not cheap. */
  let legendInfoCache = { key: '', html: '' };
  function legendInfo() {
    const zone = legendZone();
    if (!zone || !state.engine) return '';
    const key = zone.id + '|' + state.legTier + '|' + (lastRaw || '');
    if (legendInfoCache.key === key) return legendInfoCache.html;
    const started = Date.now();
    const save = readSave();
    const cands = save ? projectCandidates(state.engine, state.data, save, state.events?.cap ?? 100, { anyRegion: true, branches: false }) : [];
    const boss = legendBoss(zone, state.legTier, cands, state.engine, state.data);
    if (!boss) return '';
    const dmg = cands.length ? Math.round(cands.reduce((a, c) => a + boss.damageTo(c.proj), 0) / cands.length) : 0;
    const html = `${esc(displayName(zone.id))} · ${zhTypes(boss.types)} · ${Math.round(boss.hp).toLocaleString('en-US')} HP · 每回合 ~${dmg} 伤害`
      + (zone.burst ? ` · ${esc(displayMove(zone.burst))}` : '')
      + (state.legTier ? ` · 精英 ${state.legTier === 6 ? '✦' : state.legTier}` : '');
    legendInfoCache = { key, html };
    log('debug', 'legend info: computed', { ms: Date.now() - started, pool: cands.length });
    return html;
  }

  const fmtTime = ms => {
    if (!isFinite(ms) || ms <= 0) return '—';
    const s = Math.round(ms / 1000);
    if (s < 90) return s + '秒';
    const m = s / 60;
    if (m < 90) return (Math.round(m * 10) / 10) + ' 分钟';
    return (Math.round(m / 60 * 10) / 10) + ' 小时';
  };

  /** Victory chance, run time and the odds to catch the boss (only for the open zone/tier). */
  function legendOddsLine() {
    const o = state.legOdds;
    if (!o) return '';
    if (o.key && o.key !== state.legBoss + ':' + state.legTier) return '';
    return oddsText(o);
  }

  /** "✨ R3 Lv. 100": which copy of the species a pick or a cell is. */
  const copyLabel = m => `${m.shiny ? '✨ ' : ''}${m.rank > 0 ? 'R' + m.rank + ' ' : ''}Lv. ${m.level}`;

  /** The uids of the mons in the open picker's team (the save's event team plus the slots on screen). */
  function teamUidsNow(eventKey) {
    const save = readSave();
    const uids = new Set(eventKey ? (save?.eventTeams?.[eventKey] || []).map(String) : []);
    $$('#evt-team .slot').forEach(el => { if (el.dataset.uid) uids.add(String(el.dataset.uid)); });
    return uids;
  }

  /** <option>s for the game's team templates, with what each holds. */
  function templateOptions() {
    const save = readSave();
    const list = save?.teamSets?.list || [];
    return [0, 1, 2, 3, 4].map(i => {
      const names = (list[i] || []).map(u => monByUid(save, u)).filter(Boolean).map(m => displayName(m.id));
      return `<option value="${i}">模板 ${i + 1}${names.length ? ' · ' + esc(names.slice(0, 3).join(', ')) + (names.length > 3 ? '…' : '') : ' · 空'}</option>`;
    }).join('');
  }

  /** One card per pick, in the game's "Les plus choisis" markup. A click adds that exact copy
   *  (the game's own data-pop would add the highest-level copy of the species, not the ranked/shiny one). */
  function pickCards(team, eventKey, key) {
    const inTeam = teamUidsNow(eventKey);
    // the game's "Les plus choisis" card size, so the two rows read at the same scale
    const m = cardSize();
    const sc = state.scores?.key === key ? state.scores.map : null;
    return `<div class="rp-pks">${team.map(t => {
      const has = inTeam.has(String(t.mon.uid));
      const score = sc?.get(t.mon.uid)?.score;
      const label = copyLabel(t.mon);
      const title = `${displayName(t.species.id)} ${label}：${has ? '已在队伍中' : '点击添加这只'}`;
      return `<button class="rp-pk${has ? ' in' : ''}"${has ? '' : ` data-pcopt-add="${esc(String(t.mon.uid))}"`} title="${esc(title)}"><span class="dc-hero fr-mon" style="--m:${m}">${sprOf(t.species.id, m - 2)}</span><small>${score != null ? '评分 ' + score : ''}</small><span class="mine">${has ? '已在队伍中' : esc(label)}</span></button>`;
    }).join('')}</div>`;
  }

  /** Delegated click of the cards: add the exact copy through the game's own drag path. */
  const bindCards = el => {
    el.onclick = e => {
      const b = e.target.closest('[data-pcopt-add]');
      if (b) { e.preventDefault(); addMonByUid(b.dataset.pcoptAdd).catch(err => logError('add by uid', err)); }
    };
  };

  /** Put one exact mon into the picker's team: drag its PC cell to the first free slot (the last one when
   *  the team is full), bringing the virtual grid's cell into view with the search box when needed. */
  async function addMonByUid(uid) {
    const save = readSave();
    const mon = save && monByUid(save, uid);
    const slots = $$('#evt-team .slot');
    if (!mon) { showPickHint('电脑里已经没有这只宝可梦了，重新评分后再试。'); return false; }
    if (!slots.length) { showPickHint('队伍槽位还没画出来，稍后再点一次。'); return false; }
    if (slots.some(el => String(el.dataset.uid) === String(uid))) { showPickHint('这只已经在队伍里了。'); return false; }
    const grid = document.querySelector('#evt-pc');
    const input = document.querySelector('#evt-search');
    // the score grid hides the game's grid, which then stops rendering: show it again for the drag
    if (grid && grid.style.display === 'none') { grid.style.display = ''; window.dispatchEvent(new Event('resize')); await waitFor(() => grid.querySelector('.pc-cell'), 800); }
    const find = () => document.querySelector(`#evt-pc .pc-cell[data-uid="${uid}"]`);
    let cell = find();
    if (!cell && input) {
      input.value = searchKey(mon.id, true);
      syncInput(input);
      cell = await waitFor(find);
    }
    let done = false;
    if (cell) {
      const slot = slots.find(el => !el.dataset.uid) || slots[slots.length - 1];
      dragToSlot(cell, slot);
      // done as soon as the game shows the mon in its slots
      done = !!(await waitFor(() => $$('#evt-team .slot').some(el => String(el.dataset.uid) === String(uid)), 2000));
    } else {
      log('warn', 'add by uid: the cell is not in the game grid', { uid, id: mon.id });
    }
    if (input && input.value) { input.value = ''; syncInput(input); }
    refreshUi();
    if (!done) {
      const ug = undergroundContext();
      const lock = ug ? undergroundLock(save, uid, ug.bay) : null;
      showPickHint(lock ? '派不出去：' + lock.why : '没能放进队伍：这只当前不可参加，或界面还没刷新，再点一次试试。');
    } else {
      showPickHint(null);
    }
    return done;
  }

  function renderLegendTeam(team = state.legTeam) {
    if (!team) return '<div class="pcopt-mut">运行优化器以获得队伍</div>';
    if (!team.length) return '<div class="pcopt-mut">没有可用候选</div>';
    const zone = legendZone();
    return pickCards(team, zone ? 'zone:' + zone.id : null, zone ? 'legend:' + zone.id + ':' + state.legTier : null);
  }

  /** A line when the team holds members below the projection level (stats are scored at Lv.MAX). */
  function lowLevelNote(team) {
    const cap = state.data?.cfg?.MAX_LEVEL ?? 100;
    const n = (team || []).filter(t => t.mon && t.mon.level < cap).length;
    return n ? `<div class="pcopt-mut">${n} 只低于 Lv.${cap} 的成员按 Lv.${cap} 投影评分</div>` : '';
  }

  /** The picker's community host: "Les plus choisis" sits on the side only for 2-slot pickers. */
  const pickerHost = size => (size <= 2 ? document.querySelector('#evt-pop-side') : document.querySelector('#evt-pop'))
    || pickHead();

  /** The game's sprite box, so the rows read as native (assets/pokemon/{id}.png). */
  const sprOf = (id, h = 36) => `<div class="sprbox" style="height:${h}px;width:${h}px;flex:0 0 auto"><img src="assets/pokemon/${id}.png" alt="" data-id="${id}" style="width:100%;height:100%;object-fit:contain"></div>`;
  /** The game's team-set button leader sprite (the big offset box, exactly as #team-sets renders it). */
  const tsLead = m => m ? `<span class="ts-lead"><div class="sprbox" style="height:32px"><img src="assets/pokemon/${m.id}.png" alt="" data-id="${m.id}" data-k="1" style="width:68px;height:56px;transform:translate(0px, 0px)"></div></span>`
    : '<span class="ts-lead ts-none">+</span>';
  const teamSprites = (uids, save) => (uids || []).slice(0, 6).map(uid => {
    const m = monByUid(save, uid);
    return m ? sprOf(m.id, 34) : '<div class="sprbox" style="height:34px;width:34px"></div>';
  }).join('');
  const pcoptBadge = (label, v) => `<span class="pcopt-badge">${label} ${Math.round(v || 0)}</span>`;

  /** The prepared segment templates as icon rows (the one in use highlighted); a click switches to that template. */
  function segmentRows(activeSet) {
    if (!state.segments?.list?.length) return '<div class="pcopt-mut">暂无分段：先准备分段，即可为每两个宝可梦中心之间的路段各配一支队伍</div>';
    const save = readSave();
    return `<div class="pcopt-segs">${state.segments.list.map(seg => `
      <button type="button" class="pcopt-segrow${seg.slot === activeSet ? ' on' : ''}" data-seg="${seg.slot}" title="切换到模板 ${seg.slot + 1}">
        <b>T${seg.slot + 1}</b>${teamSprites(seg.team, save)}
        <span class="pcopt-mut">${seg.res ? Math.round(seg.res.rate * 100) + '%' : '—'} · ${seg.battles} 场战斗</span>
      </button>`).join('')}</div>`;
  }

  /** The optimizer's team, one row per Pokémon. */
  function renderTeam(team = state.team) {
    if (!team) return '<div class="pcopt-mut">运行优化器以获得队伍</div>';
    if (!team.length) return '<div class="pcopt-mut">没有候选</div>';
    return team.map(s => {
      const sp = s.species;
      const lv = s.mon.level < s.proj.level ? `${s.mon.level}→${s.proj.level}` : s.mon.level;
      // the arrow is the scoring projection, not a training suggestion — say so
      const tip = s.mon.level < s.proj.level
        ? `当前 Lv. ${s.mon.level} · 评分按章节等级上限 Lv. ${s.proj.level}（= 游戏当前允许的最高等级，胜率仍按 Lv. ${s.mon.level} 起模拟）`
        : `Lv. ${s.mon.level}`;
      return `<div class="pcopt-mon">${sprOf(sp.id)}<div style="flex:1"><b>${esc(displayName(sp.id))}</b>${s.proj.shiny ? ' ✨' : ''} <span class="pcopt-mut" title="${esc(tip)}">Lv. ${lv}</span></div>`
        + `<span title="评分口径：按等级上限 Lv. ${s.proj.level} 投影的单场平均伤害 / 预计可承受回合数，不是当前等级的实测值">${pcoptBadge('攻击', s.avgDmg)}${pcoptBadge('防御', s.avgRounds)}</span></div>`;
    }).join('');
  }

  /* ---- the chapter bottleneck view ---------------------------------------- *
   * A chapter easily carries 50+ nodes, so the per-battle win rates are never laid out as a
   * table: the panel shows the three riskiest fights (or one line when nothing is a bottleneck),
   * one row per Pokémon Center stretch and a heat strip, and only a short chapter
   * (SIM_LIST_MAX fights) gets the full list. The trace
   * stops at the first wipe, so a late fight has few samples by construction: below
   * SIM_SAMPLE_MIN arrivals it is reported as 「未采到」 rather than as a fake percentage.
   * ---------------------------------------------------------------------------------------- */
  const SIM_SAMPLE_MIN = 5;
  const SIM_LIST_MAX = 12;
  const simRateText = r => r == null ? '—' : Math.round(r * 100) + '%';
  const simHeatStyle = r => r == null
    ? 'opacity:.35;border:1px dashed var(--line)'
    : `background:hsl(${Math.round(115 * Math.max(0, Math.min(1, r)))}deg 52% ${26 + Math.round(16 * Math.max(0, Math.min(1, r)))}%)`;
  function chapterBreakdown(sim) {
    const rows = sim && sim.perBattle;
    if (!rows || !rows.length) return '';
    const runs = sim.runs || 0;
    const segs = Array.isArray(sim.segments) ? sim.segments : [];
    // rows and segments both follow the plan order, so the segment id is a running countdown
    let seg = -1, left = 0;
    const segOf = rows.map(() => {
      if (left <= 0) { seg++; left = segs[seg] ? segs[seg].battles : rows.length; }
      left--;
      return seg;
    });
    const sampled = rows.filter(r => r.reached >= SIM_SAMPLE_MIN && r.rate != null);
    const thin = rows.length - sampled.length;
    const worst = sampled.slice().sort((a, b) => a.rate - b.rate || b.reached - a.reached).slice(0, 3);
    // every sampled fight at 100%: listing three identical rows says nothing, so collapse it
    const allClean = sampled.length > 0 && worst.every(r => r.rate >= 1);
    const heat = rows.map((r, i) =>
      (i && segOf[i] !== segOf[i - 1] ? '<i class="pcopt-hsep"></i>' : '')
      + `<b class="pcopt-hk${r.gym || r.boss || r.league ? ' big' : ''}" style="${simHeatStyle(r.rate)}"`
      + ` title="#${r.index + 1} ${esc(zhZoneName(r.name))}${r.gym ? ' · 道馆' : ''}${r.boss ? ' · 首领' : ''}${r.league ? ' · 联盟' : ''} · 到达 ${r.reached}/${runs}${r.reached >= SIM_SAMPLE_MIN ? ' · 条件胜率 ' + simRateText(r.rate) : ' · 样本不足'}"></b>`).join('');
    const segRows = segs.map((s, i) => `<div class="pcopt-btl">
        <span>第 ${i + 1} 段 · ${s.battles} 场</span>
        <span class="pcopt-mut">整段通过 ${simRateText(s.cleared)} · ${i === 0 ? '接当前血量' : '中心回满'}</span></div>`).join('');
    const worstRows = worst.map(r => `<div class="pcopt-btl">
        <span>#${r.index + 1} ${esc(zhZoneName(r.name))}${r.gym ? '（道馆）' : r.boss ? '（首领）' : r.league ? '（联盟）' : ''}</span>
        <span class="pcopt-mut">${simRateText(r.rate)} · 平均 ${r.retry ? r.retry.toFixed(1) : '—'} 次才过 · 样本 ${r.reached}/${runs}</span></div>`).join('');
    const fullRows = rows.map(r => `<div class="pcopt-btl">
        <span>#${r.index + 1} ${esc(zhZoneName(r.name))}</span>
        <span class="pcopt-mut">${r.reached >= SIM_SAMPLE_MIN ? simRateText(r.rate) + ' · 样本 ' + r.reached + '/' + runs : '未采到（到达 ' + r.reached + '/' + runs + '）'}</span></div>`).join('');
    return `<details class="pcopt-det" data-det="bottleneck"><summary>章节瓶颈<small> ${rows.length} 场 · ${segs.length} 段${thin ? ' · ' + thin + ' 场未采到样本' : ''}</small></summary>
      <div class="pcopt-heat">${heat}</div>
      ${worstRows ? (allClean
        ? `<div class="pcopt-mut" style="margin-top:6px">采到样本的 ${sampled.length} 场全部一把过，这一章没有卡点。</div>`
        : `<div class="pcopt-sub" style="margin-top:6px">最卡的 ${worst.length} 场</div>${worstRows}`)
      : `<div class="pcopt-mut" style="margin-top:6px">最前面几场就没有样本：现在的队伍连开头都过不去，0% 是真实结果而不是模拟故障。</div>`}
      ${segRows ? `<div class="pcopt-sub" style="margin-top:6px">按宝可梦中心分段</div>${segRows}` : ''}
      ${rows.length > SIM_LIST_MAX ? `<div class="pcopt-mut" style="margin-top:6px">场次较多，完整逐场数据见控制台（日志 <code>optimizer: done</code>）。</div>`
      : `<div class="pcopt-sub" style="margin-top:6px">逐场条件胜率</div>${fullRows}`}
    </details>`;
  }

  /* ---- segment teams: one team per stretch between Pokémon Centers ---- */
  /** Split the chapter plan at heal nodes (each segment starts from a healed team). */
  function segmentPlans(plan) {
    const segs = [];
    let cur = [];
    for (const step of plan) {
      if (step.kind === 'heal') {
        if (cur.length) segs.push({ plan: cur });
        cur = [];
        continue;
      }
      cur.push(step);
    }
    if (cur.length) segs.push({ plan: cur });
    return segs;
  }

  /** Prepare a team per segment and store it in the game's team templates: segment i always
   *  lands in Template i+1, overwriting whatever was there. */
  async function prepareSegments() {
    const save = readSave();
    if (!save?.adv || !state.data || !state.engine) return;
    const info = state.events && state.events.index != null ? state.events : chapterInfo(state.data, save.adv.chapter, save);
    if (!info) return;
    const plan = chapterPlan(state.data, save);
    const segs = segmentPlans(plan);
    // a heal on the first step leaves no segment before it: align the index against that
    let lead = 0;
    while (lead < plan.length && plan[lead].kind === 'heal') lead++;
    if (segs.length < 2) { state.errors = ['本章只有一个分段——无需切换']; refreshUi(); return; }
    const count = Math.min(segs.length, 5);
    startRun();
    log('info', 'segments: preparing', { segments: segs.length, prepared: count });
    const out = [];
    try {
      if (!await gotoTeamScreen()) throw new Error('无法进入队伍界面');
      for (let i = 0; i < count; i++) {
        state.progress = { pct: (i + 0.15) / count, label: `分段 ${i + 1}/${count}…` };
        updateProgress();
        const r = await searchChapterTeam(save, info, info.cap, Math.max(6000, Math.round(30000 / count)), segs[i].plan);
        if (r.error) { log('warn', 'segments: search failed', r.error); continue; }
        // select Template i+1, then let applyTeam fill it (the game syncs the active set)
        // selfClick: the pick is the script's, not the player's — it must not shield the segment
        state.selfClick = true;
        try { document.querySelector(`#team-sets button[data-set="${i}"]`)?.click(); }
        finally { state.selfClick = false; }
        await sleep(500);
        const applied = await applyTeam(r.team);
        await sleep(700);
        out.push({ slot: i, team: r.team.map(t => t.mon.uid), names: r.team.map(t => displayName(t.species.id)), res: r.res, applied: applied.done, battles: segs[i].plan.length });
        log('info', 'segments: prepared', { slot: i, team: r.team.map(t => displayName(t.species.id)), winRate: r.res && r.res.rate });
        state.progress = { pct: (i + 1) / count, label: `分段 ${i + 1}/${count} 就绪` };
        updateProgress();
      }
    } catch (e) {
      logError('segments: prepare', e);
      state.errors = ['分段：' + e.message];
    }
    state.segments = out.length ? { chapter: info.index, at: Date.now(), list: out, total: segs.length, lead } : null;
    store.set('segments', state.segments);
    state.manual = null;
    state.busy = false; state.progress = null;
    refreshUi();
  }

  /** Empty one template through the game's own UI: select it, then drag each member out to the PC.
   *  Returns how many members are left (0 when it worked). Never writes the save. */
  async function emptyTemplateSlot(slot) {
    state.selfClick = true;
    try { document.querySelector(`#team-sets button[data-set="${slot}"]`)?.click(); }
    finally { state.selfClick = false; }
    await sleep(500);
    // follow the slots on screen, not the save: the game writes the save with a delay, so a save read right
    // after a drag still lists the Pokémon that just left and the loop would stop after one or two
    const members = () => $$('#team-slots .slot').filter(el => el.dataset.uid);
    let guard = 0;
    while (members().length && guard++ < 12) {
      const member = members()[0], uid = member.dataset.uid;
      // the PC grid container rejects most drops: drop on a real cell instead
      const pc = [...document.querySelectorAll('#pc-grid .pc-cell')].find(c => c.getBoundingClientRect().width > 0);
      if (!pc) { log('warn', 'templates: no PC cell to drop on', { slot, uid }); break; }
      dragToSlot(member, pc);
      // wait for this Pokémon to leave the slots (the game re-renders them), then take the next
      const gone = await waitFor(() => !members().some(el => el.dataset.uid === uid), 2500);
      if (!gone) { log('warn', 'templates: member stayed in its slot', { slot, uid }); break; }
      await sleep(150);
    }
    const left = members().length;
    if (left) log('warn', 'templates: template not fully emptied', { slot, left });
    return left;
  }

  /** The Delete button: empty the template that is selected right now. */
  async function deleteActiveTemplate() {
    if (state.busy) return;
    const save = readSave();
    const slot = save?.teamSets?.on;
    const members = slot != null ? (save.teamSets.list?.[slot] || []).filter(Boolean) : [];
    if (slot == null || !members.length) return;
    if (!confirm(`删除模板 ${slot + 1}？其中的 ${members.length} 只宝可梦将回到电脑。`)) return;
    startRun();
    try {
      const left = await emptyTemplateSlot(slot);
      if (left) state.errors = [`模板 ${slot + 1}：${left} 只宝可梦未能移除`];
      // a segment plan that used this template is stale now
      if (state.segments?.list?.some(x => x.slot === slot)) { state.segments = null; store.set('segments', null); }
      log('info', 'templates: deleted', { slot, left });
    } catch (e) {
      logError('templates: delete', e);
      state.errors = ['模板：' + e.message];
    }
    state.busy = false;
    refreshUi();
  }

  /** Empty every filled template through the game's own UI (it has no delete): select the
   *  template, then drag each member out to the PC. Never writes the save. */
  async function freeTemplates() {
    if (state.busy) return;
    const save = readSave();
    const filled = (save?.teamSets?.list || []).map((x, i) => (x && x.length ? i : -1)).filter(i => i >= 0);
    if (!filled.length) { log('info', 'templates: every template is already empty'); return; }
    if (!confirm(`清空 ${filled.length} 个已填写的队伍模板？其中的宝可梦将回到电脑。`)) return;
    startRun();
    const summary = [];
    try {
      if (!await gotoTeamScreen()) throw new Error('无法进入队伍界面');
      for (const slot of filled) summary.push({ slot, left: await emptyTemplateSlot(slot) });
      state.segments = null; store.set('segments', null);
      log('info', 'templates: emptied', summary);
    } catch (e) {
      logError('templates: empty', e);
      state.errors = ['模板：' + e.message];
    }
    state.busy = false;
    refreshUi();
  }

  /** Manual template switch (Progress screen): a hand pick wins for its segment. */
  async function switchTemplate(slot) {
    if (state.busy) return;
    let btn = document.querySelector(`#team-sets button[data-set="${slot}"]`);
    if (!btn) {
      if (!await gotoTeamScreen()) { state.errors = ['无法到达队伍界面']; refreshUi(); return; }
      await sleep(400);
      btn = document.querySelector(`#team-sets button[data-set="${slot}"]`);
    }
    if (!btn) { state.errors = ['未找到队伍模板 ' + (slot + 1)]; refreshUi(); return; }
    state.selfClick = true;
    btn.click();
    state.selfClick = false;
    const idx = segmentIndex(readSave());
    state.manual = { idx, slot, at: Date.now() };
    log('info', 'templates: manual switch', { slot, segment: idx });
    refreshUi();
  }

  /** The current segment index of the running chapter (heal nodes split it).
   *  The switch happens one node BEFORE a center: the game heals the team when
   *  the heal node starts, so a team fielded at the center would miss the heal. */
  function segmentIndex(save) {
    const adv = save?.adv;
    if (!state.segments || adv?.chapter !== state.segments.chapter) return null;
    const nodes = adv?.nodes || [];
    const n = adv.node ?? 0;
    const heals = [];
    for (let i = 0; i < nodes.length; i++) if (nodes[i]?.type === 'heal') heals.push(i);
    const count = heals.filter(h => n >= h - 1).length;
    const idx = count - (state.segments.lead || 0);
    return Math.max(0, Math.min(idx, state.segments.list.length - 1));
  }

  /** Auto-switch is a background click: keep at least this long between template clicks. */
  const SEGMENT_CLICK_GAP_MS = 5000;
  let lastSegmentClickAt = 0;

  /** Switch to the prepared template of the segment the run is in (never mid-battle). */
  async function switchSegment() {
    if (state.switching) return;
    const save = readSave();
    const idx = segmentIndex(save);
    if (idx == null || !state.segments?.list?.length) return;
    // a pick the player made by hand (the game's own buttons or this block) wins for its segment
    if (state.manual && state.manual.idx === idx) return;
    const target = state.segments.list[Math.min(idx, state.segments.list.length - 1)];
    if (!target) return;
    // the game reverts the template on a wipe, so keep re-asserting until the set really is active
    if (save.teamSets?.on === target.slot) return;
    const btn = document.querySelector(`#team-sets button[data-set="${target.slot}"]`);
    if (!btn) return;
    if (Date.now() - lastSegmentClickAt < SEGMENT_CLICK_GAP_MS) return;
    lastSegmentClickAt = Date.now();
    state.switching = true;
    try {
      state.selfClick = true;
      btn.click();
      await sleep(400);
      state.selfClick = false;
      // the click can land on a button the game just re-rendered: only claim the segment once the set is active
      if (readSave()?.teamSets?.on !== target.slot) {
        log('warn', 'segments: switch did not take', { slot: target.slot, node: save.adv.node });
        return;
      }
      log('info', 'segments: switched to template', { slot: target.slot, node: save.adv.node, segment: idx + 1 });
      refreshUi();
    } finally { state.switching = false; state.selfClick = false; }
  }

  /** The simulation progress bar: updated in place so the panel never flickers. */
  function updateProgress() {
    const bar = document.getElementById('pcopt-simbar');
    if (state.progress) {
      if (!bar) { refreshUi(); return; }
      bar.style.display = 'flex';
      const fill = bar.firstElementChild.firstElementChild;
      fill.style.width = Math.round((state.progress.pct || 0) * 100) + '%';
      bar.lastElementChild.textContent = state.progress.label || '';
    } else if (bar) bar.style.display = 'none';
  }

  /* ------------------------------------------------------------------ *
   * 9b. UI — every block lives inside the game's own screens
   *     Progress: chapter dashboard (chapter, events, hunts)
   *     Team/PC:  chapter optimizer + progress bar
   *     Pickers:  legendary optimizer / raid fastest clear
   * ------------------------------------------------------------------ */
  /** Shared styles for the injected blocks (the game's classes still do most of the work). */
  function ensureStyle() {
    const id = 'pcopt-style-' + VERSION;
    if (document.getElementById(id)) return;
    const st = document.createElement('style');
    st.id = id;
    st.textContent = `
      .pcopt-block{margin:10px;padding:10px 14px;border-radius:12px;border:2px solid var(--line);
        background:color-mix(in srgb,var(--panel) 92%,transparent);color:var(--text)}
      #evt-pop .pcopt-block,#evt-pop-side .pcopt-block{margin:8px 0 0}
      /* my result block sits to the right of "Les plus choisis" (wraps below on narrow screens) */
      #evt-pop:has(>.pcopt-block),#evt-pop-side:has(>.pcopt-block){display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px}
      #evt-pop:has(>.pcopt-block)>.rp-side,#evt-pop-side:has(>.pcopt-block)>.rp-side{flex:0 1 auto}
      #evt-pop>.pcopt-block,#evt-pop-side>.pcopt-block{margin:0;padding:0;border:0;background:none;flex:1 1 260px;min-width:0}
      .pcopt-score{position:absolute;left:2px;bottom:2px;z-index:3;font-size:11px;line-height:15px;padding:0 5px;
        border-radius:7px;color:#fff;font-weight:700;pointer-events:none;background:hsl(calc(var(--s,0) * 1.2deg) 60% 32%)}
      #pcopt-pc .pc-cell{cursor:pointer}
      #pcopt-pc .pc-cell.evt-lock{cursor:not-allowed}
      #pcopt-pc .pc-cell.evt-lock:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
        background:color-mix(in srgb,var(--panel) 65%,transparent)}
      .pcopt-lock-tag{position:absolute;right:2px;bottom:2px;z-index:3;font-size:10px;line-height:14px;padding:0 4px;
        border-radius:4px;background:color-mix(in srgb,var(--panel) 80%,transparent);border:1px solid var(--line);color:var(--muted);white-space:nowrap}
      #pcopt-hint{margin:4px 0;font-size:13px;color:var(--muted);border-left:2px solid var(--yellow);padding:2px 0 2px 8px}
      #pcopt-sort.on{border-color:var(--yellow);box-shadow:0 0 0 1px var(--yellow)}
      .pcopt-block .pcopt-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
      .pcopt-block .pcopt-mut{color:var(--muted);font-size:13px;line-height:1.5}
      .pcopt-block .pcopt-mon{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--line)}
      .pcopt-block .pcopt-mon:last-child{border-bottom:0}
      .pcopt-block .pcopt-badge{font-size:11px;padding:1px 6px;border-radius:5px;background:color-mix(in srgb,var(--line) 55%,transparent);white-space:nowrap}
      .pcopt-block .pcopt-segrow{display:flex;align-items:center;gap:4px;width:100%;text-align:left;padding:4px 6px;
        border:1px solid var(--line);border-radius:8px;background:transparent;color:inherit;cursor:pointer}
      .pcopt-segs{display:flex;flex-direction:column;gap:4px;margin:6px 0}
      .pcopt-segrow:hover{border-color:var(--c)}
      .pcopt-segrow>b{font-size:12px;min-width:24px}
      .pcopt-block .pcopt-err{color:var(--red)}
      [data-pcopt="candy"]{margin:6px 0;padding:6px 10px}
      [data-pcopt="mvd"]{margin:6px 10px;padding:6px 8px}
      .pcopt-candyrow{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
      .pcopt-candyrow .pcopt-title{margin:0;justify-content:flex-start;gap:8px}
      .pcopt-chips{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px}
      .pcopt-chip{display:inline-flex;align-items:center;gap:2px;padding:0 7px 0 2px;border:1px solid var(--line);
        border-radius:999px;font-size:12px;background:color-mix(in srgb,var(--line) 35%,transparent)}
      .pcopt-chip img{width:24px;height:24px;object-fit:contain;image-rendering:pixelated}
      .pcopt-modes{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:999px;overflow:hidden}
      .pcopt-seg{border:0;background:transparent;color:inherit;font-size:11px;line-height:1;padding:3px 8px;cursor:pointer;opacity:.6}
      .pcopt-seg+.pcopt-seg{border-left:1px solid var(--line)}
      .pcopt-seg.on{background:color-mix(in srgb,var(--line) 55%,transparent);opacity:1;font-weight:600}
      .pcopt-block .btn.small{font-size:13px;padding:5px 10px}
      .pcopt-block .seg button{font-size:13px;padding:5px 9px}
      .pcopt-block select{font-size:13px;padding:4px 8px;max-width:100%}
      .pcopt-rec{position:absolute;right:2px;top:2px;z-index:3;font-size:10px;line-height:14px;padding:0 4px;
        border-radius:4px;background:#2f6fe4;color:#fff;pointer-events:none}
      .pcopt-rec.both{background:#e0a800;color:#111}
      .pcopt-templates{margin:8px 10px 2px;flex-wrap:wrap}
      .pcopt-poke-timer{margin:8px 10px 2px;color:var(--muted);font-size:13px;line-height:1.5}
      .pcopt-title{font-weight:700;font-size:15px;margin:0 0 6px;display:flex;justify-content:space-between;
        align-items:center;gap:8px;flex-wrap:wrap}
      .pcopt-title small{color:var(--muted);font-weight:400;font-size:11px}
      .pcopt-farm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:6px;margin:2px 0 4px}
      .pcopt-farm-btn{display:block;padding:0;overflow:hidden;text-align:left;font:inherit;color:inherit;
        background:var(--panel-2);border:1px solid var(--line);border-radius:9px;cursor:pointer}
      .pcopt-farm-btn:hover{border-color:var(--yellow)}
      .pcopt-farm-btn.on{border-color:var(--yellow);box-shadow:0 0 0 1px var(--yellow)}
      .pcopt-farm-btn:disabled{opacity:.45;cursor:not-allowed}
      .pcopt-farm-art{display:block;height:56px;background:var(--hero,none) center/cover no-repeat;image-rendering:pixelated;
        background-color:color-mix(in srgb,var(--panel) 70%,#000)}
      .pcopt-farm-art{position:relative}
      .pcopt-farm-btn.locked .pcopt-farm-art{height:30px;filter:grayscale(1)}
      .pcopt-farm-btn.locked .pcopt-farm-txt small:last-child{display:none}
      .pcopt-pill{position:absolute;left:5px;top:5px;font-style:normal;font-size:10px;line-height:15px;padding:0 6px;
        border-radius:8px;background:rgba(0,0,0,.65);color:#fff}
      .pcopt-pill.on{background:var(--yellow);color:#111;font-weight:700}
      .pcopt-banner{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:6px}
      .pcopt-banner .pcopt-run{font-size:13px}
      .pcopt-banner .pcopt-run.idle{color:var(--muted)}
      .pcopt-block{box-sizing:border-box;max-width:100%;min-width:0}
      .pcopt-dash{display:grid;grid-template-columns:minmax(0,1fr);gap:0}
      .pcopt-col{min-width:0}
      .pcopt-bcols{display:grid;grid-template-columns:minmax(0,1fr);gap:8px 16px;margin-top:4px}
      @media(min-width:760px){.pcopt-bcols{grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start}}
      .pcopt-bcol{min-width:0}
      .pcopt-sub{font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin:4px 0}
      .pcopt-segrow.on{border-color:var(--yellow);box-shadow:0 0 0 1px var(--yellow)}
      .pcopt-tabs{margin:6px 0 8px;flex-wrap:wrap}
      .pcopt-block .rp-pks{flex-wrap:wrap;overflow:visible;padding-bottom:0}
      .pcopt-block details{margin:4px 0;border-top:1px solid var(--line);padding-top:4px}
      /* the chapter bottleneck view — heat strip per node, one line per risk fight */
      .pcopt-heat{display:flex;flex-wrap:wrap;align-items:flex-end;gap:2px;margin:4px 0 2px}
      .pcopt-hk{display:inline-block;width:10px;height:14px;border-radius:2px;border:1px solid transparent;
        background:var(--line);cursor:default}
      .pcopt-hk.big{width:12px;height:18px;border-color:var(--yellow);margin:0 1px}
      .pcopt-hsep{display:inline-block;width:1px;height:16px;background:var(--muted);opacity:.55;margin:0 3px}
      .pcopt-block details .pcopt-btl{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;
        font-size:13px;padding:2px 0;border-bottom:1px solid color-mix(in srgb,var(--line) 45%,transparent)}
      .pcopt-block details .pcopt-btl:last-child{border-bottom:0}
      .pcopt-block details summary small{color:var(--muted);font-weight:400;font-size:11px}
      /* the 口径 tooltip marker — a quiet 问号 that carries the hover text */
      .pcopt-help{display:inline-block;width:14px;height:14px;line-height:13px;margin-left:5px;
        border:1px solid var(--line);border-radius:50%;background:var(--panel);color:var(--muted);
        font-size:10px;font-weight:700;text-align:center;cursor:help;vertical-align:1px}
      .pcopt-help:hover{border-color:var(--muted);color:var(--text)}
      .pcopt-block summary{cursor:pointer;font-weight:700;font-size:14px;padding:3px 0}
      .pcopt-lock{color:var(--yellow);font-size:12px;margin:4px 0}
      /* Adventure: the region cards in two rows (columns flow to the right) instead of one scrolling row */
      #map-root .pg-regions{display:grid;grid-template-rows:repeat(2,auto);grid-auto-flow:column;grid-auto-columns:minmax(130px,1fr)}
      #map-root .pg-regions .rg{width:auto;min-width:0}
      .pcopt-warn{margin:6px 10px 2px;display:flex;flex-direction:column;gap:4px}
      .pcopt-warn-row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 10px;
        border-radius:10px;border:1px solid var(--yellow);background:color-mix(in srgb,var(--yellow) 12%,var(--panel));font-size:13px}
      .pcopt-warn .btn:disabled{opacity:.45;cursor:not-allowed}
      [data-pcopt="level-eta"] .zone-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
      [data-pcopt="level-eta"] .sprbox{width:100%!important;max-width:72px}
      [data-pcopt="level-eta"] .zone-pct{white-space:nowrap;font-size:12px;font-weight:700;color:var(--text)}
      .pcopt-top{position:fixed;right:16px;bottom:16px;z-index:50;width:40px;height:40px;border-radius:50%;
        font-weight:700;font-size:20px;line-height:1;color:var(--text);background:var(--panel);border:2px solid var(--yellow);cursor:pointer;
        box-shadow:0 2px 8px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .15s}
      .pcopt-top.show{opacity:1;pointer-events:auto}
      .pcopt-qnav{display:flex;gap:6px}
      .pcopt-qnav .btn:disabled{opacity:.45;cursor:not-allowed}
      .mp-list>h4,.mp-list>.mp-row{scroll-margin-top:calc(var(--topbar-h,0px) + 8px)}
      .pcopt-farm-txt{display:block;padding:5px 7px 6px}
      .pcopt-farm-txt b{display:block;font-size:13px;line-height:1.2}
      .pcopt-farm-txt small{display:block;color:var(--muted);font-size:11px;line-height:1.3}
    `;
    document.head.appendChild(st);
  }

  /** Create or reuse a block inside the host and rebuild it only when its signature changed. */
  function mountBlock(host, key, sig, html, bind, place = {}) {
    if (!host) return null;
    ensureStyle();
    let el = host.querySelector(`[data-pcopt="${key}"]`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'pcopt-block';
      el.dataset.pcopt = key;
      const before = place.before ? host.querySelector(place.before) : null;
      if (before) host.insertBefore(el, before);
      else if (place.after) {
        const at = host.querySelector(place.after);
        if (at) at.insertAdjacentElement('afterend', el); else host.appendChild(el);
      }
      else if (place.prepend) host.prepend(el);
      else host.appendChild(el);
    }
    if (el.dataset.sig !== sig) {
      // a live countdown moves the signature (the expedition card rewrites every 10s), and innerHTML
      // would drop the <details> the player just opened. Remember the open cards, rebuild, put them back.
      const open = (state.detOpen ||= {});
      for (const d of el.querySelectorAll('details[data-det]')) open[d.dataset.det] = d.open;
      el.dataset.sig = sig;
      el.innerHTML = html;
      for (const d of el.querySelectorAll('details[data-det]')) if (open[d.dataset.det]) d.open = true;
      bind(el);
    }
    return el;
  }

  const errLine = () => state.errors.length ? `<div class="pcopt-err">${state.errors.map(esc).join('<br>')}</div>` : '';

  function startRoamerHunt(value) {
    if (!state.hunt) state.hunt = new RoamerHunt();
    const save = readSave();
    const id = value == null || value === '' ? null : +value;
    const at = id != null ? save?.roam?.at?.[id] : null;
    let why = null;
    if (!save?.adv) why = '无存档';
    else if (!at) why = '当前没有游走神兽';
    else if (+at.until <= Date.now()) why = '放置计时已结束，等待游戏重新投放';
    else if (save.adv.event || save.adv.zone || save.adv.league || save.adv.tower) why = '活动 / 神兽区域 / 联盟 / 塔进行中';
    if (why) {
      state.hunt.last = '未启动：' + why;
      log('warn', 'hunt: not started', { why, id });
      refreshUi();
      return;
    }
    if (state.loop?.running) state.loop.stop('游走神兽捕捉已启动');
    state.huntSel = id;
    state.hunt.start(id, +at.ch);
  }

  /** Start the zone looper on one farm entry (the same farmTargets entry the cards list). */
  function startZoneLoop(key) {
    if (!state.loop) state.loop = new ZoneLooper();
    const save = readSave();
    const target = key ? farmTargets(state.data, save).find(t => farmKey(t) === key) : null;
    let why = null;
    if (!save?.adv) why = '无存档';
    else if (!target) why = '请先选择剧情道具';
    else if (target.done) why = '已获得';
    else if (target.blocked) why = target.why;
    if (why) {
      state.loop.last = '未启动：' + why;
      log('warn', 'loop: not started', { why, key });
      refreshUi();
      return;
    }
    if (state.hunt?.running) state.hunt.stop('区域循环器已启动');
    state.loopSel = key;
    state.loop.start(target);
  }

  /** Start the pokémon hunter on one special-spawn entry (the same list the cards show). */
  function startPokemonHunt(key) {
    if (!state.poke) state.poke = new PokemonHunter();
    const save = readSave();
    const target = key ? specialSpawns(state.data, save).find(t => pokeKey(t) === key) : null;
    let why = null;
    if (!save?.adv) why = '无存档';
    else if (!state.data?.cfg?.WEATHER) why = 'bundle 中缺少天气表';
    else if (!target) why = '请先选择特殊出现';
    else if (save.dex?.[target.id]) why = '已捕获';
    else if (target.blocked) why = target.why;
    if (why) {
      state.poke.last = '未启动：' + why;
      log('warn', 'poke: not started', { why, key });
      refreshUi();
      return;
    }
    state.pokeSel = key;
    state.poke.start(target);
  }

  /** Keep the roamer cards' countdown fresh without rebuilding the whole block every tick. */
  function refreshHuntCards(el, save, now) {
    const roam = roamList(save, now);
    for (const b of el?.querySelectorAll('[data-roam]') || []) {
      const r = roam.find(x => String(x.id) === b.dataset.roam);
      if (!r) continue;
      const left = mmss(r.until - now) + (save?.roam?.at?.[r.id]?.x2 ? ' ×2' : '');
      const small = b.querySelector('small');
      if (small) small.textContent = `第 ${r.ch} 章${chapterRegionTag(state.data, r.ch)} · ${left}`;
      b.title = `${displayName(r.id)} · 第 ${r.ch} 章${chapterRegionTag(state.data, r.ch)} ${chapLabelAt(r.ch)} · ${left}`;
    }
  }

  const itemSrc = item => item === 'coin' ? 'assets/ui/coin-case.png'
    : item === 'link-cable' ? 'assets/ui/link-cable.svg'
      : `assets/items/${item}.png`;

  /** One card's tooltip: item, chapter, zone(s), chance or goal, and why it is unavailable. */
  function farmLabel(t) {
    const chap = chapLabelAt(t.ch);
    const zones = t.zones.map(zhZoneName).join(', ');
    const goal = t.kind === 'loot' ? Math.round((t.p || 0) * 100) + '%'
      : t.kind === 'quest' ? '×' + t.upTo : '一次性';
    return `${displayItem(t.item)} · 第 ${t.ch} 章${chapterRegionTag(state.data, t.ch)} ${chap} · ${zones} · ${goal}`
      + (t.done ? ' ✓' : '') + (t.blocked ? ' · ' + t.why : '');
  }

  const loopProgress = (t, save) => !t ? ''
    : t.kind === 'quest' ? `${save?.items?.[t.item] || 0}/${t.upTo} ${displayItem(t.item)}`
      : t.kind === 'loot' ? `${Math.round((t.p || 0) * 100)}% ${displayItem(t.item)}`
        : displayItem(t.item);

  /** One hunter line: species, chapter and zone, the window's conditions, and when it opens. */
  function pokeLabel(t, now) {
    const chap = chapLabelAt(t.ch);
    const zones = t.zones.map(zhZoneName).join(', ');
    const conds = t.window?.src ? condsText(t.window.src) : stageConds(t.stage);
    const w = t.window;
    const when = w
      ? (w.from <= now ? '出现窗口已开放' : hhmm(new Date(w.from)) + '（' + Math.max(1, Math.ceil((w.from - now) / 60000)) + ' 分钟后）')
      : '3 天内无出现窗口';
    return `${pokeName(state.data, t.id)} · 第 ${t.ch} 章${chapterRegionTag(state.data, t.ch)}${chap ? ' ' + chap : ''} · ${zones} · ${conds} · ${when}`
      + (t.why ? ' · ' + t.why : '');
  }

  /* Objective and berry farm picks, from guides/data/farming.json and guides/data/berry.json. */
  const FARM_SECTIONS = [
    {
      title: '目标刷取',
      hint: '每个目标的最佳章节',
      picks: [
        { key: 'money', label: '金钱', loop: 'Legend Badge', metric: '₽990K/小时', note: '快速循环，终局队伍', berries: ['lansat-berry'] },
        { key: 'exp', label: '经验', loop: 'Kanto League', metric: '72M XP/小时', note: '1 只主力 + 5 只练级', berries: ['pinap-berry'] },
        { key: 'overall', label: '综合', loop: 'Giant Chasm', metric: '₽820K + 35M XP + 20M 糖果/小时', note: '最佳组合', berries: ['lansat-berry', 'pinap-berry'] },
        { key: 'candy', label: '糖果', loop: 'Kanto Victory Road', metric: '23M 糖果 XP/小时', note: '经验糖果' }
      ]
    },
    {
      title: '树果刷取',
      hint: '每小时期望（攻略估算）',
      picks: [
        { key: 'starf', label: '星桃果', loop: 'Giant Chasm', metric: '0.9/小时', note: '8 枚徽章', items: ['starf-berry'] },
        { key: 'nanab', label: '蕉香果 / 谜芝果', loop: 'Freeze Badge', metric: '各 4.4/小时', note: '6 枚徽章', items: ['nanab-berry', 'enigma-berry'] },
        { key: 'golden', label: '金色蔓莓果', loop: 'Balance Badge', metric: '5.3/小时', note: '3 枚徽章', items: ['golden-razz-berry'] },
        { key: 'lansat', label: '兰萨果 / 凰梨果', loop: 'Trio Badge', metric: '各 7.2/小时', note: '最佳具名循环', items: ['lansat-berry', 'pinap-berry'] }
      ]
    }
  ];

  /* ------------------------------------------------------------------ *
   * Berry reference: the game's own BUFF_BERRIES families, read from the bundle so a rebalance
   * moves the wording with it. The bag only shows French names, hence the Chinese table.
   * ------------------------------------------------------------------ */
  // official Chinese names, straight from the game's own zh-Hans item pack
  const ZH_BERRY = {
    'razz-berry': '蔓莓果', 'golden-razz-berry': '金色蔓莓果', 'cheri-berry': '樱子果', 'bluk-berry': '墨莓果',
    'nanab-berry': '蕉香果', 'enigma-berry': '谜芝果', 'pinap-berry': '凰梨果', 'lansat-berry': '兰萨果',
    'starf-berry': '星桃果', 'rowap-berry': '雾莲果', 'pomeg-berry': '榴石果', 'belue-berry': '靛莓果'
  };
  const ZH_TIER = { common: '普通', uncommon: '少见', rare: '稀有' };
  const zhBerry = k => ZH_BERRY[k] || state.data?.itemNames?.[k] || k || '';
  /** Mt() adds two gates on top of BERRY_BADGES: 雾莲果 needs the roaming zone, 榴石果 the horde region. */
  const BERRY_EXTRA_GATE = { 'rowap-berry': '需解锁游走宝可梦', 'pomeg-berry': '需解锁群战地区' };

  /** What eating the berry does, in the game's own family semantics (its bag tooltip, in Chinese). */
  function berryGain(data, key) {
    const row = data?.cfg?.BUFF_BERRIES?.[key];
    if (!row) return '';
    const m = row.mult ?? 1, stay = data.cfg.ROAMING?.STAY_MIN;
    return {
      capture: `捕获率 ×${m}`,
      rare: row.only ? `野外只出${ZH_TIER[row.only] || row.only}（稀有度更高的刷不到）`
        : `${ZH_TIER[row.tier] || '稀有'}概率 ×${m}`,
      dex: `未收录宝可梦概率 ×${m}`, xp: `经验 ×${m}`, money: `金钱 ×${m}`, shiny: `闪光概率 ×${m}`,
      roam: `游走停留 ×${m}${stay ? '（' + stay + ' 分钟起）' : ''}`, horde: `群战出现率 ×${m}`
    }[row.family] || '';
  }

  /** Where one berry comes from, from the same tables the game rolls against. */
  function berrySources(data, key) {
    const cfg = data?.cfg || {}, out = [];
    const town = cfg.TOWN_EVENT?.itemWeights?.[key];
    if (town) {
      const badges = cfg.BERRY_BADGES?.[key] || 0;
      out.push(`小镇事件 · 权重 ${town}${badges ? ` · 需 ${badges} 枚徽章` : ''}`);
    }
    const shop = (cfg.TOWER_SHOP || []).find(s => s?.id === key);
    if (shop) out.push(`对战塔商店 ${shop.price}${shop.minFloor ? ` · ${shop.minFloor} 层起` : ''}${shop.ship ? ` · 需${capText(shop.ship)}` : ''}`);
    const bands = cfg.UNDERGROUND?.LOOT?.BANDS || [];
    for (const r of cfg.UNDERGROUND?.LOOT?.ITEMS || []) {
      if (!r || r.kind !== 'item') continue;
      if (r.id !== key && !(Array.isArray(r.of) && r.of.includes(key))) continue;
      const at = (r.w || []).findIndex(w => w > 0);
      const share = Array.isArray(r.of) ? r.of.length - 1 : 0;
      // T(): a guard row only enters the guard-floor roll, every 10 floors
      out.push(`地下远征 ${r.guard ? '守卫层' : '挖墙'} · 约 ${at >= 0 && bands[at] != null ? bands[at] : 1} 层起${share ? ` · 与 ${share} 种同组` : ''}`);
      break;
    }
    if (BERRY_EXTRA_GATE[key]) out.push(BERRY_EXTRA_GATE[key]);
    return out;
  }

  /** One line per berry: what it gives and where it comes from; also the tooltip of a farm pick. */
  function berryNote(data, keys) {
    return (keys || []).map(k => {
      if (!data?.cfg?.BUFF_BERRIES?.[k]) return zhBerry(k);
      const src = berrySources(data, k);
      return `${zhBerry(k)}：${berryGain(data, k)}${src.length ? '（' + src.join('；') + '）' : ''}`;
    }).filter(Boolean).join('\n');
  }

  // English badge name -> [sprite sheet, 1-based icon]; the boards name badges in English, the chapters in French
  const BADGE_SPRITE = {
    boulder: ['frlg', 1], cascade: ['frlg', 2], thunder: ['frlg', 3], rainbow: ['frlg', 4],
    soul: ['frlg', 5], marsh: ['frlg', 6], volcano: ['frlg', 7], earth: ['frlg', 8],
    zephyr: ['gsc', 1], hive: ['gsc', 2], plain: ['gsc', 3], fog: ['gsc', 4],
    mineral: ['gsc', 5], storm: ['gsc', 6], glacier: ['gsc', 7], rising: ['gsc', 8],
    stone: ['rse', 1], knuckle: ['rse', 2], dynamo: ['rse', 3], heat: ['rse', 4],
    balance: ['rse', 5], feather: ['rse', 6], mind: ['rse', 7], rain: ['rse', 8],
    coal: ['dppt', 1], forest: ['dppt', 2], cobble: ['dppt', 3], fen: ['dppt', 4],
    relic: ['dppt', 5], mine: ['dppt', 6], icicle: ['dppt', 7], beacon: ['dppt', 8],
    trio: ['bw', 1], basic: ['bw', 2], insect: ['bw', 3], bolt: ['bw', 4],
    quake: ['bw', 5], jet: ['bw', 6], freeze: ['bw', 7], legend: ['bw', 8]
  };
  const SCENE_SHEET_REGION = { frlg: 'kanto', gsc: 'johto', rse: 'hoenn', dppt: 'sinnoh', bw: 'unova' };
  // these chapters carry no English area slug, so their board name maps straight to the game's chapter name
  const SCENE_CHAPTER_ALIAS = {
    'mt-chimney': 'Mont Chimnée', 'galactic-hq': 'QG Galaxie', 'the-lakes': 'Les Lacs',
    'the-crisis': 'La crise', 'radio-tower': 'Tour Radio', 'distortion-world': 'Monde Distorsion'
  };
  const guideSlug = s => String(s || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  /** The game's scene image for one chapter step: SCENES.resolve's chain, with its Unova name table. */
  const sceneStepSrc = (step, reg) => {
    const scenes = state.data?.scenes;
    if (!scenes || !step) return null;
    const art = k => k == null ? null : scenes.catalog[k] || null;
    if (step.type === 'heal' || step.kind === 'heal' || step.bg === 'pokecenter') return art(50);
    if (step.scene != null) { const p = art(step.scene); if (p) return p; }
    if (reg === 'unova' && scenes.unova?.[step.name || step.zone] != null) {
      const p = art(scenes.unova[step.name || step.zone]);
      if (p) return p;
    }
    return art(scenes.places[step.name || step.zone]) || art(scenes.bg[step.bg] ?? scenes.bg[step.fallback] ?? 1);
  };
  /** A board loop/map name -> the chapter and step the game shows for it, or null. */
  function chapterForLoop(name) {
    const chapters = state.data?.chapters || [];
    if (!chapters.length) return null;
    const regOf = c => c.reg || 'kanto';
    const gymOf = c => (c.steps || []).find(s => s.kind === 'gym' && s.badge && !s.champion);
    const repOf = c => {
      const steps = c.steps || [];
      return [...steps].reverse().find(s => s.kind === 'gym') || [...steps].reverse().find(s => s.kind === 'static')
        || steps.find(s => s.bg === 'cave' && s.kind !== 'heal') || steps[steps.length - 1];
    };
    const nm = String(name || '').trim();
    const badge = /^(.+) badge$/i.exec(nm);
    if (badge) {
      const hit = BADGE_SPRITE[badge[1].toLowerCase()];
      if (!hit) return null;
      const reg = SCENE_SHEET_REGION[hit[0]];
      // the sheet slot is the game's own badge index: its table gives the French name of that slot
      const fr = Object.entries(state.data?.badges?.[reg] || {}).find(([, n]) => n === hit[1])?.[0];
      const i = chapters.findIndex(c => regOf(c) === reg && !c.league && gymOf(c) && guideSlug(gymOf(c).badge) === guideSlug(fr));
      return i < 0 ? null : { ch: i, step: gymOf(chapters[i]), chapter: chapters[i] };
    }
    const league = /^(.*?)\s*league$/i.exec(nm);
    if (league) {
      const reg = guideSlug(league[1]);
      const hits = chapters.map((c, i) => ({ c, i })).filter(x => x.c.league && regOf(x.c) === reg);
      const h = hits[hits.length - 1];
      return h ? { ch: h.i, step: repOf(h.c), chapter: h.c } : null;
    }
    const pref = /^(Kanto|Johto|Hoenn|Sinnoh|Unova)\s+(.+)$/i.exec(nm);
    const reg = (pref ? pref[1] : '').toLowerCase() || null;
    const slug = guideSlug(pref ? pref[2] : nm);
    const direct = chapters.findIndex(c => (!reg || regOf(c) === reg)
      && (guideSlug(englishText(c.name)) === slug || guideSlug(c.name) === slug));
    if (direct >= 0) return { ch: direct, step: repOf(chapters[direct]), chapter: chapters[direct] };
    // a League's steps borrow any area as flavour: never treat one as a location match
    let best = null, bestScore = 0;
    for (let i = 0; i < chapters.length; i++) {
      const c = chapters[i];
      if (c.league || (reg && regOf(c) !== reg)) continue;
      for (const s of c.steps || []) {
        let score = 0;
        for (const a of s.areas || []) {
          const seg = guideSlug(String(a).replace(/^[a-z]+:/, ''));
          const bare = seg.replace(/^(kanto|johto|hoenn|sinnoh|unova|unys|bw|rse|dppt|gsc)-/, '');
          score = Math.max(score, seg === slug || bare === slug || bare === slug + '-area' ? 4
            : seg.startsWith(slug + '-') || bare.startsWith(slug + '-') ? 3
            : seg.includes('-' + slug + '-') || seg.endsWith('-' + slug) ? 1 : 0);
        }
        if (score > bestScore) { bestScore = score; best = { ch: i, step: s, chapter: c }; }
      }
    }
    if (best) return best;
    const alias = SCENE_CHAPTER_ALIAS[slug];
    const idx = alias ? chapters.findIndex(c => guideSlug(c.name) === guideSlug(alias)) : -1;
    return idx < 0 ? null : { ch: idx, step: repOf(chapters[idx]), chapter: chapters[idx] };
  }
  /** Farm picks whose chapter loop is on in the save. */
  function activeFarmPicks(save) {
    const loops = save?.adv?.loops || [];
    if (!state.data || !loops.length) return [];
    return FARM_SECTIONS.flatMap(s => s.picks).filter(p => { const h = chapterForLoop(p.loop); return h && hasLoop(save, h.ch); });
  }
  /** The two farm pick rows: chapter hero as the button, one click sets the game's loop and starts it.
   *  Unlocked picks come first; locked ones shrink and dim. A running hunter disables them. */
  function farmPicksHtml(save, hunterBusy = false) {
    const unlocked = save?.adv?.unlocked ?? 0;
    const body = FARM_SECTIONS.map(sec => {
      const rows = sec.picks.map(p => {
        const hit = state.data ? chapterForLoop(p.loop) : null;
        const ch = hit ? hit.ch : null;
        return { p, ch, art: hit ? sceneStepSrc(hit.step, hit.chapter.reg || 'kanto') : null,
          on: ch != null && hasLoop(save, ch), locked: !state.data || ch == null || ch > unlocked };
      }).sort((x, y) => x.locked - y.locked);
      const picks = rows.map(({ p, ch, art, on, locked }) => {
        const berries = p.items || p.berries || [];
        const berryLine = state.data ? berries.map(k => `${zhBerry(k)} ${berryGain(state.data, k)}`).filter(s => s.trim()).join('；') : '';
        const why = hunterBusy ? '捕捉器运行中：请先停止'
          : !state.data ? '等待游戏数据'
            : ch == null ? '未在 bundle 中找到章节'
              : ch > unlocked ? `第 ${ch + 1} 章尚未解锁`
                : `${zhLoop(p.loop)} · 第 ${ch + 1} 章 · 点击${on ? '关闭循环' : '开启循环'}`;
        const hint = [why, state.data ? berryNote(state.data, berries) : ''].filter(Boolean).join('\n');
        const runs = on && onChapter(save, ch) ? ` · 已循环 ${save.adv.runs ?? 0} 次` : '';
        const pill = on ? `<i class="pcopt-pill on">循环开启${runs}</i>`
          : locked ? `<i class="pcopt-pill lock">${ch == null ? '无' : '解锁第 ' + (ch + 1) + ' 章'}</i>` : '';
        return `<button class="pcopt-farm-btn${on ? ' on' : ''}${locked ? ' locked' : ''}" data-farm-pick="${esc(p.key)}"${locked || hunterBusy || state.farmBusy ? ' disabled' : ''} title="${esc(hint)}"${art ? ` style="--hero:url('${esc(art)}')"` : ''}>
          <span class="pcopt-farm-art">${pill}</span>
          <span class="pcopt-farm-txt"><b>${esc(p.label)}</b><small>${esc(zhLoop(p.loop))} · ${esc(p.metric)}</small><small>${esc(p.note || '')}</small>${berryLine ? `<small>${esc(berryLine)}</small>` : ''}</span>
        </button>`;
      }).join('');
      return `<div class="pcopt-farm"><div class="pcopt-title" style="margin-top:8px"><span>${esc(sec.title)}</span><span class="pcopt-mut">${esc(sec.hint || '')}</span></div><div class="pcopt-farm-grid">${picks}</div></div>`;
    }).join('');
    return body + (state.farmStatus ? `<div class="pcopt-mut">${esc(state.farmStatus)}</div>` : '');
  }

  /** Set or clear the game's own chapter loop for one farm pick. */
  async function setFarmLoop(pick) {
    if (state.farmBusy) return;
    const save = readSave();
    if (!save?.adv) { state.farmStatus = '尚无存档'; refreshUi(); return; }
    if (state.hunt?.running || state.loop?.running || state.poke?.running) {
      state.farmStatus = '请先停止运行中的捕捉器或道具循环器';
      refreshUi();
      return;
    }
    const hit = state.data ? chapterForLoop(pick.loop) : null;
    if (!hit) { state.farmStatus = `${zhLoop(pick.loop)}：未在 bundle 中找到章节`; refreshUi(); return; }
    if (hit.ch > (save.adv.unlocked ?? 0)) {
      state.farmStatus = `${zhLoop(pick.loop)}：第 ${hit.ch + 1} 章尚未解锁`;
      refreshUi();
      return;
    }
    const gen = ++state.farmGen;
    const alive = () => gen === state.farmGen;
    state.farmBusy = true;
    state.farmStatus = `${pick.label}：${hasLoop(save, hit.ch) ? '正在关闭循环…' : '正在设置循环…'}`;
    refreshUi();
    try {
      const cur = readSave();
      if (hasLoop(cur, hit.ch)) {
        await dropChapterLoop(hit.ch, alive);
        if (alive()) state.farmStatus = `${pick.label}：已关闭 ${zhLoop(pick.loop)} 的循环`;
        return;
      }
      // one farm loop at a time: clear the other farm picks, never a hand-set loop elsewhere
      for (const sec of FARM_SECTIONS) for (const other of sec.picks) {
        if (other.key === pick.key) continue;
        const h = chapterForLoop(other.loop);
        if (h && hasLoop(cur, h.ch)) {
          await dropChapterLoop(h.ch, alive);
          if (!alive()) return;
        }
      }
      // loop switch on, then start the chapter so the farm begins now (same gate as the hunters)
      const res = await restartChapterViaMap(hit.ch, null, alive);
      if (!alive()) return;
      const looped = res.loopSet != null || res.loopWas;
      state.farmStatus = res.ok
        ? `${pick.label}：正在刷取 ${zhLoop(pick.loop)}（第 ${hit.ch + 1} 章），循环${looped ? '已开启' : '未开启'}`
        : `${pick.label}：未启动（${zhWhy(res.why)}）${looped ? ' · 循环已开启' : ''}`;
    } catch (e) {
      logError('farm: set loop', e);
      if (alive()) state.farmStatus = `${pick.label}：${e.message}`;
    } finally {
      if (alive()) { state.farmBusy = false; refreshUi(); }
    }
  }

  /* ---- Mega 石来源：游戏把 42 块石头拆在五个模块里，这里合成一张「哪块石头去哪儿拿」的清单 ---- */
  const GEM_RANK_ROMAN = ['—', 'I', 'II', 'III', 'IV', 'V'];
  /** CONFIG / bundle numbers are raw; the player reads percent. */
  const gemPct = r => r == null ? '' : (r * 100).toFixed(r * 100 < 1 ? 1 : 0) + '%';
  /** A simulated rate (win chance) is a coarse number: read it whole, keep one decimal under 10%. */
  const winPct = w => w == null ? '' : w >= .995 ? '100%' : w <= 0 ? '0%'
    : (w * 100 < 10 ? (w * 100).toFixed(1) : String(Math.round(w * 100))) + '%';
  /** "kanto:Forêt de Jade" / "Parc Safari" / "hoenn:*" -> 关都·翡翠森林 / 狩猎地带 / 丰缘·任意地点 */
  function gemPlace(p) {
    const s = String(p || '');
    if (!s) return '';
    if (!s.includes(':')) return zhZoneName(s);
    const [reg, zone] = s.split(':');
    return (reg ? capText(reg) + '·' : '') + (zone === '*' ? '任意地点' : zhZoneName(zone));
  }
  function gemCond(c) { return c ? ' · ' + zhCond(c) : ''; }
  /** The section a stone is listed under: the most active channel that grants it. */
  const gemGroupOf = r => r.raid ? 'raid' : r.wild ? 'wild' : r.spot ? 'spot' : r.push ? 'push' : r.mine ? 'mine'
    : (r.rank || r.egg || r.tower || r.hatch) ? 'mile' : 'legend';
  /** One stone's source sentence, plus the tooltip detail the game hides behind several screens. */
  function gemSource(data, r, threats) {
    const name = id => displayName(id);
    const bits = [];
    if (r.raid) {
      const ch = r.raid.ch == null ? '' : `第 ${r.raid.ch + 1} 章 `;
      const MC = data.cfg?.MEGA_CHAPTER || {};
      const gemRate = r.raid.gem ?? MC.GEM;
      const shinyRate = r.raid.shiny ? 1 : MC.SHINY;
      const th = threats?.get(r.key) || null;
      const odds = th && th.win != null ? winPct(th.win) : null;
      bits.push(['raid', `Mega 首领 · ${capText(r.raid.reg)} ${ch}${zhChapterName(r.raid.chapter)}`
        + (r.raid.at?.length ? '（' + r.raid.at.map(zhZoneName).join('/') + '）' : '')
        + gemCond(r.raid.when) + (odds ? ` · 当前队伍${th.win ? `胜率 ${odds}` : '还打不动'}` : ''),
        [
          gemRate == null ? '' : `胜利后 ${gemPct(gemRate)} 掉落${r.raid.shiny ? '，且必是闪光' : ` · 闪光 ${gemPct(shinyRate)}`}`,
          th?.level ? `首领 ${th.level} 级（同游走神兽）` : '首领等级同游走神兽',
          odds == null ? '' : `当前冒险队伍 ${th.win ? `胜率 ${odds}、平均 ${th.rounds} 轮拿下` : '还打不动，先练队'}`,
          r.raid.power == null && MC.POWER == null ? '' : `攻击 ×${r.raid.power ?? MC.POWER} / 生命 ×${r.raid.hp ?? MC.HP}（还会随光环放大）`,
          MC.EVENT ? `${r.raid.when ? '该天气到位后' : '章节到位后'}约 ${(MC.EVENT * 100).toFixed(1)}% 的时段才会刷出` : '',
          r.raid.shiny ? '拿到闪光石后这个首领不再出现' : '',
          r.raid.trainer ? '训练师 ' + ((window.I18N && window.I18N['zh-Hans']?.[r.raid.trainer]) || r.raid.trainer) : '',
        ].filter(Boolean).join(' · ')]);
    }
    if (r.wild) {
      const where = r.wild.at?.length ? r.wild.at.map(gemPlace).join('、') : '全地区野外';
      bits.push(['wild', `野生 · ${where}${gemCond(r.wild.when)} · 每次捕获 ${gemPct(r.wild.rate)}`,
        `家族：${(r.wild.fam || []).map(name).join('、')}（进化链任一形态捕获都算） · 累计尝试 ${r.tries} 次 · 闪光 ${gemPct(data.megaStones?.shiny)}`]);
    }
    if (r.spot) {
      bits.push(['spot', `定点 · ${gemPlace(r.spot.at)}${gemCond(r.spot.when)} · ${gemPct(r.spot.rate)}/次`,
        `队伍需带：${(r.spot.team || []).map(name).join('、')} · 每 ${r.spot.every} 场战斗才判定一次`
        + (r.cool ? ` · 还需 ${r.cool} 场` : ' · 现在就能判定')]);
    }
    if (r.push) {
      const due = r.push.mc == null ? '' : r.push.mc >= r.push.every ? ' · Mega 球已经在盘上' : ` · 还差 ${r.push.every - r.push.mc} 球`;
      bits.push(['push', `游戏城 · 推币机 Mega 球${due}`,
        `每投 ${r.push.every} 个球中间槽落下一颗 Mega 球，接到即得 · 闪光 ${gemPct(data.megaStones?.shiny)}`
        + (r.push.mc == null ? '' : ` · 本轮已投 ${r.push.mc} 球`)
        + ` · 普通和闪光都拿到后不再出现`]);
    }
    if (r.mine) bits.push(['mine', `地下通道 · 开第 5 档晶洞 ${gemPct(r.mine.rate)}`, '晶洞只出还没拿全的石头']);
    if (r.rank) bits.push(['mile', `地下通道 · ${name(r.rank.species)} 排名到 ${GEM_RANK_ROMAN[Math.min(r.rank.rankMax, 5)]}`,
      '排名是这只宝可梦在地下通道打出来的，Mega 后仍然保留']);
    if (r.egg) bits.push(['mile', `培育屋 · ${name(r.egg.species)} 带蛋孵化`, '蛋在身上一旦孵化就掉']);
    if (r.tower) bits.push(['mile', `战斗塔 · 累计 ${r.tower.floor} 层`, `闪光石需累计 ${r.tower.shiny} 层`]);
    if (r.hatch) {
      const n = r.hatch.n || [0, 0];
      bits.push(['mile', `培育屋 · 孵化 ${r.hatch.need} 只 ${name(r.hatch.species)}`,
        `普通已孵 ${Math.min(n[0], r.hatch.need)}/${r.hatch.need} · 闪光已孵 ${Math.min(n[1], r.hatch.need)}/${r.hatch.need}`]);
    }
    if (r.legend) bits.push(['legend', '传说 Mega · 无固定来源', '随传说形态本身获得，不参与刷取']);
    return bits;
  }
  /** The list, grouped by channel, missing stones first. Reuses the 道具 tab: no new panel. */
  function megaStonesHtml(save) {
    const data = state.data;
    if (!data?.megaStones) return '';
    const rows = megaStoneSources(data, save || {});
    if (!rows.length) return '';
    const got = r => (r.ready + r.used) > 0;
    const gotS = r => (r.sReady + r.sUsed) > 0;
    const mark = r => r.legend ? '传说' : got(r) && gotS(r) ? '已集齐' : got(r) ? '已得普通' : gotS(r) ? '已得闪光' : '未得';
    const GROUPS = [['raid', 'Mega 章节首领'], ['wild', '野生同行'], ['spot', '定点到访'], ['push', '游戏城推币机'], ['mine', '地下晶洞'], ['mile', '里程碑'], ['legend', '传说 Mega']];
    const order = { '未得': 0, '已得普通': 1, '已得闪光': 1, '已集齐': 2, '传说': 3 };
    const bucket = new Map(GROUPS.map(([k]) => [k, []]));
    const threats = megaThreats(data, save || {});
    for (const r of rows) bucket.get(gemGroupOf(r)).push({ r, src: gemSource(data, r, threats) });
    const missing = rows.filter(r => !r.legend && !got(r) && !gotS(r)).length;
    const body = GROUPS.map(([key, title]) => {
      const list = bucket.get(key);
      if (!list.length) return '';
      const shown = state.gemAll ? list : list.filter(x => order[mark(x.r)] === 0);
      if (!shown.length) return '';
      shown.sort((a, b) => order[mark(a.r)] - order[mark(b.r)] || String(a.r.key).localeCompare(String(b.r.key)));
      return `<div class="pcopt-sub">${title} <span class="pcopt-mut">${shown.length}${state.gemAll ? '/' + list.length : ''}</span></div>`
        + shown.map(({ r, src }) => {
          const where = src.map(([, t]) => t).filter(Boolean).join(' / ') || '未知来源';
          const tip = [where, ...src.map(([, , d]) => d)].filter(Boolean).join('\n');
          return `<div class="pcopt-btl" title="${esc(tip)}">`
            + `<span><img class="pcopt-gem" src="${esc(itemSrc(r.key))}" alt="" style="width:16px;height:16px;object-fit:contain"> `
            + `${esc(displayItem(r.key))}${r.mega ? ' <small class="pcopt-mut">' + esc(displayName(r.mega)) + '</small>' : ''}</span>`
            + `<span class="pcopt-mut">${esc(where)} · ${mark(r)}${r.pending != null ? '（待领取）' : ''}</span></div>`;
        }).join('');
    }).join('');
    const pending = rows.filter(r => r.pending != null).map(r => displayItem(r.key));
    return `<details class="pcopt-det" data-det="mega-stones"><summary>Mega 石来源<small> ${missing ? '还差 ' + missing + ' 块' : '普通与闪光全部拿到 ✓'} · 共 ${rows.filter(r => !r.legend).length} 块</small></summary>
      <div class="pcopt-mut">除地下晶洞只需 Mega 内容开放外，各渠道都还要求通关卡洛斯；同一块石头的普通版和闪光版各算一次。首领行的胜率按当前冒险队伍和它剩下的 HP 模拟 ${MEGA_THREAT_RUNS} 场。</div>
      ${pending.length ? `<div class="pcopt-mut">待领取：${esc(pending.join('、'))}（在游戏的 Mega 面板领取）</div>` : ''}
      ${body || '<div class="pcopt-mut">当前分组没有未获得的石头。</div>'}
      <div class="pcopt-row" style="margin-top:6px"><button class="btn small ghost" data-gem-all>${state.gemAll ? '只看未获得' : '显示已获得'}</button></div>
    </details>`;
  }

  /** keyHeld(): a story item counts on both sides of a link run, so the tally is not just the bag. */
  const keyHeld = (save, id) => itemCount(save, id)
    + Math.max(0, Math.floor(+(save?.link?.stash?.items?.[id] || 0)));

  /** The legend zone gated by N of an item (the cells are what opens the Zygarde fight). */
  function itemGateZone(item) {
    // a cond the parser could not read evaluates to the permissive stub (a function) — it must never
    // count as a match, or the first unreadable zone would answer for every item lookup
    const hit = c => {
      if (!c || typeof c !== 'object') return null;
      if ((c.kind === 'items' || c.kind === 'item') && c.item === item) return c;
      return (Array.isArray(c.list) ? c.list : []).map(hit).find(Boolean) || null;
    };
    for (const z of state.legends?.zones || []) {
      const clause = hit(z.cond);
      if (clause) return { zone: z, clause };
    }
    return null;
  }

  /** [held, gate species all owned] — the cell card's state and the dashboard signature slice. */
  function cellState(save) {
    const C = state.data?.cfg?.CELLS;
    if (!C?.item || !save?.adv) return null;
    return [keyHeld(save, C.item), (C.owns || []).every(id => ownsSpecies(save, id))];
  }

  /** Zygarde cells: one roll per wild win in the region, and only while the gate species are owned.
   *  Reuses the 道具 tab like the Mega stones do: no new panel. */
  function cellsHtml(save) {
    const data = state.data, C = data?.cfg?.CELLS;
    const st = cellState(save);
    if (!C?.item || !st) return '';
    const [held, gated] = st;
    const need = C.need || 100, rate = C.rate || .05, region = C.region || 'kalos';
    const reach = chaptersOf(data, region);
    if (!held && !(reach.length && (save.adv.unlocked ?? 0) >= reach[0])) return '';
    const names = (C.owns || []).map(id => pokeName(data, id));
    const missing = (C.owns || []).filter(id => !ownsSpecies(save, id)).map(id => pokeName(data, id));
    const left = Math.max(0, need - held);
    const gate = itemGateZone(C.item);
    const head = held >= need ? `已集齐 ✓${gate ? ' · ' + esc(pokeName(data, gate.zone.id)) + ' 遭遇已开放' : ''}`
      : !gated ? `${held}/${need} · 还差 ${left} 枚，未拥有 ${esc(missing.join('、'))} 时不会掉落`
        : `${held}/${need} · 约还需 ${Math.ceil(left / rate)} 场野生胜利`;
    const lines = [
      `只在${capText(region)}的普通野生对战胜利后掷一次 ${Math.round(rate * 100)}%：传奇区域、游走神兽，以及活动／爬塔／精英战里的战斗都不算。`,
      names.length ? `需要当前收藏里有 ${esc(names.join(' + '))}：队伍、仓库、培育屋和远征队都算，挂单交换期间或放生后就不掉了。` : '',
      gate ? `${need} 枚集齐后，${esc(zhZoneName(gate.zone.zone))}的 ${esc(pokeName(data, gate.zone.id))} 遭遇才会开放${gate.zone.badge ? '（还需 ' + esc(zhBadgeName(gate.zone.badge)) + '）' : ''}。` : ''
    ].filter(Boolean);
    return `<details class="pcopt-det" data-det="cells"><summary>${esc(displayItem(C.item))}<small> ${head}</small></summary>
      ${lines.map(l => `<div class="pcopt-mut">${l}</div>`).join('')}
    </details>`;
  }

  /** 交换: what the save says about the open listing plus the rules the game reads from ONLINE_TRADE.
   *  Reuses the 道具 tab like the Mega stones and the cells do, no new panel. The daily shiny quota is
   *  a server number, so the card names the buckets it is counted in and points at the game's counter
   *  instead of guessing a figure. */
  function tradeHtml(save) {
    const data = state.data;
    if (!data) return '';
    const cfg = data.cfg || {}, st = tradeStatus(save, data), now = Date.now();
    const money = n => '₽' + Math.round(n).toLocaleString('en-US');
    const tiers = (cfg.TRADE_TIERS || []).length >= 3 ? cfg.TRADE_TIERS : ['common', 'uncommon', 'rare'];
    const fee = (cfg.TRADE_FEE || []).slice(0, 3)
      .map((f, i) => `${ZH_TIER[tiers[i]] || tiers[i]} ${money(f / 2)}`).join(' / ');
    const who = m => m ? `${esc(displayName(m.id))}${m.shiny ? ' ✨' : ''}` : '—';
    // want 0 is the game's "blind" offer: it matches any shiny the other side can give in the same rarity slot
    const want = st.listing?.want == null ? '—'
      : st.listing.want === 0 ? '同档任意缺失异色' : esc(displayName(st.listing.want));
    const slot = st.listing?.mon ? ZH_TIER[tiers[Math.min(2, tradeTier(data, st.listing.mon.id))]] || '—' : null;
    const lines = [
      st.listing
        ? `当前挂单：${who(st.listing.mon)}${slot ? `（${slot}档）` : ''} → ${want}，${st.listing.pending ? '正在发布'
          : '还有 ' + fmtTime(st.listing.expiresAt - now) + ' 到期'}${st.listing.friends ? ' · 仅好友可见' : ''}`
          + (st.listing.paid ? `（发布费 ${money(st.listing.paid)}，成交或撤单退还）` : '') + '。'
        : `当前没有挂单；挂出的精灵不在仓库里，交换期间不能上场。`,
      st.incoming ? `正在接收 ${who(st.incoming.mon)}，在游戏的交换页面确认即可。` : '',
      st.cooldown ? `发布冷却：还要等 ${fmtTime(st.cooldown)}。` : '发布冷却：已结束，现在就能发布。'
    ].filter(Boolean);
    return `<details class="pcopt-det" data-det="trade"><summary>交换<small> 挂单 ${st.hours} 小时 · 间隔 ${fmtTime(cfg.TRADE_POST_CD ?? 6e5)} · ${fee ? '费用 ' + fee : '费用表未取到'}</small></summary>
      ${lines.map(l => `<div class="pcopt-mut">${l}</div>`).join('')}
      <div class="pcopt-mut">发布费是交易费的一半，异色 ×${cfg.TRADE_SHINY_FEE ?? 5}；匹配只看同稀有度档，收到的精灵保留你给出那只的等级。</div>
      <div class="pcopt-mut">不能挂出的：传说与幻之、超级进化形态、独有宝可梦、图鉴任务宝可梦（它的异色要先完成那个任务）、地区尚未收录的、队伍里唯一那只；收藏中的要先取消。每天能换的异色按${(cfg.TRADE_FEE || []).length >= 3 ? tiers.slice(0, 3).map(t => ZH_TIER[t] || t).join('／') : '稀有度'}分档限量，用掉几次由服务器在交换页面显示。</div>
      <div class="pcopt-mut">连接进化（如 ${esc(displayName(64))}→${esc(displayName(65))}）可以挂单触发，也可以直接花 ${money(cfg.LINK_CABLE_PRICE ?? 5e5)} 在商店买一根线缆使用。</div>
    </details>`;
  }

  /** 地下通道远征: what each bay holds, what the day still allows, and the curves the game reads off
   *  CONFIG.UNDERGROUND. Depth and payout come from the run record in the save rather than a second
   *  simulation, so they are what this expedition actually does; only the floors it has yet to walk
   *  are priced from the band table. Reuses the 道具 tab like the Mega stones, cells and trade cards. */
  function underExpHtml(save, at = Date.now()) {
    const data = state.data, U = data?.cfg?.UNDERGROUND, q = underQuota(save, at);
    if (!U || !q || !q.open) return '';
    const money = n => '₽' + Math.round(n).toLocaleString('en-US');
    const pct = n => Math.round(n * 100) / 100;
    // the game guarantees a per-floor band (floor / ceil of table × multiplier), so a summed expectation
    // is only honest as a floor value or as a range
    const rng = x => { const a = Math.floor(x), b = Math.ceil(x); return a === b ? String(a) : a + '–' + b; };
    const themeOf = key => (U.THEMES || []).find(t => t.key === key) || null;
    const byBay = new Map(q.slots.map((s, i) => [s.bay == null ? i : +s.bay, s]));
    const rows = [];
    for (let bay = 0; bay < q.bays; bay++) {
      const slot = byBay.get(bay), th = themeOf(slot ? slot.theme : q.next?.[bay]);
      const label = `槽位 ${bay + 1}${th ? ' · ' + esc(zhUgTheme(th)) : ''}`;
      if (!slot) {
        rows.push(`<div class="pcopt-btl"><span>${label}</span><span class="pcopt-mut">空闲${th ? ' · 属性 ' + esc(zhTypes(th.types)) : ''}</span></div>`);
        continue;
      }
      const p = underProgress(slot, at) || { floor: 0, goal: 0, done: true };
      const from = +slot.from || 1, mult = underMult(from, slot.lm) ?? 1;
      const nxt = underFloor(Math.min(p.floor + 1, q.cap)), taken = underTaken(slot.res, p.floor);
      const soon = underExpect(p.floor + 1, p.goal, mult);
      const state = p.recalled ? '已召回' : p.done ? '已结束' : '进行中';
      const when = p.done ? '待领取' : p.next ? `下一层 ${fmtTime(Math.max(0, p.next - at))}后` : '推进中';
      const who = (slot.mons || []).map(m => m ? `${esc(displayName(m.id))} Lv.${m.level ?? '?'}` : '').filter(Boolean).join('、') || '—';
      const tip = [
        `队伍：${who}`,
        nxt ? `第 ${nxt.floor} 层：Lv.${nxt.level} · 称号 ${GEM_RANK_ROMAN[Math.min(nxt.band ? Math.round(nxt.rank) : 0, 5)]} · 全属性 ×${pct(nxt.scale)}${nxt.guard ? '（守卫层）' : ''}` : '',
        `已推进 ${p.floor} 层到手：${money(taken.money)} · 碎片 ${taken.shards}`
          + (taken.items || taken.geodes || taken.plates || taken.fossils
            ? ` · 道具 ${taken.items} · 晶洞 ${taken.geodes} · 石板 ${taken.plates} · 化石 ${taken.fossils}` : ''),
        soon ? `剩下 ${Math.max(0, p.goal - p.floor)} 层保底 ${money(Math.floor(soon.money))} 起`
          + (soon.guards ? ` · 守卫碎片 ${rng(soon.shards)} 枚` : '')
          + ` · ${soon.rolls} 次掷骰（道具/晶洞/化石/石板都在里面）` : ''
      ].filter(Boolean).join('\n');
      rows.push(`<div class="pcopt-btl" title="${esc(tip)}"><span>${label}</span>`
        + `<span class="pcopt-mut">${state} · ${p.floor}/${p.goal} 层 · ${when} · 起跑 ${from} 层 ×${pct(mult)}</span></div>`);
    }
    const capFloor = underLevelCap(), fr = U.FOE_RANKS || {}, bands = U.LOOT?.BANDS || [];
    const miles = (U.MILESTONES || []).map(m => `${m.floor} 层 ${q.miles[m.floor] ? '✓' : '未达'}`).join(' · ');
    const starts = (U.START_FLOORS || []).map(f => {
      const m = underMult(f, U.LOOT_MULT);
      return `第 ${f} 层起跑 ${fmtTime(underFloorMs(f, 3))}/层 · 掉落 ×${pct(m)}${q.starts.includes(f) ? '' : '（需最深 ' + f + ' 层）'}`;
    }).join(' / ');
    const lines = [
      `每天 ${q.perDay} 次远征，今天已派 ${q.sent} 次、还能派 ${q.left} 次；每次 ${U.TEAM ?? 3} 只，`
        + '同一只当天不能再派，糖果工厂 run 里的也不能。整场远征按存档里的时钟推进，跟游戏在线与否无关。',
      `敌人从 Lv.${underFloor(1)?.level ?? 30} 起、每层 +${U.STEP ?? .7}，到第 ${capFloor ?? 101} 层封顶；`
        + `第 ${fr.FROM ?? 100} 层起进 ${GEM_RANK_ROMAN[1]}–${GEM_RANK_ROMAN[U.RANK_MAX ?? 5]} 称号阶梯（每 ${fr.EVERY ?? 50} 层进一档、每档全属性 ×${U.RANK_STAT ?? 1.15}），`
        + `第 ${fr.FROM + (U.RANK_MAX ?? 5) * (fr.EVERY ?? 50)} 层之后还要再叠每层 ×${1 + (fr.AFTER || 0)}。`,
      `每 ${U.GUARD_EVERY ?? 10} 层一名守卫：全属性再 ×${U.GUARD_MULT ?? 2}，掉落的金钱与碎片 ×${U.LOOT?.GUARD_MULT ?? 3} 并多掷 ${U.LOOT?.GUARD_ROLLS ?? 2} 次；`
        + `每层 ${Math.round((U.CAMP ?? .17) * 100)}% 扎营回血，第 ${(U.EXTRA_FIGHTS || {}).FROM ?? 250} 层起最多再加 ${(U.EXTRA_FIGHTS || {}).MAX ?? 2} 场额外遭遇。`,
      `单层时间 = 起始深度的挖墙时间 × 存活减速（3 只存活 1.0×、2 只 ${(U.WALL_SLOW || [])[2] ?? 1.2}×、只剩 1 只 ${(U.WALL_SLOW || [])[1] ?? 1.8}×）：`
        + (starts ? ' ' + starts : ''),
      bands.length ? `掉落按层数分档（${bands.join('/')} 层），档越深金钱与碎片越高；石板只在 Mega 内容开放时掷得出，且偏向本主题属性 ×${U.LOOT?.PLATE_THEME ?? 4}。` : '',
      miles ? `里程碑（按本次远征到达的层数发放）：${miles}；最深纪录 ${q.best} 层，已解锁起始深度 ${q.starts.join(' / ')}。` : '',
      q.price != null ? `槽位 ${q.bays} 个，下一个 ${money(q.price)} 枚${esc(displayItem('event-shard'))}（背包 ${itemCount(save, 'event-shard')}），买一个每天多 ${q.gain} 次。`
        : `槽位 ${q.bays} 个已全部开出来，每天 ${q.perDay} 次。`
    ].filter(Boolean);
    return `<details class="pcopt-det" data-det="expedition"><summary>地下通道远征<small> 还能派 ${q.left}/${q.perDay} 次 · ${q.slots.length}/${q.bays} 槽在挖 · 最深 ${q.best} 层</small></summary>
      ${rows.join('')}
      ${lines.map(l => `<div class="pcopt-mut">${l}</div>`).join('')}
    </details>`;
  }

  /** The Progress screen dashboard: chapter state, data and the three hunter card rows.
   *  Mounted above #map-root so the game's own map render never replaces it. */
  function mountDashboard(host = document.querySelector('#screen-map')) {
    if (!host) return;
    const save = readSave();
    const adv = save?.adv;
    const now = Date.now();
    const roam = roamList(save, now);
    const hunt = state.hunt;
    if (!roam.some(r => r.id === state.huntSel)) state.huntSel = roam[0]?.id ?? null;
    // one card row per hunter, at the game's "Les plus choisis" card size
    const m = cardSize();
    const roamCards = roam.length
      ? `<div class="rp-pks">${roam.map(r => {
          const chName = chapLabelAt(r.ch);
          const left = mmss(r.until - now) + (save?.roam?.at?.[r.id]?.x2 ? ' ×2' : '');
          const title = `${displayName(r.id)} · 第 ${r.ch} 章${chapterRegionTag(state.data, r.ch)} ${chapLabelAt(r.ch)} · ${left}`;
          return `<button class="rp-pk${r.id === state.huntSel ? ' in' : ''}" data-roam="${r.id}" title="${esc(title)}"><span class="dc-hero fr-mon" style="--m:${m}">${sprOf(r.id, m - 2)}</span><small>第 ${r.ch} 章${chapterRegionTag(state.data, r.ch)} · ${left}</small><span class="mine">${esc(chName)}</span></button>`;
        }).join('')}</div>`
      : '<div class="pcopt-mut">当前没有游走神兽</div>';
    const huntLine = hunt?.running
      ? `${esc(zhStatus(hunt.status))} · 第 ${hunt.attempts} 次尝试${hunt.last ? ' · ' + esc(hunt.last) : ''}`
      : esc(hunt?.last || '先选择游走神兽，再点捕捉');
    const loop = state.loop;
    const farm = state.data ? farmTargets(state.data, save) : [];
    const loopTarget = farm.find(t => farmKey(t) === state.loopSel)
      || farm.find(t => !t.done && !t.blocked) || farm[0] || null;
    if (!farm.some(t => farmKey(t) === state.loopSel && !t.done && !t.blocked) && state.loop?.running !== true) {
      const first = farm.find(t => !t.done && !t.blocked);
      if (first) state.loopSel = farmKey(first);
    }
    const farmLeft = farm.filter(t => !t.done);
    const farmCards = farmLeft.length
      ? `<div class="rp-pks">${farmLeft.map(t => {
          const key = farmKey(t);
          const chap = chapLabelAt(t.ch);
          const goal = t.kind === 'loot' ? Math.round((t.p || 0) * 100) + '%' : t.kind === 'quest' ? '×' + t.upTo : '一次性';
          const off = t.blocked;
          return `<button class="rp-pk${key === state.loopSel ? ' in' : ''}${off ? ' miss' : ''}" data-farm="${esc(key)}"${off ? ' disabled' : ''} title="${esc(farmLabel(t))}"><span class="dc-hero fr-mon" style="--m:${m}"><img src="${esc(itemSrc(t.item))}" alt="" style="width:100%;height:100%;object-fit:contain"></span><small>${goal}</small><span class="mine">第 ${t.ch} 章${chapterRegionTag(state.data, t.ch)} ${esc(chap)}</span></button>`;
        }).join('')}</div>`
      : `<div class="pcopt-mut">${farm.length ? '可刷取道具已全部获得 ✓' : '暂无可刷取内容'}</div>`;
    const loopLine = loop?.running
      ? `${esc(zhStatus(loop.status))} · 第 ${Math.max(1, loop.attempts)} 轮${loop.last ? ' · ' + esc(loop.last) : ''}`
        + (loopProgress(loop.target || loopTarget, save) ? ' · ' + esc(loopProgress(loop.target || loopTarget, save)) : '')
      : esc(loop?.last || '先选择剧情道具，再点循环');
    const farmable = farm.some(t => !t.done && !t.blocked);
    const poke = state.data ? specialSpawns(state.data, save, now) : [];
    if (!poke.some(t => pokeKey(t) === state.pokeSel && !t.blocked) && state.poke?.running !== true) {
      const first = poke.find(t => !t.blocked);
      if (first) state.pokeSel = pokeKey(first);
    }
    const pokeCards = poke.length
      ? `<div class="rp-pks">${poke.map(t => {
          const key = pokeKey(t);
          const chap = chapLabelAt(t.ch);
          const w = t.window;
          const when = w ? (w.from <= now ? '出现窗口已开放' : Math.max(1, Math.ceil((w.from - now) / 60000)) + ' 分钟后开放') : '3 天内无出现窗口';
          return `<button class="rp-pk${key === state.pokeSel ? ' in' : ''}${t.blocked ? ' miss' : ''}" data-spawn="${esc(key)}"${t.blocked ? ' disabled' : ''} title="${esc(pokeLabel(t, now))}"><span class="dc-hero fr-mon" style="--m:${m}">${sprOf(t.id, m - 2)}</span><small>${when}</small><span class="mine">第 ${t.ch} 章${chapterRegionTag(state.data, t.ch)} ${esc(chap)}</span></button>`;
        }).join('')}</div>`
      : '<div class="pcopt-mut">暂无缺失的特殊出现</div>';
    const pokeHuntable = poke.some(t => !t.blocked);
    const pokeRun = state.poke;
    const pokeLine = pokeRun?.running
      ? `${esc(zhStatus(pokeRun.status))} · ${esc(pokeName(state.data, pokeRun.target?.id))}${pokeRun.attempts ? ' · 第 ' + pokeRun.attempts + ' 轮' : ''}${pokeRun.last ? ' · ' + esc(pokeRun.last) : ''}`
      : esc(pokeRun?.last || '先选择缺失的特殊出现，再点运行');
    const activeFarm = activeFarmPicks(save);
    const hunterRunning = !!(hunt?.running || loop?.running || pokeRun?.running);
    const farmLocked = activeFarm.length > 0 || state.farmBusy;
    const lockOff = !hunterRunning && farmLocked;
    const lockNote = lockOff ? `<div class="pcopt-lock">刷取循环开启期间已锁定——请先在“刷取”中关闭</div>` : '';
    const runLine = hunt?.running ? '游走神兽捕捉 · ' + esc(zhStatus(hunt.status))
      : loop?.running ? '道具捕捉器 · ' + esc(zhStatus(loop.status))
        : pokeRun?.running ? '宝可梦捕捉器 · ' + esc(zhStatus(pokeRun.status))
          : activeFarm.length ? '刷取 · ' + esc(activeFarm.map(p => p.label).join(', ') + '（' + activeFarm.map(p => zhLoop(p.loop)).join(', ') + '）')
            : '';
    const diagBody = `
      <div class="pcopt-mut">数据：${state.data ? Object.keys(state.data.species).length + ' 种宝可梦 · ' + (state.legends?.zones.length ?? 0) + ' 个区域' : '未加载'}
        · 属性表 ${esc(state.chartSource || '-')} · bundle ${esc((bundleUrl() || '').split('/').pop() || '-')}</div>
      ${state.leagueInfo ? `<div class="pcopt-mut">${esc(state.leagueInfo)}</div>` : ''}
      ${state.waiting ? `<div class="pcopt-mut">${esc(state.waiting)}</div>` : ''}
      ${errLine()}`;
    const roamerBody = `${lockNote}
      ${roamCards}
      <div class="pcopt-row" style="margin-top:6px">
        <button class="btn small ${hunt?.running ? '' : 'ghost'}" data-act="hunt" ${!hunt?.running && lockOff ? 'disabled' : ''}>${hunt?.running ? '停止' : '捕捉'}</button>
      </div>
      <div class="pcopt-mut">${huntLine}${adv?.paused ? ' · 冒险已暂停' : ''}</div>`;
    const itemsBody = `${lockNote}
      ${farmCards}
      <div class="pcopt-row" style="margin-top:6px">
        <button class="btn small ${loop?.running ? '' : 'ghost'}" data-act="loop" ${(farmable || loop?.running) && !(!loop?.running && lockOff) ? '' : 'disabled'}>${loop?.running ? '停止' : '循环'}</button>
      </div>
      <div class="pcopt-mut">${loopLine}${adv?.paused ? ' · 冒险已暂停' : ''}</div>
      ${megaStonesHtml(save)}${cellsHtml(save)}${tradeHtml(save)}${underExpHtml(save)}`;
    const pokeBody = `${lockNote}
      ${pokeCards}
      <div class="pcopt-row" style="margin-top:6px">
        <button class="btn small ${pokeRun?.running ? '' : 'ghost'}" data-act="pokehunt" ${(pokeHuntable || pokeRun?.running) && !(!pokeRun?.running && lockOff) ? '' : 'disabled'}>${pokeRun?.running ? '停止' : '运行'}</button>
      </div>
      <div class="pcopt-mut">${pokeLine}${adv?.paused ? ' · 冒险已暂停' : ''}</div>`;
    // one tab per mode; a tab with something running carries a dot
    const TABS = [
      ['farm', '刷取', farmPicksHtml(save, hunterRunning), activeFarm.length > 0],
      ['roamer', '游走神兽', roamerBody, !!hunt?.running],
      ['items', '道具', itemsBody, !!loop?.running],
      ['poke', '宝可梦', pokeBody, !!pokeRun?.running],
      ['diag', '诊断', diagBody, false]
    ];
    if (!TABS.some(t => t[0] === state.dashTab)) state.dashTab = 'farm';
    const tabBar = `<div class="seg pcopt-tabs" role="tablist">${TABS.map(([id, label, , on]) =>
      `<button type="button" role="tab" data-dtab="${id}" class="${id === state.dashTab ? 'on' : ''}" aria-selected="${id === state.dashTab}">${label}${on ? ' ●' : ''}${id === 'diag' && state.errors.length ? ` · ${state.errors.length} 错误` : ''}</button>`).join('')}</div>`;
    const tabBody = TABS.find(t => t[0] === state.dashTab)[2];
    const html = `
      <div class="pcopt-banner">
        <div class="pcopt-title" style="margin:0"><span>章节仪表盘 <small>v${VERSION}</small></span></div>
        <span class="pcopt-mut">${state.events ? esc(zhChapterName(state.events.name)) + ' · 步骤 ' + (adv?.node ?? '-') + ' / ' + (adv?.nodes || []).length : '无章节数据'}</span>
      </div>
      <div class="map-sum" style="margin:2px 0"><span>等级上限 <b>${state.events?.cap ?? '-'}</b></span><span>${state.eligible || 0} 只可加入${save?.link ? ' · 连接 ' + esc(save.link.to) : ''}</span>${state.roamer ? `<span>游走神兽 <b>${esc(displayName(state.roamer.id))}</b> ${(state.roamer.catch * 100).toFixed(1)}%</span>` : ''}</div>
      <div class="pcopt-banner"><span class="pcopt-run${runLine ? '' : ' idle'}">${runLine ? '运行中：' + runLine : '待机'}</span>
        ${runLine ? '<button class="btn small" data-act="stopall">停止</button>' : ''}</div>
      ${tabBar}
      <div class="pcopt-dash"><div class="pcopt-col">${tabBody}</div></div>`;
    const sig = JSON.stringify([state.dashTab, adv?.chapter, adv?.node, !!state.data,
      state.eligible, state.chartSource, state.errors, state.leagueInfo, state.waiting, adv?.paused,
      state.roamer && state.roamer.id,
      hunt?.running, hunt?.id, hunt?.ch, hunt?.attempts, hunt?.status, hunt?.last, state.huntSel,
      roam.map(r => r.id + ':' + r.ch).join(','),
      loop?.running, loop?.target && farmKey(loop.target), loop?.attempts, loop?.status, loop?.last, state.loopSel,
      farm.map(t => farmKey(t) + (t.done ? 'd' : '') + (t.blocked ? 'b' : '')).join(','),
      pokeRun?.running, pokeRun?.target && pokeKey(pokeRun.target), pokeRun?.attempts, pokeRun?.status, pokeRun?.last, state.pokeSel,
      poke.map(t => pokeKey(t) + (t.blocked ? 'b' : '') + (t.open ? 'o' : '')).join(','),
      (save?.adv?.loops || []).join(','), save?.adv?.unlocked, state.farmBusy, state.farmStatus, !!englishData(),
      adv?.runs, activeFarm.map(p => p.key).join(','), state.gemAll, cellState(save),
      // the two trade countdowns, minute-bucketed so the card only rewrites while one is running
      save?.tradeOut ? [save.tradeOut.mon?.uid, save.tradeOut.want, !!save.tradeOut.id,
        Math.ceil(Math.max(0, (save.tradeOut.expires || 0) - now) / 6e4)].join(':') : '',
      save?.tradeIn?.mon?.uid || '', save?.tradePostAt ? Math.ceil(Math.max(0,
        save.tradePostAt + (state.data?.cfg?.TRADE_POST_CD ?? 6e5) - now) / 6e4) : 0,
      // the expedition card repaints on depth and countdown only
      underUiSig(save, now)]);
    const el = mountBlock(host, 'dashboard', sig, html, el => {
      el.querySelectorAll('[data-dtab]').forEach(b => b.onclick = () => { state.dashTab = b.dataset.dtab; refreshUi(); });
      el.querySelector('[data-act="stopall"]')?.addEventListener('click', () => {
        const run = [state.hunt, state.loop, state.poke].find(r => r?.running);
        if (run) { run.stop('已手动停止'); return; }
        const on = activeFarmPicks(readSave())[0];
        if (on) setFarmLoop(on).catch(e => logError('farm: set loop', e));
      });
      el.querySelectorAll('[data-farm-pick]').forEach(b => b.onclick = () => {
        const pick = FARM_SECTIONS.flatMap(s => s.picks).find(p => p.key === b.dataset.farmPick);
        if (pick) setFarmLoop(pick).catch(e => logError('farm: set loop', e));
      });
      el.querySelectorAll('[data-roam]').forEach(b => b.onclick = () => { state.huntSel = +b.dataset.roam; refreshUi(); });
      el.querySelectorAll('[data-farm]').forEach(b => b.onclick = () => { state.loopSel = b.dataset.farm; refreshUi(); });
      el.querySelectorAll('[data-farm] img').forEach(img => img.onerror = () => { img.style.display = 'none'; });
      el.querySelectorAll('img.pcopt-gem').forEach(img => img.onerror = () => { img.style.display = 'none'; });
      const gemAll = el.querySelector('[data-gem-all]'); if (gemAll) gemAll.onclick = () => { state.gemAll = !state.gemAll; refreshUi(); };
      el.querySelectorAll('[data-spawn]').forEach(b => b.onclick = () => { state.pokeSel = b.dataset.spawn; refreshUi(); });
      const huntBtn = el.querySelector('[data-act="hunt"]'); if (huntBtn) huntBtn.onclick = () => {
        if (state.hunt?.running) { state.hunt.stop('已手动停止'); return; }
        startRoamerHunt(state.huntSel);
      };
      const loopBtn = el.querySelector('[data-act="loop"]'); if (loopBtn) loopBtn.onclick = () => {
        if (state.loop?.running) { state.loop.stop('已手动停止'); return; }
        startZoneLoop(state.loopSel);
      };
      const pokeBtn = el.querySelector('[data-act="pokehunt"]'); if (pokeBtn) pokeBtn.onclick = () => {
        if (state.poke?.running) { state.poke.stop('已手动停止'); return; }
        startPokemonHunt(state.pokeSel);
      };
    }, { before: '#map-root' });
    if (el) refreshHuntCards(el, save, now);
  }

  /** The Adventure screen: the game's own team-template bar, between the route timeline and the arena.
   *  The buttons are the game's markup (sprites, tooltips, active state), so it reads as native. */
  function mountTemplates() {
    const adv = document.querySelector('#screen-adventure .adv-main');
    const save = readSave();
    const sets = save?.teamSets;
    if (!adv || !sets || !Array.isArray(sets.list)) return;
    let el = adv.querySelector('[data-pcopt="templates"]');
    if (!el) {
      el = document.createElement('div');
      el.dataset.pcopt = 'templates';
      el.className = 'pcopt-templates seg team-sets';
      const arena = adv.querySelector('#arena');
      if (arena) adv.insertBefore(el, arena); else adv.appendChild(el);
    }
    // the game renders its bar when the Team/PC screen opens: clone it for the shell, else build our own
    const source = document.querySelector('#team-sets');
    const sourceHtml = source && source.children.length ? source.innerHTML : '';
    // One button body, always from the save: leader sprite, six tooltip slots, average level.
    const setInner = i => {
      const uids = (sets.list[i] || []).slice(0, 6);
      const owned = uids.map(u => monByUid(save, u)).filter(Boolean);
      const six = [];
      for (let k = 0; k < 6; k++) {
        const m = k < uids.length ? monByUid(save, uids[k]) : null;
        six.push(m ? `<span>${sprOf(m.id, 36)}</span>` : '<span class="gone"></span>');
      }
      const avg = owned.length ? Math.round(owned.reduce((a, m) => a + m.level, 0) / owned.length) : 0;
      return (owned.length ? tsLead(monByUid(save, uids[0])) + (i + 1) : tsLead(null))
        + `<span class="bag-tip ts-tip" role="tooltip"><b>队伍${i + 1}${sets.on === i ? ' · 使用中' : ''}</b>`
        + `<span class="ts-six">${six.join('')}</span>`
        + (owned.length ? `<small>平均等级<b>${avg}</b></small>` : '<small>空</small>') + '</span>';
    };
    const fallback = [0, 1, 2, 3, 4].map(i => `<button type="button" data-set="${i}" class="${sets.on === i ? 'on' : ''}${(sets.list[i] || []).length ? '' : ' ts-empty'}" aria-pressed="${sets.on === i}">${setInner(i)}</button>`).join('');
    // the game only repaints #team-sets when the Team/PC screen itself renders, so the clone goes
    // stale the moment a mon is added or released from a popup (a swap happens to repaint it, which is why
    // only reordering seemed to refresh). The fingerprint always includes the live save, and every button
    // body is then rebuilt from that save, so the bar can never show yesterday's team.
    const liveSig = (sets.list || []).map(x => (x || []).join('.')).join('|') + '|' + (sets.on ?? '');
    const sig = (sourceHtml || ('fallback:' + liveSig)) + '||' + liveSig;
    if (el.dataset.sig !== sig) {
      el.dataset.sig = sig;
      el.innerHTML = sourceHtml || fallback;
    }
    // the game's bar is only re-rendered on the Team/PC screen, so set the active state from the save
    el.querySelectorAll('button[data-set]').forEach(b => {
      const i = +b.dataset.set;
      const on = i === sets.on;
      b.classList.toggle('on', on);
      b.classList.toggle('ts-empty', !(sets.list[i] || []).length);
      b.setAttribute('aria-pressed', String(on));
      const html = setInner(i);
      if (b.innerHTML !== html) b.innerHTML = html;
      b.onclick = e => { e.preventDefault(); e.stopPropagation(); switchTemplate(i); };
    });
  }

  /** The Adventure screen: the running pokémon hunter's window countdown, just above the template bar. */
  function mountPokeTimer() {
    const adv = document.querySelector('#screen-adventure .adv-main');
    if (!adv) return;
    let el = adv.querySelector('[data-pcopt="poke-timer"]');
    const hunt = state.poke;
    if (!hunt?.running) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.dataset.pcopt = 'poke-timer';
      el.className = 'pcopt-poke-timer';
      const anchor = adv.querySelector('[data-pcopt="templates"]') || adv.querySelector('#arena');
      if (anchor) adv.insertBefore(el, anchor); else adv.appendChild(el);
    }
    const now = Date.now();
    const w = hunt.window;
    const line = '宝可梦捕捉器 · ' + pokeName(state.data, hunt.target?.id) + ' · '
      + (hunt.open && w ? `出现窗口已开放 · ${mmss(w.to - now)} 后关闭`
        : w ? `${mmss(w.from - now)} 后开放 · ${hhmm(new Date(w.from))}`
          : '3 天内无出现窗口');
    if (el.textContent !== line) el.textContent = line;
  }

  /** The Team/PC screen: the chapter optimizer with its progress bar and the current team. */
  function mountChapter() {
    const host = document.querySelector('#screen-team');
    if (!host || !state.data) return;
    const cap = state.events?.cap ?? state.data.cfg?.MAX_LEVEL ?? 100;
    const sim = state.sim;
    const save = readSave();
    const activeSet = save?.teamSets?.on ?? 0;
    // two levels live in one panel: the cap the candidates are scored at, and the real levels the
    // Monte-Carlo starts from. Name both, everywhere they appear.
    const lvList = sim && Array.isArray(sim.levels) && sim.levels.length ? sim.levels : null;
    const lvLo = lvList ? Math.min(...lvList) : null, lvHi = lvList ? Math.max(...lvList) : null;
    const lvTag = lvList ? (lvHi === lvLo ? String(lvLo) : lvLo + '–' + lvHi) : null;
    const pct = r => Math.round(r * 100) + '%';
    const fullSim = sim && sim.full;
    // A level cannot fight worse than the same level, so a gap under a few samples is noise: 满级更低
    // 只能是波动，界面不能把它读成「练级反而变弱」。
    const capDiff = fullSim && sim ? Math.round((fullSim.rate - sim.rate) * 100) : 0;
    const capNote = Math.abs(capDiff) < 10 ? '与当前基本一致'
      : capDiff > 0 ? `练满 +${capDiff} 点，卡的是练级` : `比当前 ${capDiff} 点（满级不会更差，属模拟波动）`;
    // the caliber text lives in the hover of the 问号 next to 结果 (both 一把过率 stated side
    // by side), so it does not take a line of its own in the panel.
    // sim.safe = the lowest whole-team level that one-shots the chapter at >= 87.5% of the
    // seeded runs (the threshold some-random-bugs uses); null means even the cap does not get there.
    const safeLv = sim && sim.safe != null ? sim.safe : null;
    const safeNote = safeLv ? `稳过线 Lv. ${safeLv}` : sim ? `上限内无稳过线（满级 < ${Math.round(SAFE_RATE * 100)}%）` : '';
    const caliber = sim ? [
      `选人口径：按等级上限 Lv. ${cap} 做评分投影（= 游戏当前允许的最高等级），只是选人的尺子，不是练级建议。`,
      `胜率口径：按队伍当前 ${lvTag ? 'Lv. ' + lvTag : '等级'} 从章头一路打到章末的 Monte-Carlo 模拟，途中吃经验会升级（钳制在 Lv. ${cap}）。`,
      fullSim
        ? `两个口径：当前 ${pct(sim.rate)}（${sim.runs || 0} 局）· 满级 Lv. ${cap} ${pct(fullSim.rate)}（${fullSim.runs || CAP_SIM_RUNS} 局，同一支队伍、同一条路线，开局即为上限）—— ${capNote}。`
        : `两个口径：队伍已在等级上限 Lv. ${cap}，满级口径与当前口径同值，不再重复模拟。`,
      `稳过口径：把全队拉到同一等级、用同一批种子局重跑，找到一把过率 ≥ ${Math.round(SAFE_RATE * 100)}% 的最低等级 —— ${safeNote}。`,
      `遭遇口径：每局的遭遇组合按权重均摊（不是随机重掷），战斗判定才用随机数；同一章节的两次计算结果一致，不同队伍的差值只来自队伍本身。`,
      `怎么读：两个数差距大 = 卡的是练级而不是配队；差距小或相同 = 现有等级已经能打通这一章。`,
    ].join('\n') : `口径：等级上限 Lv. ${cap}（下一个未通道馆的王牌等级）`;
    const byIdx = new Map(((sim && sim.perBattle) || []).map(r => [r.index, r]));
    // 模板来源的行只看冻结的 state.team 会骗人：玩家在队伍屏加了一只、放走了一只，数字仍属于上次
    // 模拟，但精灵列表必须跟着存档走。所以每帧按 uid 重读那支模板，评分徽标从上次结果里按 uid 贴回来。
    const tplLive = sim && sim.source && sim.source.kind === 'template' ? templateCandidates(save, sim.source.slot) : null;
    if (tplLive && state.team) {
      const badge = new Map(state.team.map(t => [t.mon.uid, t]));
      tplLive.cands.forEach(c => {
        const hit = badge.get(c.mon.uid);
        if (hit) { c.avgDmg = hit.avgDmg; c.avgRounds = hit.avgRounds; }
      });
    }
    const tplSig = tplLive ? tplLive.cands.map(c => c.mon.uid + ':' + c.mon.level).join(',') : null;
    const tplDrift = !!tplLive && Array.isArray(sim.source.uids)
      && sim.source.uids.join(',') !== tplLive.cands.map(c => c.mon.uid).join(',');
    const wipeNote = sim && Object.keys(sim.wipeAt || {}).length
      ? ' · 最常翻车：' + Object.entries(sim.wipeAt).sort((a, b) => b[1] - a[1]).slice(0, 2)
        .map(([i, n]) => '#' + (+i + 1) + (byIdx.has(+i) ? ' ' + zhZoneName(byIdx.get(+i).name) : '') + '×' + n).join('，')
      : '';
    const html = `
      <div class="pcopt-title"><span>章节优化器 <small>v${VERSION}</small></span>
        <span class="pcopt-mut">${state.events ? '章节 ' + state.events.index + '（' + capText(state.events.region) + ' · 第' + chapterLocalNo(state.data, state.events.index) + '章）· ' + esc(zhChapterName(state.events.name)) + ' · 等级上限 Lv. ' + cap : ''}</span></div>
      <div class="pcopt-bcols">
        <div class="pcopt-bcol">
          <div class="pcopt-sub">结果<span class="pcopt-help" title="${esc(caliber)}">?</span></div>
      ${sim ? `<div class="pcopt-mut">${sim.source && sim.source.kind === 'template'
        ? `模板 ${sim.source.slot + 1} 模拟${sim.source.dropped && sim.source.dropped.length ? ' · 未上场：' + esc(sim.source.dropped.join('、')) : ''}`
        : '章节模拟'} · 当前${lvTag ? ' Lv. ' + lvTag : ''}：一把过 ${pct(sim.rate)}${sim.attempts ? ' · 期望重开 ≈ ' + sim.attempts.toFixed(1) + ' 次' + (sim.expBattles ? '（约 ' + Math.round(sim.expBattles) + ' 场战斗）' : '') : ' · 本轮 ' + (sim.runs || 0) + ' 局无一通关'} · 平均推进 ${(sim.avgCleared || 0).toFixed(2)}/${sim.battles} 场 · ${(sim.ms / 1000).toFixed(1)}秒模拟 ${sim.source ? (sim.source.size || sim.teamSize || 6) + ' 只模板队伍' : sim.evaluated + ' 支队伍'}${wipeNote}${tplDrift ? ' · 模板已改动：列表是当前队伍，数字来自上次模拟' : ''}</div>
          <div class="pcopt-mut" style="font-size:12px;opacity:.85">${fullSim
            ? `同一队伍练到满级 Lv. ${cap}：一把过 ${pct(fullSim.rate)}（${fullSim.runs || CAP_SIM_RUNS} 局，同一条路线）· ${capNote} · ${safeNote}`
            : `同一队伍练到满级 Lv. ${cap}：与当前口径同值（队伍已在等级上限）${sim.safe != null ? ' · ' + safeNote : ''}`}</div>` : ''}
          ${state.roamer ? `<div class="pcopt-mut">本章游走神兽首领：${esc(displayName(state.roamer.id))} · Lv. ${state.roamer.level} · 捕获 ${(state.roamer.catch * 100).toFixed(1)}%/击倒</div>` : ''}
          <div data-team>${tplLive ? renderTeam(tplLive.cands) : renderTeam()}</div>
          ${sim ? chapterBreakdown(sim) : ''}
          <div class="pcopt-row" style="margin-top:6px">
            <button class="btn small" data-act="run" ${state.busy ? 'disabled' : ''}>${state.busy ? '计算中…' : '模拟'}</button>
            <div id="pcopt-simbar" style="display:none;flex:1 1 160px;align-items:center;gap:6px"><div style="flex:1;height:10px;border-radius:5px;background:var(--line);overflow:hidden"><div style="height:100%;width:0%;background:var(--c);transition:width .15s"></div></div><span class="pcopt-mut" style="font-size:11px;white-space:nowrap"></span></div>
            <button class="btn small ghost" data-act="apply" ${state.team && state.team.length && !state.busy ? '' : 'disabled'}>应用到队伍</button>
          </div>
        </div>
        <div class="pcopt-bcol">
          <div class="pcopt-sub">模板</div>
          <div class="pcopt-row">
            <label class="pcopt-mut">基础队伍 <select data-act="baseset">${[0, 1, 2, 3, 4].map(i => `<option value="${i}"${i === activeSet ? ' selected' : ''}>模板 ${i + 1}</option>`).join('')}</select></label>
            <button class="btn small ghost" data-act="basego" ${state.team && state.team.length && !state.busy ? '' : 'disabled'}>应用基础队伍</button>
            <button class="btn small" data-act="simset" ${state.busy ? 'disabled' : ''}
              title="不搜索、不改队伍：把「基础队伍」下拉框选中的这支队伍直接从章头模拟一次，口径与「模拟」按钮完全相同；局数沿用上一次优化的最终校验，本章不能上场的成员会点名。">${state.busy ? '计算中…' : '模拟选中模板'}</button>
          </div>
          <div class="pcopt-row" style="margin-top:6px">
            <button class="btn small ghost" data-act="segments" ${state.busy ? 'disabled' : ''}>准备分段</button>
            <button class="btn small ghost" data-act="free" ${state.busy ? 'disabled' : ''}>清空模板</button>
          </div>
          ${segmentRows(activeSet)}
        </div>
      </div>
      ${state.waiting ? `<div class="pcopt-mut">${esc(state.waiting)}</div>` : ''}
      ${errLine()}`;
    const sig = JSON.stringify([state.busy, activeSet,
      state.team && state.team.map(t => t.mon.uid + ':' + t.hpCur).join(','),
      // the template rows are re-read from the save, so the live lineup belongs in the signature
      tplSig,
      sim && [sim.rate, sim.avgCleared, sim.evaluated, sim.ms, sim.full && sim.full.rate,
        // the safe line and which lineup the numbers describe
        sim.safe, sim.source && [sim.source.kind, sim.source.slot, sim.source.size, (sim.source.dropped || []).join('、')].join(':')], state.errors, state.waiting, state.events?.index, cap,
      state.roamer && state.roamer.id,
      state.segments && state.segments.list.map(s => s.slot + ':' + s.team.join('/')).join(','), state.segments && state.segments.total]);
    mountBlock(host, 'chapter', sig, html, el => {
      el.querySelector('[data-act="run"]').onclick = () => runOptimizer();
      el.querySelector('[data-act="apply"]').onclick = () => applyTeamFromPanel();
      el.querySelector('[data-act="segments"]').onclick = () => prepareSegments();
      el.querySelector('[data-act="free"]').onclick = () => freeTemplates();
      el.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => switchTemplate(+b.dataset.seg));
      const go = el.querySelector('[data-act="basego"]');
      if (go) go.onclick = async () => {
        const slot = +(el.querySelector('[data-act="baseset"]')?.value ?? 0);
        await switchTemplate(slot);
        await sleep(400);
        await applyTeamFromPanel(state.team);
      };
      // simulate the lineup in the 基础队伍 select, right there, without a search
      const test = el.querySelector('[data-act="simset"]');
      if (test) test.onclick = () => runTemplateTest(+(el.querySelector('[data-act="baseset"]')?.value ?? activeSet));
    }, { before: '.pc-sticky' });
  }

  /** The Team/PC header: a real "empty templates" button next to the game's team sets. */
  function mountFreeAll() {
    const sets = document.querySelector('#team-sets');
    const save = readSave();
    if (!sets || !save?.teamSets) return;
    // Delete: empties the selected template; disabled when it is empty or busy
    let del = document.querySelector('[data-pcopt="free-one"]');
    if (!del) {
      del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn small ghost';
      del.dataset.pcopt = 'free-one';
      del.style.cssText = 'margin:6px 4px';
      del.onclick = e => { e.preventDefault(); deleteActiveTemplate(); };
      sets.insertAdjacentElement('afterend', del);
    }
    const on = save.teamSets.on;
    const filled = on != null && (save.teamSets.list?.[on] || []).filter(Boolean).length > 0;
    const label = on != null ? `删除 T${on + 1}` : '删除';
    if (del.textContent !== label) del.textContent = label;
    const title = filled ? `将模板 ${on + 1} 的宝可梦送回电脑` : '请先选择一个已填写的模板';
    if (del.title !== title) del.title = title;
    const off = !filled || !!state.busy;
    if (del.disabled !== off) del.disabled = off;
    if (document.querySelector('[data-pcopt="free-all"]')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn small ghost';
    btn.dataset.pcopt = 'free-all';
    btn.textContent = '清空模板';
    btn.title = '将所有队伍模板中的宝可梦送回电脑';
    btn.style.cssText = 'margin:6px 4px';
    btn.onclick = e => { e.preventDefault(); freeTemplates(); };
    sets.insertAdjacentElement('afterend', btn);
  }

  /** The legendary team picker: boss info, odds, the team it computed.
   *  Mounted below the community list, never in the game's header. */
  function mountLegendBox(ctx) {
    state.legBoss = ctx.zone.id;
    state.legTier = ctx.tier;
    state.legRegion = ctx.zone.region;
    const key = 'legend:' + ctx.zone.id + ':' + ctx.tier;
    const team = state.legTeamKey === ctx.zone.id + ':' + ctx.tier ? state.legTeam : null;
    const html = `
      <div class="rp-side"><h4>优化器${state.busy ? '<span class="rt-n">计算中…</span>' : ''}</h4>
        <div data-team>${renderLegendTeam(team)}</div>
        ${lowLevelNote(team)}
        <div class="pcopt-mut">${legendInfo()}</div>
        <div class="pcopt-mut">${legendOddsLine()}</div>
        <div class="pcopt-row" style="margin-top:4px">
          <select data-act="tpl" ${state.busy ? 'disabled' : ''} title="将选择器当前队伍复制到队伍模板">
            <option value="">应用到模板…</option>${templateOptions()}
          </select>
          ${state.tplMsg ? `<span class="${/^错误/.test(state.tplMsg) ? 'pcopt-err' : 'pcopt-mut'}">${esc(state.tplMsg)}</span>` : ''}
        </div>
        ${errLine()}
      </div>`;
    const sig = JSON.stringify([key, state.busy,
      team && team.map(t => t.mon.uid).join(','),
      [...teamUidsNow('zone:' + ctx.zone.id)].join(','),
      state.legOdds && state.legOdds.key === ctx.zone.id + ':' + ctx.tier && [state.legOdds.winChance, state.legOdds.rounds, state.legOdds.pCatch, state.legOdds.attempts],
      state.scores?.key === key ? state.scores.at : null, state.tplMsg,
      (readSave()?.teamSets?.list || []).map(x => (x || []).join('.')).join('|'), state.errors]);
    mountBlock(pickerHost(6), 'legend', sig, html, el => {
      bindCards(el);
      const tpl = el.querySelector('[data-act="tpl"]');
      if (tpl) tpl.onchange = () => {
        const slot = tpl.value === '' ? null : +tpl.value;
        tpl.value = '';
        if (slot != null) applyTeamToTemplate(slot, pickerTeamUids('zone:' + ctx.zone.id)).catch(e => logError('template', e));
      };
    }, { after: '.rp-side' });
  }

  /** The game hides its Optimize button on elite picks: put a look-alike back in the header,
   *  running the game's own Optimize. Rides the existing refresh: the game wipes the header on every change. */
  function mountEliteOptButton(ctx, head = pickHead()) {
    if (!head) return;
    const sum = head.querySelector('.map-sum');
    if (!sum) return;
    const mine = head.querySelector('[data-pcopt="elite-opt"]');
    // the game's own button always wins; outside elite there is nothing to replace
    if (head.querySelector('#evt-opt') || !(ctx?.tier > 0)) { mine?.remove(); return; }
    if (mine) return;
    const lang = document.documentElement.lang;
    const map = window.I18N?.[lang] || window.I18n?.[lang] || {};
    const btn = document.createElement('button');
    btn.className = 'btn small gold';
    btn.dataset.pcopt = 'elite-opt';
    btn.textContent = '优化';
    btn.onclick = async () => {
      if (state.busy) return;
      btn.disabled = true;
      log('info', 'elite ui: optimize clicked', { boss: ctx.zone.id, tier: ctx.tier });
      try {
        await ensureData();
        // the picker can close or switch while the bundle loads: apply only to the ctx we were opened for
        const live = pickerContext();
        if (!live || live.zone.id !== ctx.zone.id || live.tier !== ctx.tier) {
          log('info', 'elite ui: picker changed, skip', { boss: live?.zone.id ?? null, tier: live?.tier ?? null });
          return;
        }
        const save = readSave();
        if (!save) return;
        const team = gameLegendTeam(ctx, save);
        if (!team.length) { log('warn', 'elite ui: no team picked', { boss: ctx.zone.id, tier: ctx.tier }); return; }
        const uids = team.map(c => String(c.mon.uid));
        const current = (save.eventTeams?.['zone:' + ctx.zone.id] || []).map(String);
        if (uids.join(',') === current.join(',')) {
          log('info', 'elite ui: already the strongest team', { boss: ctx.zone.id, tier: ctx.tier });
          return;
        }
        await applyTeamFromPanel(team, true);
      } finally {
        btn.disabled = false;
      }
    };
    const x = sum.querySelector('.evt-x');
    if (x) sum.insertBefore(btn, x); else sum.appendChild(btn);
  }

  const CANDY_CLICK_MS = 2500;

  /**
   * the candy row's goal switch. The bag, the cap and the set of legal plans do not change,
   * only which of them the planner ranks first: 'waste' never wastes XP, 'clicks' presses the game's candy
   * button as few times as it can. The plan on screen was built for the other goal, so it is dropped, and
   * when one was already showing it is planned again straight away. Refused mid-run: the row is busy then.
   */
  function setCandyMode(mode, uid) {
    if (!CANDY_MODES.includes(mode) || state.busy) return;
    if (state.candyMode === mode) return;
    const replan = !!(state.candy && String(state.candy.uid) === String(uid) && state.candy.plan);
    state.candyMode = mode;
    store.set('candyMode', mode);
    state.candy = null;
    log('info', 'candy: goal', { mode, replan });
    refreshUi();
    if (replan) runCandyPlan(uid).catch(e => logError('candy: goal replan', e));
  }

  /** The mon popup: plan the candies from the bag, then spend them through the
   *  game's own candy buttons. Read-only until the confirm click. */
  function mountCandyOptimizer(root = document.querySelector('.dexcard-modal'), ctx = null) {
    const candies = root?.querySelector('.dc-candies');
    const host = candies?.closest('.dc-sec.dc-xp');
    if (!host) return;
    const save = ctx?.save || readSave();
    const data = ctx?.data || state.data;
    const uid = ctx?.uid !== undefined ? ctx.uid : state.lastMonUid;
    // only a tile click may plan: a popup the game opens by itself (capture, gift,
    // egg) has no uid in its DOM and would otherwise show the last mon's plan
    const click = state.candyClick;
    if (click && String(click.uid) === String(uid) && Date.now() - click.at <= CANDY_CLICK_MS) {
      state.candyClick = null;
      state.candyGate = { uid, root };
    }
    const gate = state.candyGate;
    const running = !!(state.busy && state.candy && String(state.candy.uid) === String(uid));
    const live = running || !!(gate && gate.root === root && String(gate.uid) === String(uid));
    const mon = save && uid != null ? monByUid(save, uid) : null;
    if (state.candy && String(state.candy.uid) !== String(uid)) state.candy = null;
    const mine = live && String(state.candy?.uid) === String(uid) ? state.candy : null;
    const plan = mine?.plan || null, done = mine?.done || null;
    const cap = mon && data ? monEffectiveCap(data, save, mon) : null;
    const capped = !!(mon && cap != null && mon.level >= cap);
    const lang = document.documentElement.lang;
    const map = window.I18N?.[lang] || window.I18n?.[lang] || {};
    const T = s => map[s] || s;
    const why = !live ? '从队伍或电脑中打开这只宝可梦，即可规划它的糖果'
      : !mon ? '打开队伍中一只宝可梦的详情页'
        : capped ? `等级上限 Lv. ${cap}：需要下一个徽章` : '';
    const cappedPlan = !!plan && plan.capped;
    const msg = done ? `<div class="${done.ok ? 'pcopt-mut' : 'pcopt-err'}">${esc(done.text)}</div>` : '';
    // one line of candy sprites (×count) instead of a row per candy; the XP is in the tooltip
    const chips = plan && !cappedPlan ? `<div class="pcopt-chips">${plan.steps.map(st => {
      const name = displayItem(st.id);
      return `<span class="pcopt-chip" title="${esc(name)} · 每个 +${fmt(candyXpFor(data, save, st.id))} XP"><img src="${itemSrc(st.id)}" alt="${esc(name)}"><b>×${st.count}</b></span>`;
    }).join('')}${plan.evolutions.length ? `<span class="pcopt-mut" title="${esc(plan.evolutions.map(e => displayName(e.from) + ' → ' + displayName(e.to) + ' (Lv. ' + e.level + ')').join(', '))}">↗ ${plan.evolutions.length} 次进化</span>` : ''}</div>` : '';
    const summary = !plan ? (live && mon ? 'Lv. ' + mon.level : '')
      : cappedPlan ? `已达最高等级 · 上限 ${plan.cap}`
        : `Lv. ${plan.from.level} → ${plan.to.level} · 上限 ${plan.cap}${plan.wasteXp ? ' · 浪费 ' + fmt(plan.wasteXp) + ' XP' : ''}${plan.clicks ? ' · ' + fmt(plan.clicks) + ' 次投喂' : ''}`;
    // the goal switch: both rank the same legal plans, they only disagree about which one wins
    const mode = candyModeNow();
    const modeSegs = live && mon && !capped ? `<span class="pcopt-modes">`
      + `<button class="pcopt-seg${mode === 'waste' ? ' on' : ''}" data-act="mode" data-mode="waste" title="经验一点不浪费，并优先保住稀有糖与高级糖；代价是可能要吃大量小糖，投喂次数多">省浪费</button>`
      + `<button class="pcopt-seg${mode === 'clicks' ? ' on' : ''}" data-act="mode" data-mode="clicks" title="少按按钮：优先吃单颗效率高的糖（含稀有糖），代价是可能浪费少量经验、花掉稀有糖">省点击</button>`
      + `</span>` : '';
    const buttons = plan && !done
      ? `<button class="btn small gold" data-act="apply" ${state.busy || !plan.reachable || !plan.trace.length ? 'disabled' : ''}>应用</button>
         <button class="btn small ghost" data-act="cancel" ${state.busy ? 'disabled' : ''}>取消</button>`
      : plan
        ? `<button class="btn small ghost" data-act="cancel">关闭</button>`
        : `<button class="btn small" data-act="plan" ${!live || !mon || capped || state.busy ? 'disabled' : ''} title="${esc(why)}">优化糖果</button>`;
    const html = `
      <div class="pcopt-candyrow"><span class="pcopt-title"><span>🍬 糖果</span><small>${esc(summary)}</small>${modeSegs}</span>
        <span class="pcopt-row">${buttons}</span></div>
      ${plan && !plan.reachable && !cappedPlan ? `<div class="pcopt-err">缺少 XP：${fmt(plan.missingXp)}</div>` : ''}
      ${chips}${msg}`;
    const sig = JSON.stringify([uid, mon?.id, mon?.level, mon?.xp, state.busy, live, mode,
      plan && [plan.capped, plan.reachable, plan.from.level, plan.to?.level, plan.to?.xp, plan.wasteXp,
        plan.missingXp, plan.clicks, plan.steps.map(s => s.id + s.count).join(',')],
      done && [done.ok, done.text]]);
    mountBlock(host, 'candy', sig, html, el => {
      const planBtn = el.querySelector('[data-act="plan"]');
      if (planBtn) planBtn.onclick = () => {
        planBtn.disabled = true;
        runCandyPlan(uid).catch(e => logError('candy: plan', e));
      };
      el.querySelectorAll('[data-act="mode"]').forEach(seg => {
        seg.onclick = () => setCandyMode(seg.dataset.mode, uid);
      });
      const cancelBtn = el.querySelector('[data-act="cancel"]');
      if (cancelBtn) cancelBtn.onclick = () => { state.candy = null; refreshUi(); };
      const applyBtn = el.querySelector('[data-act="apply"]');
      if (applyBtn) applyBtn.onclick = () => {
        const current = String(state.candy?.uid) === String(uid) ? state.candy.plan : null;
        if (!current) return;
        applyBtn.disabled = true;
        applyCandyPlan(current, uid).catch(e => logError('candy: apply', e));
      };
    }, { before: '.dc-candies' });
  }

  /** The raid picker's result block: my two picks as cards, the boss line and the last clear's DPS. */
  function mountRaidBox(rc) {
    const boss = state.raidBoss;
    const key = 'raid:' + rc.id;
    const saved = state.evtOdds?.key === key ? state.evtOdds.text : '';
    const picks = state.raidTeam?.key === key ? state.raidTeam.team : null;
    const html = `
      <div class="rp-side"><h4>优化器${state.raidBusy ? '<span class="rt-n">计算中…</span>' : ''}</h4>
        ${picks && picks.length ? pickCards(picks, null, key) : ''}
        ${lowLevelNote(picks)}
        <div class="pcopt-mut">${esc(displayName(rc.id))} · ${boss ? boss.maxHp.toLocaleString('en-US') + ' HP' : ''} · ${esc(zhTypes(state.data.species[rc.id]?.types))}</div>
        <div class="pcopt-mut">${esc(saved) || '点击“最快通关”以填满队伍和队友'}</div>
        ${errLine()}
      </div>`;
    const sig = JSON.stringify([key, state.raidBusy, saved, picks && picks.map(t => t.mon.uid).join(','), [...teamUidsNow(null)].join(','), state.scores?.key === key ? state.scores.at : null, state.errors]);
    mountBlock(pickerHost(state.data?.cfg?.RAID?.MINE ?? 2), 'raid', sig, html, bindCards, { after: '.rp-side' });
  }

  /** The header button's action: my best picks plus the best allies, progress shown in the result block. */
  async function runRaidClear(rc) {
    if (state.raidBusy) return;
    state.raidBusy = true;
    const key = 'raid:' + rc.id;
    state.evtOdds = { key, text: '计算中…' };
    refreshUi();
    log('info', 'raid ui: fastest clear clicked', { boss: displayName(rc.id) });
    try {
      await fastestClear(rc);
    } catch (e) {
      logError('raid: fastest clear', e);
      state.evtOdds = { key, text: '错误：' + e.message };
    }
    state.raidBusy = false;
    refreshUi();
  }

  /** Put my button in the picker's header, right after the game's own Optimize (or the elite look-alike);
   *  the game rebuilds the header on every change, the refresh puts it back. Idempotent. */
  function mountHeaderButton(key, label, title, run, busy = false, head = pickHead()) {
    const sum = head?.querySelector('.map-sum');
    if (!sum) return null;
    let btn = sum.querySelector(`[data-pcopt="hdr-${key}"]`);
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'btn small';
      btn.dataset.pcopt = 'hdr-' + key;
      btn.onclick = e => { e.preventDefault(); run(); };
      const anchor = sum.querySelector('#evt-opt, [data-pcopt="elite-opt"]');
      if (anchor) anchor.insertAdjacentElement('afterend', btn);
      else sum.insertBefore(btn, sum.querySelector('.evt-x'));
    }
    if (btn.textContent !== label) btn.textContent = label;
    if (btn.title !== title) btn.title = title;
    if (btn.disabled !== !!busy) btn.disabled = !!busy;
    return btn;
  }

  /** The game's own greedy set for the open legend picker (the "Recommandés" team), memoized per save. */
  let legendGameSetCache = { key: '', set: new Set() };
  function legendGameSet(ctx) {
    const key = ctx.zone.id + '|' + ctx.tier + '|' + (lastRaw || '');
    if (legendGameSetCache.key === key) return legendGameSetCache.set;
    let set = new Set();
    try {
      const cands = legendCandidates(ctx.zone, ctx.tier);
      set = new Set(pickLegendTeam(cands, ctx.zone, ctx.tier, state.engine, state.data, 6).map(c => c.mon.uid));
    } catch (e) { logError('recommended: game set', e); }
    legendGameSetCache = { key, set };
    return set;
  }

  /** Mark my picks in the game's PC grid: blue, gold when the game would pick them too.
   *  The game's own green/eff-up classes are never touched. */
  function markRecommended() {
    const grid = document.querySelector('#evt-pc');
    if (!grid) return;
    const legend = raidContext() ? null : pickerContext();
    const ug = legend ? null : undergroundContext();
    let team = legend ? state.legTeam : (ug ? state.ugTeam : null);
    if (legend && state.legTeamKey !== legend.zone.id + ':' + legend.tier) team = null;
    if (ug && state.ugTeamKey !== ug.theme.key) team = null;
    if (!team || !team.length) { grid.querySelectorAll('.pcopt-rec').forEach(e => e.remove()); return; }
    const uids = new Set(team.map(c => c.mon.uid));
    const gameSet = legend && state.engine ? legendGameSet(legend) : new Set();
    for (const cell of grid.querySelectorAll('.pc-cell[data-uid]')) {
      const uid = cell.dataset.uid;
      const want = uids.has(uid);
      let tag = cell.querySelector('.pcopt-rec');
      if (!want) { if (tag) tag.remove(); continue; }
      // in a boss picker "both" = the game's greedy picks it too; in edge pickers the cell already has eff-up
      const both = legend ? gameSet.has(uid) : cell.classList.contains('eff-up');
      if (!tag) {
        tag = document.createElement('span');
        tag.className = 'pcopt-rec';
        tag.dataset.uid = uid;
        tag.textContent = '▲';
        cell.style.position = 'relative';
        cell.appendChild(tag);
      }
      tag.classList.toggle('both', both);
      tag.title = both ? '我的选择 · 游戏也推荐' : '我的优化器选择';
    }
  }

  /* ---- the optimizer's score per mon: a chip on the game's PC cells and a "Score" sort ---- */
  /** Remember one picker's scores (rows: {uid, id, level, shiny, raw}); the best mon is 100. */
  function setScores(key, rows) {
    const best = rows.reduce((m, r) => Math.max(m, r.raw), 0);
    const map = new Map();
    for (const r of rows) {
      const score = best > 0 ? Math.max(0, Math.round(100 * r.raw / best)) : 0;
      const prev = map.get(r.uid);
      if (!prev || r.raw > prev.raw) map.set(r.uid, { ...r, score });
    }
    state.scores = { key, map, at: Date.now() };
    state.scoreSort = false;
  }

  /** The id of the open picker's scores: a different boss, zone or theme never reuses another's chips. */
  function currentPickerKey() {
    const rc = raidContext();
    if (rc) return 'raid:' + rc.id;
    const ctx = pickerContext();
    if (ctx) return 'legend:' + ctx.zone.id + ':' + ctx.tier;
    const ug = undergroundContext();
    return ug ? 'under:' + ug.theme.key : null;
  }

  /** Chips on the game's own PC cells, the Score sort chip in its filter bar, and the sorted grid. */
  function markScores() {
    const grid = document.querySelector('#evt-pc');
    const key = currentPickerKey();
    const sc = key && state.scores?.key === key ? state.scores : null;
    if (!grid) { mountScoreSort(null, null); return; }
    for (const cell of grid.querySelectorAll('.pc-cell[data-uid]')) {
      const r = sc?.map.get(cell.dataset.uid);
      let chip = cell.querySelector('.pcopt-score');
      if (!r) { if (chip) chip.remove(); continue; }
      if (!chip) {
        chip = document.createElement('span');
        chip.className = 'pcopt-score';
        cell.style.position = 'relative';
        cell.appendChild(chip);
      }
      const text = String(r.score);
      if (chip.textContent !== text) { chip.textContent = text; chip.style.setProperty('--s', r.score); chip.title = '优化器评分（最佳 = 100）'; }
    }
    mountScoreSort(sc, grid);
  }

  function mountScoreSort(sc, grid) {
    const filters = document.querySelector('#evt-pick .pc-filters');
    let btn = filters ? filters.querySelector('#pcopt-sort') : null;
    if (!sc || !filters) {
      if (btn) btn.remove();
      renderScoreGrid(null, grid);
      if (!sc) state.scoreSort = false;
      return;
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'pcopt-sort';
      btn.className = 'chip btn small ghost';
      btn.textContent = '评分 ↓';
      btn.title = '按优化器评分排序电脑';
      btn.onclick = e => { e.preventDefault(); state.scoreSort = !state.scoreSort; refreshUi(); };
      const after = filters.querySelector('#evt-shiny');
      if (after) after.insertAdjacentElement('afterend', btn); else filters.appendChild(btn);
    }
    btn.classList.toggle('on', !!state.scoreSort);
    renderScoreGrid(state.scoreSort ? sc : null, grid);
  }

  /** The score-sorted PC: one cell per species (the game adds your highest-level copy of a species),
   *  best score first, in a sibling grid while the game's virtual grid is hidden. A click adds that
   *  exact copy (see addMonByUid). */
  /** One line above the picker's grid: why a click was refused. The game's own cells answer the same
   *  way (lockToast @2848500 -> X()), and it lives inside the modal, so it dies with the picker. */
  function showPickHint(text) {
    const pc = document.querySelector('#evt-pc');
    if (!pc) return;
    const el = document.getElementById('pcopt-hint');
    if (!text) { if (el) el.remove(); return; }
    if (!el) {
      const hint = document.createElement('div');
      hint.id = 'pcopt-hint';
      pc.insertAdjacentElement('beforebegin', hint);
    }
    document.getElementById('pcopt-hint').textContent = text;
  }

  /** The locked underground rows for the overlay grid: gated on the live picker, one per species, and
   *  never a species the scored rows already show (that copy is addable, so a second cell is noise).
   *  The ctx/save/at arguments are the selftest seam; the grid calls it with none and reads the live state. */
  function lockedScoreRows(sc, rows, inTeam, ctx = undergroundContext(), save = readSave(), at = Date.now()) {
    if (!ctx?.theme || 'under:' + ctx.theme.key !== sc.key || !save) return [];
    const shown = new Set(rows.map(r => r.id));
    return undergroundLockedRows(save, state.data, ctx.bay, at)
      .filter(x => !shown.has(x.species.id) && !inTeam.has(String(x.mon.uid)))
      .slice(0, 60);
  }

  function renderScoreGrid(sc, grid) {
    let ov = document.getElementById('pcopt-pc');
    if (!sc) {
      if (ov) { ov.remove(); if (grid) grid.style.display = ''; window.dispatchEvent(new Event('resize')); }
      showPickHint(null);
      return;
    }
    const inTeam = new Set($$('#evt-team .slot').map(el => el.dataset.uid).filter(Boolean));
    const perSpecies = new Map();
    for (const r of sc.map.values()) {
      if (inTeam.has(r.uid)) continue;
      const cur = perSpecies.get(r.id);
      if (!cur || r.raw > cur.raw) perSpecies.set(r.id, r);
    }
    const rows = [...perSpecies.values()].sort((a, b) => b.raw - a.raw).slice(0, 150);
    // the game greys the unsendable mons out and pushes them to the end of its list; the overlay would
    // otherwise drop them, which reads as "they do not exist" instead of "they cannot join"
    const locked = sc.key.startsWith('under:') ? lockedScoreRows(sc, rows, inTeam) : [];
    const sig = sc.key + '|' + sc.at + '|' + rows.map(r => r.uid).join(',')
      + '|' + locked.map(x => x.mon.uid + '~' + x.lock.tag).join(',');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pcopt-pc';
      ov.className = grid.className;
      ov.onclick = e => {
        const lock = e.target.closest('[data-pcopt-lock]');
        if (lock) { showPickHint(lock.dataset.pcoptLock); return; }
        const cellEl = e.target.closest('[data-pcopt-add]');
        if (cellEl) addMonByUid(cellEl.dataset.pcoptAdd).catch(err => logError('add by uid', err));
      };
      grid.insertAdjacentElement('afterend', ov);
    }
    grid.style.display = 'none';
    if (ov.dataset.sig === sig) return;
    ov.dataset.sig = sig;
    const cells = (rows.length ? rows.map(r => `<div class="pc-cell" data-pcopt-add="${esc(String(r.uid))}" style="position:relative" title="${esc(displayName(r.id))} ${copyLabel(r)}：评分 ${r.score}">${sprOf(r.id, 64)}<span class="lvl">${r.shiny ? '✨' : ''}${r.rank > 0 ? 'R' + r.rank + ' ' : ''}${r.level}</span><span class="pcopt-score" style="--s:${r.score}">${r.score}</span></div>`).join('') : '')
      + locked.map(x => `<div class="pc-cell evt-lock" data-pcopt-lock="${esc(x.lock.why)}" style="position:relative" title="${esc(displayName(x.species.id))} ${copyLabel(x.mon)}：${esc(x.lock.why)}">${sprOf(x.species.id, 64)}<span class="lvl">${x.mon.shiny ? '✨' : ''}${x.mon.rank > 0 ? 'R' + x.mon.rank + ' ' : ''}${x.mon.level ?? ''}</span><span class="pcopt-lock-tag">${esc(x.lock.tag)}</span></div>`).join('');
    ov.innerHTML = cells || '<p class="pg-empty">暂无评分</p>';
  }

  /* ------------------------------------------------------------------ *
   * 9c. Move bans: the game's moves drawer, optimised against one legendary
   *     (the game lets a mon ban learned moves; its auto-pick then skips them)
   * ------------------------------------------------------------------ */

  /** The game's attack pick value against one target (its Hn): ((2L/5+2)·P·A/max(1,D)/50+2)·acc·STAB·eff,
   *  divided by the defence matching the move's category. */
  function gameAttackValue(eng, data, att, defMon, key) {
    const mv = data.moves[key];
    const power = eng.movePower(key, att);
    if (!mv || !(power > 0)) return 0;
    const A = eng.statsOf(att), D = eng.statsOf(defMon);
    if (!A || !D) return 0;
    const phys = mv.cat === 'phys';
    const stab = stabOf(data.species[att.id]?.types, mv.type);
    return ((2 * att.level / 5 + 2) * power * (phys ? A.atk : A.spa) / Math.max(1, phys ? D.def : D.spd) / 50 + 2)
      * (eng.moveAcc(key, att) / 100) * stab * eng.typeEff(mv.type, defMon.types);
  }

  /** Everything the ban search needs for one mon against one boss: the learned moves in the game's
   *  order (attacks and usable status moves), the game's pick value of each attack, the mon's survival. */
  function banContext(proj, learnedKeys, zone, tier, eng, data) {
    const boss = legendBoss(zone, tier, [], eng, data);
    if (!boss) return null;
    const order = [];
    for (const [lv, key] of state.learnAll?.learnAll?.[proj.id] || []) {
      if (lv <= proj.level && learnedKeys.has(key) && !order.includes(key)) order.push(key);
    }
    const attacks = order.filter(k => eng.movePower(k) > 0);
    const statuses = order.filter(k => {
      const mv = data.moves[k];
      return mv && !(eng.movePower(k) > 0) && statusOfMv(k) && canStatus(boss.mon, statusOfMv(k))
        && effRaw(mv.type, boss.types) !== 0;
    });
    const atkValue = {};
    for (const k of attacks) atkValue[k] = gameAttackValue(eng, data, proj, boss.mon, k);
    const alive = Math.min(400, eng.maxHp(proj) / Math.max(1, boss.damageTo(proj)));
    return { proj, boss, tier, eng, data, attacks, statuses, atkValue, alive };
  }

  /** One ban set's expected value in the fight: the game's pick (best attack, last usable status move
   *  that is not banned), the attack turns the 30% status move costs, and the poison/burn/para credit. */
  function banEval(ctx, banned) {
    const { eng, data, proj, boss, tier } = ctx, cfg = data.cfg;
    let atkKey = null, best = -1;
    for (const k of ctx.attacks) if (!banned.has(k) && ctx.atkValue[k] > best) { best = ctx.atkValue[k]; atkKey = k; }
    let smKey = null;
    for (const k of ctx.statuses) if (!banned.has(k)) smKey = k;
    const u = smKey ? (cfg.STATUS_MOVE_CHANCE ?? .3) : 0;
    let dmg = 0, acc = 0;
    if (atkKey) {
      const m = data.moves[atkKey];
      acc = eng.moveAcc(atkKey) / 100;
      dmg = eng.damage(proj, boss.mon, { key: atkKey, type: m.type, cat: m.cat, power: eng.movePower(atkKey), acc: acc * 100 },
        eng.typeEff(m.type, boss.types)) * acc;
    }
    let dot = 0, para = 0;
    if (cfg.BOSS_STATUS && (canStatus(boss.mon, 'poison') || canStatus(boss.mon, 'burn'))) {
      const land = { poison: 0, burn: 0, paralysis: 0 };
      if (smKey) {
        const st = statusOfMv(smKey);
        if (st in land) land[st] += u * Math.min(data.moves[smKey].acc || 70, statusCap(smKey)) / 100;
      }
      const sec = atkKey && data.statusMoves?.[atkKey];
      if (sec && sec[0] in land && canStatus(boss.mon, sec[0])) land[sec[0]] += (1 - u) * acc * Math.min(sec[1], statusCap(atkKey)) / 100;
      for (const k of Object.keys(land)) land[k] = Math.min(1, land[k] * bossResist(tier));
      const expect = (p, turns) => p > 0 ? turns * p / (turns * p + 1) : 0;
      const tick = boss.hp / bossHurt(tier);
      dot = tick * expect(land.poison + land.burn, cfg.BOSS_STATUS.DOT_TURNS ?? 4);
      para = tick * expect(land.paralysis, cfg.STATUS_FX?.PARA_TURNS ?? 3);
    }
    const value = ctx.alive * (dmg * (1 - u) + dot - (dot > 0 ? (cfg.STATUS_PARA_COST ?? 1) * para : 0));
    return { value, atkKey, smKey };
  }

  /** The ban set that makes the game's own pick best against this boss: for every attack, ban the ones
   *  the game would prefer to it; for every status move, ban the usable ones after it (or all of them for
   *  none). Each candidate is checked against the pick rules before it counts. */
  function optimizeBans(ctx, current) {
    const { attacks, statuses, atkValue } = ctx;
    let best = null;
    for (const m of attacks) {
      const banA = attacks.filter(k => k !== m && (atkValue[k] > atkValue[m]
        || (atkValue[k] === atkValue[m] && attacks.indexOf(k) < attacks.indexOf(m))));
      for (const sm of [null, ...statuses]) {
        const banS = sm == null ? statuses.slice() : statuses.filter(k => statuses.indexOf(k) > statuses.indexOf(sm));
        const banned = new Set([...banA, ...banS]);
        const r = banEval(ctx, banned);
        if (r.atkKey !== m || (r.smKey || null) !== sm) continue;
        if (!best || r.value > best.value * (1 + 1e-9) || (Math.abs(r.value - best.value) <= best.value * 1e-9 && banned.size < best.banned.size)) {
          best = { ...r, banned };
        }
      }
    }
    return best && { ...best, before: banEval(ctx, current) };
  }

  /** The drawer's rows: the learned moves (the only ones the game lets you ban) and which are banned now. */
  const drawerRows = aside => [...aside.querySelectorAll('.mvd-row.done')].map(el => ({ key: el.dataset.k, banned: el.classList.contains('ban') }));

  /** Click the drawer rows until the banned set is the wanted one (unban first: the game refuses to ban
   *  the last damaging move). The game re-renders the list after each click, so rows are looked up again. */
  async function setDrawerBans(aside, wanted) {
    for (const phase of ['unban', 'ban']) {
      for (const { key } of drawerRows(aside)) {
        const row = [...aside.querySelectorAll('.mvd-row.done')].find(el => el.dataset.k === key);
        if (!row) continue;
        const isBanned = row.classList.contains('ban'), want = wanted.has(key);
        if (isBanned === want || (phase === 'unban') !== isBanned) continue;
        row.querySelector('.mvd-mv')?.click();
        await sleep(90);
      }
    }
    return drawerRows(aside).filter(r => r.banned).map(r => r.key);
  }

  const mvName = key => displayMove(key);

  async function runBanOptimizer(aside, zoneId) {
    const mvd = state.mvd || (state.mvd = {});
    mvd.busy = true; mvd.msg = '计算中…'; refreshUi();
    try {
      await ensureData();
      const data = state.data, eng = state.engine;
      const save = readSave();
      const mon = save && monByUid(save, state.lastMonUid);
      const zone = state.legends?.zones?.find(z => String(z.id) === String(zoneId));
      if (!mon || !zone || !data.species[mon.id]) throw new Error('请从队伍或电脑的宝可梦打开招式列表，并选择一只神兽');
      const rows = drawerRows(aside);
      const learned = new Set(rows.map(r => r.key).filter(k => data.moves[k]));
      const level = Math.min(mon.level, data.cfg.MAX_LEVEL);
      const proj = { id: mon.id, shiny: mon.shiny, types: data.species[mon.id].types, level,
        ...(mon.rank > 0 ? { rank: mon.rank } : {}), ...(mon.taste ? { taste: mon.taste } : {}),
        ...(typeof mon.statMult === 'number' && mon.statMult !== 1 ? { statMult: mon.statMult } : {}),
        ...(mon.hpMult ? { hpMult: mon.hpMult } : {}) };
      const tier = data.cfg.ELITE ? 5 : 0;
      const ctx = banContext(proj, learned, zone, tier, eng, data);
      if (!ctx || !ctx.attacks.length) throw new Error('没有可优化的攻击招式');
      const current = new Set(rows.filter(r => r.banned).map(r => r.key));
      const best = optimizeBans(ctx, current);
      if (!best) throw new Error('未找到有效的禁用组合');
      mvd.prev = { uid: mon.uid, ban: [...current] };
      const now = await setDrawerBans(aside, best.banned);
      const gain = best.before.value > 0 ? Math.round((best.value / best.before.value - 1) * 100) : null;
      mvd.msg = `${displayName(zone.id)}：${mvName(best.atkKey)}${best.smKey ? ' + ' + mvName(best.smKey) : ''}`
        + ` · 已禁用 ${now.length} 个${gain != null ? ' · ' + (gain >= 0 ? '+' : '') + gain + '% 收益' : ''}`;
      log('info', 'bans: optimised', { mon: displayName(mon.id), boss: displayName(zone.id), attack: best.atkKey, status: best.smKey, banned: now, gain });
    } catch (e) {
      logError('bans: optimise', e);
      mvd.msg = '错误：' + e.message;
    }
    mvd.busy = false;
    refreshUi();
  }

  async function restoreBans(aside) {
    const mvd = state.mvd;
    if (!mvd?.prev) return;
    mvd.busy = true; refreshUi();
    await setDrawerBans(aside, new Set(mvd.prev.ban));
    mvd.msg = '已恢复之前的禁用'; mvd.prev = null; mvd.busy = false;
    refreshUi();
  }

  /** My block in the game's moves drawer of one of your own Pokémon: pick a legendary, optimise the bans. */
  function mountMoveBans() {
    const aside = document.querySelector('.mvd-root aside.mvd.own');
    if (!aside || !state.data || !state.engine || !state.legends?.zones?.length) return;
    const mvd = state.mvd || (state.mvd = {});
    const save = readSave();
    const mon = save && state.lastMonUid != null ? monByUid(save, state.lastMonUid) : null;
    // the drawer carries no uid: trust the last tile clicked only if its learned moves are the drawer's
    const known = new Set((state.learnAll?.learnAll?.[mon?.id] || []).map(([, k]) => k));
    const rows = drawerRows(aside);
    const ok = !!mon && rows.length > 0 && rows.every(r => known.has(r.key));
    const zones = state.legends.zones.filter(z => state.data.species[z.id]);
    if (!mvd.zone || !zones.some(z => String(z.id) === String(mvd.zone))) mvd.zone = String(store.get('mvdZone', null) ?? state.legBoss ?? zones[0]?.id);
    if (!zones.some(z => String(z.id) === String(mvd.zone))) mvd.zone = String(zones[0].id);
    const options = zones.map(z => `<option value="${z.id}"${String(z.id) === String(mvd.zone) ? ' selected' : ''}>${esc(displayName(z.id))}</option>`).join('');
    const html = `
      <div class="pcopt-row">
        <span class="pcopt-mut">⚔ 禁用招式对抗</span>
        <select data-act="zone" ${mvd.busy ? 'disabled' : ''}>${options}</select>
        <button class="btn small" data-act="ban" ${!ok || mvd.busy ? 'disabled' : ''} title="${ok ? '禁用部分招式，让游戏的自动选择对抗该神兽（精英）时最优' : '请从队伍或电脑的宝可梦打开此列表'}">优化禁用</button>
        ${mvd.prev && mvd.prev.uid === mon?.uid ? `<button class="btn small ghost" data-act="undo" ${mvd.busy ? 'disabled' : ''}>撤销</button>` : ''}
      </div>
      ${mvd.msg ? `<div class="${/^错误/.test(mvd.msg) ? 'pcopt-err' : 'pcopt-mut'}">${esc(mvd.msg)}</div>` : ''}`;
    const sig = JSON.stringify([mvd.zone, ok, mvd.busy, mvd.msg, !!mvd.prev, zones.length, mon?.uid]);
    mountBlock(aside, 'mvd', sig, html, el => {
      el.querySelector('[data-act="zone"]').onchange = e => { mvd.zone = e.target.value; store.set('mvdZone', mvd.zone); mvd.msg = ''; refreshUi(); };
      el.querySelector('[data-act="ban"]').onclick = () => runBanOptimizer(aside, mvd.zone);
      const undo = el.querySelector('[data-act="undo"]');
      if (undo) undo.onclick = () => restoreBans(aside);
    }, { before: '.mvd-road' });
  }

  /** The picker's current team as ordered uids: the slots on screen, else the save's event team. */
  function pickerTeamUids(eventKey) {
    const dom = $$('#evt-team .slot').map(el => el.dataset.uid).filter(Boolean);
    if (dom.length) return dom;
    return (readSave()?.eventTeams?.[eventKey] || []).map(String);
  }

  /** Copy a team into one of the game's team templates: open the Team/PC screen (behind the picker),
   *  select the template, drag the team in, then go back to the screen the player was on. */
  async function applyTeamToTemplate(slot, uids) {
    if (state.busy || !uids.length) return;
    state.busy = true; state.errors = []; state.tplMsg = '计算中…'; refreshUi();
    const prev = document.querySelector('[id^="screen-"].active')?.id?.replace('screen-', '') || null;
    try {
      if (!await gotoTeamScreen()) throw new Error('无法进入队伍界面');
      state.selfClick = true;
      try { document.querySelector(`#team-sets button[data-set="${slot}"]`)?.click(); }
      finally { state.selfClick = false; }
      await sleep(500);
      const res = await applyTeam(uids.map(uid => ({ mon: { uid } })));
      if (!res.ok) throw new Error(res.error || '应用失败');
      const left = (readSave()?.teamSets?.list?.[slot] || []).filter(Boolean);
      state.tplMsg = `模板 ${slot + 1}：${left.length} 只宝可梦` + (left.length === uids.length ? '' : `（需要 ${uids.length} 只）`);
      log('info', 'template: applied', { slot, wanted: uids.length, now: left.length });
    } catch (e) {
      logError('template: apply', e);
      state.tplMsg = '错误：' + e.message;
    }
    if (prev && prev !== 'team') document.querySelector(`.side-nav [data-screen="${prev}"], #side [data-screen="${prev}"]`)?.click();
    state.busy = false;
    refreshUi();
  }

  /** Remove the floating panel and the old quick-optimize rows a previous version left behind. */
  function cleanupLegacy() {
    document.getElementById('pcopt-panel')?.remove();
    document.getElementById('pcopt-team-ui')?.remove();
    const oldRow = document.getElementById('pcopt-evt');
    if (oldRow && !oldRow.closest('[data-pcopt]')) oldRow.remove();
    document.querySelectorAll('#evt-pick-head .pcopt-row:not(.pcopt-block):not([data-pcopt])').forEach(el => {
      if (!el.closest('[data-pcopt]')) el.remove();
    });
  }

  /** The map screen lists the legend zones below the Arènes; put them at the top.
   *  Moving nodes keeps the game's click handlers. Idempotent: the observer sees our own moves. */
  function reorderLegendChapters(list = document.querySelector('#screen-map .mp-list')) {
    if (!list) return;
    const zones = [...list.querySelectorAll(':scope > [data-ch^="Z"], :scope > .mp-row.lz-lock')];
    let bar = list.querySelector(':scope > .pcopt-qnav');
    if (!zones.length) { bar?.remove(); return; }
    const heading = [...list.querySelectorAll(':scope > h4')].find(h => /l[ée]gend|神兽|传说/i.test(h.textContent))
      || Object.assign(document.createElement('h4'), { textContent: '神兽' });
    if (!bar) bar = quickNavBar(list);
    // a region without a league has nothing to jump to
    bar.querySelector('[data-qnav="league"]').disabled = !list.querySelector(':scope > .mp-row[data-ch="L"]');
    if (list.firstElementChild === bar && bar.nextElementSibling === heading
      && zones.every((z, i) => list.children[i + 2] === z)) return;
    list.insertBefore(bar, list.firstElementChild);
    bar.after(heading);
    let after = heading;
    for (const z of zones) { after.after(z); after = z; }
  }

  /* ------------------------------------------------------------------ *
   * Day Care: the exact time to the next egg on the Ditto's tile
   * ------------------------------------------------------------------ */
  const DITTO_ID = 132;

  /** Ms until the Day Care lays its next egg (the game's own counter: egg progress + the time since its last tick
   *  against the goal it stored); null when nothing is laying (no Ditto, no goal yet). */
  function layingLeft(pen, now = Date.now()) {
    if (!pen || !Array.isArray(pen.mons) || !pen.mons.some(m => m?.mon?.id === DITTO_ID)
      || !pen.mons.some(m => m?.mon && m.mon.id !== DITTO_ID)) return null;   // eggGoal outlives the last partner
    const goal = +pen.eggGoal;
    if (!(goal > 0)) return null;
    const since = Math.max(0, now - (+pen.tick || now));
    return Math.max(0, goal - (+pen.egg || 0) - since);
  }
  /** XhYY, rounded up to the minute like the game's own timers. */
  const hmDuration = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return Math.floor(m / 60) + '时' + String(m % 60).padStart(2, '0') + '分'; };

  /** The Ditto tile's egg row. The game renders the level row above it (`.pen-xp`) and marks the
   *  family-XP row with its own `.xp-tag`, so the laying row is the plain one with neither. My own
   *  tag reuses `.xp-tag`, so it must never count as the family marker: that would flip the row in
   *  and out of the match on every refresh (a 30 Hz add / remove flicker). */
  function daycareEggRow(tile) {
    return [...(tile ? tile.querySelectorAll('.pen-row') : [])]
      .find(r => !r.matches('.myrte, .off, .warn, .pen-xp') && !r.querySelector('.xp-tag:not(.pcopt-lay)')) || null;
  }

  /** The laying countdown in the Ditto's egg row, left of its percentage: the game keeps that time
   *  only in the row's title, so show it the way the family row shows its "+经验值" tag. */
  function mountDaycare() {
    const scr = document.querySelector('#screen-pension');
    if (!scr) return;
    const pen = readSave()?.pension;
    const dit = pen?.mons?.find(m => m?.mon?.id === DITTO_ID);
    const tile = dit ? scr.querySelector(`.pen-res[data-uid="${String(dit.mon.uid).replace(/"/g, '\\"')}"]`) : null;
    const row = daycareEggRow(tile);
    const n = row ? row.querySelector('.n') : null;
    scr.querySelectorAll('.pcopt-lay').forEach(el => { if (el.parentElement !== row) el.remove(); });
    if (!n) return;
    // a full incubator pauses the laying: the game says so itself
    const cap = /^\s*(\d+)\s*\/\s*(\d+)/.exec(scr.querySelector('#pen-egg-n')?.textContent || '');
    const left = cap && +cap[1] >= +cap[2] ? null : layingLeft(pen);
    let el = row.querySelector('.pcopt-lay');
    if (left == null) { el?.remove(); return; }
    const text = left <= 0 ? '即将' : hmDuration(left);
    if (!el) {
      el = document.createElement('b');
      el.className = 'xp-tag pcopt-lay';
      el.style.color = 'var(--yellow)';   // the egg gauge is yellow; the family tag is green
      row.insertBefore(el, n);
    }
    if (el.textContent !== text) el.textContent = text;
  }

  /* ------------------------------------------------------------------ *
   * Adventure arena while a farm loop is on: the buff berry warning and the time to max level
   * ------------------------------------------------------------------ */
  // BUFF_BERRIES decides which family a berry feeds and how long one lasts; this table only covers a
  // bundle whose config could not be read. Same berry = +BUFF_MIN, up to BUFF_STACK hours stacked.
  const BUFF_BERRY = { 'lansat-berry': 'money', 'pinap-berry': 'xp' };
  const berryFamily = k => state.data?.cfg?.BUFF_BERRIES?.[k]?.family ?? BUFF_BERRY[k] ?? null;
  const berryStack = () => state.data?.cfg?.BUFF_STACK ?? 8;
  const berryMinMs = () => (state.data?.cfg?.BUFF_MIN ?? 60) * 60000;

  /** What the active farm picks want eaten: one row per berry whose buff is not running.
   *  `eat` = berries the game accepts before the stack is full (capped by the bag). */
  function berryPlan(save, picks, now = Date.now()) {
    const minMs = berryMinMs(), stack = berryStack();
    const keys = [...new Set((picks || []).flatMap(p => p.berries || []))];
    return keys.map(k => [k, berryFamily(k)]).filter(([, family]) => family).map(([k, family]) => {
      const buff = save?.buffs?.[family];
      const left = buff && buff.key === k ? Math.max(0, buff.until - now) : 0;
      const stock = +save?.items?.[k] || 0;
      const room = left > (stack - 1) * minMs ? 0 : Math.floor(((stack - 1) * minMs - left) / minMs) + 1;
      return { key: k, family, name: zhBerry(k), gain: berryGain(state.data, k), left, stock, eat: Math.min(room, stock), active: left > 0 };
    }).filter(r => !r.active);
  }

  /** Eat one berry kind up to the stack limit by clicking the game's own Consumables cell. */
  async function topUpBerry(key) {
    if (state.berryBusy) return;
    state.berryBusy = true; refreshUi();
    try {
      const n = (berryPlan(readSave(), FARM_SECTIONS.flatMap(s => s.picks).filter(p => p.berries?.includes(key)))
        .find(r => r.key === key) || {}).eat || 0;
      log('info', 'berry: top up', { key, n });
      for (let i = 0; i < n; i++) {
        const cell = document.querySelector(`#bag-panel .bag-cell[data-k="${key}"]`);
        if (!cell) { log('warn', 'berry: no Consumables cell', { key }); break; }
        cell.click();
        await sleep(200);
      }
    } finally { state.berryBusy = false; refreshUi(); }
  }

  /** The warning bar under the template switch. */
  function mountBerryWarn(adv, save, picks) {
    let el = adv?.querySelector('[data-pcopt="berry-warn"]');
    const rows = adv && picks.length ? berryPlan(save, picks) : [];
    if (!rows.length) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.dataset.pcopt = 'berry-warn';
      el.className = 'pcopt-warn';
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-berry-max]');
        if (b && !b.disabled) topUpBerry(b.dataset.berryMax).catch(err => logError('berry: top up', err));
      });
      const tpl = adv.querySelector('[data-pcopt="templates"]');
      if (tpl) tpl.insertAdjacentElement('afterend', el); else adv.insertBefore(el, adv.querySelector('#arena'));
    }
    const html = rows.map(r => `<div class="pcopt-warn-row"><span>⚠ <b>${esc(r.name)}</b> 增益未生效${r.gain ? '（' + esc(r.gain) + '）' : ''}${r.stock ? '' : ' · 背包中没有'}</span>`
      + `<button type="button" class="btn small" data-berry-max="${esc(r.key)}"${r.eat && !state.berryBusy ? '' : ' disabled'}>补满（${berryStack()}小时）${r.eat ? ' · ' + r.eat + ' 颗' : ''}</button></div>`).join('');
    if (el.dataset.sig !== html) { el.dataset.sig = html; el.innerHTML = html; }
  }

  /** XP a mon has earned since level 1 on the game's own level costs (only differences between two reads matter). */
  function xpTotal(data, save, mon) {
    let t = mon.xp || 0;
    for (let l = 1; l < mon.level; l++) t += candyNeedFor(data, save, { ...mon, level: l });
    return t;
  }
  /** XP left to reach `cap`. */
  function xpToCap(data, save, mon, cap) {
    let t = -(mon.xp || 0);
    for (let l = mon.level; l < cap; l++) t += candyNeedFor(data, save, { ...mon, level: l });
    return Math.max(0, t);
  }
  /** XP per ms over the oldest sample in the window to the newest one; null until there is a gain to measure. */
  function xpRate(samples, minSpanMs = 120000) {
    if (!samples || samples.length < 2) return null;
    const a = samples[0], b = samples[samples.length - 1];
    if (b.t - a.t < minSpanMs || b.total <= a.total) return null;
    return (b.total - a.total) / (b.t - a.t);
  }
  /** XXdYYhZZ: the days and the hours drop out when they are zero. */
  function dhm(ms) {
    const m = Math.max(0, Math.ceil(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    const p = n => String(n).padStart(2, '0');
    return d ? `${d}天${p(h)}时${p(m % 60)}分` : h ? `${h}时${p(m % 60)}分` : `${m}分钟`;
  }

  /** Under Consumables and Found here: one chip per team mon with the time left to its level cap at the XP rate seen so far. */
  function mountLevelEta(panel, save, picks) {
    let el = panel?.querySelector('[data-pcopt="level-eta"]');
    const data = state.data;
    if (!panel || !data || !save || !picks.length) { el?.remove(); return; }
    const now = Date.now();
    const mons = (save.team || []).map(u => monByUid(save, u)).filter(Boolean);
    const seen = (state.xpSamples ||= new Map());
    for (const m of mons) {
      const list = seen.get(m.uid) || [];
      const last = list[list.length - 1];
      if (!last || now - last.t >= 20000) list.push({ t: now, total: xpTotal(data, save, m) });
      // a 15 minute window: old enough to average out the lulls, short enough to follow a team change
      while (list.length > 1 && now - list[0].t > 900000) list.shift();
      seen.set(m.uid, list);
    }
    const chips = mons.map(m => {
      const cap = monEffectiveCap(data, save, m);
      const name = displayName(m.id);
      const rate = xpRate(seen.get(m.uid));
      const text = m.level >= cap ? '满级' : rate ? dhm(xpToCap(data, save, m, cap) / rate) : '…';
      const title = `${name} · Lv ${m.level} → ${cap}` + (rate ? ` · ${Math.round(rate * 3600000).toLocaleString('en-US')} XP/小时` : ' · 正在测算经验速率');
      return `<div class="zone-cell" data-id="${m.id}" title="${esc(title)}">${sprOf(m.id, 72)}<span class="zone-pct">${esc(text)}</span></div>`;
    }).join('');
    const html = `<div class="zone-box"><div class="zone-head"><b>距满级时间</b><span class="muted">${esc(picks.map(p => p.label).join(', '))} 刷取</span></div>`
      + (chips ? `<div class="zone-grid">${chips}</div>` : '<p class="muted zone-empty">场上没有队伍</p>') + '</div>';
    if (!el) {
      el = document.createElement('div');
      el.dataset.pcopt = 'level-eta';
    }
    if (panel.firstElementChild !== el) panel.prepend(el);   // on top of Consumables
    if (el.dataset.sig !== html) { el.dataset.sig = html; el.innerHTML = html; }
  }

  /** Both arena blocks, shown only while a Farm loop is on. */
  function mountFarmArena() {
    const screen = document.querySelector('#screen-adventure');
    if (!screen) return;
    const save = readSave();
    const picks = state.data && save ? activeFarmPicks(save) : [];
    mountBerryWarn(screen.querySelector('.adv-main'), save, picks);
    mountLevelEta(screen.querySelector('.zone-panel'), save, picks);
  }

  /** A floating "^" on the chapter select (Progress map): back to the top of the page once scrolled down. */
  function mountScrollTop() {
    let b = document.querySelector('[data-pcopt="scroll-top"]');
    if (!b) {
      ensureStyle();
      b = document.createElement('button');
      b.type = 'button';
      b.dataset.pcopt = 'scroll-top';
      b.className = 'pcopt-top';
      b.title = '回到顶部';
      b.setAttribute('aria-label', '回到顶部');
      b.textContent = '^';
      b.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
      document.body.appendChild(b);
      window.addEventListener('scroll', mountScrollTop, { passive: true });
    }
    const show = !!document.querySelector('#screen-map.active') && window.scrollY > 300;
    if (b.classList.contains('show') !== show) b.classList.toggle('show', show);
  }

  /** Two jump buttons above the legendary chapters: the gym list and the league row of the open region. */
  function quickNavBar(list) {
    const bar = document.createElement('div');
    bar.className = 'pcopt-qnav';
    bar.innerHTML = '<button type="button" class="btn small ghost" data-qnav="gyms">🏅 道馆</button>'
      + '<button type="button" class="btn small ghost" data-qnav="league">🏆 联盟</button>';
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-qnav]');
      if (!b || b.disabled) return;
      const el = b.dataset.qnav === 'league'
        ? (r => r?.previousElementSibling?.matches('h4') ? r.previousElementSibling : r)(list.querySelector(':scope > .mp-row[data-ch="L"]'))
        : list.querySelector(':scope > h4.pg-h');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return bar;
  }

  /** Refresh every block that is currently on screen (cheap: signature-guarded). */
  function refreshUi() {
    try {
      cleanupLegacy();
      reorderLegendChapters();
      mountTemplates();
      mountDaycare();
      mountFarmArena();
      mountScrollTop();
      mountDashboard();
      mountPokeTimer();
      mountChapter();
      mountFreeAll();
      mountCandyOptimizer();
      mountMoveBans();
      if (!document.querySelector('.dexcard-modal') && !state.busy) {
        state.candyGate = null;
        state.candy = null;
        state.candyClick = null;
      }
      if (pickHead()) injectPickerUi().catch(e => logError('picker ui: inject', e));
      else { state.raidBoss = null; markRecommended(); markScores(); }
    } catch (e) { logError('ui: refresh', e); }
  }

  /* ------------------------------------------------------------------ *
   * 10. Boot + actions
   * ------------------------------------------------------------------ */
  const dataLooksValid = d => !!d && d.species && Object.keys(d.species).length > 100
    && d.moves && Object.keys(d.moves).length > 50
    && Array.isArray(d.chapters) && d.chapters.length > 10;

  async function ensureData() {
    if (state.engine) return;
    if (state.loading) return state.loading;      // one fetch, however many callers
    state.loading = (async () => {
      // boot.js appends the game's bundle <script> only after its CSS and service-worker checks:
      // at document-idle it is not on the page yet — wait for it instead of erroring out
      let url = bundleUrl();
      if (!url) {
        log('info', 'data: waiting for the game bundle…');
        for (let waited = 0; !url && waited < 30000; waited += 250) { await sleep(250); url = bundleUrl(); }
      }
      if (!url) { state.errors = ['游戏 bundle 尚未加载']; log('warn', 'data: the game bundle is not on the page yet'); return; }
      // Raise the number whenever parseBundle's output shape changes: an optional table that a cached
      // parse never contained (eliteChroma, megaStones, megaRaids.gem) would otherwise stay missing silently.
      const cacheKey = 'bundle:v33:' + url;
      let data = store.get(cacheKey, null);
      if (data && !dataLooksValid(data)) {
        log('warn', 'data: the cached tables are invalid, parsing the bundle again');
        data = null;
      } else if (data) {
        log('info', 'data: cache hit', url.split('/').pop());
      }
      if (!data) {
        state.busy = true; refreshUi();
        try {
          data = await parseBundle(url);
          store.set(cacheKey, data);
          log('info', 'data: tables cached', url.split('/').pop());
        } catch (e) {
          logError('data: bundle parse failed', e);
          state.errors = ['bundle解析失败：' + e.message];
          return;
        } finally {
          state.busy = false;
        }
      }
      state.data = data;
      try {
        state.learnAll = buildLearnAll(data);
      } catch (e) {
        logError('data: learnsets', e);
        state.learnAll = null;
        state.errors = state.errors.concat(['学习表错误：' + e.message]);
      }
      state.errors = state.errors.filter(e => !e.startsWith('bundle') && e !== '游戏 bundle 尚未加载');
      if (data.legends) state.legends = data.legends;
      else if (!state.legends) state.errors = state.errors.concat(['未在 bundle 中找到神兽区域']);

      if (!state.chart) {
        const cachedChart = store.get('chart', null);
        if (cachedChart) {
          state.chart = cachedChart.chart; state.chartSource = cachedChart.source;
          log('info', 'data: type chart from cache', state.chartSource);
        } else {
          try {
            state.chart = parsePokemonDbChart(await httpGet('https://pokemondb.net/type'));
            state.chartSource = 'pokemondb.net';
          } catch (e1) {
            log('warn', 'data: pokemondb type chart failed, trying PokeAPI', e1.message);
            try {
              state.chart = await chartFromPokeApi();
              state.chartSource = 'pokeapi.co';
            } catch (e2) {
              log('warn', 'data: PokeAPI type chart failed, using the game chart', e2.message);
              state.chart = data.chart;
              state.chartSource = 'game';
            }
          }
          store.set('chart', { chart: state.chart, source: state.chartSource });
          log('info', 'data: type chart loaded', state.chartSource);
        }
      }
      state.engine = makeEngine(data, state.chart, state.learnAll);
      log('info', 'data: engine ready', {
        species: Object.keys(data.species).length, legends: data.legends?.zones?.length ?? 0,
        chart: state.chartSource,
      });
      refreshChapter();
    })();
    try { await state.loading; } finally { state.loading = null; }
  }

  /** Read the current chapter events (foes, types, cap) without running the full optimizer. */
  function refreshChapter() {
    const save = readSave();
    if (!save || !save.adv || !state.data) return;
    const info = chapterInfo(state.data, save.adv.chapter, save);
    if (!info) return;
    state.events = info;
    const league = leagueChapters(state.data, info.index);
    state.league = league.length > 0;
    state.leagueInfo = leagueInfoOf(state.data, league);
    const roamNode = (save.adv.nodes || []).find(n => n.type === 'wild' && roamerFree(save, n.roamer));
    state.roamer = roamNode?.roamer != null ? roamerBoss(roamNode.roamer, save, state.data) : null;
    const away = awayUids(save);
    state.eligible = save.mons.filter(m => !away.has(m.uid) && state.data.species[m.id] && canJoinTeam(save, m)).length;
  }

  /** Search the chapter's best team by Monte-Carlo simulation of the whole run. */
  async function searchChapterTeam(save, info, cap, budgetMs, planOverride = null) {
    const plan = planOverride || chapterPlan(state.data, save);
    if (!plan.some(p => p.kind === 'battle')) return { error: '本章没有战斗' };
    const away = awayUids(save);
    const cands = projectCandidates(state.engine, state.data, save, cap, { branches: false });
    if (!cands.length) return { error: '电脑中未找到候选宝可梦' };
    // quick individual ranking to build the search pool
    const foes = chapterEnemies(state.data, info, save.adv.nodes, save);
    const scored = scoreCandidates(state.engine, state.data, foes, cands, cap, state.league);
    const preset = state.preset;
    // the shared ranking — cap-level analytical score, then the real level, then HP
    rankCandidates(scored, preset);
    const pool = scored.slice(0, 26);
    const byUid = new Map(pool.map(c => [c.mon.uid, c]));
    const evalTeam = async (team, runs) => {
      const res = simulateChapter(team, plan, cap, runs);
      await sleep(0);
      return res;
    };
    const key = team => team.map(c => c.mon.uid).sort().join('|');
    const score = res => (res.rate * 1e6) + res.avgCleared * 10;
    const deadline = Date.now() + budgetMs;
    log('debug', 'search: start', { budgetMs, cands: pool.length, planBattles: plan.filter(p => p.kind === 'battle').length });
    // seed: greedy by individual score
    const distinct = team => team.every((c, i) => team.findIndex(x => x.mon.uid === c.mon.uid) === i)
      && team.every((c, i) => team.findIndex(x => x.species.id === c.species.id) === i);
    let best = [];
    for (const c of pool) {
      if (best.length >= 6) break;
      if (best.some(x => x.mon.uid === c.mon.uid || x.species.id === c.species.id)) continue;
      best.push(c);
    }
    // the coarse pass now shares one seeded world between every team (paired evaluation),
    // so more runs buy a cleaner comparison instead of just more noise - 12/10 → 20/16. The search itself
    // is deadline-bound, so the wall time of the whole run stays the same; fewer teams get examined.
    let bestRes = await evalTeam(best.map(c => byUid.get(c.mon.uid)), 20);
    let evaluated = 1;
    // hill climb: swap one slot at a time
    const tryTeams = [];
    while (Date.now() < deadline) {
      let improved = false;
      for (let slot = 0; slot < best.length && Date.now() < deadline; slot++) {
        for (const cand of pool) {
          if (Date.now() >= deadline) break;
          if (best.some(x => x.mon.uid === cand.mon.uid)) continue;
          const trial = best.slice();
          trial[slot] = cand;
          if (tryTeams.includes(key(trial)) || !distinct(trial)) continue;
          tryTeams.push(key(trial));
          const res = await evalTeam(trial, 16);
          evaluated++;
          if (score(res) > score(bestRes) + 1e-9) { best = trial; bestRes = res; improved = true; }
          state.progress = { pct: Math.min(.98, (Date.now() - (deadline - budgetMs)) / budgetMs), label: `正在模拟 ${evaluated} 支队伍…` };
          updateProgress();
        }
      }
      if (!improved) break;
    }
    // final: the top few by re-evaluation with more runs
    const finalRounds = Math.max(30, Math.floor((budgetMs / 2) / 40));
    const finalists = [best];
    for (let slot = 0; slot < best.length; slot++) {
      for (const cand of pool) {
        if (finalists.length >= 4) break;
        const trial = best.slice(); trial[slot] = cand;
        if (finalists.some(f => key(f) === key(trial)) || !distinct(trial)) continue;
        finalists.push(trial);
      }
    }
    let winner = best, winnerRes = bestRes;
    for (const t of finalists) {
      if (Date.now() > deadline + budgetMs / 3) break;
      const res = await evalTeam(t, finalRounds);
      evaluated++;
      if (score(res) > score(winnerRes)) { winner = t; winnerRes = res; }
      state.progress = { pct: Math.min(.99, .8 + .2 * evaluated / (finalists.length + 1)), label: '最终校验…' };
      updateProgress();
    }
    log('debug', 'search: done', { evaluated, ms: Date.now() - (deadline - budgetMs), rate: winnerRes.rate, cleared: winnerRes.avgCleared });
    return { team: winner, res: winnerRes, plan, evaluated };
  }

  /** the six mons of one team template, as optimizer-shaped candidates. Built straight out of
   *  save.mons on purpose: projectCandidates() drops away / region-barred mons, which is the right filter
   *  when *choosing* a team and the wrong one when *testing* the lineup the player picked by hand. What
   *  cannot stand in this chapter is named in the panel instead of silently shrinking the team. */
  function templateCandidates(save, slot) {
    const data = state.data, eng = state.engine;
    const away = awayUids(save);
    const byUid = new Map((save.mons || []).map(m => [m.uid, m]));
    const list = save.teamSets?.list?.[slot] || [];
    const cands = [], dropped = [];
    for (const uid of list) {
      if (uid == null || uid === 0 || uid === '') continue;
      const m = byUid.get(uid) || byUid.get(+uid);
      if (!m) { dropped.push('空位（已放生）'); continue; }
      const sp = data.species[m.id];
      const name = displayName(m.id);
      if (!sp) { dropped.push(name + '（无图鉴数据）'); continue; }
      if (away.has(m.uid)) { dropped.push(name + '（在外）'); continue; }
      if (!canJoinTeam(save, m)) { dropped.push(name + '（连接地区限制）'); continue; }
      // the same candidate shape the search uses, so the sim fights these exact mons
      const base = { id: sp.id, shiny: m.shiny, status: m.status, types: sp.types, owned: true,
        ...(m.rank > 0 ? { rank: m.rank } : {}), ...(m.taste ? { taste: m.taste } : {}),
        ...(typeof m.statMult === 'number' && m.statMult !== 1 ? { statMult: m.statMult } : {}),
        ...(m.hpMult ? { hpMult: m.hpMult } : {}) };
      const proj = { ...base, level: m.level };
      const hp = eng.maxHp(proj);
      cands.push({ mon: m, base, proj, species: sp, hp, hpCur: m.hp != null ? Math.min(m.hp, hp) : hp });
    }
    return { cands, dropped };
  }

  /** run the chapter on one template as it stands - no search, no filters, and the same
   *  calibers the optimizer reports (current levels, capped, safe line). The run count
   *  follows the optimizer's last final verification so the two numbers are on one scale.
   *  the four stages now each get their own task and a label on the shared progress bar, the
   *  way searchChapterTeam does it for 「模拟」. Same work, same order, same numbers - the page just stops
   *  looking dead while it runs. */
  async function runTemplateTest(slot) {
    if (state.busy) return;
    startRun();
    const started = Date.now();
    const tag = '模板 ' + (slot + 1);
    const step = (pct, label) => { state.progress = { pct, label: `${tag} · ${label}` }; updateProgress(); };
    try {
      await sleep(0);                                   // let "计算中…" paint before the heavy part
      await ensureData();
      if (!state.data) { state.busy = false; refreshUi(); return; }
      const save = requireSave();
      if (!save) return;
      const info = chapterInfo(state.data, save.adv.chapter, save);
      if (!info) { state.errors = ['未找到章节']; state.busy = false; refreshUi(); return; }
      state.events = info;
      const league = leagueChapters(state.data, info.index);
      state.league = league.length > 0;
      state.leagueInfo = leagueInfoOf(state.data, league);
      const built = templateCandidates(save, slot);
      if (!built.cands.length) {
        state.errors = ['模板 ' + (slot + 1) + ' 没有能在本章上场的队伍'];
        state.busy = false; refreshUi(); return;
      }
      const plan = chapterPlan(state.data, save);
      if (!plan.some(p => p.kind === 'battle')) {
        state.errors = ['本章没有战斗，无法模拟'];
        state.busy = false; refreshUi(); return;
      }
      const runs = state.sim && state.sim.runs ? state.sim.runs : CAP_SIM_RUNS;
      step(.06, '当前等级…');
      await sleep(0);
      const res = simulateChapter(built.cands, plan, info.cap, runs);
      step(.34, '满级口径…');
      await sleep(0);
      const fullSim = built.cands.some(c => c.mon.level < info.cap)
        ? simulateChapterAtCap(built.cands, plan, info.cap, Math.max(res.runs, CAP_SIM_RUNS)) : null;
      step(.42, '稳过线…');
      await sleep(0);
      const safeLevel = fullSim
        ? (fullSim.rate >= SAFE_RATE
            ? await findSafeLevelAsync(built.cands, plan, info.cap, undefined, p => step(.42 + .34 * Math.min(1, p), '稳过线…'))
            : null)
        : (res.rate >= SAFE_RATE ? info.cap : null);
      // 面板的攻击/防御徽标是解析评分，优化器队伍才有；这里按 uid 把同样的两个数贴到
      // 这支手动队伍上（同一套 chapterEnemies + scoreCandidates 口径），让两种队伍看得一样。
      step(.8, '解析评分…');
      await sleep(0);
      try {
        const foes = chapterEnemies(state.data, info, save.adv.nodes, save);
        const scored = new Map(scoreCandidates(state.engine, state.data, foes, built.cands, info.cap, state.league)
          .map(s => [s.mon.uid, s]));
        built.cands.forEach(c => {
          const hit = scored.get(c.mon.uid);
          if (hit) { c.avgDmg = hit.avgDmg; c.avgRounds = hit.avgRounds; }
        });
      } catch (e) { logError('template: badge score', e); }
      step(.96, '渲染…');
      await sleep(0);
      state.team = built.cands;
      state.sim = {
        rate: res.rate, avgCleared: res.avgCleared, battles: res.totalBattles,
        wipeAt: res.wipeAt, ms: Date.now() - started, evaluated: 1,
        perBattle: res.perBattle, segments: res.segments,
        attempts: res.attempts, expBattles: res.expBattles, avgBattles: res.avgBattles, runs: res.runs,
        cap: info.cap, levels: built.cands.map(c => c.mon.level),
        full: fullSim ? {
          rate: fullSim.rate, runs: fullSim.runs, attempts: fullSim.attempts,
          expBattles: fullSim.expBattles, avgBattles: fullSim.avgBattles,
        } : null,
        safe: safeLevel, plan,
        // what the panel prints as its mode marker, who was left out and why, and the exact lineup
        // these numbers came from (the rows re-read the template live, so drift has to be detectable)
        source: { kind: 'template', slot, dropped: built.dropped, size: built.cands.length,
          uids: built.cands.map(c => c.mon.uid) },
      };
      log('info', 'template: simulate', {
        slot, chapter: info.index, runs: res.runs, winRate: +(res.rate * 100).toFixed(1) + '%',
        winRateAtCap: fullSim ? +(fullSim.rate * 100).toFixed(1) + '%' : null, safeLevel,
        dropped: built.dropped, ms: state.sim.ms,
      });
    } catch (e) {
      logError('template: simulate failed', e);
      state.errors = ['模板模拟错误：' + e.message];
    }
    state.progress = null;
    state.busy = false;
    refreshUi();
  }

  async function runOptimizer() {
    startRun();
    log('info', 'optimizer: start', { preset: state.preset });
    try {
      await ensureData();
      if (!state.data) { state.busy = false; refreshUi(); return; }
      const save = requireSave();
      if (!save) return;
      const info = chapterInfo(state.data, save.adv.chapter, save);
      if (!info) { state.errors = ['未找到章节']; state.busy = false; refreshUi(); return; }
      state.events = info;
      const league = leagueChapters(state.data, info.index);
      state.league = league.length > 0;
      state.leagueInfo = leagueInfoOf(state.data, league);
      const started = Date.now();
      const out = await searchChapterTeam(save, info, info.cap, 15000);
      state.progress = null;
      if (out.error) { state.errors = [out.error]; state.busy = false; refreshUi(); return; }
      state.team = out.team;
      // the second caliber — same team, same plan, started at the cap instead of at the
      // current levels. Skipped when the team is already capped (it would only re-roll the same number).
      // label the tail and let the bar paint first (it was cleared above).
      state.progress = { pct: .9, label: '满级口径…' }; updateProgress();
      await sleep(0);
      const fullSim = out.team.some(t => t.mon.level < info.cap)
        ? simulateChapterAtCap(out.team, out.plan, info.cap, Math.max(out.res.runs, CAP_SIM_RUNS))
        : null;
      // and the level where that same lineup stops needing luck. Only worth the ~6 probes
      // when the capped team is not already there; a capped lineup answers with its own level.
      // the probes yield between them so the tail of the run paints progress instead of sticking.
      const safeLevel = fullSim
        ? (fullSim.rate >= SAFE_RATE
            ? await findSafeLevelAsync(out.team, out.plan, info.cap, undefined, p => {
                state.progress = { pct: .9 + .1 * Math.min(1, p), label: '稳过线…' }; updateProgress();
              })
            : null)
        : (out.res.rate >= SAFE_RATE ? info.cap : null);
      state.sim = {
        rate: out.res.rate, avgCleared: out.res.avgCleared, battles: out.res.totalBattles,
        wipeAt: out.res.wipeAt, ms: Date.now() - started, evaluated: out.evaluated,
        // the bottleneck view reads these; the search loop itself is untouched
        perBattle: out.res.perBattle, segments: out.res.segments,
        attempts: out.res.attempts, expBattles: out.res.expBattles, avgBattles: out.res.avgBattles,
        runs: out.res.runs,
        // the two levels the panel must not blur — scoring cap vs simulated reality
        cap: info.cap, levels: out.team.map(t => t.mon.level),
        full: fullSim ? {
          rate: fullSim.rate, runs: fullSim.runs, attempts: fullSim.attempts,
          expBattles: fullSim.expBattles, avgBattles: fullSim.avgBattles,
        } : null,
        safe: safeLevel,
        plan: out.plan,
      };
      log('info', 'optimizer: done', {
        chapter: info.index, name: info.name, cap: info.cap, league: state.league,
        winRate: +(out.res.rate * 100).toFixed(1) + '%', cleared: out.res.avgCleared,
        // the second caliber in the log too (null = team already capped)
        winRateAtCap: state.sim.full ? +(state.sim.full.rate * 100).toFixed(1) + '%' : null,
        capRuns: state.sim.full && state.sim.full.runs,
        // the safe level (null = never safe inside the chapter)
        safeLevel: state.sim.safe,
        of: out.res.totalBattles, evaluated: out.evaluated, ms: state.sim.ms,
        // the full per-node table lives here (the panel only shows the top risks)
        runs: out.res.runs, attempts: out.res.attempts && +out.res.attempts.toFixed(2),
        avgBattles: +out.res.avgBattles.toFixed(2), expBattles: out.res.expBattles && Math.round(out.res.expBattles),
        bottleneck: (out.res.perBattle || []).filter(r => r.reached >= 5 && r.rate != null)
          .sort((a, b) => a.rate - b.rate).slice(0, 5)
          .map(r => `#${r.index + 1} ${r.name} ${Math.round(r.rate * 100)}%(n=${r.reached})`),
        perBattle: out.res.perBattle,
        team: state.team.map(t => displayName(t.species.id)),
      });
    } catch (e) {
      logError('optimizer: failed', e);
      state.errors = ['优化器错误：' + e.message];
    }
    state.progress = null;
    state.busy = false;
    refreshUi();
  }

  /** Compare the game learnset with the canonical PokéAPI one (the game is freer). */
  async function compareWithPokeApi(uid, info) {
    const save = readSave();
    const mon = save && monByUid(save, uid);
    if (!mon) return;
    const enName = englishData()?.pokemon?.[mon.id];
    const name = String((Array.isArray(enName) ? enName[0] : enName) || state.data?.species?.[mon.id]?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const api = await pokeApiSpecies(name);
      const game = (state.learnAll?.learnAll?.[mon.id] || []).filter(([lv]) => lv <= (state.events?.cap ?? 100));
      const apiKeys = new Set(api.learn.map(l => l.key));
      const extra = game.filter(([, key]) => !apiKeys.has(key)).map(([lv, key]) => displayMove(key) + '@' + lv);
      const same = api.types.length === (state.data.species[mon.id]?.types.length)
        && api.types.every(t => (state.data.species[mon.id]?.types || []).includes(t));
      if (info) {
        info.innerHTML = `PokéAPI：${zhTypes(api.types)}${same ? '' : '（游戏：' + zhTypes(state.data.species[mon.id]?.types) + '）'}`
          + (extra.length ? `<br>游戏中多出 ${extra.length} 个招式：${extra.slice(0, 6).join(', ')}${extra.length > 6 ? '…' : ''}` : '<br>学习表一致');
        state.info[uid] = info.innerHTML;
      }
    } catch (e) {
      if (info) { info.textContent = 'PokéAPI：' + e.message; state.info[uid] = info.textContent; }
    }
  }

  /** The underground team picker: the theme's guards, built with the chapter greedy. */
  async function runUndergroundOptimizer() {
    startRun();
    log('info', 'underground optimizer: start');
    try {
      await ensureData();
      const ctx = undergroundContext();
      if (!ctx) { state.errors = ['无法识别地下世界选择器']; state.busy = false; refreshUi(); return; }
      const save = requireSave();
      if (!save) return;
      const foes = undergroundFoes(ctx.theme, state.data, save);
      if (!foes.length) { state.errors = ['该主题没有守卫宝可梦']; state.busy = false; refreshUi(); return; }
      const cap = state.data.cfg.MAX_LEVEL;
      const enemies = foes.map(e => {
        const types = state.data.species[e.id]?.types || [];
        const proj = { id: e.id, level: e.level, types, ...(e.statMult ? { statMult: e.statMult } : {}) };
        return { ...e, proj, types, hp: state.engine.maxHp(proj) };
      });
      // the game's own gate for this screen: can(mon,'region','sinnoh') (not the story-road rule)
      // plus the two E() locks, and the stashed team stays eligible because those mons never leave
      // $.mons - the link only stashes the team LIST
      const blocked = undergroundBlocked(save);
      const cands = projectCandidates(state.engine, state.data, save, cap,
        { branches: false, region: UNDERGROUND_REGION, linkStash: false })
        .filter(c => !blocked.has(c.mon.uid))
        .map(c => ({ ...c, hpCur: c.hp }));
      const scored = scoreCandidates(state.engine, state.data, foes, cands, cap, true);
      state.ugTeam = pickVsFoes(scored, enemies, state.engine, state.data, state.preset, ctx.size);
      state.ugTeamKey = ctx.theme.key;
      setScores('under:' + ctx.theme.key, scored.map(c => ({
        uid: c.mon.uid, id: c.species.id, level: c.mon.level, shiny: !!c.mon.shiny, rank: c.mon.rank || 0, raw: scoreFor(c, state.preset),
      })));
      if (!state.ugTeam.length) state.errors = [cands.length
        ? '同侧候选里没能撑过该主题的 100 级队伍（可用 ' + cands.length + ' 只）'
        : '没有可派往地下通道的 100 级候选（须与神奥同侧，且今天未派出、不在糖果工厂里）'];
      log('info', 'underground optimizer: done', {
        theme: ctx.theme.name, guards: foes.length, gate: UNDERGROUND_REGION,
        link: save.link ? save.link.side + '→' + save.link.to : 'none',
        pool: cands.length, busy: blocked.size,
        sides: [...new Set(cands.map(c => regAlias(c.mon.reg)))].sort().join(','),
        team: state.ugTeam.map(t => displayName(t.species.id)),
      });
    } catch (e) {
      logError('underground optimizer: failed', e);
      state.errors = ['地下世界优化器错误：' + e.message];
    }
    state.busy = false;
    refreshUi();
  }

  /** The underground picker: the theme's guards and my team for them. */
  function mountUndergroundBox(ctx) {
    const save = readSave();
    const foes = state.data ? undergroundFoes(ctx.theme, state.data, save) : [];
    const team = state.ugTeamKey === ctx.theme.key ? state.ugTeam : null;
    const m = cardSize();
    const rows = team && team.length ? pickCards(team, ctx.eventKey, 'under:' + ctx.theme.key) : '';
    // the same side note the pool uses: which region the link points at, and which side we are on
    const linkNote = save?.link ? `（连接 ${esc(capText(save.link.to))}：${save.link.side === 'to' ? '身在该侧，神奥侧才可派' : '已返回，神奥侧可派'}）` : '';
    const html = `
      <div class="rp-side"><h4>优化器${state.busy ? '<span class="rt-n">计算中…</span>' : ''}</h4>
        ${rows || '<div class="pcopt-mut">运行优化器以获得队伍</div>'}
        <div class="pcopt-mut">${esc(zhUgTheme(ctx.theme))}（${esc(zhTypes(ctx.theme.types))}）· ${foes.length} 只守卫（属性 ×${state.data?.cfg?.UNDERGROUND?.GUARD_MULT ?? 2}）· Lv. ${state.data?.cfg?.MAX_LEVEL ?? 100} · ${ctx.size} 只队伍 · 与神奥同侧${linkNote}</div>
        ${errLine()}
      </div>`;
    const sig = JSON.stringify([ctx.theme.key, state.busy, team && team.map(t => t.mon.uid).join(','),
      [...teamUidsNow(ctx.eventKey)].join(','), state.scores?.key === 'under:' + ctx.theme.key ? state.scores.at : null, state.errors]);
    mountBlock(pickerHost(ctx.size), 'underground', sig, html, bindCards, { after: '.rp-side' });
  }

  async function runLegendOptimizer() {
    startRun();
    log('info', 'legend optimizer: start', { region: state.legRegion, boss: state.legBoss, tier: state.legTier });
    try {
      await ensureData();
      const zone = legendZone();
      if (!zone) { state.errors = ['未找到首领区域']; state.busy = false; refreshUi(); return; }
      const save = requireSave();
      if (!save) return;
      // the game's boss picker lists every owned mon (no level gate): the level is only the projection
      await sleep(0);                                   // let "working…" paint before the heavy part
      const cands = legendCandidates(zone, state.legTier);
      const greedy = pickLegendTeam(cands, zone, state.legTier, state.engine, state.data);
      await sleep(0);
      const refined = refineLegendTeam(greedy, cands, zone, state.legTier, state.engine, state.data);
      state.legTeam = refined.team;
      // the game's own sort key (value + dot) for every candidate: the chip on the PC cells and the Score sort
      if (cands.length) {
        const sb = legendBoss(zone, state.legTier, refined.team.length ? refined.team : cands.slice(0, 6), state.engine, state.data);
        if (sb) {
          setScores('legend:' + zone.id + ':' + state.legTier, cands.map(c => {
            const p = legendParts(c, sb, state.legTier, state.engine, state.data);
            return { uid: c.mon.uid, id: c.species.id, level: c.mon.level, shiny: !!c.mon.shiny, rank: c.mon.rank || 0, raw: p.value + p.dot };
          }));
        }
      }
      await sleep(0);
      state.legTeamKey = zone.id + ':' + state.legTier;
      log(refined.gain > 0.001 ? 'info' : 'debug', 'legend refine: ' + (refined.gain > 0.001 ? '+' + Math.round(refined.gain * 100) + '%' : 'unchanged'), { gain: refined.gain });
      state.legOdds = state.legTeam.length
        ? legendOdds(zone, state.legTier, state.legTeam, state.engine, state.data, save)
        : null;
      if (state.legOdds) state.legOdds.key = zone.id + ':' + state.legTier;
      if (!state.legTeam.length) state.errors = ['电脑中没有可用候选宝可梦'];
      log('info', 'legend optimizer: done', {
        boss: displayName(zone.id), tier: state.legTier,
        team: state.legTeam.map(t => displayName(t.species.id)),
        odds: state.legOdds && { win: state.legOdds.winChance, rounds: state.legOdds.rounds, catch: state.legOdds.pCatch },
      });
    } catch (e) {
      logError('legend optimizer: failed', e);
      state.errors = ['神兽优化器错误：' + e.message];
    }
    state.busy = false;
    refreshUi();
  }

  /** Every usable owned mon for a legend zone; the level is only the projection (zones are Lv.100). */
  function legendCandidates(zone, tier) {
    const save = readSave();
    if (!save || !state.engine) return [];
    const level = tier ? state.data.cfg.MAX_LEVEL : (zone.level ?? state.data.cfg.MAX_LEVEL);
    return projectCandidates(state.engine, state.data, save, level, { anyRegion: true, branches: false })
      .map(c => ({ ...c, hpCur: c.hp }));
  }

  /** Plan the current mon's candies and show the plan in its popup. */
  async function runCandyPlan(uid) {
    if (state.busy) return;
    try {
      await ensureData();
      const save = readSave();
      const mon = save && monByUid(save, uid);
      if (!state.data || !mon) { log('warn', 'candy: no mon for this popup', { uid }); return; }
      const plan = planCandies(state.data, save, mon);
      state.candy = { uid, plan, done: null };
      log('info', 'candy: plan', {
        mon: displayName(mon.id), level: mon.level, cap: plan.cap, capped: plan.capped,
        reachable: plan.reachable, wasteXp: plan.wasteXp, missingXp: plan.missingXp,
        mode: plan.mode, clicks: plan.clicks, steps: plan.steps,
      });
    } finally {
      refreshUi();
    }
  }

  const itemCount = (save, id) => Math.max(0, Math.floor(+(save?.items?.[id] || 0)));

  /** The game's candy button for one item: its image names the id; the fixed
   *  order is the fallback. */
  function candyButton(candies, id) {
    const btns = [...candies.querySelectorAll('.dc-candy')];
    const hit = btns.find(b => (b.querySelector('img')?.getAttribute('src') || '').includes(id));
    if (hit) return hit;
    const order = [...Object.keys(state.data?.cfg?.EXP_CANDIES || {}), 'rare-candy'];
    return btns[order.indexOf(id)] || null;
  }

  /**
   * Spend a plan through the game's own candy buttons, one click at a time, with
   * a save read after each click: the save decides, the plan is only the target.
   */
  async function applyCandyPlan(plan, uid) {
    if (state.busy || !plan?.trace?.length) return { ok: false, applied: 0, error: '没有可应用的计划' };
    const summary = { ok: false, applied: 0, level: null, error: null };
    state.busy = true;
    state.candy = { uid, plan, done: null };
    refreshUi();
    log('info', 'candy: apply start', { uid, steps: plan.trace.length, wasteXp: plan.wasteXp });
    try {
      // the plan is a snapshot: the mon must still stand where it started, before any click
      const startSave = readSave();
      const start = startSave && monByUid(startSave, uid);
      if (!start) summary.error = '找不到宝可梦：无法应用计划';
      else if (plan.from && (start.level !== plan.from.level || Math.round(start.xp || 0) !== Math.round(plan.from.xp))) {
        summary.error = `宝可梦在计划计算后发生了变化（当前 Lv. ${start.level}、${Math.round(start.xp || 0)} XP，计划为 Lv. ${plan.from.level}、${plan.from.xp} XP）`;
      }
      for (let i = 0; i < plan.trace.length && !summary.error; i++) {
        const step = plan.trace[i];
        let save = readSave();
        let mon = save && monByUid(save, uid);
        if (!mon) { summary.error = '弹窗已关闭：找不到宝可梦'; break; }
        if (mon.level >= plan.cap) break;     // the game is capped: nothing left to spend
        let candies = document.querySelector('.dexcard-modal .dc-candies');
        if (!candies) { await sleep(600); candies = document.querySelector('.dexcard-modal .dc-candies'); }
        if (!candies) { summary.error = '弹窗已关闭'; break; }
        if (state.lastMonUid != null && String(state.lastMonUid) !== String(uid)) {
          summary.error = '已打开另一只宝可梦'; break;
        }
        const btn = candyButton(candies, step.id);
        if (!btn) { summary.error = displayItem(step.id) + ' 未找到'; break; }
        if (btn.disabled) { summary.error = btn.title || displayItem(step.id) + ' 已禁用'; break; }
        const before = itemCount(save, step.id);
        btn.click();
        await sleep(500);
        const after = readSave();
        const got = after && monByUid(after, uid);
        if (!got || itemCount(after, step.id) !== before - 1) {
          summary.error = `第 ${i + 1} 步不同步（${displayItem(step.id)}）：${before} → ${itemCount(after, step.id)}`;
          break;
        }
        if (got.level !== step.level || Math.round(got.xp || 0) !== Math.round(step.xp)) {
          summary.error = `第 ${i + 1} 步不同步：预期 Lv. ${step.level}（${Math.round(step.xp)} XP），游戏为 Lv. ${got.level}（${Math.round(got.xp || 0)} XP）`;
          break;
        }
        summary.applied = i + 1;
      }
      summary.ok = !summary.error;
      const end = readSave();
      summary.level = (end && monByUid(end, uid)?.level) ?? null;
    } finally {
      state.busy = false;
      state.candy = {
        uid, plan,
        done: {
          ok: summary.ok,
          text: summary.error
            ? `已应用 ${summary.applied} 颗糖果 · ${summary.error}`
            : `计划已应用：${summary.applied} 颗糖果 · Lv. ${summary.level} · 上限 ${plan.cap}`,
        },
      };
      log(summary.ok ? 'info' : 'warn', 'candy: apply ' + (summary.ok ? 'done' : 'stopped'),
        { uid, applied: summary.applied, level: summary.level, wasteXp: plan.wasteXp, error: summary.error });
      refreshUi();
    }
    return summary;
  }

  async function applyTeamFromPanel(team, picker = false) {
    team = team || state.team;
    if (!team || !team.length) return;
    state.busy = true; refreshUi();
    log('info', 'panel: apply team', { mons: team.length, picker });
    const res = picker ? { ok: true, done: await applyToEventPicker(team) } : await applyTeam(team);
    state.busy = false;
    state.waiting = null;
    if (!res.ok) { log('error', 'panel: apply failed', res.error); state.errors = ['应用失败：' + res.error]; }
    else if (res.failed) { state.errors = [`应用完成：放入 ${res.done ?? 0} 只，${res.failed} 只未能放入（控制台有明细）`]; log('warn', 'panel: apply partial', res); }
    else log('info', 'panel: apply done', { placed: res.done ?? 0, picker });
    refreshUi();
  }

  /** window.__pcopt.selftest(): the reworked optimizers' invariants, on the live save + synthetic cases. */
  async function selftest() {
    const results = [];
    const check = (name, pass, detail) => {
      results.push({ name, pass: !!pass, detail });
      log(pass ? 'info' : 'warn', 'selftest: ' + (pass ? 'ok' : 'FAIL') + ' · ' + name, detail);
    };
    const started = Date.now();
    try {
      await ensureData();
      const data = state.data, eng = state.engine;
      if (!data || !eng) { check('data', false, 'bundle not loaded'); return { ok: false, ms: Date.now() - started, results }; }
      const save = readSave();
      if (!save) { check('save', false, 'no save'); return { ok: false, ms: Date.now() - started, results }; }
      const cap = data.cfg.MAX_LEVEL;
      const isLegend = c => legendSp(c.species);
      const onePerSpecies = t => new Set(t.map(c => c.species.id)).size === t.length;
      const zone = legendZones().find(z => data.species[z.id]) || null;
      check('legend zone data', !!zone);
      /* 模拟内核的用例集中放在这里 —— 全部走合成计划，既不读真实存档的战斗，
       * 也不改任何存档字段，所以游戏换数据版本也不会误报。 */
      const e4Plan = [{ kind: 'battle', type: 'wild', name: 'E4 route', index: 0, pool: [{ id: 10, w: 3 }, { id: 19, w: 1 }], lv: [5, 5] }];
      const e4Weak = [{ mon: { uid: 'e4-weak', id: 94, level: 1, xp: 0, shiny: false, reg: 'kanto' } }];
      // 种子只吃章节结构，所以同队同计划两次模拟必须逐位一致
      const e4a = simulateChapter(e4Weak, e4Plan, 30, 10);
      const e4b = simulateChapter(e4Weak, e4Plan, 30, 10);
      check('可复现：同队同计划两次模拟逐位一致，结构种子对同一计划稳定、对计划改动敏感（不含队伍与口径）',
        e4a.rate === e4b.rate && e4a.wins === e4b.wins
        && JSON.stringify(e4a.perBattle) === JSON.stringify(e4b.perBattle)
        && simPlanSeed(e4Plan) === simPlanSeed([{ ...e4Plan[0] }])
        && simPlanSeed(e4Plan) !== simPlanSeed([{ ...e4Plan[0], pool: [{ id: 10, w: 1 }, { id: 19, w: 3 }] }])
        && simPlanSeed(e4Plan) !== simPlanSeed([{ ...e4Plan[0], lv: [6, 6] }]),
        { 两次胜率: [e4a.rate, e4b.rate], 种子: simPlanSeed(e4Plan) });
      // 共随机数 —— 第 i 局的世界只由（结构种子, 局号）决定。遭遇抽取函数根本不接队伍参数，
      // 同一种子位置重放逐位一致（含等级与后续骰子），所以任何两支队伍在同一局面对同一批对手。
      const e4world = () => simSeedRun(simPlanSeed(e4Plan), 12, 0, () => {
        const sp = rollBattleFoes(e4Plan[0], data, save, 30);
        return (sp ? sp.foes.map(f => f.id + '@' + f.level).join('、') : '—') + '|' + rnd().toFixed(9) + rnd().toFixed(9);
      });
      const e4w1 = e4world(), e4w2 = e4world();
      check('共随机数：第 1 局的遭遇与骰子只由（结构种子, 局号）决定，同种子位置重放逐位一致（抽取不接队伍参数）',
        !!e4w1 && e4w1 !== '—|' && e4w1 === e4w2, { 第1局世界: e4w1 });
      // 遭遇组合按权重均摊，40 局把 [0,1) 铺满 —— 3:1 的池落在 30±1，且两次扫描的序列逐位相同。
      // 随机重掷做不到这两条（40 次 p=0.75 的独立掷骰，±1 内只有约 9% 概率，且两次几乎不可能同序列）。
      const famRoot = (d, id) => { let cur = id, g = 0; while (g++ < 8) { const p = topPrevo(d, cur); if (p == null) break; cur = p; } return cur; };
      const sweep = () => { const out = []; for (let i = 0; i < 40; i++) simSeedRun(simPlanSeed(e4Plan), 40, i, () => {
        const sp = rollBattleFoes(e4Plan[0], data, save, 30);
        out.push(sp && sp.foes[0] ? famRoot(data, sp.foes[0].id) : null);
      }); return out; };
      const e4draws = sweep();
      const e4cnt = e4draws.filter(id => id === 10).length;
      check('权重均摊：3:1 的两族池铺满 40 局得 30±1（分层量化），且重跑序列逐位一致',
        e4draws.length === 40 && Math.abs(e4cnt - 30) <= 1
        && e4draws.filter(id => id === 19).length === 40 - e4cnt
        && JSON.stringify(e4draws) === JSON.stringify(sweep()),
        { 绿毛虫系: e4cnt, 小拉达系: 40 - e4cnt, 期望: '30±1', 前8局: e4draws.slice(0, 8).join('') });
      // 模拟热路径吃 rank / 口味 / statMult，与引擎 statsOf 同值（旧的裸 {id,level} 会算低）
      const e2Plain = { id: 149, level: 50, owned: true };
      const e2Boost = { id: 149, level: 50, owned: true, rank: 5, statMult: 1.2, taste: { h: 'atk', up: { atk: (data.cfg.TASTES?.MAX ?? 25) } } };
      check('模拟吃成长项：simStats/simHp 与 statsOf/maxHp 同值，rank+口味+statMult 的队明显高于裸 {id,level}',
        simHp(e2Boost) === Math.floor(eng.maxHp(e2Boost)) && simStats(e2Boost).atk === eng.statsOf(e2Boost).atk
        && simHp(e2Plain) < simHp(e2Boost) && simStats(e2Plain).atk < simStats(e2Boost).atk,
        { 裸: [simHp(e2Plain), simStats(e2Plain).atk], 成长: [simHp(e2Boost), simStats(e2Boost).atk] });
      // 经验曲线吃 RANK_XP（与糖果路径同一钳制），升级把整级 HP 增量补给当前血量
      const e7Base = { id: 16, level: 20, reg: 'kanto' };
      const e7Rank = { ...e7Base, rank: 3 };
      const e7Need = xpBe(20) * xpGrowth(20) * (data.cfg.XP_SCALE ?? 3) * (data.cfg.REGION_XP?.kanto ?? 1);
      // 60 次喂经验保证至少触发一次升级（share 是确定值，不靠运气），再验 HP 的重算口径
      const e7Mon = { id: 149, level: 10, reg: 'kanto', owned: true, hp: 3 };
      e7Mon.xp = xpForNext(e7Mon) - 1;
      for (let g = 0; g < 60 && e7Mon.level === 10; g++) awardXp({ id: 19, level: 10 }, [e7Mon], [e7Mon], 'wild', false, {});
      check('经验曲线：Fe() 的 RANK_XP 在 floor 内（✦ 越高越费经验，与 candyXpFor 同钳制），升级补给当前 HP 而非回满',
        xpRankMult(e7Rank) === Math.pow(data.cfg.UNDERGROUND?.RANK_XP ?? 1, 3)
        && xpForNext(e7Rank) === Math.floor(e7Need * xpRankMult(e7Rank))
        && xpForNext(e7Base) === Math.floor(e7Need)
        && Math.sign(xpForNext(e7Rank) - xpForNext(e7Base)) === Math.sign((data.cfg.UNDERGROUND?.RANK_XP ?? 1) - 1)
        && e7Mon.level > 10 && e7Mon.hp > 3 && e7Mon.hp < simHp(e7Mon),
        { RANK_XP: data.cfg.UNDERGROUND?.RANK_XP, rank0: xpForNext(e7Base), rank3: xpForNext(e7Rank), 升级后: [e7Mon.level, e7Mon.hp, simHp(e7Mon)] });
      // 稳过线 = 同一等级全队能 ≥87.5% 一把过的最低级；过不了的墙返回 null
      const e8Plan = [{ kind: 'battle', type: 'gym', name: 'SampleGym', index: 0, fixed: [{ id: 143, level: 20 }] }];
      const e8Wall = [{ kind: 'battle', type: 'gym', name: 'SampleWall', index: 0, fixed: [{ id: 143, level: 100 }] }];
      const e8Lv = findSafeLevel(e4Weak, e8Plan, 30, 20);
      const e8At = lv => simulateChapter(atLevel(e4Weak, lv), e8Plan, 30, 20).rate;
      check('稳过线：返回的等级 L 处 ≥87.5% 且低一级不会更高（二分单调）；连满级都过不了时返回 null',
        e8Lv != null && e8Lv >= 1 && e8Lv <= 30 && e8At(e8Lv) >= SAFE_RATE
        && (e8Lv === 1 || e8At(e8Lv - 1) <= e8At(e8Lv))
        && findSafeLevel(e4Weak, e8Wall, 30, SAFE_PROBE_RUNS) === null,
        { 稳过线: e8Lv, 该级: e8At(e8Lv), 低一级: e8Lv > 1 ? e8At(e8Lv - 1) : null, 阈值: SAFE_RATE });
      // 分块版只做同一件事 —— 每次探测之间让出一帧，结果必须逐位相同
      const e8LvAsync = await findSafeLevelAsync(e4Weak, e8Plan, 30, 20);
      check('稳过线的分块版：findSafeLevelAsync 与同步二分同解（探测顺序与种子不变），过不去的墙同样返回 null',
        e8LvAsync === e8Lv && (await findSafeLevelAsync(e4Weak, e8Wall, 30, SAFE_PROBE_RUNS)) === null,
        { 同步: e8Lv, 分块: e8LvAsync });
      // 模板里的怪绕过筛选直接进模拟，上不了场的成员逐个点名
      const t1Away = awayUids(save);
      const t1Uids = (save.mons || []).filter(m => data.species[m.id] && !t1Away.has(m.uid) && canJoinTeam(save, m))
        .slice(0, 3).map(m => m.uid);
      const t1Pick = templateCandidates({ ...save, teamSets: { on: 0, list: [['__gone__', ...t1Uids], [], [], [], []] } }, 0);
      check('模板模拟选人：模板成员直接成队（不过 projectCandidates 的地区/图鉴/在外筛选），放生位与不可上场者按原因点名',
        t1Pick.cands.length + t1Pick.dropped.length === t1Uids.length + 1
        && t1Pick.dropped.includes('空位（已放生）')
        && t1Pick.dropped.every(d => d.includes('（') && d.includes('）'))
        && t1Pick.cands.every(c => c.mon && c.base && c.proj && c.species && c.hp > 0 && c.proj.level === c.mon.level
          && t1Uids.includes(c.mon.uid) && !t1Away.has(c.mon.uid)),
        { 上场: t1Pick.cands.map(c => displayName(c.mon.id) + ' Lv' + c.mon.level), 未上场: t1Pick.dropped });
      check('elite tier parses both language packs',
        eliteTier('Elite I vs Zapdos') === 1 && eliteTier('Élite 1 contre Zapdos') === 1 && eliteTier('Équipe contre Zapdos') === 0 &&
        eliteTier('精英I 对 闪电鸟') === 1 && eliteTier('精英IV 对 水君') === 4 &&
        [eliteTier('Elite I vs Zapdos'), eliteTier('Élite 1 contre Zapdos'), eliteTier('Équipe contre Zapdos')]);
      check('the shared picker-header regex reads every "vs" spelling',
        PICKER_VS_RE.test('Raid vs Clefable') && PICKER_VS_RE.test('Raid vs. Clefable') &&
        PICKER_VS_RE.test('Élite 1 contre Diancie') && PICKER_VS_RE.test('精英I 对 闪电鸟') &&
        'Raid vs. Clefable'.match(PICKER_VS_RE)[1] === 'Clefable' && !PICKER_VS_RE.test('Équipe'),
        ['vs', 'vs.', 'contre', '对']);
      check('chapter names localize (FR/EN keys) and region-local numbering',
        zhChapterName('Badge Mine') === '矿山徽章' && zhChapterName('Mine Badge') === '矿山徽章' &&
        zhChapterName('Badge Roche') === '灰色徽章' && capText('sinnoh') === '神奥' &&
        chapterLocalNo({ chapters: [{ reg: 'kanto' }, { reg: 'sinnoh' }, { reg: 'sinnoh' }] }, 2) === 2 &&
        chapterLocalNo({ chapters: [{}, { reg: 'johto' }] }, 0) === 1,
        [zhChapterName('Badge Mine'), chapterLocalNo({ chapters: [{ reg: 'sinnoh' }, { reg: 'sinnoh' }] }, 1)]);
      check('dashboard chapter tag appends region and region-local number',
        chapterRegionTag({ chapters: [{ reg: 'kanto' }, { reg: 'sinnoh' }, { reg: 'sinnoh' }] }, 2) === '(神奥·第2章)' &&
        chapterRegionTag({ chapters: [{ reg: 'sinnoh' }, { reg: 'sinnoh' }] }, 0) === '(神奥·第1章)' &&
        chapterRegionTag({ chapters: [{ reg: 'johto' }] }, 0) === '(城都·第1章)' &&
        chapterRegionTag({ chapters: [] }, 5) === '' && chapterRegionTag(null, 0) === '',
        [chapterRegionTag({ chapters: [{ reg: 'sinnoh' }, { reg: 'sinnoh' }] }, 1)]);
      check('form/zone names localize; type-forms match zhTypes (domain accuracy + consistency)',
        zhFormName('Forme Tonte') === '切割形态' && zhFormName('Forme Totémique') === '灵兽形态' &&
        zhFormName('Roche') === ZH_TYPES.rock && zhFormName('Roche') === zhTypes(['rock']) &&
        zhFormName('Combat') === ZH_TYPES.fighting && zhFormName('Poison') === ZH_TYPES.poison &&
        zhZoneName('Jardin Trophée') === '自豪的后院' && zhZoneName('Route 202') === '202号道路',
        [zhFormName('Forme Tonte'), zhFormName('Roche'), zhZoneName('Jardin Trophée')]);
      // v0.6：卡洛斯地区名、地点名与徽章名（游戏 UI 用 'Badge <FR>' 键，冠军类徽章没有前缀键）
      const badgeKeys = [...new Set(data.chapters.flatMap(c => (c.steps || []).map(s => s.badge).filter(Boolean)))];
      check('Kalos region, city and badge names localize',
        capText('kalos') === '卡洛斯' && zhChapterName('Illumis') === '密阿雷市' &&
        zhChapterName('Palais Chaydeuvre') === '巴尔法姆香殿' && zhChapterName('Badge Coléoptère') === '虫虫徽章' &&
        zhChapterName('Badge Iceberg') === '冰山徽章' && zhBadgeName('Coléoptère') === '虫虫徽章' &&
        zhBadgeName('Roche') === '灰色徽章' && zhBadgeName('Maître Kalos') === '卡洛斯冠军' &&
        zhBadgeName('Légende') === '传说徽章' &&
        badgeKeys.every(b => /[㐀-鿿]/.test(zhBadgeName(b))),
        [capText('kalos'), zhChapterName('Illumis'), zhBadgeName('Coléoptère'), zhBadgeName('Maître Kalos'),
         badgeKeys.filter(b => !/[㐀-鿿]/.test(zhBadgeName(b))).join(',')]);
      // 形态合成只有一处口径：Mega/原始回归/刺刺耳是前缀式官方全名，全名式（暗黑酋雷姆）不再重复本体
      check('Mega / primal forms compose with the official prefix (no base repeat)',
        zhFormOf('妙蛙花', 'Méga') === '超级妙蛙花' && zhFormOf('胡地', 'Méga X') === '超级胡地X' &&
        zhFormOf('胡地', 'Méga Y') === '超级胡地Y' && zhFormOf('固拉多', 'Primo') === '原始固拉多' &&
        zhFormOf('皮丘', 'Troizépi') === '刺刺耳皮丘' && zhFormOf('酋雷姆', 'Kyurem Noir') === '暗黑酋雷姆' &&
        zhFormOf('胡帕', 'Hoopa Déchaîné') === '解放胡帕' && zhFormOf('骑拉帝纳', 'Forme Originelle') === '骑拉帝纳·起源形态' &&
        zhFormOf('阿尔宙斯', 'Feu') === '阿尔宙斯·' + ZH_TYPES.fire,
        [zhFormOf('妙蛙花', 'Méga'), zhFormOf('皮丘', 'Troizépi'), zhFormOf('酋雷姆', 'Kyurem Noir'), zhFormOf('骑拉帝纳', 'Forme Originelle')]);
      const megaHit = Object.entries(data.forms || {}).find(([, f]) => f.mega && ZH_SPECIES[f.base]) || null;
      check('a Mega species id renders the composed Chinese mega name',
        !!megaHit && displayName(+megaHit[0]) === zhFormOf(ZH_SPECIES[megaHit[1].base], megaHit[1].form) &&
        !displayName(+megaHit[0]).includes('·超级') && !displayName(+megaHit[0]).includes(' '),
        megaHit && [megaHit[0], displayName(+megaHit[0])]);
      // v0.6 数据形状：6 个地区（卡洛斯图鉴 650-721），卡洛斯章节与其地名全部汉化
      const kalosIdx = data.chapters.map((c, i) => [(c.reg || 'kanto') === 'kalos', i]).filter(([ok]) => ok).map(([, i]) => i);
      const kalosZones = kalosIdx.flatMap(i => (data.chapters[i].steps || []).map(s => s.name).filter(Boolean));
      const hasHan = s => /[㐀-鿿]/.test(s || '');
      check('v0.6 parses Kalos and every Kalos chapter / zone name has a Chinese label',
        data.regions.length >= 6 && !!data.regions.find(r => r.key === 'kalos' && r.dex && r.dex[0] === 650) &&
        kalosIdx.length >= 18 && data.chapters.length >= 102 &&
        kalosIdx.every(i => hasHan(zhChapterName(data.chapters[i].name))) &&
        kalosZones.every(z => hasHan(zhZoneName(z))),
        [data.regions.map(r => r.key).join(','), kalosIdx.length, data.chapters.length,
         kalosZones.filter(z => !hasHan(zhZoneName(z))).slice(0, 5).join(','),
         kalosIdx.filter(i => !hasHan(zhChapterName(data.chapters[i].name))).join(',')]);
      const farmHits = FARM_SECTIONS.flatMap(sec => sec.picks.map(p => [p.key, chapterForLoop(p.loop)]));
      check('every farm pick maps to a chapter in the bundle',
        farmHits.every(([, hit]) => !!hit && !!hit.step), farmHits.map(([k, hit]) => k + ':' + (hit ? hit.ch : 'none')));

      // a league's loop is filed under "L" (not its chapter index), its map row is data-ch="L"
      const lgCh = data.chapters.findIndex(c => c.league), plainCh = data.chapters.findIndex(c => !c.league);
      check('league loop, row and position use the game\'s league keys',
        lgCh >= 0 && hasLoop({ adv: { loops: ['L'] } }, lgCh) === ((data.chapters[lgCh].reg || 'kanto') === 'kanto')
        && chapterRowKey(lgCh) === 'L' && chapterRowKey(plainCh) === String(plainCh)
        && hasLoop({ adv: { loops: [plainCh] } }, plainCh) && !hasLoop({ adv: { loops: [lgCh] } }, lgCh)
        && onChapter({ adv: { chapter: leagueChapters(data, lgCh).slice(-1)[0] } }, leagueChapters(data, lgCh)[0]),
        [lgCh, loopKeyOf(lgCh), plainCh, loopKeyOf(plainCh)]);
      const t0 = 1e12, pen = { mons: [{ mon: { id: DITTO_ID } }, { mon: { id: 1 } }], eggGoal: 3600000, egg: 1800000, tick: t0 - 600000 };
      check('laying timer: goal - egg - time since the last tick', layingLeft(pen, t0) === 1200000
        && layingLeft({ ...pen, mons: [] }, t0) === null && layingLeft({ ...pen, eggGoal: 0 }, t0) === null
        && layingLeft({ ...pen, egg: 3600000 }, t0) === 0 && hmDuration(1200000) === '0时20分' && hmDuration(4500000) === '1时15分',
        [layingLeft(pen, t0), hmDuration(1200000)]);
      const penTile = document.createElement('div');
      penTile.innerHTML = '<div class="pen-row pen-xp" title="level">等级<span class="n">48 %</span></div>'
        + '<div class="pen-row" title="family"><b class="xp-tag">+经验值</b>家族<span class="n">2 %</span></div>'
        + '<div class="pen-row off" title="no egg">不生蛋<span class="n">—</span></div>'
        + '<div class="pen-row" title="egg">蛋<span class="n">6 %</span></div>';
      check('the laying timer picks the egg row, never the level / family / hint row',
        daycareEggRow(penTile)?.getAttribute('title') === 'egg'
        && daycareEggRow(document.createElement('div')) === null && daycareEggRow(null) === null,
        daycareEggRow(penTile)?.getAttribute('title'));
      const laidRow = daycareEggRow(penTile);
      laidRow.insertBefore(Object.assign(document.createElement('b'), { className: 'xp-tag pcopt-lay' }), laidRow.querySelector('.n'));
      check('my own laying tag never hides the egg row it sits in (no add / remove flicker)',
        daycareEggRow(penTile) === laidRow, daycareEggRow(penTile)?.getAttribute('title'));
      const lan = [{ berries: ['lansat-berry'] }], bag = { 'lansat-berry': 3 };
      const room = left => berryPlan({ buffs: { money: { key: 'lansat-berry', until: t0 + left } }, items: bag }, lan, t0);
      const stackN = berryStack(), stackMs = berryMinMs();
      check('berry plan: warns only when the buff is off, eats up to the game stack',
        berryPlan({ buffs: {}, items: bag }, lan, t0)[0]?.eat === 3
        && berryPlan({ buffs: {}, items: { 'lansat-berry': 40 } }, lan, t0)[0]?.eat === stackN
        && room(stackMs).length === 0 && berryPlan({ buffs: {}, items: {} }, lan, t0)[0]?.eat === 0
        && berryPlan({ buffs: {}, items: bag }, [{ berries: [] }], t0).length === 0,
        [berryPlan({ buffs: {}, items: bag }, lan, t0)[0], stackN]);
      check('berry plan reads family / name / gain from the bundle config',
        (() => {
          const row = berryPlan({ buffs: {}, items: bag }, lan, t0)[0];
          const cfg = data.cfg.BUFF_BERRIES?.['lansat-berry'];
          return !!cfg && row.family === cfg.family && row.name === zhBerry('lansat-berry')
            && row.gain.includes(String(cfg.mult)) && berryPlan({ buffs: {}, items: bag }, [{ berries: ['not-a-berry'] }], t0).length === 0;
        })(),
        { family: berryPlan({ buffs: {}, items: bag }, lan, t0)[0]?.family, gain: berryPlan({ buffs: {}, items: bag }, lan, t0)[0]?.gain });
      check('berry guide: Chinese name and effect text for every BUFF_BERRIES row',
        (() => {
          const keys = Object.keys(data.cfg.BUFF_BERRIES || {});
          return keys.length > 0 && keys.every(k => ZH_BERRY[k] && berryGain(data, k));
        })(),
        { missing: Object.keys(data.cfg.BUFF_BERRIES || {}).filter(k => !ZH_BERRY[k] || !berryGain(data, k)).join(',') });
      check('berry guide: plain Razz is gone from every v0.6 source, the golden one replaces it',
        (() => {
          const town = data.cfg.TOWN_EVENT?.itemWeights || {}, ug = data.cfg.UNDERGROUND?.LOOT?.ITEMS || [];
          const shopIds = (data.cfg.TOWER_SHOP || []).map(s => s.id);
          const gone = k => !(k in town) && !shopIds.includes(k) && !ug.some(r => r.id === k || (r.of || []).includes(k));
          return gone('razz-berry') && !gone('golden-razz-berry')
            && FARM_SECTIONS.flatMap(s => s.picks).every(p => !(p.items || p.berries || []).includes('razz-berry'));
        })(),
        { town: Object.keys(data.cfg.TOWN_EVENT?.itemWeights || {}).join(','), shop: (data.cfg.TOWER_SHOP || []).length, ug: (data.cfg.UNDERGROUND?.LOOT?.ITEMS || []).length });
      check('berry sources: badge gate from BERRY_BADGES, tower price and the underground band floor',
        (() => {
          const starf = berrySources(data, 'starf-berry').join('|');
          const badges = data.cfg.BERRY_BADGES?.['starf-berry'];
          const shop = (data.cfg.TOWER_SHOP || []).find(s => s.id === 'starf-berry');
          const row = (data.cfg.UNDERGROUND?.LOOT?.ITEMS || []).find(r => r.id === 'starf-berry');
          const band = (data.cfg.UNDERGROUND?.LOOT?.BANDS || [])[Math.max(0, (row?.w || []).findIndex(w => w > 0))];
          return berrySources(data, 'starf-berry').length === 3
            && starf.includes(`${badges} 枚徽章`) && starf.includes(String(shop.price))
            && starf.includes(`地下远征 ${row.guard ? '守卫层' : '挖墙'} · 约 ${band} 层起`)
            && berrySources(data, 'rowap-berry').join('|').includes('游走') && berrySources(data, 'razz-berry').length === 0;
        })(),
        { starf: berrySources(data, 'starf-berry'), rowap: berrySources(data, 'rowap-berry') });
      check('cells: the bundle gate is a counted item on the Zygarde zone',
        (() => {
          const C = data.cfg.CELLS || {}, gate = itemGateZone(C.item);
          return !!C.item && C.owns.length === 2 && gate?.zone.id === 718 && gate.clause.kind === 'items'
            && gate.clause.item === C.item && gate.clause.need === C.need
            && eliteNeeds(gate.zone, data).includes(C.need + ' 枚');
        })(),
        { cfg: data.cfg.CELLS, needs: itemGateZone(data.cfg.CELLS?.item) && eliteNeeds(itemGateZone(data.cfg.CELLS.item).zone, data) });
      check('legend conds naming a shared object resolve through the bundle',
        (() => {
          const rows = [249, 250].map(id => state.legends?.zones?.find(z => z.id === id));
          return rows.every(z => z && typeof z.cond === 'object' && z.cond.kind === 'owns'
            && (z.cond.ids || []).length === 3 && !eliteNeeds(z, data).includes('仅需基础捕获'));
        })(),
        [249, 250].map(id => {
          const z = state.legends?.zones?.find(x => x.id === id);
          return z && { kind: typeof z.cond, needs: eliteNeeds(z, data) };
        }));
      check('cell card: silent before the region, gated without both species, counts the bag and the stash',
        (() => {
          const C = data.cfg.CELLS || {}, need = C.need || 100, rate = C.rate || .05;
          const first = chaptersOf(data, C.region || 'kalos')[0] ?? 0;
          const pair = (C.owns || []).map(id => ({ uid: 'c' + id, id }));
          const pre = cellsHtml({ adv: { unlocked: Math.max(0, first - 1), loops: [] }, mons: [], items: {} });
          const gated = cellsHtml({ adv: { unlocked: first, loops: [] }, mons: [], items: {} });
          const farm = cellsHtml({ adv: { unlocked: first, loops: [] }, mons: pair, items: { [C.item]: 20 } });
          const full = cellsHtml({ adv: { unlocked: first, loops: [] }, mons: pair, items: { [C.item]: need } });
          const stash = cellsHtml({ adv: { unlocked: first, loops: [] }, mons: pair, items: {}, link: { stash: { items: { [C.item]: need } } } });
          return pre === '' && gated.includes('不会掉落') && !gated.includes('约还需')
            && farm.includes('20/' + need)
            && farm.includes('约还需 ' + Math.ceil((need - 20) / rate) + ' 场野生胜利')
            && full.includes('已集齐') && stash.includes('已集齐');
        })(),
        { card: cellsHtml({ adv: { unlocked: 999, loops: [] }, mons: (data.cfg.CELLS?.owns || []).map(id => ({ uid: 'c' + id, id })), items: { 'zygarde-cell': 20 } }) });
      check('level timer: rate over the sample window, XXdYYhZZ format',
        xpRate([{ t: 0, total: 0 }, { t: 3600000, total: 36000 }]) === 36000 / 3600000
        && xpRate([{ t: 0, total: 0 }, { t: 60000, total: 5 }]) === null && xpRate([{ t: 0, total: 5 }, { t: 3600000, total: 5 }]) === null
        && dhm(((25 * 60) + 5) * 60000) === '1天01时05分' && dhm(125 * 60000) === '2时05分' && dhm(9 * 60000) === '9分钟',
        [dhm(((25 * 60) + 5) * 60000), dhm(125 * 60000)]);

      // a fire/steel boss is immune to both poison and burn: the game's early return, no para credit
      const immBoss = { mon: { id: 6, level: cap, types: ['fire', 'steel'] }, hp: 10000 };
      const immPlan = legendStatusPlan({ proj: { id: 143, level: cap, types: ['normal'] } }, immBoss, 0, eng, data);
      check('fire+steel boss gets no DoT and no para credit', immPlan.dot === 0 && immPlan.para === 0, immPlan);

      // a zone with no counter / burst move still hits back: counter = median STAB move, burst = best move
      const plainZone = legendZones().find(z => !z.counter && !z.burst && data.species[z.id]);
      if (!plainZone) check('boss without counter/burst still counters and bursts', false, 'no such zone in the parsed bundle');
      else {
        const pb = legendBoss(plainZone, 0, [], eng, data);
        const victim = { id: 143, level: cap, types: data.species[143]?.types || ['normal'] };
        const lz = data.cfg.LEGEND_ZONE || {};
        const normalOnly = eng.bestDamage(pb.mon, victim) / data.cfg.TEAM_SIZE * pb.powerKnob;
        const cm = zoneCounterMove(pb.mon, victim, plainZone, eng, data);
        check('boss without counter/burst still counters and bursts',
          !!cm && pb.damageTo(victim) > normalOnly * 2,
          { counter: cm && cm.key, hit: pb.damageTo(victim), normalOnly, counterMult: lz.COUNTER, rage: lz.RAGE });
      }
      // the game's guard node: statMult = GUARD_MULT on every stat, HP included (never a lone hpMult)
      const guardTheme = (data.cfg.UNDERGROUND?.THEMES || [])[0];
      if (guardTheme) {
        const guards = undergroundFoes(guardTheme, data, save);
        const g = guards[0];
        const plain = { id: g.id, level: g.level, types: data.species[g.id].types };
        const scaled = { ...plain, statMult: g.statMult };
        const a = eng.statsOf(plain), b = eng.statsOf(scaled);
        check('underground guards double every stat', !!g && g.statMult === (data.cfg.UNDERGROUND?.GUARD_MULT ?? 2)
          && g.hpMult === 1 && b.atk >= a.atk * 1.99 && b.spd >= a.spd * 1.99 && eng.maxHp(scaled) >= eng.maxHp(plain) * 1.99,
          { id: g.id, statMult: g.statMult, hpMult: g.hpMult, base: a, scaled: b });
      }
      // the dispatched expedition: everything the card prints is read off the save's own run record and
      // CONFIG.UNDERGROUND, so these cases pin the curve, the clock and the reveal boundary
      const U = data.cfg.UNDERGROUND || {};
      if (U.LOOT?.BANDS?.length && U.THEMES?.length) {
        const T = Date.now(), step = U.STEP_MS ?? 2800, fr = U.FOE_RANKS || {}, every = U.GUARD_EVERY ?? 10;
        const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(T);
        const mkSave = over => {
          const base = {
            adv: { badges: [U.OPEN_BADGE] }, mons: [], items: { 'event-shard': 400 },
            under: { day: dayKey, sent: 2, used: { 'u-1': 1 }, best: 120, extra: 1, next: { 1: 'crystal' }, miles: { 100: 1 }, slots: [] }
          };
          const { under, ...rest } = over || {};
          return { ...base, ...rest, under: { ...base.under, ...(under || {}) } };
        };
        const q0 = underQuota(mkSave(), T);
        check('expedition quota rolls with the Paris day, not with the save',
          underDay(mkSave({ under: { day: '2020-01-01', sent: 7, used: { 'u-1': 1 }, best: 120 } }), T).sent === 0
          && Object.keys(underDay(mkSave({ under: { day: '2020-01-01', sent: 7, used: { 'u-1': 1 } } }), T).used).length === 0
          && underDay(mkSave({ under: { day: '2020-01-01', sent: 7, best: 120 } }), T).best === 120
          && q0.left === q0.perDay - 2 && underQuota(mkSave({ under: { day: '2020-01-01', sent: 7, extra: 1, slots: [] } }), T).left === q0.perDay
          && underQuota({}, T) === null,
          { perDay: q0.perDay, sent: q0.sent, left: q0.left });
        check('bought bays add runs and slots up to the price list, and the record unlocks start depths',
          q0.bought === 1 && q0.perDay === (U.PER_DAY ?? 8) + (U.PER_BOUGHT?.[0] ?? 0)
          && q0.gain === (U.PER_BOUGHT?.[1] ?? 0) && q0.price === U.SLOT_BUY?.[1]
          && q0.bays === (U.SLOTS ?? 1) + 1 && q0.starts.join(',') === [1, 25, 50, 75, 100].join(',')
          && underQuota(mkSave({ under: { day: dayKey, extra: 9, slots: [] } }), T).price === null,
          { perDay: q0.perDay, bays: q0.bays, price: q0.price, starts: q0.starts });
        const f1 = underFloor(1), fc = underFloor(underLevelCap()), fG = underFloor(every), fR = underFloor(fr.FROM + (fr.EVERY ?? 50) / 2);
        check('floor curve caps the level and stacks rank, guard and the deep multiplier',
          f1.level === (U.LV0 ?? 30) && f1.band === null && f1.rank === 0 && f1.scale === 1 && !f1.guard
          && fc.level === 100 && underFloor(2).level === Math.round((U.LV0 ?? 30) + (U.STEP ?? .7))
          && underFloor((fr.FROM ?? 100) - 1).band === null && underFloor(fr.FROM).band?.low === 0
          && underFloor(fr.FROM).band?.p === 0 && fR.band?.high === 1 && Math.abs(fR.rank - .5) < 1e-9
          && Math.abs(fR.scale - Math.pow(data.cfg.RANK_STAT ?? 1, .5)) < 1e-9
          && fG.guard && !fG.band && fG.scale === (U.GUARD_MULT ?? 2)
          && underFloor(fr.FROM + (U.RANK_MAX ?? 5) * (fr.EVERY ?? 50)).band?.low === (U.RANK_MAX ?? 5)
          && underFloor(fr.FROM + (U.RANK_MAX ?? 5) * (fr.EVERY ?? 50) + 50).statMult === 1 + 50 * (fr.AFTER || 0)
          && underFloor(((U.EXTRA_FIGHTS || {}).TO ?? 400) + 1).extra === (U.EXTRA_FIGHTS?.MAX ?? 2)
          && underFloor((((U.EXTRA_FIGHTS || {}).FROM ?? 250) + ((U.EXTRA_FIGHTS || {}).TO ?? 400)) / 2).extra === (U.EXTRA_FIGHTS?.MAX ?? 2) / 2,
          { cap: underLevelCap(), f2: underFloor(2).level, deep: underFloor(400).statMult, rank: fR.rank });
        check('one floor costs the start depth wall time times the survivors multiplier',
          underWallMs(1, 3) === (U.WALL_MS ?? 45e3) && underWallMs(25, 3) === U.WALL_FROM?.[25]
          && underWallMs(25, 1) === U.WALL_FROM?.[25] * (U.WALL_SLOW?.[1] ?? 1.8)
          && underWallMs(25, 0) === underWallMs(25, 1) && underWallMs(300, 3) === (U.WALL_MS ?? 45e3)
          && Math.abs(underFloorMs(25, 3) - ((U.FLOOR_EXTRA ?? .83) * step + U.WALL_FROM?.[25])) < 1
          && Math.abs(underFloorMs(1, 2) - ((U.FLOOR_EXTRA ?? .83) * step + (U.WALL_MS ?? 45e3) * (U.WALL_SLOW?.[2] ?? 1.2))) < 1,
          { wall: underWallMs(25, 3), slow: underWallMs(25, 2), floorMs: underFloorMs(25, 3) });
        check('start depth buys the payout multiplier and a stale lm drops back to 1',
          underMult(1, U.LOOT_MULT) === (U.LOOT_MULT ?? 1.2) && underMult(1, null) === ((U.START_BONUS && +U.START_BONUS[1]) || 1)
          && Math.abs(underMult(150, U.LOOT_MULT) - (U.START_BONUS?.[150] ?? 1) * (U.LOOT_MULT ?? 1.2)) < 1e-9
          && underMult(150, 99) === (U.START_BONUS?.[150] ?? 1) && underMult(50, 7) === (U.START_BONUS?.[50] ?? 1),
          { m1: underMult(1, U.LOOT_MULT), m150: underMult(150, U.LOOT_MULT), stale: underMult(150, 99) });
        const e10 = underExpect(1, every, 1);
        check('the floors still ahead pay FIGHT on every one and GUARD_SHARDS on the guard only',
          e10.money === (U.LOOT.FIGHT?.[0] ?? 0) * every && e10.shards === (U.LOOT.GUARD_SHARDS?.[0] ?? 0)
          && e10.guards === 1 && e10.rolls === (U.LOOT.WALL_ROLLS ?? 2) * every + (U.LOOT.GUARD_ROLLS ?? 2)
          && e10.extra === 0 && underExpect(1, 0, 1) === null && underExpect(every + 1, every, 1) === null
          && underExpect(1, 1, 1).money === (U.LOOT.FIGHT?.[0] ?? 0) && underExpect(1, 1, 1).guards === 0
          && underExpect(1, 1, 1).rolls === (U.LOOT.WALL_ROLLS ?? 2)
          && underExpect(every, every, 1).shards === (U.LOOT.GUARD_SHARDS?.[0] ?? 0),
          { money: e10.money, shards: e10.shards, rolls: e10.rolls });
        const run = {
          bay: 0, from: 1, lm: U.LOOT_MULT, theme: U.THEMES[0].key, start: T, end: T + 2e7,
          mons: [{ uid: 'u-1', id: 41, level: 20 }],
          res: { floors: 3, at: [42, 84, 126], loot: [[{ k: 'money', n: 100 }], [{ k: 'shards', n: 7 }], [{ k: 'item', id: 'starf-berry' }], [], [], []] }
        };
        const p2 = underProgress(run, T + 90 * step), pEnd = underProgress(run, T + 3e7), pBack = underProgress({ ...run, recalled: T + 50 * step }, T + 3e7);
        check('depth comes from the save clock and a recall keeps the floors already walked',
          p2.floor === 2 && !p2.done && p2.next === T + 126 * step && p2.goal === 3
          && pEnd.done && !pEnd.recalled && pEnd.floor === 3
          && pBack.done && pBack.recalled && pBack.floor === 1
          && underTaken(run.res, 2).money === 100 && underTaken(run.res, 2).shards === 7 && !underTaken(run.res, 2).items
          && underTaken(run.res, 3).items === 1 && underTaken(run.res, 0).money === 0,
          { live: p2, end: pEnd, back: pBack, taken: underTaken(run.res, 2) });
        const withRun = mkSave({ under: { slots: [run] } });
        const card = underExpHtml(withRun, T + 90 * step);
        check('expedition card: silent before the badge, one row per bay with depth, ETA and vein names in Chinese',
          underExpHtml({ adv: { badges: [] }, under: { day: dayKey, slots: [] } }, T) === ''
            && underExpHtml({}, T) === ''
            && card.includes('地下通道远征') && card.includes('还能派') && card.includes('槽位 1')
            && card.includes('2/3 层') && card.includes('下一层') && card.includes(zhUgTheme(U.THEMES[0]))
            && card.includes('槽位 2') && card.includes('空闲') && card.includes('水晶坑道')
            && card.includes('第 150 层起跑') && card.includes('需最深 150 层') && card.includes('地下碎片')
            && card.includes('层保底') && card.includes('剩下 1 层保底') && card.includes('次掷骰') && !/保底\s*₽\d+\.\d/.test(card),
          { head: (card.match(/<small>([^<]*)<\/small>/) || [])[1], rows: (card.match(/槽位 \d[^<]*/g) || []).slice(0, 3) });
        check('expedition card repaints on depth and not on idle ticks',
          underUiSig(withRun, T + 88 * step) === underUiSig(withRun, T + 89 * step)
            && underUiSig(withRun, T + 90 * step) !== underUiSig(withRun, T + 130 * step)
            && underUiSig({ adv: { badges: [] }, under: { slots: [] } }, T) === '',
          { a: underUiSig(withRun, T + 88 * step), b: underUiSig(withRun, T + 130 * step) });
      } else {
        check('expedition card has an underground table to read', false, 'CONFIG.UNDERGROUND missing');
      }

      if (zone) {
        // v0.6 elite rework: an elite fight (tier ≥ 1) takes its knobs from ELITE.BASE × ELITE_ADJ, while the
        // row's own hp/power are the raid/event knobs (the game's knobs() vs eliteKnobs()). tier 0 keeps the row.
        const pz = legendZones().find(z => data.species[z.id] && typeof z.power === 'number' && state.legends?.eliteAdj?.[z.id]);
        if (!pz) check('elite power comes from ELITE_ADJ, the row knob is raid-only', false, 'no zone with both a row power and an ELITE_ADJ row');
        else {
          const E = data.cfg.ELITE || {};
          const a = (state.legends.eliteAdj[pz.id] || [])[0] || [1, 1];
          const b0 = legendBoss(pz, 0, [], eng, data);
          const b1 = legendBoss(pz, 1, [], eng, data);
          check('elite power comes from ELITE_ADJ, the row knob is raid-only', !!b0 && !!b1
            && Math.abs(b0.powerKnob - pz.power) < 1e-9
            && Math.abs(b1.powerKnob - (E.BASE?.power ?? 1) * a[1] * (E.POWER?.[1] ?? 1)) < 1e-9
            && state.legends?.zonePower?.[pz.id] === pz.power,
            { zone: pz.id, rowPower: pz.power, raidKnob: b0 && b0.powerKnob, eliteKnob: b1 && b1.powerKnob, adj: a });
        }
        const tier0 = state.legTier;
        state.legTier = 0;
        const pool = legendCandidates(zone, 0);
        const awayForPool = awayUids(save);
        const poolWant = save.mons.filter(m => !awayForPool.has(m.uid) && data.species[m.id]).length;
        check('legend pool keeps every owned mon regardless of level', pool.length === poolWant, { pool: pool.length, want: poolWant });
        check('legend pool includes sub-100 mons',
          save.mons.every(m => !data.species[m.id] || m.level >= cap) || pool.some(c => !(c.mon.level >= cap)), { pool: pool.length });
        const team = pickLegendTeam(pool, zone, 0, eng, data);
        state.legTier = 1;
        const elitePool = legendCandidates(zone, 1);
        const elite = pickLegendTeam(elitePool, zone, 1, eng, data, 6);
        state.legTier = tier0;
        check('legend team is one per species', onePerSpecies(team), team.map(c => c.species.id));
        check('elite team respects ELITE.LEGENDS',
          elite.filter(isLegend).length <= (data.cfg.ELITE?.LEGENDS ?? 1), elite.map(c => c.species.id));
        const refined = refineLegendTeam(team, pool, zone, 0, eng, data, 600);
        check('legend refine never lowers the score', refined.gain >= -1e-9, { gain: refined.gain });
        check('refined team stays one per species', onePerSpecies(refined.team));

        // a shiny and a plain copy of one species: at most one may be picked
        const base = pool[0];
        if (base) {
          const shiny = { ...base, mon: { ...base.mon, uid: base.mon.uid + ':shiny' }, proj: { ...base.proj, shiny: true } };
          const pair = pickLegendTeam([base, shiny, ...pool.slice(1)], zone, 0, eng, data, 6);
          check('shiny + plain of one species never both picked', pair.filter(c => c.species.id === base.species.id).length <= 1);
        }

        // two legendaries: capped at an elite tier, uncapped outside
        const synth = (id, uid) => {
          const sp = data.species[id];
          const proj = { id, level: cap, types: sp.types };
          return { mon: { uid, id, level: cap, shiny: false }, base: { id, shiny: false, types: sp.types }, proj, species: sp, hp: eng.maxHp(proj), hpCur: eng.maxHp(proj) };
        };
        const legends = Object.values(data.species).filter(legendSp).slice(0, 2);
        if (legends.length === 2) {
          const two = legends.map((sp, i) => synth(sp.id, 'selftest-leg-' + i));
          const capped = pickLegendTeam(two, zone, 1, eng, data, 2);
          const open = pickLegendTeam(two, zone, 0, eng, data, 2);
          check('elite caps the legendaries', capped.filter(isLegend).length <= 1, capped.map(c => c.species.id));
          check('no legend cap outside elite', open.filter(isLegend).length === 2, open.map(c => c.species.id));
        }
      }

      // v0.6 legend tables: the zone rows carry their own knobs, the roam rows ride along, and the
      // Mega raids are a third literal (the old ELITE_P table is gone from the bundle, so we no longer parse it)
      if (state.legends) {
        const lg = state.legends;
        const kalosZones = (lg.zones || []).filter(z => z.region === 'kalos').map(z => z.id);
        check('the v0.6 legend tables parse (zones, roam, Mega raids, row knobs)',
          (lg.zones || []).length >= 60 && lg.zones.filter(z => z.roam).length >= 8
          && (lg.megas || []).length >= 8 && (lg.megas || []).every(m => m.mega && m.region === 'kalos' && data.species[m.id])
          && lg.zones.every(z => typeof z.power === 'number' && typeof z.hp === 'number')
          && Object.keys(lg.zonePower || {}).length >= 60 && Object.keys(lg.zoneHp || {}).length >= 60
          && kalosZones.includes(719) && data.species[719],
          { zones: (lg.zones || []).length, roam: lg.zones.filter(z => z.roam).length,
            megas: (lg.megas || []).length, kalos: kalosZones,
            rowKnobs: Object.keys(lg.zonePower || {}).length, rowHp: Object.keys(lg.zoneHp || {}).length });
        // v0.6 elite rework: the tier curve moved out of CONFIG.ELITE.HP/POWER into ELITE_ADJ/ELITE_CHROMA
        const E = data.cfg.ELITE || {};
        const tiers = E.TIERS || [1, 2, 3, 4, 5];
        const adjN = Object.keys(lg.eliteAdj || {}).length, chrN = Object.keys(lg.eliteChroma || {}).length;
        check('the elite knob tables ELITE_ADJ / ELITE_CHROMA parse', adjN >= 60 && chrN >= 50
          && Object.values(lg.eliteAdj).every(r => r.length >= tiers.length && r.every(p => p.length === 2 && p.every(Number.isFinite)))
          && Object.values(lg.eliteChroma).every(p => p.length === 2 && p.every(Number.isFinite)),
          { adjN, chrN, base: E.BASE });
        check('CONFIG.ELITE.HP/POWER stayed the flat 1s (the curve is in ELITE_ADJ, not here)',
          tiers.every(t => (E.HP?.[t] ?? 1) === 1 && (E.POWER?.[t] ?? 1) === 1), { HP: E.HP, POWER: E.POWER });
        // v0.6.22 renamed the ✦ table to $a, and a name with $ is a regex anchor that matches nothing, so the
        // identifier must be escaped (rxId) or the table parses to {} and the rank-✦ knobs silently disappear.
        check('解析器吃得住带 $ 的最小化名（v0.6.22 把 ✦ 表改名 $a）', (() => {
          const probe = ',Qb=1,$id={144:[.83,1],145:[.9,1.05]},Zc=2,$id2={a:1}';
          const lits = defLiterals(probe, '$id', '{').map(l => evalLit(l));
          return lits.length === 1 && !!lits[0] && lits[0][144][0] === .83
            && Object.keys(lits[0]).every(k => Array.isArray(lits[0][k]) && lits[0][k].length === 2)
            && rxId('$id') === '\\$id';
        })(), { via: 'rxId' });
        const span = 1 + (data.cfg.ENEMY_HP_PER_ALLY ?? .7) * ((data.cfg.TEAM_SIZE ?? 6) - 1);
        const knobBad = [];
        for (const id of [145, 144, 483, 491, 719]) {
          const z = (lg.zones || []).find(x => x.id === id);
          if (!z) { knobBad.push({ id, why: 'zone row missing' }); continue; }
          const base = eng.maxHp({ id, level: z.level || 100, types: data.species[id]?.types });
          for (const t of tiers) {
            const a = (lg.eliteAdj?.[id] || [])[t - 1] || [1, 1];
            const boss = legendBoss(z, t, [], eng, data);
            if (!boss) { knobBad.push({ id, t, why: 'no boss' }); continue; }
            const want = Math.floor(base * span * ((E.BASE?.hp ?? 6) * a[0] * (E.HP?.[t] ?? 1)));
            if (Math.abs(boss.hp - want) > 1) knobBad.push({ id, t, got: boss.hp, want });
          }
        }
        check('an elite boss takes ELITE.BASE.hp × ELITE_ADJ[tier-1], not the zone row (raid-only)',
          knobBad.length === 0, knobBad.slice(0, 4));
        check('the ✦ header parses as tier 6, above rank V',
          eliteTier('Élite ✦') === 6 && eliteTier('精英✦（V 阶、异色）') === 6 && eliteTier('Élite III') === 3,
          { fr: eliteTier('Élite ✦'), zh: eliteTier('精英✦（V 阶、异色）'), iii: eliteTier('Élite III') });
        check('the ✦ row multiplies rank V by its ELITE_CHROMA knobs', (() => {
          const z = (lg.zones || []).find(x => lg.eliteChroma?.[x.id]);
          if (!z) return false;
          const b5 = legendBoss(z, 5, [], eng, data), b6 = legendBoss(z, 6, [], eng, data);
          return !!b5 && !!b6 && Math.abs(b6.hp - Math.floor(b5.hp * lg.eliteChroma[z.id][0])) <= 1
            && b6.resist === b5.resist;
        })(), { id: (lg.zones || []).find(x => lg.eliteChroma?.[x.id])?.id });
        check('the ✦ row shows every tier chip as done',
          eliteTierChips(6).every(x => x === 'done') && eliteTierChips(3).join(',') === 'done,done,done,next,todo',
          { six: eliteTierChips(6), three: eliteTierChips(3) });
      } else check('the v0.6 legend tables parse (zones, roam, Mega raids, row knobs)', false, 'no legends table parsed');

      // the elite chart: every parsed zone once, gates first, legal carries, progress chips
      if (state.legends?.zones?.length) {
        const chart = eliteChronology(data, state.legends);
        const chartIds = chart.map(r => r.zone.id);
        const at = id => chartIds.indexOf(id);
        check('elite chart covers every parsed legend zone',
          chart.length === state.legends.zones.length && new Set(chartIds).size === chart.length
          && state.legends.zones.every(z => chartIds.includes(z.id)),
          { rows: chart.length, zones: state.legends.zones.length, roam: state.legends.zones.filter(z => z.roam).length });
        const gateBad = chart.filter((r, i) => [...r.deps.keys()].some(id => at(id) < 0 || at(id) >= i));
        // the verified chronology, every parsed row in order (v0.6: 64 zones, score = per-row hp/power)
        const order = '484,483,249,487,643,644,151,48701,721,379,488,145,150,144,638,486,648,480,494,382,'
          + '646,64602,385,377,64601,251,378,146,384,645,64501,383,639,485,717,482,245,647,380,716,64801,'
          + '250,719,718,243,641,64101,642,64201,381,491,649,64901,64904,64903,64902,244,386,640,492,49201,'
          + '481,720,72001';
        check('elite chart puts every gate row before its dependents',
          !gateBad.length
          && chartIds.join(',') === order,
          { gates: gateBad.map(r => r.zone.id).slice(0, 5), first: chartIds.slice(0, 5), last: chartIds.slice(-4),
            actual: chartIds.join(',') });
        const carryBad = chart.filter((r, i) => {
          const before = new Set(chartIds.slice(0, i));
          if (r.carry.kind === 'T1') return !before.has(r.carry.mon) || !(r.carry.hits >= 2);
          if (r.carry.kind === 'T2') return !before.has(r.carry.mon) || !(r.carry.back <= .5);
          return !(r.carry.types || []).length;
        });
        check('elite chart carries follow the STAB / plug / regular rule', !carryBad.length,
          carryBad.map(r => [r.zone.id, r.carry.kind]).slice(0, 5));
        const synth = { elite: { [chartIds[0]]: { t: 2 } } };
        const synthT = eliteProgressOf(synth, chartIds[0]);
        check('elite progress chips follow save.elite',
          synthT === 2 && eliteTierChips(synthT).join(',') === 'done,done,next,todo,todo',
          { t: synthT, chips: eliteTierChips(synthT) });
      } else check('elite chart covers every parsed legend zone', false, 'legend zones not parsed');

      // the game's own elite Optimize: its greedy, teamApart passes and value formula
      const gcfg = data.cfg;
      const gparts = [
        { uid: 'g-a', id: 1, legend: false, value: 10, dot: 0, para: 0 },
        { uid: 'g-b', id: 2, legend: false, value: 9, dot: 0, para: 0 },
        { uid: 'g-c', id: 3, legend: false, value: 1, dot: 100, para: 0 },
      ];
      check('game greedy takes the best marginal value first',
        gameCounterTeam(gparts, 3, Infinity, gcfg).map(p => p.uid).join(',') === 'g-c,g-a,g-b');
      const gdots = [{ value: 0, dot: 10, para: 0 }, { value: 0, dot: 9, para: 0 }];
      check('game team score weights the sorted dots by STATUS_TEAM',
        Math.abs(gameTeamScore(gdots, gcfg) - (10 * (gcfg.STATUS_TEAM?.[0] ?? 1) + 9 * (gcfg.STATUS_TEAM?.[1] ?? .5))) < 1e-9);
      const glegends = [
        { uid: 'l-1', id: 643, legend: true, value: 100, dot: 0, para: 0 },
        { uid: 'l-2', id: 644, legend: true, value: 90, dot: 0, para: 0 },
        { uid: 'n-1', id: 1, legend: false, value: 1, dot: 0, para: 0 },
      ];
      const gcap = gameCounterTeam(glegends, 2, gcfg.ELITE?.LEGENDS ?? 1, gcfg);
      check('game greedy caps the legendaries',
        gcap.filter(p => p.legend).length <= (gcfg.ELITE?.LEGENDS ?? 1)
        && gcap.some(p => p.uid === 'n-1') && !gcap.some(p => p.uid === 'l-2'), gcap.map(p => p.uid));
      const apart = (gcfg.TEAM_APART || [])[0];
      check('game teamApart reads the bundle pairs',
        !!apart && gameTeamApart(gcfg, { id: apart[0] }, { id: apart[1][0] })
        && gameTeamApart(gcfg, { id: apart[1][0] }, { id: apart[0] })
        && !gameTeamApart(gcfg, { id: apart[0] }, { id: apart[0] }));
      const pairCfg = apart ? gcfg : { ...gcfg, TEAM_APART: [[643, [646]]] };
      const pair = pairCfg.TEAM_APART[0];
      const loopParts = [
        { uid: 'p-a', id: pair[0], legend: false, value: 100, dot: 0, para: 0 },
        { uid: 'p-b', id: pair[1][0], legend: false, value: 90, dot: 0, para: 0 },
        { uid: 'p-c', id: 1, legend: false, value: 1, dot: 0, para: 0 },
        { uid: 'p-d', id: 2, legend: false, value: 1, dot: 0, para: 0 },
      ];
      const looped = gameTeamApartLoop(loopParts, 3, Infinity, pairCfg);
      check('game teamApart drops the first conflicting mon and retries',
        !looped.some(p => p.uid === 'p-b') && looped.some(p => p.uid === 'p-a')
        && looped.every((p, i) => looped.slice(0, i).every(q => !gameTeamApart(pairCfg, p, q))), looped.map(p => p.uid));

      // the engine's move/power/status layer, checked against the game's vs() / an() / Hn() terms
      const sigKey = Object.keys(gcfg.SIGNATURE_POWER || {}).find(k => gcfg.MOVE_POWER_OVERRIDES?.[k] == null);
      if (sigKey) {
        const sigMon = { id: 150, level: cap };
        const [acLo, acHi, acFloor] = gcfg.ACC_CURVE;
        check('engine takes SIGNATURE_POWER for a mon without its own move list',
          eng.movePower(sigKey, sigMon) === gcfg.SIGNATURE_POWER[sigKey]
          && gcfg.SIGNATURE_POWER[sigKey] > (data.moves[sigKey]?.power || 0), { sigKey });
        check('engine keeps the table power while grading a learnset (mon has .learn)',
          eng.movePower(sigKey, { ...sigMon, learn: [] }) === (data.moves[sigKey]?.power || 0));
        check('engine re-reads the accuracy curve on the signature power',
          Math.abs(eng.moveAcc(sigKey, sigMon) - (100 - (100 - acFloor)
            * Math.min(1, Math.max(0, (gcfg.SIGNATURE_POWER[sigKey] - acLo) / (acHi - acLo))))) < 1e-9,
          { sigKey, acc: eng.moveAcc(sigKey, sigMon) });
      } else check('engine takes SIGNATURE_POWER for a mon without its own move list', false, 'no SIGNATURE_POWER parsed');

      // the learnset builder: exception tables read from the bundle, and the ancestor merge a Mega
      // inherits from its base line
      const LA = state.learnAll?.learnAll || {};
      const PRE = state.learnAll?.PREVO || {};
      check('bundle exposes the learnset exception tables',
        !!data.learnExceptions && (data.learnExceptions.borrowParent || []).includes(475)
        && (data.learnExceptions.ownMoves?.[475] || []).includes('false-swipe')
        && (data.learnExceptions.protectedMoves?.[379] || []).includes('iron-head'), data.learnExceptions);
      const megaLines = Object.values(data.species).filter(sp => sp.mega && PRE[sp.baseId] && data.species[PRE[sp.baseId].from]);
      const unmerged = megaLines.filter(sp => {
        const raw = new Set((sp.learn || []).map(l => l[1]));
        return !(LA[sp.id] || []).some(([, k]) => !raw.has(k));
      }).map(sp => sp.id);
      check('Mega learnsets merge the whole ancestor line',
        megaLines.length >= 30 && unmerged.length === 0, { megas: megaLines.length, unmerged: unmerged.slice(0, 8) });
      const gallade = LA[475] || [];
      const kirliaKeys = new Set((LA[PRE[475]?.from] || []).map(([, k]) => k));
      check('Gallade gives up three own moves and takes Kirlia\'s finished list',
        !!PRE[475] && !['feint', 'fury-cutter', 'false-swipe'].some(k => gallade.some(([, x]) => x === k))
        && kirliaKeys.size > 0 && [...kirliaKeys].every(k => gallade.some(([, x]) => x === k)),
        { parent: PRE[475]?.from, kirlia: kirliaKeys.size, gallade: gallade.length });
      check('protected moves survive the redundancy drop',
        gallade.some(([, k]) => k === 'psycho-cut') && (LA[379] || []).some(([, k]) => k === 'iron-head')
        && [480, 481, 482].every(id => (LA[id] || []).some(([, k]) => k === 'mystical-power')));
      check('the Flabébé line reaches moonblast through the merge',
        [669, 670, 671, 66901, 67001, 67101].every(id => !data.species[id]
          || (LA[id] || []).some(([, k]) => k === 'moonblast')));

      const statFxTable = gcfg.STATUS_FX?.STAT || {};
      const fxKeys = Object.entries(statFxTable);
      check('engine applies STATUS_FX.STAT to that one stat on either side',
        fxKeys.length >= 4 && fxKeys.every(([status, [stat, mult]]) => eng.statFx({ status }, stat) === mult
          && eng.statFx({ status }, stat === 'atk' ? 'def' : 'atk') === 1 && eng.statFx({ id: 1 }, stat) === 1), fxKeys);

      // the foe-aware pick is the argmax of the game's own attack term over the learnset
      const wall = { id: 76, level: cap, types: data.species[76]?.types || ['rock'], statMult: { def: 8, spd: 1 } };
      const wallStats = eng.statsOf(wall);
      const testers = Object.keys(state.learnAll?.learnAll || {}).map(Number)
        .filter(id => data.species[id] && state.learnAll.learnAll[id].some(([lv, k]) => lv <= cap && data.moves[k]?.cat === 'phys')
          && state.learnAll.learnAll[id].some(([lv, k]) => lv <= cap && data.moves[k]?.cat === 'spec'))
        .slice(0, 12);
      const offPick = [];
      for (const id of testers) {
        const att = { id, level: cap }, sp = data.species[id], st = eng.statsOf(att);
        let want = null, wantVal = -1;
        for (const [lv, k] of state.learnAll.learnAll[id]) {
          if (lv > cap || gcfg.MOVE_BLACKLIST.includes(k) || !data.moves[k]) continue;
          const power = eng.movePower(k, att);
          if (power <= 0) continue;
          const mv = data.moves[k], phys = mv.cat === 'phys';
          const val = ((2 * cap / 5 + 2) * power * (phys ? st.atk : st.spa)
            / Math.max(1, (phys ? wallStats.def : wallStats.spd) * eng.statFx(wall, phys ? 'def' : 'spd')) / 50 + 2)
            * (eng.moveAcc(k, att) / 100) * stabOf(sp.types, mv.type) * eng.typeEff(mv.type, wall.types);
          if (val > wantVal) { wantVal = val; want = k; }
        }
        const got = eng.bestMove(att, wall.types, wall);
        if (want && got?.key !== want) offPick.push({ id, want, got: got?.key });
      }
      check('engine pick divides by the defence the move category hits', testers.length > 0 && !offPick.length, offPick.slice(0, 4));

      // learnOf(): a banned move leaves the pool unless it is the last attack the mon can use
      const banMon = Object.keys(state.learnAll?.learnAll || {}).map(Number).find(id => {
        const attacks = (state.learnAll.learnAll[id] || []).filter(([lv, k]) => lv <= (data.species[id]?.levelCap || cap)
          && (data.moves[k]?.power || 0) > 0 && !gcfg.MOVE_BLACKLIST.includes(k));
        return attacks.length >= 3;
      });
      if (banMon) {
        const full = (state.learnAll.learnAll[banMon] || []).length;
        const attacks = (state.learnAll.learnAll[banMon] || []).filter(([, k]) => (data.moves[k]?.power || 0) > 0);
        const one = learnOfSim({ id: banMon, level: cap, ban: [attacks[0][1]] });
        const all = learnOfSim({ id: banMon, level: cap, ban: attacks.map(([, k]) => k) });
        check('sim honours the moves the player banned (game learnOf)',
          one.length < full && !one.some(([, k]) => k === attacks[0][1]) && all.length === full,
          { id: banMon, full, banned: attacks[0][1] });
      } else check('sim honours the moves the player banned (game learnOf)', false, 'no mon with 3 attacks');

      // one synthetic mon against a synthetic Mewtwo: Ea × maxHp / Oa, recomputed from the tables
      const vzone = { id: 150, hp: 4.87, power: .415, region: 'kanto', level: cap, counter: 'psychic', burst: 'psystrike' };
      const vboss = gameLegendBoss(vzone, 1, eng, data);
      const vsp = data.species[25];
      const vproj = { id: 25, shiny: false, status: null, level: cap, types: vsp.types, statMult: 1 };
      const vcand = { mon: { uid: 'v-25', id: 25, level: cap }, base: vproj, proj: vproj, species: vsp, hp: eng.maxHp(vproj) };
      const vpart = gamePart(vcand, vboss, eng, data, state.learnAll, { night: false, weather: null });
      const vEa = (att, def, fixed) => {
        const keys = fixed ? [fixed] : (state.learnAll.learnAll[att.id] || [])
          .filter(([lv, key]) => lv <= att.level && !gcfg.MOVE_BLACKLIST.includes(key) && gameMovePower(key, gcfg, state.learnAll) > 0)
          .map(([, key]) => key);
        let best = 0;
        for (const key of keys) {
          const mv = data.moves[key], power = gameMovePower(key, gcfg, state.learnAll);
          if (!mv || power <= 0) continue;
          const st = eng.statsOf(att), dt = eng.statsOf(def), phys = mv.cat === 'phys';
          const stab = stabOf(data.species[att.id]?.types, mv.type);
          const term = (2 * att.level / 5 + 2) * power * (phys ? st.atk : st.spa)
            / Math.max(1, phys ? dt.def : dt.spd) / 50 + 2;
          best = Math.max(best, term * (gameMoveAcc(key, gcfg, state.learnAll, data) / 100) * stab
            * eng.typeEff(mv.type, data.species[def.id].types));
        }
        return best * Math.pow(gcfg.LEVEL_GAP, att.level - def.level);
      };
      const vteam = gcfg.TEAM_SIZE ?? 6, vlz = gcfg.LEGEND_ZONE || {};
      const voa = vEa(vboss.mon, vproj) / vteam
        + (vlz.COUNTER ?? .3) * vEa(vboss.mon, vproj, 'psychic')
        + vteam / (vlz.RAGE ?? 8) * (vlz.BURST ?? 1) * vEa(vboss.mon, vproj, 'psystrike');
      const vwant = vEa(vproj, vboss.mon) * vcand.hp / Math.max(1, voa);
      check('game part value is Ea x maxHp / Oa', Math.abs(vpart.value - vwant) <= 1e-9 * Math.max(1, Math.abs(vwant)),
        { got: vpart.value, want: vwant });

      // the counter fallback takes the WEAKEST qualifying move (Gs sorts ascending)
      const cfMoves = {
        'best-a': { type: 'normal', cat: 'spec', power: 150, acc: 100 },
        'strong-a': { type: 'normal', cat: 'spec', power: 120, acc: 100 },
        'weak-a': { type: 'normal', cat: 'spec', power: 50, acc: 100 },
      };
      const cfData = {
        cfg: { ...gcfg, MOVE_BLACKLIST: [], SIGNATURE_POWER: {}, WEATHER: null, NIGHT_DAMAGE: null },
        species: { 1: { id: 1, types: ['normal'] }, 2: { id: 2, types: ['normal'] } },
        moves: cfMoves, statusMoves: {},
        learnAll: {
          learnAll: { 1: [[1, 'best-a'], [1, 'strong-a'], [1, 'weak-a']] },
          movePower: key => cfMoves[key]?.power || 0, moveAcc: () => 100,
        },
      };
      const cfEng = { moveDamage: (a, d, mv) => mv.power, statsOf: () => ({}) };
      const cfKey = gameCounterKey(
        { id: 1, level: cap, types: ['normal'] }, { id: 2, level: cap, types: ['normal'] },
        null, cfEng, cfData, cfData.learnAll, { night: false, weather: null });
      check('game counter fallback takes the weakest qualifying move', cfKey === 'weak-a', cfKey);

      // taste: the parsed curve, hp excluded and the hated stat discounted
      const tcfg = gcfg.TASTES;
      const taste = { h: 'atk', up: { spa: tcfg?.MAX ?? 25 } };
      check('taste multiplier follows TASTES',
        !!tcfg
        && Math.abs(gameTasteMult(gcfg, taste, 'spa') - (1 + (tcfg.CAP ?? .2))) < 1e-9
        && Math.abs(gameTasteMult(gcfg, taste, 'atk') - (1 - (tcfg.DIS0 ?? .2))) < 1e-9
        && gameTasteMult(gcfg, taste, 'hp') === 1,
        { spa: gameTasteMult(gcfg, taste, 'spa'), atk: gameTasteMult(gcfg, taste, 'atk') });

      // the engine's statMult object scales one stat at a time (the taste bridge)
      const tproj = { id: 25, level: cap, types: data.species[25].types, statMult: { atk: 2, def: .5 } };
      const tbase = eng.statsOf({ ...tproj, statMult: 1 }), tstat = eng.statsOf(tproj);
      check('engine statMult object scales one stat at a time',
        tstat.atk === tbase.atk * 2 && tstat.def === Math.floor(tbase.def / 2) && tstat.hp === tbase.hp,
        { atk: tstat.atk, base: tbase.atk, def: tstat.def });

      // mn's own argmax folds the node weather and the night bonus (not Ea's)
      const mnMoves = {
        'normal-a': { type: 'normal', cat: 'spec', power: 100, acc: 100 },
        'ghost-a': { type: 'ghost', cat: 'spec', power: 100, acc: 100 },
      };
      const mnData = {
        cfg: {
          ...gcfg, MOVE_BLACKLIST: [], SIGNATURE_POWER: {},
          NIGHT_DAMAGE: { ghost: 1.1, dark: 1.1 }, WEATHER: { TYPES: { fog: { damage: { ghost: 1.1 } } } },
        },
        species: { 1: { id: 1, types: ['normal'] }, 2: { id: 2, types: ['normal'] } },
        moves: mnMoves, statusMoves: {},
        learnAll: {
          learnAll: { 1: [[1, 'normal-a'], [1, 'ghost-a']] },
          movePower: key => mnMoves[key]?.power || 0, moveAcc: () => 100,
        },
      };
      const mnAtt = { id: 1, level: cap, types: ['normal'] }, mnDef = { id: 2, level: cap, types: ['normal'] };
      const mnDay = gameMnMove(mnAtt, mnDef, cfEng, mnData, mnData.learnAll, { night: false, weather: null });
      const mnNight = gameMnMove(mnAtt, mnDef, cfEng, mnData, mnData.learnAll, { night: true, weather: null });
      const mnFog = gameMnMove(mnAtt, mnDef, cfEng, mnData, mnData.learnAll, { night: false, weather: 'fog' });
      check('mn takes the night/weather factor into its argmax',
        mnDay?.key === 'normal-a' && mnNight?.key === 'ghost-a' && mnFog?.key === 'ghost-a',
        { day: mnDay?.key, night: mnNight?.key, fog: mnFog?.key });

      // raids: survival-weighted picks, every owned species at the raid cap, game size
      if (data.cfg.RAID) {
        const boss = raidBoss({ id: 25 });
        const picks = raidPicks(boss, save);
        const raidCap = data.cfg.RAID.LEVEL ?? cap;
        const raidWant = new Set(save.mons.filter(m => data.species[m.id]).map(m => m.id)).size;
        check('raid pool keeps every owned species regardless of level', picks.ranked.length === raidWant, { pool: picks.ranked.length, want: raidWant });
        check('raid picks project at the raid cap', picks.ranked.every(x => x.proj.level === raidCap), { cap: raidCap });
        check('raid picks are survival weighted',
          picks.ranked.every((x, i, a) => i === 0 || raidRankScore(a[i - 1], picks.rounds) >= raidRankScore(x, picks.rounds)));
        check('raid picks respect RAID.MINE', picks.team.length <= (data.cfg.RAID.MINE ?? 2), { picks: picks.team.length });
        const glass = { dps: 300, alive: 2 }, tank = { dps: 100, alive: 50 };
        check('2-round glass cannon ranks below a survivor at R=10', raidRankScore(glass, 10) < raidRankScore(tank, 10));
      }

      // roamers: a boss on the marked node, nothing when none is out
      const nodes = [{ type: 'wild', name: 'selftest route', pool: [{ id: 25, w: 1 }], lv: [5, 6], roamer: 243 }];
      const baseSave = { adv: { chapter: 0, nodes }, mons: [{ uid: 'selftest-a', id: 25, level: 50 }], roam: { at: {}, caught: [] } };
      const roamSave = { ...baseSave, roam: { at: { 243: { ch: 0, until: Date.now() + 1e6 } }, caught: [] } };
      const p0 = chapterPlan(data, baseSave)[0];
      const p1 = chapterPlan(data, roamSave)[0];
      const spec = p1 ? rollBattleFoes(p1, data, roamSave, cap) : null;
      check('no roamer out, the plan is unchanged', p0 && p0.roamer == null);
      check('roamer node becomes a level-100 boss',
        !!spec && spec.boss === true && spec.foes[0].hpMult > 1 && spec.foes[0].level >= (data.cfg.ROAMING?.MIN_LEVEL ?? 100),
        spec && { level: spec.foes[0].level, hpMult: spec.foes[0].hpMult });
      const caughtSave = { ...baseSave, roam: { at: { 243: { ch: 0, until: Date.now() + 1e6 } }, caught: [243] } };
      check('caught roamer is not a boss', chapterPlan(data, caughtSave)[0]?.roamer == null);

      // v0.6 mechanics: evolved wild levels, hordes, status resistance, low-level XP (synthetic tables)
      const v6 = {
        cfg: {
          MAX_LEVEL: 100, WILD_EVOLVED_LEVELS: 2,
          HORDE: { REGION: 'hoenn', CHANCE: 1, SIZE: 5, LEVELS: [2, 4], HP: .8, RIPOSTE: .5, ONLY: [703] },
          STATUS_RESIST: { STEP: .6, FLOOR: .25, EDGE_LANDS: 6, ON: ['sleep', 'freeze', 'paralysis'] },
          ELITE: { RESIST: { 1: .9, 2: .84 } }, XP_LOW: { BELOW: 10, MAX: 3 },
        },
        species: { 10: { id: 10, types: ['bug'] }, 13: { id: 13, types: ['bug'] }, 14: { id: 14, types: ['bug'], baby: true }, 15: { id: 15, types: ['bug'] } },
        evo: { 10: [{ to: 13, level: 7 }], 13: [{ to: 14, level: 10 }], 14: [{ to: 15, level: 14 }] },
        chapters: [{ reg: 'kanto' }, { reg: 'kanto' }, { reg: 'hoenn' }],
        forms: {},
      };
      check('the wild level bump counts stages and stops at a baby',
        stageDepth(v6, 10) === 0 && stageDepth(v6, 13) === 1 && stageDepth(v6, 15) === 0
        && wildLevelBump(v6, 13) === 2 && wildLevelBump(v6, 15) === 0,
        { d10: stageDepth(v6, 10), d13: stageDepth(v6, 13), d15: stageDepth(v6, 15) });
      check('a fully evolved species never joins a horde', canEvolveMore(v6, 13) === true && canEvolveMore(v6, 15) === false);
      check('hordes need their region open and its first chapter unlocked',
        hordeOpen(v6, { adv: { unlocked: 2 }, travel: { to: ['hoenn'] } }) === true
        && hordeOpen(v6, { adv: { unlocked: 1 }, travel: { to: ['hoenn'] } }) === false
        && hordeOpen(v6, { adv: { unlocked: 9 }, travel: { to: [] } }) === false);
      check('sleep/freeze/paralysis resistance decays to the floor, burn never resists',
        statusResistOf(v6, {}, 'sleep') === 1 && Math.abs(statusResistOf(v6, { sr: 1 }, 'sleep') - .6) < 1e-9
        && Math.abs(statusResistOf(v6, { sr: 2 }, 'sleep') - .36) < 1e-9 && statusResistOf(v6, { sr: 3 }, 'paralysis') === .25
        && statusResistOf(v6, { sr: 1 }, 'burn') === 1 && Math.abs(statusResistOf(v6, { sr: 1, elite: 2 }, 'freeze') - .6 * .84) < 1e-9);
      check('only the resisted statuses raise the counter', (() => {
        const m = {};
        countStatusing(v6, m, 'sleep'); countStatusing(v6, m, 'paralysis'); countStatusing(v6, m, 'burn');
        return m.sr === 2;
      })());
      check('the low-level XP factor runs 3x at level 2 down to 1x at the cut',
        xpLowFactor(v6.cfg, 2) === 3 && Math.abs(xpLowFactor(v6.cfg, 9) - 1.25) < 1e-9
        && xpLowFactor(v6.cfg, 10) === 1 && xpLowFactor({}, 1) === 1);
      // the same maths on the live tables, with the horde knobs forced on
      const hreg = data.cfg.HORDE?.REGION;
      if (hreg && data.cfg.HORDE.SIZE > 1 && data.chapters.some(c => (c.reg || 'kanto') === hreg)) {
        const hfirst = firstChapterOf(data, hreg);
        const hsave = {
          ...save,
          adv: { ...(save.adv || {}), unlocked: Math.max(save?.adv?.unlocked ?? 0, hfirst) },
          travel: { ...(save.travel || {}), to: [...new Set([...(save?.travel?.to || []), hreg])] },
        };
        const hdata = { ...data, cfg: { ...data.cfg, HORDE: { ...data.cfg.HORDE, CHANCE: 1 } } };
        const wildStep = id => ({ kind: 'battle', type: 'wild', name: 'selftest route', pool: [{ id, w: 1 }], lv: [30, 30], index: 0 });
        // v0.6 STORY capFor({reg}): the wild roll is clamped to the region cap (mythicals and event/zone nodes are exempt)
        const hrc = (id, lv) => data.species[id]?.mythical ? lv : Math.min(lv, regionCap(data, hsave.adv, (data.chapters[hsave?.adv?.chapter ?? 0] || {}).reg || 'kanto'));
        // rollStage follows the game's STAGE_ODDS, so a Rattata pool can legitimately land on Raticate,
        // and a final form never hordes. Pin the odds to the first stage to test the evolvable case.
        const hdataBase = { ...hdata, cfg: { ...hdata.cfg, STAGE_ODDS: [100, 0, 0] } };
        const hs = rollBattleFoes(wildStep(19), hdataBase, hsave, cap);
        const hbump = hrc(19, Math.min(data.cfg.MAX_LEVEL, 30 + wildLevelBump(data, 19)));
        check('an evolvable roll brings HORDE.SIZE identical foes at HORDE.HP',
          !!hs && hs.horde === true && hs.foes.length === data.cfg.HORDE.SIZE && hs.foeSlots === data.cfg.HORDE.SIZE
          && hs.foes.every(f => f.id === 19 && f.hpMult === data.cfg.HORDE.HP
            && f.level >= hbump - (data.cfg.HORDE.LEVELS[1] ?? 4) && f.level <= hbump - (data.cfg.HORDE.LEVELS[0] ?? 2)),
          hs && { n: hs.foes.length, level: hs.foes[0].level, bumped: hbump });
        const finalId = +(Object.values(data.evo).flat().map(e => +e.to).find(t => t && !data.evo[t] && data.species[t]) || 0);
        const fs = finalId ? rollBattleFoes(wildStep(finalId), hdata, hsave, cap) : null;
        const fbump = hrc(finalId, Math.min(data.cfg.MAX_LEVEL, 30 + wildLevelBump(data, finalId)));
        check('a fully evolved route species stays a single foe at its bumped level',
          !!fs && !fs.horde && fs.foes.length === 1 && fs.foes[0].level === fbump,
          fs && { id: finalId, n: fs.foes.length, level: fs.foes[0].level, bumped: fbump });
        const os = data.cfg.HORDE.ONLY?.[0]
          ? rollBattleFoes(wildStep(data.cfg.HORDE.ONLY[0]), { ...data, cfg: { ...data.cfg, HORDE: { ...data.cfg.HORDE, CHANCE: 0 } } }, hsave, cap)
          : null;
        check('HORDE.ONLY species hordes even at zero chance', !!os && os.horde === true && os.foes.length === data.cfg.HORDE.SIZE,
          os && { id: data.cfg.HORDE.ONLY[0], n: os.foes.length });
        // v0.6.2 gate (@1220968 in v0.6.22): !roam && !myth && !phenom && !special && !event && !way && !zone && !tower
        // and HORDE.ONLY is checked AFTER those, so a listed species on such a node stays a single foe.
        const gateData = { ...hdataBase, cfg: { ...hdataBase.cfg, HORDE: { ...data.cfg.HORDE, CHANCE: 1 } } };
        const onlyId = (data.cfg.HORDE.ONLY || []).find(i => !data.species[i]?.mythical) ?? data.cfg.HORDE.ONLY?.[0];
        const gatedStep = extra => ({ ...wildStep(onlyId), ...extra });
        const gateFlags = ['special', 'event', 'zone', 'tower', 'way', 'phenom'];
        const gateRolls = gateFlags.map(f => rollBattleFoes(gatedStep({ [f]: true }), gateData, hsave, cap));
        const mythId = +(Object.keys(data.species).find(id => data.species[id]?.mythical) || 0);
        const mythRoll = mythId
          ? rollBattleFoes(wildStep(mythId), { ...gateData, cfg: { ...gateData.cfg, HORDE: { ...data.cfg.HORDE, CHANCE: 1, ONLY: [mythId] } } }, hsave, cap)
          : null;
        check('v0.6.2 群战门控：特殊遭遇/事件/传说区/塔/通道/异象节点与神兽都不成群战',
          !!onlyId && gateRolls.every(r => r && !r.horde && r.foes.length === 1)
          && (!mythRoll || !mythRoll.horde)
          && rollBattleFoes(wildStep(onlyId), gateData, hsave, cap)?.horde === true,
          { 单只: gateRolls.map(r => r && r.foes.length).join(','), 神兽: mythRoll && `${mythId}:${mythRoll.foes.length}` });
        // the clamp itself: no wild roll may cross the region cap (mythicals and event/zone nodes exempt)
        const rcReg = (data.chapters[save?.adv?.chapter ?? 0] || {}).reg || 'kanto';
        const rcNow = regionCap(data, save?.adv || {}, rcReg);
        const rolls = Array.from({ length: 60 }, () => rollBattleFoes({ type: 'wild', pool: [{ id: 19, w: 1 }], lv: [20, 90] }, data, save, cap)?.foes?.[0]?.level);
        check('a wild roll never exceeds the region cap (v0.6 capFor({reg}))',
          rolls.every(l => l == null || l <= Math.min(data.cfg.MAX_LEVEL, rcNow)),
          { reg: rcReg, regionCap: rcNow, highest: Math.max(...rolls.filter(x => x != null)) });
      }
      /* ---- the simulation cap: one region's gate must not chain the chapters of another ---- */
      {
        const fdata = {
          cfg: { MAX_LEVEL: 100, LEVEL_CAP_MARGIN: 0, LEAGUE_CAP_MARGIN: 3, LEAGUE_DONE_CAP: 100 },
          regions: [{ key: 'alpha', ace: [10, 10] }, { key: 'beta', ace: [10, 10], everyCap: true }],
          chapters: [
            { reg: 'alpha', steps: [{ kind: 'route' }, { kind: 'gym', badge: 'a1' }, { champion: true, badge: 'a1c' }] },
            { reg: 'alpha', steps: [{ kind: 'route' }, { kind: 'gym', badge: 'a2' }, { champion: true, badge: 'a2c' }] },
            { reg: 'beta', steps: [{ kind: 'route' }] },
            { reg: 'beta', steps: [{ kind: 'route' }, { kind: 'gym', badge: 'b1' }, { champion: true, badge: 'b1c' }] },
            { reg: 'beta', steps: [{ kind: 'route' }, { kind: 'gym', badge: 'b2' }, { champion: true, badge: 'b2c' }] },
          ],
        };
        const fadv = { unlocked: 2, badges: ['a1c', 'a2c'] };                    // alpha beaten, standing in beta
        const linked = { adv: fadv, link: { from: 'alpha', to: 'beta', side: 'from' } };
        const walked = { adv: fadv, travel: { to: ['alpha', 'beta'] } };
        check('beta gates every chapter, alpha only the badge ones (v0.6 everyCap)',
          nextGymOf(fdata, 'beta', fadv) === 2
          && nextGymOf({ ...fdata, regions: [{ key: 'alpha', ace: [10, 10] }, { key: 'beta', ace: [10, 10] }] }, 'beta', fadv) === 3
          && nextGymOf(fdata, 'alpha', fadv) === null
          && capOf(fdata, 2) === 10 && capOf(fdata, 3) === 20);
        check('a linked simulation caps each side on its own region',
          levelCap(fdata, linked) === 10 && regionCap(fdata, fadv, 'alpha') === 100
          && capForRegion(fdata, linked, 'alpha') === 100 && capForRegion(fdata, linked, 'beta') === 10
          && chapterInfo(fdata, 0, linked).cap === 100 && chapterInfo(fdata, 2, linked).cap === 10,
          { 老区域: capForRegion(fdata, linked, 'alpha'), 新区域: capForRegion(fdata, linked, 'beta'), 全局: levelCap(fdata, linked) });
        check('with no region link all chapters share the one cap',
          capForRegion(fdata, walked, 'alpha') === 10 && chapterInfo(fdata, 0, walked).cap === 10,
          { 全局: levelCap(fdata, walked) });
      }
      // a horde fights with the whole group and answers every hit it lands
      const ripTeam = [{ uid: 'selftest-rip', id: 6, level: cap, types: data.species[6]?.types || [], shiny: false, hp: 1e9 }];
      const ripFoes = Array.from({ length: 5 }, () => { const f = simFoe(19, cap, .8, .85); f.hp = 1e9; return f; });
      const ripSpec = { foes: ripFoes, slots: 1, foeSlots: 5, horde: true, dmgMult: 1, kind: 'wild', index: 0, xp: false };
      simBattle(ripTeam, ripSpec);
      check('a horde that lands a hit is answered by a riposte from the ally it struck',
        (ripSpec.riposte || 0) > 0, { riposte: ripSpec.riposte });
      check('every horde member is active, not just the first',
        ripFoes.filter(f => f.hp < 1e9).length >= 2, { answered: ripFoes.filter(f => f.hp < 1e9).length });

      /* ---- the game's own fielding (It/Fa/Ne), HP ladder (qa) and stall rungs ---- */
      // a chapter static is It("static",…) = TEAM_SIZE ally seats, and qa(i) makes every foe pay for it
      // with 1 + ENEMY_HP_PER_ALLY×(TEAM_SIZE-1) HP. A gym keeps the GYM_HP_MULT line the plan built.
      const seatSpan = 1 + (data.cfg.ENEMY_HP_PER_ALLY ?? .7) * ((data.cfg.TEAM_SIZE ?? 6) - 1);
      const seatStep = { type: 'static', index: 0, fixed: [{ id: 19, level: 10 }] };
      const seatSpec = rollBattleFoes(seatStep, data, save, cap);
      check('一个静态战斗按整队出战，敌方吃到 qa() 的血量放大',
        !!seatSpec && seatSpec.slots === (data.cfg.TEAM_SIZE ?? 6)
        && Math.abs(seatSpec.foes[0].hpMult - seatSpan) < 1e-9,
        seatSpec && { slots: seatSpec.slots, hpMult: seatSpec.foes[0].hpMult, span: seatSpan });
      // the node's own knobs: power scales HP and damage, hpPower wins on the HP side only
      const powSpec = rollBattleFoes({ ...seatStep, power: 2 }, data, save, cap);
      const hpPowSpec = rollBattleFoes({ ...seatStep, power: 2, hpPower: 3 }, data, save, cap);
      check('hpPower 只接管血量、power 同时接管血量与伤害',
        !!powSpec && !!hpPowSpec && Math.abs(powSpec.foes[0].hpMult - seatSpan * 2) < 1e-9
        && Math.abs(hpPowSpec.foes[0].hpMult - seatSpan * 3) < 1e-9
        && Math.abs(hpPowSpec.dmgMult - (data.cfg.ENEMY_DAMAGE.static ?? 1) * 2) < 1e-9,
        powSpec && hpPowSpec && { power2: powSpec.foes[0].hpMult, hpPower3: hpPowSpec.foes[0].hpMult, dmg: hpPowSpec.dmgMult });
      // a gym minion is a trainer fight whose battle power IS GYM_TRAINERS.damage: qa scales its HP too
      const minionDmg = data.cfg.GYM_TRAINERS?.damage ?? .8;
      const minion = rollBattleFoes({ type: 'trainer', index: 0, gymTrainer: true, power: minionDmg,
        pool: [{ id: 19, w: 1, min: 10, max: 10 }] }, data, save, cap);
      check('道馆小兵的血量也吃 GYM_TRAINERS.damage（不只是伤害）',
        !!minion && minion.foes.every(f => Math.abs(f.hpMult - minionDmg) < 1e-9)
        && Math.abs(minion.dmgMult - (data.cfg.ENEMY_DAMAGE.trainer ?? .9) * minionDmg) < 1e-9,
        minion && { hp: minion.foes[0] && minion.foes[0].hpMult, dmg: minion.dmgMult });
      // the ally side really fills those seats: awardXp pays XP_ACTIVE_BONUS to i.allies, so a full
      // fielding leaves no bench mon on a lower XP number than the starters
      const seatMons = Array.from({ length: 6 }, (_, i) => ({ uid: 'selftest-seat-' + i, id: 19, level: 10,
        types: data.species[19]?.types || [], shiny: false, hp: 500 }));
      const seatFoe = simFoe(16, 10, 1, 0); seatFoe.hp = 1;      // dies to the first hit, so the fight ends on turn 1
      const seatPrevEvents = state.events; state.events = null;  // awardXp caps at the live chapter cap; pin it to MAX_LEVEL
      const seatRun = simBattle(seatMons, { foes: [seatFoe], slots: (data.cfg.TEAM_SIZE ?? 6),
        kind: 'static', index: 0, xp: true, dmgMult: 1 });
      state.events = seatPrevEvents;
      check('六个席位真的都上场（不再按三人算）',
        !!seatRun && seatRun.won === true && new Set(seatMons.map(m => Math.round((m.xp || 0) * 1e9))).size === 1
        && seatMons.every(m => (m.xp || 0) > 0), seatMons.map(m => m.xp));
      // the stall ladder: a static fight the player does not out-last flees and still advances the node,
      // a gym takes the same stall as a defeat. The ally is pinned under the foe's HP fraction (1e5/30 vs
      // 1e9/30) with a foe that cannot hurt it, so neither the stall win nor a knockout can happen.
      const stallAlly = () => ({ uid: 'selftest-stall', id: 6, level: 10, types: data.species[6]?.types || [], shiny: false, hp: 1e5 });
      const stallFoe = () => { const f = simFoe(16, 10, 1, 0); f.hp = 1e9; return f; };
      const stallStatic = simBattle([stallAlly()], { foes: [stallFoe()], slots: 1, kind: 'static', index: 0, xp: false, dmgMult: 1 });
      const stallGym = simBattle([stallAlly()], { foes: [stallFoe()], slots: 1, kind: 'gym', index: 0, xp: false, dmgMult: 1 });
      check('僵持的静态战按游戏规则「逃跑但推进节点」',
        !!stallStatic && stallStatic.won === true && stallStatic.fled === true, stallStatic);
      check('僵持的道馆战仍然算失败（ir("stall")）', !!stallGym && stallGym.won === false, stallGym);
      // v0.6.1: the two Mega chapter bosses (mega-mawile / mega-tyranitar) carry chapterBoss on their
      // static node, and the game's stall rung grew !y.chapterBoss — so they can no longer be walked
      // past. The flag rides node → plan step → battle spec.
      const bossStep = { type: 'static', index: 0, fixed: [{ id: 19, level: 10 }], chapterBoss: true };
      const bossSpec = rollBattleFoes(bossStep, data, save, cap);
      check('章节首领标记从节点透传到战斗 spec（静态战）',
        !!bossSpec && bossSpec.chapterBoss === true && !!seatSpec && seatSpec.chapterBoss === false,
        bossSpec && { boss: bossSpec.chapterBoss, plain: seatSpec.chapterBoss });
      const stallBoss = simBattle([stallAlly()], { foes: [stallFoe()], slots: 1, kind: 'static', index: 0, xp: false, dmgMult: 1, chapterBoss: true });
      check('僵持的章节首领静态战改判失败（不再「逃跑但推进」）',
        !!stallBoss && stallBoss.won === false && stallBoss.fled === undefined, stallBoss);
      // the live save nodes: the game's Ie.kind==="static" branch always copies Ie.chapterBoss (undefined
      // for an ordinary blocker), so only the chapter boss lights up.
      const bossPlanSave = {
        adv: { chapter: 0, unlocked: 999, node: 0, nodes: [
          { type: 'static', name: 'Cave Connecterre', id: 73031, level: 62, once: 'mega-mawile', chapterBoss: true, power: 1.4, nocatch: true },
          { type: 'static', name: 'Route 7', id: 143, level: 60, once: 'kalos-snorlax', rate: 25 },
        ] },
        team: [], mons: [], items: {}, money: 0,
      };
      const bossPlan = chapterPlan(data, bossPlanSave);
      check('chapterPlan 只给章节首领静态节点加 chapterBoss（普通静态 blockers 不变）',
        bossPlan.length === 2 && bossPlan[0].chapterBoss === true && bossPlan[1].chapterBoss === false,
        bossPlan.map(s => ({ name: s.name, boss: s.chapterBoss })));
      // the analytic scorer must price the same nodes the sim does: qa's ally span × the node knob for a
      // static, and a trainer node's own power (a story boss, a gym minion) on both sides of the fight.
      const thNodes = bossPlanSave.adv.nodes.concat([
        { type: 'trainer', name: 'Team Flare', trainer: 'Xerneas', team: [[716, 27]], power: 1.15, chapterBoss: true },
        { type: 'trainer', name: 'Arène', gymTrainer: true, pool: [{ id: 19, w: 10, min: 10, max: 10 }], lv: [10, 10] },
        { type: 'static', name: 'Raid', id: 249, level: 60, raid: true, hpPower: 5.375, power: 1.4 },
      ]);
      const thFoes = chapterEnemies(data, chapterInfo(data, 0, save), thNodes, bossPlanSave);
      const thBoss = thFoes.find(f => f.id === 73031), thBlock = thFoes.find(f => f.id === 143);
      const thFlare = thFoes.find(f => f.id === 716), thMinion = thFoes.find(f => f.kind === 'trainer' && f.id === 19);
      const thRaid = thFoes.find(f => f.id === 249);
      check('解析评分与 qa 同口径：静态首领吃整队血量 × power，普通 blocker 只吃血量',
        !!thBoss && !!thBlock && thBoss.power === 1.4
        && Math.abs(thBoss.hpMult - seatSpan * 1.4) < 1e-9
        && Math.abs(thBoss.damageMult - (data.cfg.ENEMY_DAMAGE.static ?? 1) * 1.4) < 1e-9
        && Math.abs(thBlock.hpMult - seatSpan) < 1e-9 && thBlock.power === 1
        && thBoss.weight === 4 && thBlock.weight === 3,
        thBoss && thBlock && { boss: thBoss.hpMult, block: thBlock.hpMult, dmg: thBoss.damageMult });
      check('训练家节点的 power 同时进血量与伤害，道馆小兵按 GYM_TRAINERS.damage',
        !!thFlare && !!thMinion && thFlare.power === 1.15
        && Math.abs(thFlare.hpMult - 1.15) < 1e-9
        && Math.abs(thFlare.damageMult - (data.cfg.ENEMY_DAMAGE.trainer ?? .9) * 1.15) < 1e-9
        && Math.abs(thMinion.hpMult - minionDmg) < 1e-9
        && Math.abs(thMinion.damageMult - (data.cfg.ENEMY_DAMAGE.trainer ?? .9) * minionDmg) < 1e-9,
        thFlare && thMinion && { flare: thFlare.damageMult, minion: thMinion.damageMult });
      check('静态与道馆同级，raid 类静态仍由自己的卡片定价（保持轻权）',
        KIND_WEIGHT.static === KIND_WEIGHT.gym && KIND_WEIGHT.static > KIND_WEIGHT.trainer
        && !!thRaid && thRaid.weight === 1 && thRaid.hpMult === 1 && thRaid.power === 1
        && thBoss.weight * KIND_WEIGHT.static > thBlock.weight * KIND_WEIGHT.trainer,
        thRaid && { raid: thRaid.weight, static: KIND_WEIGHT.static, gym: KIND_WEIGHT.gym });

      /* ---- v0.6.1 G2: the Friend Safari rotates one type per Paris calendar day ---- */
      const sdTypes = ['grass', 'fire', 'water', 'bug', 'electric', 'rock', 'fairy', 'ground', 'ghost',
        'flying', 'ice', 'fighting', 'psychic', 'poison', 'dragon', 'normal', 'steel', 'dark'];
      const sdData = { ...data, cfg: { ...data.cfg, SAFARI_DAYS: { zone: 'Safari des Amis', types: sdTypes } } };
      check('CONFIG.SAFARI_DAYS 进了解析出的 cfg（zone + 18 个属性）',
        !!data.cfg.SAFARI_DAYS && data.cfg.SAFARI_DAYS.zone === 'Safari des Amis'
        && (data.cfg.SAFARI_DAYS.types || []).length === 18,
        data.cfg.SAFARI_DAYS && { zone: data.cfg.SAFARI_DAYS.zone, types: (data.cfg.SAFARI_DAYS.types || []).length });
      // the rotation steps on the Paris calendar day, not the UTC one: 22:30Z is still the 9th in Paris
      // (23:30), 23:30Z is already the 10th (00:30), and the whole list has 18 entries (types % 18).
      check('轮换日序取巴黎日历日，属性 = 日序 % 类型数（跨日界在巴黎午夜）',
        parisDayIndex(Date.UTC(2026, 11, 9, 12)) === 20796
        && safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 12)) === 'fairy'
        && safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 22, 30)) === 'fairy'
        && safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 23, 30)) === 'ground',
        { day: parisDayIndex(Date.UTC(2026, 11, 9, 12)), noon: safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 12)),
          late: safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 22, 30)), next: safariDayTypeOf(sdData, Date.UTC(2026, 11, 9, 23, 30)) });
      check('zone 键口径与 Ta 的 Oe 匹配（habitat 优先，其次 name|area+area，再次 name|species）',
        zoneKeyOf({ habitat: 'Safari des Amis|x+y' }) === 'Safari des Amis|x+y'
        && zoneKeyOf({ name: 'N', species: [1] }) === 'N|species'
        && zoneMatches('Safari des Amis', 'Safari des Amis|a+b') === true
        && zoneMatches('Safari des Amis', 'Safari des Amis X') === false
        && safariDay(sdData, { name: 'Safari des Amis', areas: ['xy:friend-safari-bug'] }).active === true
        && safariDay(sdData, { name: 'Route 7', areas: ['xy:kalos-route-7-area'] }).active === false,
        zoneKeyOf({ name: 'Safari des Amis', areas: ['xy:friend-safari-bug'] }));
      const sdKept = safariFilterPool(sdData, new Map([[35, { id: 35, w: 10, min: 5, max: 9 }],
        [74, { id: 74, w: 5, min: 5, max: 9 }], [6, { id: 6, w: 2, min: 5, max: 9 }]]), 'fairy');
      check('当日池只留轮换属性的精灵，幸存者的权重原样不动',
        [...sdKept.keys()].join(',') === '35' && sdKept.get(35).w === 10, [...sdKept.keys()]);
      const sdHab = { lv: [20, 40], base: { 35: 10, 74: 5 }, night: { 35: 3, 95: 2 }, 'quest:q': { 35: 1, 74: 1 }, arr: [1, 2] };
      const sdH = safariFilterHabitat(sdData, sdHab, 'fairy');
      check('ot() 只筛对象子表（含 quest: 表），数组与 lv 原样保留',
        Object.keys(sdH.base).join(',') === '35' && Object.keys(sdH.night).join(',') === '35'
        && Object.keys(sdH['quest:q']).join(',') === '35' && sdH.lv === sdHab.lv && sdH.arr === sdHab.arr, sdH);
      // the live step, wherever it sits in the story: today only the rotating type is in the grass, and
      // the pool is the daily slice, not the whole habitat.
      let sdStep = null, sdCh = -1;
      for (let ch = 0; ch < data.chapters.length && !sdStep; ch++) {
        for (const st of data.chapters[ch].steps || []) if (safariDay(data, st).active) { sdStep = st; sdCh = ch; break; }
      }
      const sdToday = safariDayTypeOf(data);
      const sdLive = sdStep ? spawnPool(data, sdStep.areas, null, sdStep, sdCh) : null;
      const sdAll = sdStep ? spawnPool(data, sdStep.areas, null, { ...sdStep, habitat: 'no-rotation' }, sdCh) : null;
      check('朋友狩猎步今天只出当属性（' + sdToday + '），且是全量池的一个日切',
        !!sdStep && !!sdLive && sdLive.size > 0 && sdAll.size > sdLive.size
        && [...sdLive.keys()].every(id => (data.species[id]?.types || []).includes(sdToday)),
        sdLive && { zone: zoneKeyOf(sdStep), ch: sdCh, today: sdToday, kept: sdLive.size, all: sdAll.size,
          ids: [...sdLive.keys()].join(',') });
      // ts(team): a ranked mon carries UNDERGROUND.RANK_STAT^rank into the boss aura
      const rankStat = data.cfg.RANK_STAT ?? 1, rankMax = data.cfg.UNDERGROUND?.RANK_MAX ?? 5;
      const auraTeam = rank => [{ proj: { id: 19, level: data.cfg.MAX_LEVEL, shiny: false, rank }, mon: { rank } }];
      const auraPlain = legendBoss({ id: 19, level: 100 }, null, auraTeam(0), state.engine, data);
      const auraRanked = legendBoss({ id: 19, level: 100 }, null, auraTeam(3), state.engine, data);
      check('首领光环计入地下的评级（ts = RANK_STAT^rank）',
        !!auraPlain && !!auraRanked && Math.abs(auraRanked.aura / auraPlain.aura - Math.pow(rankStat, Math.min(rankMax, 3))) < 1e-9,
        auraPlain && auraRanked && { plain: auraPlain.aura, ranked: auraRanked.aura, rankStat });

      // zone looper: synthetic chapters and saves
      const loopData = { chapters: [
        { name: 'Test One', steps: [
          { kind: 'route', name: 'Zone A', item: true, loot: { orb: { p: .05, owns: [1, 2] } } },
          { kind: 'route', name: 'Zone B', item: true, questFind: { item: 'tusk', p: .1, upTo: 10, until: 'nest' } },
          { kind: 'find', name: 'Zone C', item: 'amber', once: 'amber' },
          { kind: 'route', name: 'Candy Zone', item: true, candy: 'rc-test' },
          { kind: 'route', name: 'Night Zone', night: true, item: true, loot: { moon: .1 } },
        ] },
        { name: 'Test Two', steps: [{ kind: 'route', name: 'Locked Zone', item: true, loot: { key: .1 } }] },
      ] };
      const loopBase = { adv: { chapter: 0, node: 0, unlocked: 0, gifts: {}, badges: [] }, items: {}, mons: [], dex: {} };
      const loopList = farmTargets(loopData, loopBase);
      const orbT = loopList.find(t => t.item === 'orb');
      const tuskT = loopList.find(t => t.item === 'tusk');
      const moonT = loopList.find(t => t.item === 'moon');
      const amberT = loopList.find(t => t.item === 'amber');
      check('farm list marks obtained loot items done',
        farmTargets(loopData, { ...loopBase, adv: { ...loopBase.adv, gifts: { orb: true } } }).find(t => t.item === 'orb')?.done === true);
      check('questFind goal reads the bag count',
        farmTargets(loopData, { ...loopBase, items: { tusk: 10 } }).find(t => t.item === 'tusk')?.done === true);
      const closedQuest = { ...loopBase, items: { tusk: 2 }, adv: { ...loopBase.adv, gifts: { nest: true } } };
      check('questFind gift closes the quest',
        farmTargets(loopData, closedQuest).find(t => t.item === 'tusk')?.done === true
        && loopPlan(loopData, closedQuest, tuskT).done === true);
      check('find reward reads the once gift',
        amberT?.done === false
        && farmTargets(loopData, { ...loopBase, adv: { ...loopBase.adv, gifts: { amber: true } } })
          .find(t => t.item === 'amber')?.done === true);
      check('rare candies are not farm targets',
        loopList.every(t => t.item !== 'rare-candy')
        && farmTargets(loopData, { ...loopBase, adv: { ...loopBase.adv, gifts: { 'rc-test': true } } })
          .every(t => t.item !== 'rare-candy'));
      check('locked chapters are not offered', !loopList.some(t => t.ch === 1), loopList.map(t => t.ch));
      const zoneNodes = [
        { type: 'wild', name: 'Elsewhere' },
        { type: 'wild', name: 'Elsewhere' },
        { type: 'item', name: 'Zone A', loot: { orb: .05 } },
        { type: 'wild', name: 'Zone A', loot: { orb: .05 } },
        { type: 'trainer', name: 'Zone A', loot: { orb: .05 } },
        { type: 'heal', name: 'Elsewhere' },
      ];
      const zoneSave = { ...loopBase, adv: { ...loopBase.adv, node: 5, nodes: zoneNodes } };
      const zonePlan = loopPlan(loopData, zoneSave, orbT);
      check('zone finished triggers the restart decision',
        loopDecision(zoneSave, { target: orbT }, zonePlan).act === 'restart-zone', zonePlan);
      const freshSave = { ...loopBase, adv: { ...loopBase.adv, node: 0, nodes: [{ type: 'wild', name: 'Elsewhere' }] } };
      const freshPlan = loopPlan(loopData, freshSave, orbT);
      check('fruitless pass restarts immediately',
        loopDecision(freshSave, { target: orbT }, freshPlan).act === 'restart-fruitless', freshPlan);
      const phasePlan = loopPlan(loopData, freshSave, moonT);
      check('phase-gated zone waits',
        loopDecision(freshSave, { target: moonT }, phasePlan).act === 'wait-phase', phasePlan);
      check('owns-gated loot is blocked', !!orbT?.blocked && /需要/.test(orbT.why), orbT && orbT.why);
      check('条件里的宝可梦带图鉴号与名称（monRef，不再只写裸编号）',
        !!orbT && orbT.why === '需要 拥有 #1 ' + displayName(1) + ', #2 ' + displayName(2), orbT && orbT.why);
      const dexOnly = { ...loopBase, dex: { 1: {}, 2: {} } };
      check('released dex entry does not satisfy owns',
        farmTargets(loopData, dexOnly).find(t => t.item === 'orb')?.blocked === true);
      const ownedElsewhere = { ...loopBase, pension: { mons: [{ mon: { id: 1 } }] }, under: { slots: [{ mons: [{ id: 2 }] }] } };
      check('pension and underground mons satisfy owns',
        farmTargets(loopData, ownedElsewhere).find(t => t.item === 'orb')?.blocked === false);
      const driftSave = { ...freshSave, adv: { ...freshSave.adv, chapter: 1 } };
      check('chapter drift restarts the target',
        loopDecision(driftSave, { target: orbT }, loopPlan(loopData, driftSave, orbT)).act === 'restart-drift');
      const pausedSave = { ...freshSave, adv: { ...freshSave.adv, paused: true } };
      check('paused adventure waits',
        loopDecision(pausedSave, { target: orbT }, loopPlan(loopData, pausedSave, orbT)).act === 'wait-paused');

      // pokémon hunter: weather model, special-spawn list, decision machine
      const W = data.cfg.WEATHER;
      const wNow = Math.floor(Date.now() / W.SLOT_MS);
      const slotOf = s => s * W.SLOT_MS;
      check('weather hash is the game FNV roll', Math.abs(wHash('ch0|0') - 0.8750208753626794) < 1e-12, wHash('ch0|0'));
      const wSteps = [
        { kind: 'route', name: 'W1', bg: 'forest' },
        { kind: 'route', name: 'W2', climate: { rain: 1 } },
        { kind: 'route', name: 'W3', climate: { storm: 1 } },
        { kind: 'static', name: 'W4', bg: 'cave' },
      ];
      const wData = { cfg: { WEATHER: W, ROAMING: { WEATHER: { 243: 'storm' } } }, chapters: [{ reg: 'kanto', steps: wSteps }], daytime: data.daytime };
      const win = (s, save = {}) => weatherAt(wData, save, { ch: 0, step: wSteps[1] }, slotOf(s));
      const hits = s => wHash('ch0|' + s) < W.CHANCE;
      const runOf = s => { let n = 0; while (n < 64 && hits(s - n)) n++; return n; };
      let oddS = null, evenS = null;
      for (let s = wNow; s < wNow + 600 && (oddS == null || evenS == null); s++) {
        if (oddS == null && runOf(s) % 2 === 1) oddS = s;
        if (evenS == null && runOf(s) % 2 === 0) evenS = s;
      }
      check('weather uses an odd run and clears an even one',
        oddS != null && evenS != null && win(evenS) === null && win(oddS) != null, { oddS, evenS, odd: win(oddS) });
      check('a node with no climate is always clear', weatherAt(wData, {}, { ch: 0, step: wSteps[3] }, slotOf(wNow)) === null);
      const wRoamSave = { roam: { at: { 243: { ch: 0, until: slotOf(wNow + 5) } } } };
      check('a placed roamer forces its chapter weather',
        win(wNow, wRoamSave) === 'storm' && win(wNow + 6, wRoamSave) !== 'storm', { now: win(wNow, wRoamSave), after: win(wNow + 6, wRoamSave) });
      const nData = { cfg: { WEATHER: { ...W, CLIMATES: { town: { sun: 1 } } }, ROAMING: { WEATHER: {} } },
        chapters: [{ reg: 'sinnoh', steps: [{ kind: 'route', name: 'N1', bg: 'town' }] }], daytime: data.daytime };
      const nStep = nData.chapters[0].steps[0];
      let nightS = null, dayS = null;
      for (let s = wNow; s < wNow + 300 && (nightS == null || dayS == null); s++) {
        if (runOf(s) % 2 !== 1) continue;
        const h = new Date(slotOf(s)).getHours();
        if (h >= 20 || h < 8) nightS = nightS ?? s;
        else dayS = dayS ?? s;
      }
      check('a night slot drops the daylight type',
        nightS != null && dayS != null
        && weatherAt(nData, {}, { ch: 0, step: nStep }, slotOf(nightS)) === null
        && weatherAt(nData, {}, { ch: 0, step: nStep }, slotOf(dayS)) === 'sun', { nightS, dayS });
      const tStep = { kind: 'route', name: 'T1', climate: { rain: 1 } };
      const tData = { cfg: { WEATHER: W, ROAMING: { WEATHER: {} } },
        chapters: [{ reg: 'kanto', steps: [{ kind: 'route', name: 'T2', climate: { storm: 1 } }, tStep] }], daytime: data.daytime };
      let trS = null;
      for (let s = wNow; s < wNow + 500 && trS == null; s++)
        if (runOf(s) % 2 === 1 && wHash(s + '|ch0') * 2 > 1) trS = s;
      check('a type missing from the node falls back through TRANSLATE',
        trS != null && weatherAt(tData, {}, { ch: 0, step: tStep }, slotOf(trS)) === 'rain', trS);

      const hData = {
        cfg: { WEATHER: W, ROAMING: { WEATHER: {} } },
        daytime: data.daytime,
        species: { 1: { id: 1 }, 2: { id: 2 }, 3: { id: 3 }, 4: { id: 4 }, 5: { id: 5 }, 6: { id: 6 } },
        chapters: [
          { reg: 'kanto', steps: [
            { kind: 'route', name: 'Zone A', areas: ['a'], bg: 'forest' },
            { kind: 'static', name: 'Cave', id: 2, bg: 'cave', night: true, once: 'g2', chance: 1 },
            { kind: 'static', name: 'Gate', id: 6, bg: 'cave', night: true, once: 'g6', caught: [9] },
          ] },
          { reg: 'kanto', steps: [{ kind: 'route', name: 'Zone B', areas: ['b'], bg: 'beach' }] },
        ],
        habitats: {
          'Zone A|a': { base: { 1: 10 }, rain: { 3: 1 }, night: { 4: 1 }, day: { 4: 0 }, 'quest:q3': { 3: 1 } },
          'Zone B|b': { base: { 1: 10 }, storm: { 5: 1 }, 'quest:q5': { 5: 1 } },
        },
      };
      const hSave = { adv: { unlocked: 1, chapter: 0, nodes: [], gifts: {} }, dex: {} };
      const hList = specialSpawns(hData, hSave);
      const byId = id => hList.find(t => t.id === id);
      check('special spawns list missing conditional mons only', !byId(1) && !!byId(2) && !!byId(3) && !!byId(4) && !!byId(5),
        hList.map(t => t.id));
      check('special spawns exclude a caught mon', !specialSpawns(hData, { ...hSave, dex: { 4: {} } }).some(t => t.id === 4));
      check('special spawns keep the static-only and habitat-only shapes',
        !!byId(2)?.static && !byId(2)?.sources?.length && !byId(4)?.static
        && byId(4)?.sources?.length === 1 && byId(4)?.stage?.sources?.[0]?.phases?.includes('night'));
      check('special spawns block an unmet dex requirement', byId(6)?.blocked === true && /需要/.test(byId(6)?.why || ''), byId(6)?.why);
      check('special spawns note the quest gate', byId(3)?.blocked === true && /任务 q3/.test(byId(3)?.why || ''), byId(3)?.why);
      check('special spawns unlock the wild pool with the quest gift',
        specialSpawns(hData, { ...hSave, adv: { ...hSave.adv, gifts: { q5: true } } }).find(t => t.id === 5)?.blocked === false);

      const pTarget = { id: 2, ch: 0, static: { step: hData.chapters[0].steps[1], phase: 'night', once: 'g2' }, sources: [], wildLocked: [] };
      const pSave = { adv: { chapter: 0, nodes: [], gifts: {} }, dex: {} };
      check('hunter waits outside the window', pokeDecision(pSave, { target: pTarget, hunting: false, open: false }).act === 'wait-window');
      check('hunter starts inside the window', pokeDecision(pSave, { target: pTarget, hunting: false, open: true }).act === 'start');
      const pFight = { adv: { chapter: 0, nodes: [], gifts: {}, battle: { kind: 'static', enemies: [{ id: 2 }] } }, dex: {} };
      check('hunter waits out the target battle', pokeDecision(pFight, { target: pTarget, hunting: true, open: true }).act === 'fight');
      check('hunter restarts after a missed capture',
        pokeDecision(pSave, { target: pTarget, hunting: true, open: true, sawFight: true, graceAt: Date.now() - HUNT_GRACE_MS - 1 }).act === 'resolve-missed');
      check('hunter restarts a fruitless static pass',
        pokeDecision({ adv: { chapter: 0, nodes: [{ type: 'wild' }], gifts: {} }, dex: {} }, { target: pTarget, hunting: true, open: true }).act === 'restart-fruitless');
      check('hunter stops once the dex gains the mon',
        pokeDecision({ adv: { chapter: 0, nodes: [], gifts: {} }, dex: { 2: {} } }, { target: pTarget, hunting: true, open: true }).act === 'stop-caught');
      check('hunter watches when the window closes before a rebuild',
        pokeDecision({ adv: { chapter: 0, nodes: [{ type: 'wild' }], gifts: {} }, dex: {} }, { target: pTarget, hunting: true, open: false }).act === 'watch');
      const burnedTarget = { ...pTarget, sources: [], wildLocked: [] };
      check('hunter stops when the burned static has no wild path',
        pokeDecision({ adv: { chapter: 0, nodes: [], gifts: { g2: true } }, dex: {} }, { target: burnedTarget, hunting: true, open: true }).act === 'stop-burned');
      const lockedSource = { step: hData.chapters[0].steps[0], weathers: ['rain'], phases: [], seasons: [], notPhase: null, locks: ['q2'] };
      const lockedTarget = { ...pTarget, sources: [lockedSource], wildLocked: ['q2'] };
      check('hunter reports a locked wild pool after the static burned',
        pokeDecision({ adv: { chapter: 0, nodes: [], gifts: { g2: true } }, dex: {} }, { target: lockedTarget, hunting: true, open: true }).act === 'stop-locked');
      const pDriftSave = { adv: { chapter: 1, nodes: [], gifts: {} }, dex: {} };
      check('hunter chases a drifted chapter only inside the window',
        pokeDecision(pDriftSave, { target: pTarget, hunting: true, open: true }).act === 'restart-drift'
        && pokeDecision(pDriftSave, { target: pTarget, hunting: true, open: false }).act === 'watch');

      // the three runners share one loop bookkeeping base; a forgotten super() makes every start button
      // throw, and a per-class copy of these helpers drifts, so pin both here
      const runSteps = [];
      {
        const keep = [...HUNT_LOOPS], R = 4242, other = 4243;
        const step = (name, ok) => runSteps.push([name, !!ok]);
        try {
          const runs = [new RoamerHunt(), new ZoneLooper(), new PokemonHunter()];
          step('可构造', runs.every(r => r instanceof LoopRunner));
          step('共用基类', runs.every(r => r.claimLoops === LoopRunner.prototype.claimLoops
            && r.ownedLoops === LoopRunner.prototype.ownedLoops
            && r.runGuarded === LoopRunner.prototype.runGuarded));
          step('初始状态', runs.every(r => r.gen === 0 && r.working === false && r.loopOn === null && r.timer === null));
          const h = runs[0];
          h.loopOn = other;
          HUNT_LOOPS.add(R);
          HUNT_LOOPS.add(other);
          const owned = h.ownedLoops();
          step('负责集合', owned.has(R) && owned.has(other));
          step('其它循环', h.otherLoops(R).includes(other) && !h.otherLoops(R).includes(R) && !h.otherLoops(other).includes(other));
          h.claimLoops(R, { adv: { loops: [loopKeyOf(R)] } });   // ours is still in the save: kept, inherited
          step('继承未掉的循环', HUNT_LOOPS.has(R) && h.loopOn === R);
          h.claimLoops(R, { adv: { loops: [] } });               // the game dropped the other chapter: forgotten
          step('忘掉已掉的循环', !HUNT_LOOPS.has(other));
          step('无存档不报错', h.claimLoops(R, null) === undefined && h.claimLoops(R, {}) === undefined);
          step('空清理返回 Promise', h.drainOwned([], h.gen) instanceof Promise);
        } catch (e) {
          runSteps.push(['构造抛出：' + e.message, false]);
        } finally {
          HUNT_LOOPS.clear();
          for (const ch of keep) HUNT_LOOPS.add(ch);
        }
        check('the loop runners build and share one loop base', runSteps.length > 0 && runSteps.every(s => s[1]),
          runSteps.filter(s => !s[1]).map(s => s[0]).join(' / ') || '三猎手可构造，循环记账集中在同一基类');
      }

      // hidden screens keep their buttons in the DOM: the rendered map's current-chapter "继续" row is
      // not the battle-result Continue button, and hidden/detached buttons are not clickable UI either
      {
        const host = document.createElement('div');
        host.innerHTML = '<section id="screen-map"><button class="mp-go">继续</button></section>'
          + '<div class="vis"><button>继续</button><button>Continue</button><button>CONTINUE</button><button>Continuer</button></div>'
          + '<div style="display:none"><button>继续</button></div>';
        host.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(host);
        try {
          const mapBtn = host.querySelector('#screen-map button');
          const hidden = host.querySelector('div[style*="none"] button');
          const visible = [...host.querySelectorAll('.vis button')];
          const detached = Object.assign(document.createElement('button'), { textContent: '继续' });
          check('findContinueBtn skips map rows and hidden buttons, keeps visible Continue labels',
            !isContinueBtn(mapBtn) && !isContinueBtn(hidden) && !isContinueBtn(detached)
            && visible.every(isContinueBtn),
            { map: isContinueBtn(mapBtn), hidden: isContinueBtn(hidden), visible: visible.map(isContinueBtn) });
        } finally { host.remove(); }
      }

      // window semantics: wild sources OR their conds, seasons overwrite them, statics still AND
      const beachStep = hData.chapters[1].steps[0];
      const atOf = s => s * W.SLOT_MS;
      let nightAt = null, dayRainAt = null, dayClearAt = null, nightWetAt = null, nightClearAt = null;
      for (let s = wNow; s < wNow + 400 && !(nightAt && dayRainAt && dayClearAt && nightWetAt && nightClearAt); s++) {
        const at = atOf(s), ph = phaseKey(hData, at);
        const wet = weatherAt(hData, {}, { ch: 1, step: beachStep }, at);
        if (ph === 'night' && !nightAt) nightAt = at;
        if (ph === 'night' && (wet === 'rain' || wet === 'storm') && !nightWetAt) nightWetAt = at;
        if (ph === 'night' && !wet && !nightClearAt) nightClearAt = at;
        if (ph === 'day' && wet === 'rain' && !dayRainAt) dayRainAt = at;
        if (ph === 'day' && !wet && !dayClearAt) dayClearAt = at;
      }
      const anyOfSrc = { step: beachStep, weathers: ['rain', 'storm'], phases: ['night'], seasons: [], notPhase: null, locks: [] };
      const anyOf = { ch: 1, stage: { kind: 'wild', sources: [anyOfSrc] } };
      check('a wild window admits any active condition',
        !!nightAt && !!dayRainAt && !!dayClearAt && condsText(anyOfSrc) === '夜晚/下雨/雷暴雨'
        && !!matchStage(hData, {}, anyOf, nightAt) && !!matchStage(hData, {}, anyOf, dayRainAt)
        && matchStage(hData, {}, anyOf, dayClearAt) === null);
      const seasonSrc = { step: beachStep, weathers: [], phases: [], seasons: ['winter'], notPhase: null, locks: [] };
      const seasonTarget = { ch: 1, stage: { kind: 'wild', sources: [seasonSrc] } };
      const seasonSlot = want => {
        for (let s = wNow; s < wNow + 24 * 30; s++) if (seasonAt(atOf(s)) === want) return atOf(s);
        return null;
      };
      const winterAt = seasonSlot('winter'), summerAt = seasonSlot('summer');
      check('a season entry overwrites the wild conditions',
        !!winterAt && !!summerAt && condsText(seasonSrc) === '冬季'
        && !!matchStage(hData, {}, seasonTarget, winterAt)
        && matchStage(hData, {}, seasonTarget, summerAt) === null);
      const staticStage = { step: beachStep, skies: ['rain', 'storm'], phase: 'night', seasons: null };
      const staticTarget = { ch: 1, stage: staticStage };
      check('static windows still require every gate',
        !!nightWetAt && !!nightClearAt && !!dayRainAt
        && !!matchStage(hData, {}, staticTarget, nightWetAt)
        && matchStage(hData, {}, staticTarget, nightClearAt) === null
        && matchStage(hData, {}, staticTarget, dayRainAt) === null);

      // a countdown rewrite must not collapse the card the player just opened
      const detHost = document.createElement('div');
      const detHtml = n => `<details class="pcopt-det" data-det="x"><summary>s</summary><div>${n}</div></details>`;
      mountBlock(detHost, 'det-test', 'a', detHtml(1), () => {});
      detHost.querySelector('details').open = true;
      mountBlock(detHost, 'det-test', 'b', detHtml(2), () => {});
      const detKept = detHost.querySelector('details')?.open === true && detHost.innerHTML.includes('2');
      state.detOpen && delete state.detOpen.x;
      check('重绘只换内容，已展开的卡片不会被折叠（mountBlock 记住 open）', detKept,
        { open: detKept, html: detHost.innerHTML.slice(0, 60) });
      // the map screen's legend zones move above the Arènes, in place and idempotently
      const mapList = document.createElement('div');
      mapList.className = 'mp-list';
      mapList.innerHTML = '<h4>Arènes</h4><button data-ch="0">ch 0</button><button data-ch="1">ch 1</button>'
        + '<h4>Ligue</h4><h4>Légendaires</h4><button data-ch="Z145">zone 145</button>'
        + '<button data-ch="Z146">zone 146</button><div class="mp-row lz-lock"></div>';
      reorderLegendChapters(mapList);
      const once = mapList.innerHTML;
      reorderLegendChapters(mapList);
      const kids = [...mapList.children];
      check('the map screen lists the legend zones first',
        kids[0]?.classList.contains('pcopt-qnav')
        && kids[1]?.tagName === 'H4' && /l[ée]gend|神兽|传说/i.test(kids[1].textContent)
        && kids[2]?.dataset.ch === 'Z145' && kids[3]?.dataset.ch === 'Z146'
        && kids[4]?.classList.contains('lz-lock') && kids[5]?.textContent === 'Arènes'
        && once === mapList.innerHTML,
        kids.map(k => k.outerHTML));

      // elite picks hide the game's Optimize button: mine puts one back, once, and never over the game's own
      const optHead = document.createElement('div');
      optHead.innerHTML = '<div class="map-sum"><span>Nv. 100</span><button class="evt-x">×</button></div>';
      mountEliteOptButton({ tier: 1 }, optHead);
      const optBtn = optHead.querySelector('[data-pcopt="elite-opt"]');
      const placed = !!optBtn && optBtn.nextElementSibling === optHead.querySelector('.evt-x') && optBtn.className === 'btn small gold';
      mountEliteOptButton({ tier: 1 }, optHead);
      const deduped = optHead.querySelectorAll('[data-pcopt="elite-opt"]').length === 1;
      optHead.querySelector('.map-sum').insertAdjacentHTML('afterbegin', '<button id="evt-opt">Optimiser</button>');
      mountEliteOptButton({ tier: 1 }, optHead);
      const gameWins = !optHead.querySelector('[data-pcopt="elite-opt"]');
      const plainHead = document.createElement('div');
      plainHead.innerHTML = '<div class="map-sum"><span>Nv. 100</span><button class="evt-x">×</button></div>';
      mountEliteOptButton({ tier: 0 }, plainHead);
      const outsideElite = !plainHead.querySelector('[data-pcopt="elite-opt"]');
      check('the elite picker gets one Optimize button, the game\'s own wins',
        placed && deduped && gameWins && outsideElite, { placed, deduped, gameWins, outsideElite });

      // ranks and shinies scale the stats the way the game's ia() does, and candidates carry them
      const rkR = data.cfg.RANK_STAT ?? 1;
      const plainMon = { id: 25, level: cap, types: data.species[25].types };
      const s0 = eng.statsOf(plainMon), s2 = eng.statsOf({ ...plainMon, rank: 2 }), sS = eng.statsOf({ ...plainMon, shiny: true });
      check('rank and shiny multiply the stats',
        s2.atk >= Math.floor(s0.atk * rkR * rkR) - 2 && s2.atk > s0.atk
        && sS.atk >= Math.floor(s0.atk * (1 + data.cfg.SHINY_STAT_BONUS)) - 2 && sS.atk > s0.atk,
        { base: s0.atk, rank2: s2.atk, shiny: sS.atk, rankStat: rkR });
      // v0.6: an owned shiny is scaled by its region's shiny-dex progress (the game's shinyDexIds +
      // shinyDex), a foe keeps the fixed SHINY_STAT_BONUS. The counted rows are the region's base
      // species minus the legendaries, the mythicals and the online-trade quest list.
      const sd = data.cfg.SHINY_DEX || {};
      const questSet = new Set(data.cfg.ONLINE_TRADE_QUEST || []);
      const countedIn = key => {
        const reg = (data.regions || []).find(r => r.key === key && r.dex);
        if (!reg) return [];
        return Object.values(data.species).filter(sp => !sp.form && !legendSp(sp)
          && !questSet.has(sp.id) && sp.id >= reg.dex[0] && sp.id <= reg.dex[1]).map(sp => sp.id);
      };
      const dexOf = ids => Object.fromEntries(ids.map(id => [id, { shiny: true }]));
      const kantoAll = countedIn('kanto'), kalosAll = countedIn('kalos');
      const kantoEmpty = shinyDexProgress(data, { dex: {} }, 'kanto');
      const kantoOne = shinyDexProgress(data, { dex: dexOf(kantoAll.slice(0, 1)) }, 'kanto');
      const kantoFull = shinyDexProgress(data, { dex: dexOf(kantoAll) }, 'kanto');
      check('the shiny bonus follows the region dex progress (v0.6)',
        sd.ON === true && sd.STEPS > 0 && sd.MAX > 0 && kantoAll.length > 50 && kalosAll.length > 0
        && kantoEmpty.step === 0 && kantoEmpty.bonus === 0 && kantoEmpty.need > 0 && kantoEmpty.all === kantoAll.length
        && kantoFull.step === sd.STEPS && Math.abs(kantoFull.bonus - sd.MAX) < 1e-9 && kantoFull.need === 0
        && kantoOne.n === 1 && kantoOne.bonus >= kantoEmpty.bonus && kantoOne.need <= kantoEmpty.need,
        { kanto: kantoAll.length, kalos: kalosAll.length, empty: kantoEmpty, one: kantoOne, full: kantoFull });
      // a shiny recorded on a form row feeds its base species. v0.6.2: a Mega feeds the region of the
      // SPECIES it mega-evolved from (the game's nn @1093080 = i(FORMS.isMega ? baseOf : id)), not the 'kalos'
      // its form row is registered under, so a full 关都 dex lifts Mega Venusaur and a full 卡洛斯 one does not.
      const [kantoFormId, kantoForm] = Object.entries(data.forms || {}).find(([, f]) => kantoAll.includes(f.base)) || [];
      const formProg = shinyDexProgress(data, { dex: kantoFormId ? { [kantoFormId]: { shiny: true } } : {} }, 'kanto');
      const megaRows = Object.entries(data.forms || {}).filter(([, f]) => f.mega && f.region === 'kalos');
      const [megaId, megaRow] = megaRows.find(([, f]) => kantoAll.includes(f.base)) || megaRows[0] || [];
      const ownedFull = withPinnedSave({ dex: dexOf(kantoAll) }, () => eng.statsOf({ ...plainMon, shiny: true, owned: true }));
      const ownedEmpty = withPinnedSave({ dex: {} }, () => eng.statsOf({ ...plainMon, shiny: true, owned: true }));
      const ownedNone = withPinnedSave({ dex: {} }, () => eng.statsOf({ ...plainMon, owned: true }));
      check('owned shinies read their region table, a Mega reads its species region, foes keep the fixed bonus',
        !!kantoForm && formProg.n === 1 && !!megaRow && kantoAll.includes(megaRow.base)
        && Math.abs(shinyBonusOf(data, { dex: dexOf(kantoAll) }, { id: +megaId, shiny: true }) - sd.MAX) < 1e-9
        && shinyBonusOf(data, { dex: dexOf(kalosAll) }, { id: +megaId, shiny: true }) === 0
        && shinyBonusOf(data, null, { id: 25, shiny: true }) === (data.cfg.SHINY_STAT_BONUS || 0)
        && ownedEmpty.atk === ownedNone.atk && Math.abs(ownedFull.atk / ownedEmpty.atk - (1 + sd.MAX)) < 0.02,
        { form: kantoFormId, mega: megaId, megaBase: megaRow?.base, foe: sS.atk,
          ownedEmpty: ownedEmpty.atk, ownedNone: ownedNone.atk, ownedFull: ownedFull.atk });
      // the Monte-Carlo pins one save for its hot loops (readSave() costs a full storage read per call)
      const liveSave = readSave();
      const pinProbe = withPinnedSave({ mons: [], dex: {} }, () => saveForSim());
      check('the sim pins one save and restores it afterwards',
        pinProbe && pinProbe !== liveSave && saveForSim() === liveSave && withPinnedSave(null, () => saveForSim()) === liveSave,
        { pinned: !!pinProbe, restored: saveForSim() === liveSave });
      const rankSave = { mons: [{ uid: 'rk-test', id: 25, level: cap, rank: 3, shiny: true }], team: [], adv: { unlocked: 99 }, dex: dexOf(kantoAll) };
      const rankCand = projectCandidates(eng, data, rankSave, cap, { anyRegion: true, branches: false })[0];
      check('candidates carry their rank and shiny',
        !!rankCand && rankCand.proj.rank === 3 && rankCand.proj.shiny === true && rankCand.base.owned === true
        && withPinnedSave(rankSave, () => eng.statsOf(rankCand.proj).atk)
          > withPinnedSave(rankSave, () => eng.statsOf({ ...rankCand.proj, rank: 0, shiny: false }).atk),
        rankCand && rankCand.proj);
      // the game's search boxes are found by dex number, never by a (language-dependent) name
      const [formId, formInfo] = Object.entries(data.forms || {})[0] || [];
      check('search keys are dex numbers, not names',
        searchKey(25) === '25' && searchKey(25, true) === '25'
        && (!formId || (searchKey(+formId, true) === String(formInfo.base) && searchKey(+formId) === String(+formId))),
        { base: searchKey(25, true), form: formId && searchKey(+formId, true) });
      setScores('selftest:key', [{ uid: 'a', id: 1, level: 1, raw: 50 }, { uid: 'b', id: 2, level: 1, raw: 200 }, { uid: 'a', id: 1, level: 1, raw: 80 }]);
      check('scores are normalised to the best mon = 100',
        state.scores.map.get('b').score === 100 && state.scores.map.get('a').score === 40 && state.scores.map.size === 2,
        [...state.scores.map.values()].map(r => r.uid + ':' + r.score));
      state.scores = null;

      /* The team picker overlay is one singleton shared by every activity: its filter bar and PC grid
       * outlive the fight that opened them, so the header text is the only thing that changes. Moving
       * from the underground (modelled) to the candy factory (not modelled, and its reward depends on
       * the floor alone) has to leave no score chip, no 评分 ↓ button, no sorted grid, no ▲ mark. */
      if (!pickHead() && !document.getElementById('evt-pick')) {
        const fake = document.createElement('div');
        fake.innerHTML = '<div id="evt-pick-head"><h2>Équipe 1 · Souterrain</h2><span class="ug-theme">flooded</span></div>'
          + '<div id="evt-pick"><div class="pc-filters"></div>'
          + '<div id="evt-pc"><div class="pc-cell" data-uid="a"></div><div class="pc-cell" data-uid="b"></div></div></div>';
        document.body.appendChild(fake);
        const pc = fake.querySelector('#evt-pc');
        const clean = () => !fake.querySelector('#pcopt-sort') && !fake.querySelector('#pcopt-pc')
          && !fake.querySelector('.pcopt-score') && !fake.querySelector('.pcopt-rec')
          && pc.style.display === '' && state.scoreSort === false;
        setScores('under:flooded', [{ uid: 'a', id: 1, level: 1, raw: 100 }, { uid: 'b', id: 2, level: 1, raw: 50 }]);
        state.scoreSort = true;
        markScores();
        const mounted = !!fake.querySelector('#pcopt-sort') && !!fake.querySelector('#pcopt-pc')
          && pc.style.display === 'none' && fake.querySelectorAll('#evt-pc .pcopt-score').length === 2;
        // another underground theme: the old chips belong to the old guards
        state.scores = { ...state.scores, key: 'under:crystal' };
        markScores();
        const retheme = clean();
        // the candy factory reuses the same nodes with its own header: nothing of ours may stay
        setScores('under:flooded', [{ uid: 'a', id: 1, level: 1, raw: 100 }, { uid: 'b', id: 2, level: 1, raw: 50 }]);
        state.scoreSort = true;
        markScores();
        fake.querySelector('#evt-pick-head h2').textContent = 'Équipe · Fabrique de Bonbons';
        fake.querySelector('.ug-theme').remove();
        const rec = document.createElement('span');
        rec.className = 'pcopt-rec';
        pc.firstElementChild.appendChild(rec);
        markRecommended();
        markScores();
        const candyClean = clean();
        fake.remove();
        state.scores = null;
        check('unmodelled picker headers leave no score or recommendation marks',
          mounted && retheme && candyClean, { mounted, retheme, candyClean });
      }
      // the ban search: its pick under the chosen bans is the one it claims, and it never loses to no bans
      const banZone = legendZones().find(z => data.species[z.id]);
      if (!banZone) check('ban search is consistent', false, 'no legend zone');
      else {
        const banKeys = new Set((state.learnAll?.learnAll?.[6] || []).filter(([lv, k]) => lv <= cap && !data.cfg.MOVE_BLACKLIST.includes(k)
          && data.moves[k] && (eng.movePower(k) > 0 || data.statusMoves?.[k])).map(([, k]) => k));
        const banProj = { id: 6, level: cap, shiny: true, types: data.species[6].types, rank: 1 };
        const banCtx = banContext(banProj, banKeys, banZone, 5, eng, data);
        const banBest = banCtx && optimizeBans(banCtx, new Set());
        const banChk = banBest && banEval(banCtx, banBest.banned);
        check('ban search is consistent',
          !!banBest && banChk.atkKey === banBest.atkKey && (banChk.smKey || null) === (banBest.smKey || null)
          && banBest.value >= banBest.before.value - 1e-9 && banCtx.attacks.some(k => !banBest.banned.has(k)),
          banBest && { attack: banBest.atkKey, status: banBest.smKey, banned: [...banBest.banned], before: banBest.before.value, after: banBest.value });
      }

      // my picker button goes right after the game's own Optimize, once, and is disabled while busy
      const hdrHead = document.createElement('div');
      hdrHead.innerHTML = '<div class="map-sum"><span>Nv. 100</span><button id="evt-opt">Optimiser</button><button class="evt-x">×</button></div>';
      mountHeaderButton('legend', 'Opt+', 'tip', () => {}, false, hdrHead);
      mountHeaderButton('legend', 'Opt+', 'tip', () => {}, true, hdrHead);
      const hdrBtns = hdrHead.querySelectorAll('[data-pcopt="hdr-legend"]');
      const hdrOne = hdrBtns.length === 1 && hdrBtns[0].previousElementSibling?.id === 'evt-opt'
        && hdrBtns[0].nextElementSibling?.classList.contains('evt-x') && hdrBtns[0].disabled;
      const bareHead = document.createElement('div');
      bareHead.innerHTML = '<div class="map-sum"><span>Nv. 100</span><button class="evt-x">×</button></div>';
      mountHeaderButton('underground', 'Opt+', 'tip', () => {}, false, bareHead);
      const bareBtn = bareHead.querySelector('[data-pcopt="hdr-underground"]');
      check('my picker button follows the game\'s Optimize, once',
        hdrOne && !!bareBtn && bareBtn.nextElementSibling?.classList.contains('evt-x'),
        { hdrOne, bare: !!bareBtn });

      // candy leveling: the bundle's candy table, the Kanto value, then the planner's orders
      const expCandies = data.cfg.EXP_CANDIES || {};
      check('exp candies parse the four bag items',
        ['exp-candy-s', 'exp-candy-m', 'exp-candy-xl', 'exp-candy-big']
          .every(id => expCandies[id]?.xp > 0) && Object.keys(expCandies).length === 4,
        Object.keys(expCandies));
      const candySave = { items: {}, adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] };
      const kantoXp = id => candyXpFor(data, candySave, id);
      check('candy xp is the Kanto value',
        kantoXp('exp-candy-s') === 600 && kantoXp('exp-candy-m') === 9000
        && kantoXp('exp-candy-xl') === 150000 && kantoXp('exp-candy-big') === 600000,
        ['exp-candy-s', 'exp-candy-m', 'exp-candy-xl', 'exp-candy-big'].map(kantoXp));

      // a small, deterministic world: one open region, no chapters, cap 10 (growth 1 below 10)
      const candyData = {
        cfg: { ...data.cfg, MAX_LEVEL: 10, XP_SCALE: 3, REGION_XP: {}, UNDERGROUND: { RANK_XP: 1.5, RANK_MAX: 5 } },
        regions: [{ key: 'kanto', name: 'Kanto', dex: [1, 151], ace: [14, 8], open: true }],
        chapters: [], evo: {},
      };
      const candyMon = (level, xp, rank = 0) => ({ uid: 'candy-test', id: 25, level, xp, rank });
      const candyPlanSave = items => ({ items, adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] });
      const bulk = planCandies(candyData, candyPlanSave({ 'exp-candy-s': 3 }), candyMon(1, 0));
      check('candy planner fits the exp candies under the cap',
        bulk.reachable && bulk.to.level === 10 && bulk.to.xp === 0
        && bulk.steps.length === 1 && bulk.steps[0].id === 'exp-candy-s' && bulk.steps[0].count === 3
        && bulk.wasteXp === 57 && bulk.trace.length === 3,
        { steps: bulk.steps, to: bulk.to, waste: bulk.wasteXp, trace: bulk.trace.length });
      const rare = planCandies(candyData, candyPlanSave({ 'rare-candy': 1 }), candyMon(9, 0));
      check('candy planner finishes a level with one rare candy, no waste',
        rare.reachable && rare.to.level === 10 && rare.wasteXp === 0
        && rare.steps[0]?.id === 'rare-candy' && rare.steps[0].count === 1,
        { steps: rare.steps, to: rare.to, waste: rare.wasteXp });
      const partial = planCandies(candyData, candyPlanSave({ 'exp-candy-s': 1 }), candyMon(1, 0));
      check('candy planner reports the missing xp',
        partial.reachable === false && partial.missingXp === 1143
        && partial.to.level === 7 && partial.to.xp === 21,
        { missing: partial.missingXp, to: partial.to });
      const capped = planCandies(candyData, candyPlanSave({ 'exp-candy-s': 3 }), candyMon(10, 0));
      check('candy planner leaves a capped mon alone',
        capped.capped === true && capped.trace.length === 0 && capped.steps.length === 0, capped);
      const exact = planCandies(candyData, candyPlanSave({ 'exp-candy-s': 1 }), candyMon(7, 564));
      check('candy planner crosses exactly with no waste',
        exact.reachable && exact.to.level === 10 && exact.wasteXp === 0
        && exact.steps[0]?.id === 'exp-candy-s' && exact.trace.length === 1,
        { to: exact.to, waste: exact.wasteXp, trace: exact.trace });
      const rank0 = candyNeedFor(candyData, candyPlanSave({}), candyMon(9, 0));
      const rank1 = candyNeedFor(candyData, candyPlanSave({}), candyMon(9, 0, 1));
      check('underground rank raises the candy cost', rank1 === Math.floor(rank0 * 1.5) && rank1 > rank0, { rank0, rank1 });

      // the crossing candy is chosen, not the sum of everything that fits: 130 000 XP
      // left, five S candies would raise the XL's overshoot, so the XL crosses alone
      const candyData130 = { ...candyData, cfg: { ...candyData.cfg, MAX_LEVEL: 2, XP_SCALE: 13000 } };
      const pick = planCandies(candyData130, candyPlanSave({ 'exp-candy-s': 5, 'exp-candy-xl': 1 }), candyMon(1, 0));
      check('candy planner crosses with the cheap candy, not the whole bag',
        pick.reachable && pick.to.level === 2 && pick.wasteXp === 20000 && pick.trace.length === 1
        && pick.steps.length === 1 && pick.steps[0].id === 'exp-candy-xl' && pick.steps[0].count === 1,
        { steps: pick.steps, waste: pick.wasteXp, to: pick.to });

      // the level cost follows the current region, not the mon's species
      const johtoCh = firstChapterOf(data, 'johto');
      const johtoSave = { items: {}, travel: { to: ['johto'] }, adv: { unlocked: Math.max(0, johtoCh), chapter: Math.max(0, johtoCh), badges: [] }, team: [], mons: [] };
      const kantoMon = { uid: 'candy-test', id: 25, level: 5, xp: 0, reg: 'kanto' };
      const kantoNeed = candyNeedFor(data, candySave, kantoMon);
      const johtoNeed = candyNeedFor(data, johtoSave, kantoMon);
      const kantoGrant = candyXpFor(data, candySave, 'exp-candy-s');
      const johtoGrant = candyXpFor(data, johtoSave, 'exp-candy-s');
      check('candy cost and grant follow the current region',
        johtoCh >= 0 && kantoNeed === 144 && johtoNeed === 180 && kantoGrant === 600 && johtoGrant === 750,
        { kantoNeed, johtoNeed, kantoGrant, johtoGrant });

      // the parent-chain rebuild once counted one binary chunk twice: 14 S in a bag of 13
      const reproData = {
        cfg: { EXP_CANDIES: { 'exp-candy-s': { xp: 1e3, badges: 0 }, 'exp-candy-m': { xp: 15e3, badges: 3 },
          'exp-candy-xl': { xp: 25e4, badges: 6 }, 'exp-candy-big': { xp: 1e6, badges: 8 } },
          EXP_CANDY_MULT: .6, MAX_LEVEL: 100, XP_SCALE: 3, REGION_XP: {},
          UNDERGROUND: { RANK_XP: 1.5, RANK_MAX: 5 }, XP_GROWTH_FROM: 10 },
        regions: [{ key: 'kanto', name: 'Kanto', dex: [1, 151], ace: [14, 8], open: true }],
        chapters: [], evo: {}, species: { 25: 1 },
      };
      const reproSave = { items: { 'exp-candy-s': 13, 'exp-candy-m': 47, 'exp-candy-xl': 50 },
        adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] };
      const dataSaved = state.data;
      let repro, richPlan;
      state.data = reproData;
      try {
        repro = planCandies(reproData, reproSave, { uid: 'candy-repro', id: 25, level: 35, xp: 2066, rank: 1 });
        // rarity: with plenty of common candies the big and rare ones are saved
        richPlan = planCandies(reproData, { items: { 'exp-candy-s': 300, 'exp-candy-m': 80, 'exp-candy-xl': 30, 'exp-candy-big': 6, 'rare-candy': 8 },
          adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] }, { uid: 'candy-rich', id: 25, level: 85, xp: 0, rank: 0 });
      } finally { state.data = dataSaved; }
      const richUsed = Object.fromEntries(richPlan.steps.map(st => [st.id, st.count]));
      check('candy planner saves the rarer candies when common ones are enough',
        richPlan.reachable && richPlan.wasteXp === 0 && !richUsed['exp-candy-big'] && (richUsed['rare-candy'] || 0) <= 1
        && (richUsed['exp-candy-s'] || 0) + (richUsed['exp-candy-m'] || 0) > 0,
        { steps: richPlan.steps, waste: richPlan.wasteXp });
      const reproCounts = {};
      for (const st of repro.steps) reproCounts[st.id] = (reproCounts[st.id] || 0) + st.count;
      check('candy plan never counts a binary chunk twice',
        repro.reachable && repro.to.level === 100 && repro.wasteXp === 304 && repro.trace.length === 87
        && Object.entries(reproCounts).every(([id, n]) => n <= reproSave.items[id])
        && repro.trace.length === repro.steps.reduce((n, st) => n + st.count, 0),
        { steps: repro.steps, waste: repro.wasteXp, trace: repro.trace.length });

      // the exact search runs on the UI thread (优化糖果 button → runCandyPlan → planCandies is synchronous),
      // and a low level leaves an XP gap so wide that the per-candy bound stops clipping the combinations:
      // without the budgets these two bags run to the node limit for seconds and the search is thrown
      // away; the plan handed back on the way out still has to be legal, reachable and reproducible.
      const slowBags = [
        { 'exp-candy-s': 5000, 'exp-candy-m': 1000, 'exp-candy-xl': 300, 'exp-candy-big': 60, 'rare-candy': 100 },
        { 'exp-candy-s': 500000, 'exp-candy-m': 100000, 'exp-candy-xl': 20000, 'exp-candy-big': 3000, 'rare-candy': 5000 },
      ];
      const slowSteps = [];
      for (const [bi, items] of slowBags.entries()) {
        const bigSave = { items, adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] };
        const bigMon = { uid: 'candy-slow', id: 25, level: 2, xp: 0, rank: 0 };
        const t0 = perfNow();
        const bigPlan = planCandies(reproData, bigSave, bigMon);
        const ms = Math.round(perfNow() - t0);
        const again = planCandies(reproData, bigSave, bigMon);
        const used = Object.fromEntries(bigPlan.steps.map(st => [st.id, st.count]));
        slowSteps.push([`仓${bi} 预算内出解(${ms}ms)`,
          ms < 1500 && bigPlan.reachable && bigPlan.to.level === 100
          && bigPlan.trace.length === bigPlan.steps.reduce((n, st) => n + st.count, 0)
          && Object.entries(used).every(([id, n]) => n <= items[id])
          && bigPlan.trace.every(tr => (items[tr.id] || 0) > 0)]);
        slowSteps.push([`仓${bi} 两次同解`,
          JSON.stringify(bigPlan.steps) === JSON.stringify(again.steps) && bigPlan.wasteXp === again.wasteXp]);
      }
      check('candy planner stops the exact search inside its budget',
        slowSteps.length === 4 && slowSteps.every(s => s[1]),
        slowSteps.filter(s => !s[1]).map(s => s[0]).join(' / ') || '两个大仓均在预算内出解，合法且可复现');

      // the candy row's goal switch. Same bag, same mon, same set of legal plans - only the order
      // the search ranks them by changes, so each goal has to win at its own game and neither may go illegal.
      const legalPlan = (p, items) => p.reachable && p.to.level === 100
        && p.trace.length === p.steps.reduce((n, st) => n + st.count, 0)
        && p.steps.every(st => (items[st.id] || 0) >= st.count)
        && p.trace.every(tr => (items[tr.id] || 0) > 0);
      const modeRows = [];
      for (const [bi, items] of slowBags.entries()) {
        const mSave = { items, adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] };
        const mMon = { uid: 'candy-mode', id: 25, level: 2, xp: 0, rank: 0 };
        const byWaste = planCandies(reproData, mSave, mMon, 'waste');
        const byClicks = planCandies(reproData, mSave, mMon, 'clicks');
        modeRows.push([`仓${bi} 两档均合法`, legalPlan(byWaste, items) && legalPlan(byClicks, items)]);
        modeRows.push([`仓${bi} 省点击不更多`, byClicks.clicks <= byWaste.clicks
          && byClicks.clicks === byClicks.steps.reduce((n, st) => n + st.count, 0)
          && byWaste.wasteXp <= byClicks.wasteXp]);
      }
      // the row default and the remembered setting: an unknown stored value must fall back, never crash
      const modeSaved = state.candyMode;
      const modeBag = { items: slowBags[0], adv: { unlocked: 0, chapter: 0, badges: [] }, team: [], mons: [] };
      const modeMon = { uid: 'candy-mode', id: 25, level: 2, xp: 0, rank: 0 };
      let modeState = false;
      state.candyMode = 'clicks';
      try {
        const fromState = planCandies(reproData, modeBag, modeMon);
        state.candyMode = 'nonsense';
        const fromFallback = planCandies(reproData, modeBag, modeMon);
        state.candyMode = 'waste';
        const backToWaste = planCandies(reproData, modeBag, modeMon);
        modeState = fromState.mode === 'clicks' && fromFallback.mode === 'waste'
          && backToWaste.mode === 'waste' && fromState.clicks <= backToWaste.clicks
          && JSON.stringify(planCandies(reproData, modeBag, modeMon, 'clicks').steps) === JSON.stringify(fromState.steps);
      } finally { state.candyMode = modeSaved; }
      check('the candy goal switch trades clicks against wasted XP',
        modeRows.length === 4 && modeRows.every(r => r[1]) && modeState,
        modeRows.filter(r => !r[1]).map(r => r[0]).concat(modeState ? [] : ['面板默认值']).join(' / ')
        || '两档都可复现：省点击不更费点击，省浪费不更费经验，默认省浪费');

      // the game writes the regions the player visited to save.travel.to (top level): candy values and caps follow it
      const r2 = data.regions[1];
      const r2First = r2 ? firstChapterOf(data, r2.key) : -1;
      if (r2 && r2First > 0) {
        const adv2 = { unlocked: r2First, chapter: r2First, badges: [] };
        const visited = { items: {}, travel: { to: [r2.key] }, adv: adv2, team: [], mons: [] };
        const notYet = { items: {}, adv: adv2, team: [], mons: [] };
        check('candy region follows save.travel.to',
          currentRegion(data, visited).key === r2.key && openRegionKeys(visited).has(r2.key) && !openRegionKeys(notYet).has(r2.key),
          { visited: currentRegion(data, visited).key, region: r2.key });
      }

      // the popup: one block above the candy row, disabled at the cap
      const candySaved = state.candy, gateSaved = state.candyGate;
      const pop = document.createElement('div');
      pop.className = 'dexcard-modal';
      pop.innerHTML = '<div class="dc-sec dc-xp"><div class="xpbar big"></div><div class="dc-candies"><button class="dc-candy"></button></div></div>';
      document.body.appendChild(pop);
      const capSave = { ...candyPlanSave({ 'exp-candy-s': 1 }), mons: [{ uid: 'candy-test', id: 25, level: 10, xp: 0 }] };
      // a tile click is what opens the popup: it leaves the plan token
      state.candyGate = null;
      state.candyClick = { uid: 'candy-test', at: Date.now() };
      mountCandyOptimizer(pop, { save: capSave, data: candyData, uid: 'candy-test' });
      const candyBlock = pop.querySelector('[data-pcopt="candy"]');
      const candyPlaced = !!candyBlock && candyBlock.parentElement?.classList.contains('dc-xp')
        && candyBlock.nextElementSibling === pop.querySelector('.dc-candies');
      const candyBtn = candyBlock?.querySelector('[data-act="plan"]');
      const candyOff = candyBtn?.disabled === true && /等级上限/.test(candyBtn.title);
      mountCandyOptimizer(pop, { save: capSave, data: candyData, uid: 'candy-test' });
      const candyOnce = pop.querySelectorAll('[data-pcopt="candy"]').length === 1;
      // no tile click (the game's own capture/gift/egg popup): nothing to plan
      state.candyGate = null;
      state.candyClick = null;
      state.candy = null;
      pop.innerHTML = '<div class="dc-sec dc-xp"><div class="dc-candies"></div></div>';
      mountCandyOptimizer(pop, { save: capSave, data: candyData, uid: 'candy-test' });
      const autoBlock = pop.querySelector('[data-pcopt="candy"]');
      const autoBtn = autoBlock?.querySelector('[data-act="plan"]');
      const candyAuto = autoBtn?.disabled === true && /从队伍或电脑中打开/.test(autoBtn.title)
        && !autoBlock.querySelector('[data-act="apply"]');
      pop.remove();
      state.candy = candySaved; state.candyGate = gateSaved; state.candyClick = null;
      check('the mon popup gets one candy button, disabled at the cap',
        candyPlaced && candyOff && candyOnce, { candyPlaced, candyOff, candyOnce });
      check('the popup without a tile click offers no plan', candyAuto, { candyAuto, title: autoBtn?.title });

      /* ── Mega 光环、翻转进化、稀有度、遭遇池（对齐游戏 v0.6 逻辑，无兼容开关）──
       * 每条都对着 bundle 里的原函数（It / La / ce+C / ae / DAYTIME / tt+ft），用例全部走合成数据，
       * 所以游戏换地区数据或换存档都不会误报。 */
      const G = data.cfg;
      check('v0.6 旋钮全部解析（翻转 687 / 阶段 70,25,5 / 时段权重 / 条件遭遇 DROP+OFF）',
        G.FLIP_EVOLUTIONS?.[687] === true && (G.STAGE_ODDS || []).join(',') === '70,25,5'
        && Object.keys(G.TIME_WEIGHTS || {}).length >= 20 && (G.CONDITIONAL_WILD?.RULES || []).length > 0
        && G.CONDITIONAL_WILD.DROP === .2 && G.CONDITIONAL_WILD.OFF === 0,
        { flip: G.FLIP_EVOLUTIONS?.[687], stage: (G.STAGE_ODDS || []).join(','), timeRows: Object.keys(G.TIME_WEIGHTS || {}).length, rules: (G.CONDITIONAL_WILD?.RULES || []).length });
      const gemDry = megaStoneSources(data, {}).filter(r => !r.legend
        && !(r.wild || r.spot || r.raid || r.rank || r.egg || r.tower || r.hatch || r.mine || r.push)).map(r => r.key);
      check('every Mega stone the game lists has at least one source channel',
        !!data.megaStones && !gemDry.length
        && megaStoneSources(data, {}).length === (data.megaGems || []).length + Object.keys(data.megaStones.legendStones || {}).length,
        { dry: gemDry.join(','), gems: (data.megaGems || []).length,
          legendary: Object.keys(data.megaStones?.legendStones || {}).length,
          wild: (data.megaStones?.wild || []).length, spots: (data.megaStones?.spots || []).length,
          raids: (data.megaRaids || []).length, cave: (data.megaStones?.cave?.KEYS || []).length,
          push: (data.megaStones?.push?.key || '?') + ':' + (data.megaStones?.push?.every || '?') });
      check('the legendary Mega forms are the only stones without a farmable source',
        (() => {
          const rows = megaStoneSources(data, {});
          const legend = rows.filter(r => r.legend);
          return legend.length === Object.keys(data.megaStones?.legendStones || {}).length
            && legend.every(r => r.mega != null && data.species[r.mega]?.mega && baseOfSim(data, r.mega) < 10000)
            && rows.filter(r => !r.legend).every(r => r.mega != null && (data.megaGems || []).some(g => g.key === r.key && g.mega === r.mega));
        })(),
        { legendary: megaStoneSources(data, {}).filter(r => r.legend).map(r => r.key).join(',') });
      check('Mega chapter raids all resolve to a chapter the game actually runs',
        megaStoneSources(data, {}).filter(r => r.raid).length === (data.megaRaids || []).length
        && megaStoneSources(data, {}).filter(r => r.raid).every(r => r.raid.ch != null
          && data.chapters[r.raid.ch].name === r.raid.chapter && (data.chapters[r.raid.ch].reg || 'kanto') === r.raid.reg),
        { rows: (data.megaRaids || []).length,
          unresolved: megaStoneSources(data, {}).filter(r => r.raid && r.raid.ch == null).map(r => r.key + ':' + r.raid.chapter).join(',') });
      const gemConds = new Set();
      const addCond = c => (Array.isArray(c) ? c : c ? [c] : []).forEach(w => gemConds.add(w));
      (data.megaStones?.wild || []).forEach(w => addCond(w.when));
      (data.megaStones?.spots || []).forEach(w => addCond(w.when));
      (data.megaRaids || []).forEach(w => addCond(w.when));
      check('every condition token the Mega tables carry has a Chinese label',
        [...gemConds].every(t => ZH_COND[t]),
        { tokens: gemConds.size, missing: [...gemConds].filter(t => !ZH_COND[t]).join(',') });
      check('megaStoneSources reads the save: inventory, tag counter, spot gap, hatch tally, push counter, pending grant',
        (() => {
          const save = { stats: { battles: 1000 }, casino: { push: { mc: 1200 } }, mega: {
            g: { venusaurite: [1, 2] }, s: { venusaurite: [0, 1] }, n: { charizardite: 7 },
            qb: { gengarite: 990 }, au: [3, 0], wait: { gengarite: 1 } } };
          const rows = megaStoneSources(data, save);
          const v = rows.find(r => r.key === 'venusaurite');
          const c = rows.find(r => r.key === 'charizardite-x');
          const g = rows.find(r => r.key === 'gengarite');
          const a = rows.find(r => r.key === 'audinite');
          const k = rows.find(r => r.key === 'alakazite');
          return !!v && v.ready === 1 && v.used === 2 && v.sUsed === 1 && v.sReady === 0
            && !!c && c.wild?.tag === 'charizardite' && c.tries === 7
            && !!g && g.spot?.every === 15 && g.cool === 5 && g.pending === true
            && !!a && a.hatch?.need > 0 && (a.hatch.n || []).join(',') === '3,0'
            && !!k && k.push?.mc === 1200 && k.push.mc < k.push.every;
        })(),
        { knobs: { spotRate: data.megaStones?.spotRate, spotEvery: data.megaStones?.spotEvery,
          shiny: data.megaStones?.shiny, rankMax: data.megaStones?.rankMax, hatchNeed: data.megaStones?.hatchNeed,
          egg: data.megaStones?.eggSpecies, tower: data.megaStones?.tower?.floor,
          push: data.megaStones?.push?.key + ':' + data.megaStones?.push?.every } });
      // the Mega chapter bosses are fought with the team the run is standing with; a fresh save may have none
      const threatSave = adventureTeam(save).length ? save : { ...save, team: save.mons.slice(0, 6).map(m => m.uid) };
      check('adventureTeam follows the game: the road list wins, then the planned team, then a link stash',
        (() => {
          const uid = save.mons[0]?.uid, alt = save.mons[1]?.uid, third = save.mons[2]?.uid;
          return adventureTeam({ team: [uid], road: [alt] })[0] === alt
            && adventureTeam({ team: [uid], road: [] })[0] === uid
            && adventureTeam({ team: [], road: [], link: { stash: { team: [third] } } })[0] === third
            && adventureTeam({})[0] === undefined && adventureTeam(save).length > 0;
        })(),
        { road: (save.road || []).length, team: (save.team || []).length,
          same: JSON.stringify(adventureTeam(save)) === JSON.stringify(save.road || save.team || []) });
      check('megaRaidZone carries the game knobs: the Mega species, the roaming level, row or MEGA_CHAPTER knobs',
        (data.megaRaids || []).every(rd => {
          const z = megaRaidZone(rd, threatSave, data), MC = data.cfg.MEGA_CHAPTER || {};
          return z.id === rd.mega && z.level === roamLevel(threatSave, data) && z.hp === (rd.hp ?? MC.HP)
            && z.power === (rd.power ?? MC.POWER) && z.dmgMult === (data.cfg.ENEMY_DAMAGE?.wild ?? 1);
        }) && roamLevel(threatSave, data) === Math.min(cap, Math.max(data.cfg.ROAMING?.MIN_LEVEL ?? 100,
          ...save.mons.map(m => m.level).filter(Number.isFinite)))
        && roamerBoss(243, save, data)?.level === roamLevel(save, data),
        { rows: (data.megaRaids || []).length, level: roamLevel(threatSave, data),
          MC: JSON.stringify(data.cfg.MEGA_CHAPTER || {}),
          knobs: (data.megaRaids || []).map(r => r.key + ':' + (r.power ?? '-') + '/' + (r.hp ?? '-')).join(',') });
      const threatTeam = megaRaidTeam(data, threatSave);
      const threatRd = (data.megaRaids || [])[0];
      const threatBoss = threatRd ? legendBoss(megaRaidZone(threatRd, threatSave, data), null, threatTeam, eng, data) : null;
      check('the Mega chapter boss is built like a legend zone: life × aura, attack × aura²',
        (() => {
          if (!threatRd || !threatBoss || threatTeam.length < 2) return false;
          const cfg = data.cfg, MC = cfg.MEGA_CHAPTER || {}, lz = cfg.LEGEND_ZONE || {};
          const aura = Math.pow(threatTeam.reduce((a, c) => a + (c.proj.shiny ? 1 : Math.max(1,
            Math.min(c.proj.level, cfg.MAX_LEVEL) / cfg.MAX_LEVEL
            * Math.pow(cfg.RANK_STAT ?? 1, Math.min(cfg.UNDERGROUND?.RANK_MAX ?? 5, Math.floor(c.proj.rank || 0))))), 0)
            / threatTeam.length, lz.AURA || 1);
          const hp = Math.floor(threatBoss.maxHp * (1 + (cfg.ENEMY_HP_PER_ALLY ?? .7) * (cfg.TEAM_SIZE - 1))
            * ((threatRd.hp ?? MC.HP) * aura));
          return Math.abs(threatBoss.hp - hp) <= 1 && Math.abs(threatBoss.aura - aura) < 1e-9
            && Math.abs(threatBoss.powerKnob - (threatRd.power ?? MC.POWER) * aura * aura) < 1e-9
            && threatBoss.resist === 1 && threatBoss.mon.level === roamLevel(threatSave, data)
            && threatBoss.zone.dmgMult === (cfg.ENEMY_DAMAGE?.wild ?? 1);
        })(),
        { boss: threatBoss && { key: threatRd.key, hp: threatBoss.hp, aura: +threatBoss.aura.toFixed(3),
          power: +threatBoss.powerKnob.toFixed(3), level: threatBoss.level } });
      check('megaRaidTeam keeps the adventure team as it stands: own level, remaining HP, one row per member',
        (() => {
          const uids = adventureTeam(threatSave).filter(u => monByUid(threatSave, u));
          return !!uids.length && threatTeam.length === uids.length
            && threatTeam.every(c => c.proj.level === c.mon.level && uids.includes(c.mon.uid) && c.hpCur <= c.hp);
        })(),
        { team: adventureTeam(threatSave).map(u => { const m = monByUid(threatSave, u); return m ? m.id + '@' + m.level : '?'; }).join(','),
          rows: threatTeam.length, hp: threatTeam.map(c => Math.round(c.hpCur) + '/' + c.hp).join(',') });
      check('megaThreats rates every Mega chapter boss for the current team and caches it until the team moves',
        (() => {
          const a = megaThreats(data, threatSave), b = megaThreats(data, threatSave);
          const empty = megaThreats(data, { ...threatSave, road: [], team: [], link: null });
          const back = megaThreats(data, threatSave);
          return a === b && a.size === (data.megaRaids || []).length
            && empty !== a && [...empty.values()].every(t => t.win === null && t.level >= 1)
            && back !== empty && [...back.values()].every(t => t.win == null || (t.win >= 0 && t.win <= 1 && t.rounds >= 0));
        })(),
        { odds: [...megaThreats(data, threatSave).values()].map(t => t.win == null ? '-' : Math.round(t.win * 100) + '%').join('/') });
      check('MEGA_GEMS 42 行全部落回本体（宝石→Mega 物种→图鉴号）',
        (data.megaGems || []).length === 42 && (data.megaGems || []).every(g => g.key && g.mega
          && data.species[g.mega]?.mega && baseOfSim(data, g.mega) < 10000),
        { rows: (data.megaGems || []).length, bad: (data.megaGems || []).filter(g => !data.species[g.mega]?.mega || baseOfSim(data, g.mega) >= 10000).map(g => g.key).join(',') });

      // DAYTIME.indexAt / index：三段边界与「强制白昼章节」
      const dt = { daytime: data.daytime, chapters: [{ day: true }, {}], cfg: G };
      const hour = h => hourPhaseIndex(dt, new Date(2026, 0, 5, h, 30).getTime());
      check('时段边界按游戏 PHASES（7 夜 / 8 晨 / 9 晨 / 10 昼 / 19 昼 / 20 夜）',
        [7, 8, 9, 10, 19, 20].map(hour).join(',') === '2,0,0,1,1,2',
        data.daytime.map(p => `${p.key}:${p.from}`).join(' ') + ' → ' + [7, 8, 9, 10, 19, 20].map(hour).join(','));
      const at22 = new Date(2026, 0, 5, 22).getTime();
      check('强制白昼章节只在自己完全解锁前生效',
        daytimeIndex(dt, { adv: { chapter: 0, unlocked: 0 } }, at22) === 1
        && daytimeIndex(dt, { adv: { chapter: 0, unlocked: 1 } }, at22) === 2
        && daytimeIndex(dt, { adv: { chapter: 1, unlocked: 1 } }, at22) === 2
        && daytimeMatches(dt, { adv: { chapter: 0, unlocked: 0 } }, 'night', at22) === false
        && daytimeMatches(dt, { adv: { chapter: 1, unlocked: 1 } }, 'night', at22) === true,
        [daytimeIndex(dt, { adv: { chapter: 0, unlocked: 0 } }, at22),
         daytimeIndex(dt, { adv: { chapter: 0, unlocked: 1 } }, at22)]);
      check('indoorNode：治疗/pokecenter 背景/gift/道馆背景/全室内区域为真，显式 indoor 覆盖其余判断',
        indoorNode(data, { type: 'heal' }) && indoorNode(data, { kind: 'gift' })
        && indoorNode(data, { type: 'battle', bg: 'gym-kanto-1' })
        && indoorNode(data, { type: 'wild', areas: ['cerulean-cave-1f', 'mt-moon-1f'] })
        && indoorNode(data, { type: 'wild', areas: ['rock-tunnel-1f'] })
        && !indoorNode(data, { type: 'wild', bg: 'town', areas: ['route-1'] })
        && indoorNode(data, { type: 'wild', bg: 'pokecenter', indoor: false })
        && !indoorNode(data, { type: 'wild', bg: 'gym-kanto-1', indoor: false }),
        [indoorNode(data, { type: 'wild', bg: 'gym-kanto-1' }), indoorNode(data, { type: 'wild', bg: 'pokecenter', indoor: false })]);
      check('diurnalSpecies 只认夜间劣势种（会睡着），夜间增益种与无规则种为假',
        diurnalSpecies(data, 10) === true && diurnalSpecies(data, 16) === true
        && diurnalSpecies(data, 19) === false && diurnalSpecies(data, 43) === false
        && diurnalSpecies(data, 165) === true && diurnalSpecies(data, 9999) === false,
        { w10: (G.TIME_WEIGHTS?.[10] || []).join('/'), w19: (G.TIME_WEIGHTS?.[19] || []).join('/'), w43: (G.TIME_WEIGHTS?.[43] || []).join('/'), ledyba: 'CONDITIONAL_WILD 早晨添加' });
      check('spawnRowWeight：室内取原值，节点自带三段列优先，否则按 TIME_WEIGHTS 缩放',
        Math.abs(spawnRowWeight({ cfg: G }, { id: 10, pct: 20 }, 2, false) - 6) < 1e-9
        && spawnRowWeight({ cfg: G }, { id: 10, pct: 20 }, 2, true) === 20
        && spawnRowWeight({ cfg: G }, { id: 10, pct: 20, phases: [1, 2, 4] }, 1, false) === 2
        && spawnRowWeight({ cfg: G }, { id: 10, pct: 20, phases: [1, 2, 4] }, 0, true) === 4
        && spawnRowWeight({ cfg: G }, [999, 0, 0, 30, 'walk'], 2, false) === 30,
        [spawnRowWeight({ cfg: G }, { id: 10, pct: 20 }, 2, false), spawnRowWeight({ cfg: G }, { id: 10, pct: 20 }, 2, true)]);

      // 遭遇池：合成一张小表，把 bundle 的过滤顺序逐条钉住
      const fakeSpecies = { 16: {}, 19: {}, 26: {}, 60: {}, 129: {}, 190: {}, 133: {}, 150: { legendary: true }, 172: { baby: true }, 25: {}, 22: {}, 21: {} };
      const fakeEvo = { 25: [{ to: 26, level: 22 }], 21: [{ to: 22, level: 18 }], 172: [{ to: 25, level: 15 }] };
      const fakeEnc = {
        'cave-a': [
          [16, 2, 3, 40, 'walk'], [19, 2, 3, 40, 'walk'], [26, 5, 6, 8, 'surf'], [60, 10, 10, 50, 'good-rod'],
          [190, 5, 100, 50, 'walk'], [150, 5, 5, 1, 'walk'], [172, 5, 5, 4, 'walk'], [133, 25, 25, 100, 'gift'],
        ],
      };
      const newFake = extra => ({
        cfg: Object.assign({ TIME_WEIGHTS: {}, CONDITIONAL_WILD: null, WEATHER: null, MAX_LEVEL: 100 }, extra || {}),
        species: fakeSpecies, evo: fakeEvo, enc: fakeEnc, daytime: data.daytime,
        chapters: [{ reg: 'kanto', steps: [] }], regions: data.regions,
      });
      const frows = spawnRows(newFake(), ['cave-a'], null, 0);
      const fmap = new Map(frows.map(r => [r.id, r]));
      check('遭遇池过滤顺序：等级上限哨兵在 max 上、传说/宝宝/特殊方式不入池、钓竿×.15',
        !fmap.has(190) && !fmap.has(150) && !fmap.has(172) && !fmap.has(133)
        && fmap.get(16).w === 40 && fmap.get(19).w === 40 && fmap.get(60).w === 7.5
        && fmap.get(16).min === 2 && fmap.get(16).max === 3,
        frows.map(r => `${r.id}:${r.w}@${r.min}-${r.max}`).join(' '));
      check('遭遇池 C()：冲浪×.5，单独成行的血统一行减半并补最老前置进化（宝宝线不补）',
        frows.length === 5 && fmap.get(26).w === 2 && fmap.get(25).w === 2 && fmap.get(25).min === 5
        && frows.filter(r => r.id === 16).length === 1 && !fmap.has(172) && !fmap.has(21) && !fmap.has(22),
        frows.map(r => `${r.id}:${r.w}`).join(' '));
      // CONDITIONAL_WILD 的四路：drop / add / only / OFF(0)
      const alwaysNight = [{ key: 'morning', from: 0 }, { key: 'day', from: 25 }, { key: 'night', from: 0 }];
      const cwData = newFake({ CONDITIONAL_WILD: { OFF: 0, DROP: .2, RULES: [
        { bg: 'cave-a', when: ['night'], add: [[16, .5]], drop: [19] },
        { bg: 'forest', when: ['day'], add: [[16, .5]] },
        { area: 'room-x', when: ['night'], add: [[16, 9]] },
        { bg: 'cave-a', when: ['morning'], add: [[16, 9]] },
      ] } });
      cwData.daytime = alwaysNight;
      cwData.chapters = [{ reg: 'kanto', steps: [{ kind: 'route', bg: 'cave-a', areas: ['cave-a'] }] }];
      const cwNode = { bg: 'cave-a', areas: ['cave-a'], ch: 0, indoor: false, weather: null };
      const cwOut = conditionalWild(cwData, [{ id: 16, min: 2, max: 3, w: 10 }, { id: 19, min: 2, max: 3, w: 10 }],
        cwNode, 0, { adv: { chapter: 0, unlocked: 0, nodes: [] } });
      check('CONDITIONAL_WILD：命中规则把 drop 降到 ×.2、按初始总权加 add，bg/area 不符与未命中（OFF=0）都不加行',
        cwOut.length === 3 && cwOut.find(r => r.id === 19).w === 2 && cwOut.filter(r => r.id === 16).length === 2
        && cwOut.reduce((a, r) => a + r.w, 0) === 22 && cwOut.filter(r => r.id === 16)[1].w === 10,
        cwOut.map(r => `${r.id}:${r.w}`).join(' '));
      const evData = newFake({ CONDITIONAL_WILD: { OFF: 0, DROP: .2, RULES: [
        { bg: 'cave-a', when: ['night'], evolve: true, only: true, add: [[21, 1]] },
      ] } });
      evData.daytime = alwaysNight;
      const evOut = conditionalWild(evData, [{ id: 21, min: 18, max: 20, w: 10 }],
        { bg: 'cave-a', areas: ['cave-a'], ch: 0, indoor: false, weather: null }, 0, { adv: { chapter: 0, unlocked: 0, nodes: [] } });
      check('CONDITIONAL_WILD 的 evolve+only：加的是等级允许的最高形态，且不受历史池限制',
        evOut.length === 2 && evOut.some(r => r.id === 22 && r.w === 10 && r.min === 18 && r.max === 20),
        evOut.map(r => `${r.id}:${r.w}@${r.min}-${r.max}`).join(' '));
      const wd = { cfg: { WEATHER: { TYPES: { blizzard: { encounters: { ice: 2.6, water: 1.1, fire: .25 } } } } },
        species: { 1: { types: ['ice'] }, 2: { types: ['fire'] }, 3: { types: ['ice', 'water'] }, 4: { types: ['normal'] } } };
      check('WEATHER.encounterMult 按属性连乘，未知属性与无天气回到 ×1',
        Math.abs(weatherEncounterMult(wd, 'blizzard', 1) - 2.6) < 1e-9
        && Math.abs(weatherEncounterMult(wd, 'blizzard', 3) - 2.86) < 1e-9
        && Math.abs(weatherEncounterMult(wd, 'blizzard', 2) - .25) < 1e-9
        && weatherEncounterMult(wd, 'blizzard', 4) === 1 && weatherEncounterMult(wd, null, 1) === 1
        && weatherEncounterMult(data, null, 16) === 1,
        [weatherEncounterMult(wd, 'blizzard', 1), weatherEncounterMult(wd, 'blizzard', 3), weatherEncounterMult(wd, 'blizzard', 2)]);

      // It / Wn 的站位规则：static 全员、gym.double 2v2、冠军塔不带地区
      check('foeSlots：static 按队伍上限全员上场、gym.double 固定 2v2、单人必为 1v1',
        foeSlots(data, 'static', 1, 'kanto', false) === (G.TEAM_SIZE ?? 6)
        && foeSlots(data, 'gym', 2, 'kanto', true) === 2 && foeSlots(data, 'gym', 1, 'kanto', true) === 1
        && foeSlots(data, 'wild', 3, 'kanto', false) === 1 && foeSlots(data, 'trainer', 1, 'unova', false) === 1,
        [foeSlots(data, 'static', 1, 'kanto', false), foeSlots(data, 'gym', 2, 'kanto', true)]);
      const trip = k => { let n = 0; for (let i = 0; i < 400; i++) if (foeSlots(data, 'trainer', 3, k, false) === 3) n++; return n; };
      const tripUnova = trip('unova'), tripKanto = trip('kanto'), tripTower = trip(null);
      check('TRIPLE 只在 TRIPLE.REGIONS（合众）触发，塔战（region=null）永不三连',
        tripKanto === 0 && tripTower === 0 && tripUnova > 0
        && tripUnova < 400 && Math.abs(tripUnova / 400 - (G.TRIPLE?.CHANCE ?? .15)) < .1,
        { 合众: tripUnova, 关都: tripKanto, 塔: tripTower, 概率: G.TRIPLE?.CHANCE, 地区: (G.TRIPLE?.REGIONS || []).join(',') });
      check('联盟席位按地区加经验（关都 2.4 / 卡洛斯 2，v0.6.2 起），精英席再 ×1.5',
        Math.abs(leagueXpMult(G, { league: true }, 'kanto') - 2.4) < 1e-9
        && Math.abs(leagueXpMult(G, { league: true }, 'kalos') - 2) < 1e-9
        && Math.abs(leagueXpMult(G, { league: true, leagueElite: 'IV' }, 'kanto') - 3.6) < 1e-9
        && leagueXpMult(G, {}, 'kanto') === 1,
        { 关都: G.LEAGUE_TRAINERS?.xp?.kanto, 卡洛斯: G.LEAGUE_TRAINERS?.xp?.kalos, 精英: G.LEAGUE_TRAINERS?.xp?.kanto * 1.5 });
      check('roamerBoss 按野怪口径吃伤害（ENEMY_DAMAGE.wild × ROAM_POWER）',
        Math.abs(roamerBoss(150, { mons: [] }, data).damageMult
          - (G.ENEMY_DAMAGE?.wild ?? .85) * (G.LEGEND_ZONE?.ROAM_POWER ?? .6)) < 1e-12,
        { wild: G.ENEMY_DAMAGE?.wild, roam: G.LEGEND_ZONE?.ROAM_POWER });

      // 候选排序口径（解析分 → 真实等级 → 投影 HP），三条同分的行必须按等级拉开
      const rr = (k, lv, dmg, rounds, hp) => ({ key: k, mon: { level: lv }, avgDmg: dmg, avgRounds: rounds, hp });
      const ranked = rankCandidates([rr('a', 15, 10, 10, 40), rr('b', 15, 10, 10, 50), rr('c', 20, 100, 100, 10),
        rr('d', 9, 40, 2.5, 60), rr('e', 13, 10, 10, 70)], 'balanced');
      check('rankCandidates：解析分优先，同分取当前等级，再取上限投影 HP',
        ranked.map(x => x.key).join('') === 'cbaed',
        ranked.map(x => `${x.key}(Lv.${x.mon.level}·${Math.round(scoreFor(x, 'balanced'))}·HP${x.hp})`).join(' '));
      // 逐场条件胜率 / 分段小计 / 期望重开的采集口径（合成三步计划，不读真存档战斗）
      const btCands = [{ mon: { uid: 'bt-a', id: 94, level: 5, xp: 0, shiny: false, reg: 'kanto' } }];
      const btPlan = [
        { kind: 'battle', type: 'trainer', name: 'SampleRoute', index: 0, fixed: [{ id: 10, level: 1 }] },
        { kind: 'heal' },
        { kind: 'battle', type: 'trainer', name: 'SampleBoss', index: 2, fixed: [{ id: 143, level: 100 }] },
      ];
      const btSim = simulateChapter(btCands, btPlan, 5, 8);
      check('逐场样本：一行一场战斗、首场到达数 = 总局数、后场到达数 = 前场胜数（截尾如实记录）',
        btSim.perBattle.length === 2 && btSim.perBattle[0].index === 0 && btSim.perBattle[1].index === 2
        && btSim.perBattle[0].reached === btSim.runs
        && btSim.perBattle[1].reached === btSim.perBattle[0].wins
        && btSim.perBattle.every(r => r.wins <= r.reached && (r.rate == null || Math.abs(r.rate - r.wins / r.reached) < 1e-9)),
        btSim.perBattle.map(r => `#${r.index}:${r.wins}/${r.reached}`).join(' '));
      check('分段小计按宝可梦中心切分，heal 不算战斗，段过率 = 该段全赢的局数占比',
        btSim.segments.length === 2 && btSim.segments.every(s => s.battles === 1)
        && Math.abs(btSim.segments[0].cleared * btSim.runs - btSim.perBattle[0].wins) < 1e-9
        && Math.abs(btSim.segments[1].cleared * btSim.runs - btSim.perBattle[1].wins) < 1e-9,
        btSim.segments.map(s => `${s.no}:${Math.round(s.cleared * 100)}%`).join(' '));
      check('期望重开 = 1/一把过率（0 胜时为 null，不显示 ∞），期望场次 = 场均场次 × 重开次数',
        (btSim.rate > 0
          ? Math.abs(btSim.attempts * btSim.rate - 1) < 1e-9 && Math.abs(btSim.expBattles - btSim.avgBattles / btSim.rate) < 1e-9
          : btSim.attempts === null && btSim.expBattles === null)
        && Math.abs(btSim.avgBattles - btSim.perBattle.reduce((a, r) => a + r.reached, 0) / btSim.runs) < 1e-9,
        { 胜率: btSim.rate, 重开: btSim.attempts, 场均: btSim.avgBattles, 通关局: btSim.wins });
      // 双口径可测 —— 同一支队伍、同一条路线，只把开局等级换成章节上限再算一遍。
      // 真机存档一般都已经练满，两个口径同值、看不出区别，所以这里用一支刻意低等级的合成队把差距做实。
      const lowCands = [{ mon: { uid: 'bt-low', id: 94, level: 1, xp: 0, shiny: false, reg: 'kanto' } }];
      const gymPlan = [{ kind: 'battle', type: 'gym', name: 'SampleGym', index: 0, fixed: [{ id: 143, level: 20 }] }];
      const lowSim = simulateChapter(lowCands, gymPlan, 30, 12);
      const capSim = simulateChapterAtCap(lowCands, gymPlan, 30, 12);
      check('双口径：simulateChapter 带开局等级；同一队同一路线，Lv.1 的当前口径与 Lv.30 的满级口径必须分得开，且不改入参',
        lowSim.levels[0] === 1 && capSim.levels[0] === 30 && lowCands[0].mon.level === 1
        && lowSim.rate === 0 && capSim.rate > lowSim.rate,
        { 当前: lowSim.rate, 满级: capSim.rate, 当前开局: lowSim.levels, 满级开局: capSim.levels });

      // La 的稀有度档位。游戏里 unique 只打在 a.SPECIALS 两行（90025/90225），静态 DEX 不含这层，
      // 所以临时注入一行验证规则本身（SPECIALS 未解析是已知数据层缺口，见差距文档）。
      const gemMegaId = (data.megaGems || [])[0]?.mega;
      const megaIds = (data.megaGems || []).map(g => g.mega).filter(id => data.species[id]);
      // 至尊（5）如今只剩「神兽/幻之宝可梦的 Mega」与本体已从图鉴消失的 Mega
      const supremeMegas = megaIds.filter(id => tradeTier(data, id) === 5);
      const legendMegaId = megaIds.find(id => legendSp(data.species[megaBaseOf(data, id)]));
      data.species.__uniq__ = { id: '__uniq__', name: '测试·独有', unique: true, captureRate: 255 };
      const uniqTier = tradeTier(data, '__uniq__');
      delete data.species.__uniq__;
      const legendId = Object.keys(data.species).find(id => legendSp(data.species[id]) && !data.species[id].unique);
      const tierFormId = Object.keys(data.species).find(id => {
        const b = baseOfSim(data, +id);
        return b !== +id && !data.species[id]?.mega && !data.species[b]?.unique && !legendSp(data.species[b]);
      });
      check('tradeTier：特殊=4 / 传说=3 / dex-only 形态跟本体价；Mega 跟本体，只有神兽 Mega 才是至尊 5',
        tradeTier(data, gemMegaId) === Math.max(
          bstOf(data, gemMegaId) >= 600 ? 2 : 1,
          Math.min(3, tradeTier(data, megaBaseOf(data, gemMegaId))))
        && uniqTier === 4 && tradeTier(data, +legendId) === 3
        && (!tierFormId || tradeTier(data, +tierFormId) === tradeTier(data, baseOfSim(data, +tierFormId)))
        && (!legendMegaId || tradeTier(data, legendMegaId) === 5)
        && supremeMegas.every(id => legendSp(data.species[megaBaseOf(data, id)])),
        { mega: `${data.species[gemMegaId]?.name}=${tradeTier(data, gemMegaId)}`,
          本体: `${data.species[megaBaseOf(data, gemMegaId)]?.name}=${tradeTier(data, megaBaseOf(data, gemMegaId))}`,
          神兽Mega: legendMegaId ? `${data.species[legendMegaId]?.name}=${tradeTier(data, legendMegaId)}` : '无',
          至尊: supremeMegas.map(id => data.species[id]?.name).join(',') || '无',
          unique: `测试·独有=${uniqTier}`, legend: `${data.species[legendId]?.name}=${tradeTier(data, +legendId)}`,
          form: tierFormId ? `${data.species[tierFormId]?.name}=${tradeTier(data, +tierFormId)}` : '无' });
      // kt @1089541: the Mega floors its own species (BST ≥600 → 稀有, otherwise 少见)
      check('v0.6.2 物种地板：普通 Mega 把本体稀有度顶到最少 少见/稀有',
        megaIds.every(id => {
          const b = megaBaseOf(data, id), bs = b != null ? data.species[b] : null;
          return !bs || legendSp(bs) || tradeTier(data, b) >= (bstOf(data, id) >= 600 ? 2 : 1);
        }),
        { 样本: megaIds.slice(0, 4).map(id => `${data.species[megaBaseOf(data, id)]?.name}=${tradeTier(data, megaBaseOf(data, id))}`).join(' ') });
      check('buffMult：Baie Grena 生效内 ×2，过期与 from 侧对 to 侧都归一',
        (G.BUFF_BERRIES?.['pomeg-berry']?.family === 'horde' ? G.BUFF_BERRIES['pomeg-berry'].mult === 2 : false)
        && buffMult(data, { buffs: { horde: { key: 'pomeg-berry', until: Date.now() + 6e5, side: 'to' } } }, 'horde', Date.now()) === 2
        && buffMult(data, { buffs: { horde: { key: 'pomeg-berry', until: Date.now() - 6e5, side: 'to' } } }, 'horde', Date.now()) === 1
        && buffMult(data, { link: { side: 'to' }, buffs: { horde: { key: 'pomeg-berry', until: Date.now() + 6e5, side: 'from' } } }, 'horde', Date.now()) === 1
        && buffMult(data, null, 'horde', Date.now()) === 1,
        { mult: G.BUFF_BERRIES?.['pomeg-berry']?.mult, family: G.BUFF_BERRIES?.['pomeg-berry']?.family });

      // tt / ft：翻转进化只吃 ↻ 手势，不吃等级；Mega 走 save.mega，不进等级通道
      const flipSave = { adv: { chapter: 0, unlocked: 999, node: 0, nodes: [] }, team: [], mons: [], items: {}, money: 0, mega: {} };
      const flipBranches = evolvedBranches(data, flipSave, { id: 686, uid: 'flip-a', shiny: false }, 99);
      const ctrlBranches = evolvedBranches(data, flipSave, { id: 688, uid: 'flip-b', shiny: false }, 99);
      check('翻转进化不走等级通道：686→687 需要 ↻，对照的 688→689 正常列入',
        !flipBranches.includes(687) && flipBranches.length > 0 && ctrlBranches.includes(689),
        { 粉丁香: flipBranches.join(','), 绵绵泡芙: ctrlBranches.join(',') });
      const megaSave = { ...flipSave, mega: { g: { venusaurite: [1, 0], charizardite: [0, 1] } } };
      const megaBranches = evolvedBranches(data, megaSave, { id: 3, uid: 'mega-a', shiny: false }, 99);
      check('Mega 光环进候选：只列入这颗宝石对应的 Mega',
        megaBranches.includes(gemMegaId)
        && megaBranches.filter(id => data.species[id]?.mega).join(',') === String(gemMegaId),
        { 妙蛙花: megaBranches.join(','), 宝石: (data.megaGems || []).length });
      // v0.6.2: the rank blocker is gone — «Un Pokémon ranké ne peut pas méga-évoluer» no longer exists
      // in a.Mega.Qe, the Mega keeps its rank, and the away list now covers a market listing row.
      const blockedBranches = evolvedBranches(data, megaSave, { id: 3, uid: 'mega-b', shiny: false, rank: 1 }, 99);
      const noStoneBranches = evolvedBranches(data, megaSave, { id: 9, uid: 'mega-c', shiny: false }, 99);
      check('Mega 门槛：排名宝可梦也能超级进化（保留排名），没有宝石的物种仍不列入',
        blockedBranches.includes(gemMegaId) && !noStoneBranches.some(id => data.species[id]?.mega),
        { ranked: blockedBranches.join(','), nogem: noStoneBranches.join(',') });
      const listedAway = { ...megaSave, mons: [{ uid: 'mega-a', id: 3, reg: 'kanto' }], mktOut: [{ mon: { uid: 'mega-a' }, price: 900 }] };
      check('megaTargets 的「不在手上」判定吃挂单行（Qe 用 mktOut.map(g=>g.mon)），排名不再是门槛',
        megaTargets(data, listedAway, { uid: 'mega-a', id: 3, shiny: false }).length === 0
        && megaTargets(data, { ...listedAway, mktOut: [] }, { uid: 'mega-a', id: 3, shiny: false }).length > 0
        && megaTargets(data, { ...megaSave, mons: [] }, { uid: 'mega-a', id: 3, shiny: false, rank: 2 }).length > 0,
        { 挂单: listedAway.mktOut.length });
      check('megaTargets 只认「已备妥」的宝石：used 槽位与闪光石都不给',
        megaTargets(data, megaSave, { uid: 'mega-a', id: 3, shiny: false }).includes(gemMegaId)
        && megaTargets(data, megaSave, { uid: 'mega-a', id: 3, shiny: true }).length === 0
        && megaTargets(data, { ...megaSave, mega: { g: { venusaurite: [0, 1] } } }, { uid: 'mega-a', id: 3, shiny: false }).length === 0
        && megaTargets(data, { ...megaSave, mons: [{ uid: 'owned', id: gemMegaId, shiny: false }] }, { uid: 'mega-a', id: 3, shiny: false }).length === 0,
        { 备妥: megaTargets(data, megaSave, { uid: 'mega-a', id: 3, shiny: false }).join(','), 闪光: '闪光石在非闪光身上不可用' });

      // 交换：发布费 = 交易费的一半；挂单/冷却只读 save 里能证明的字段；规则表全部来自 CONFIG
      const linkMon = { uid: 'tr-link', id: 64, shiny: false, reg: 'kanto' };
      const listedSave = { ...flipSave, team: ['tr-link'], mons: [linkMon], money: 4e5,
        tradePostAt: Date.now() - 3e5, tradeOut: { id: null, mon: linkMon, want: 0, slot: 1, reg: 'kanto', paid: 15000 } };
      const postedSave = { ...listedSave, tradeOut: { ...listedSave.tradeOut, id: 'x1', expires: Date.now() + 36e5 },
        tradeIn: { mon: { uid: 'tr-in', id: 65, shiny: true } } };
      check('交换状态：未拿到 offer id 的挂单算正在发布，到期时间回落到 tradePostAt + HOURS，接收槽与发布冷却各自读出',
        (() => {
          const open = tradeStatus(listedSave, data), done = tradeStatus(postedSave, data), none = tradeStatus(flipSave, data);
          return open.listing?.pending === true && open.hours === (data.cfg.TRADE_HOURS ?? 6)
            && Math.abs(open.listing.expiresAt - (listedSave.tradePostAt + open.hours * 36e5)) < 2e3
            && open.cooldown > 0 && open.cooldown <= (data.cfg.TRADE_POST_CD ?? 6e5) && !open.incoming
            && done.listing.pending === false && done.listing.expiresAt === postedSave.tradeOut.expires
            && done.incoming?.mon?.id === 65 && none.listing === null && none.cooldown === 0;
        })(),
        { 冷却: fmtTime(tradeStatus(listedSave, data).cooldown), 时长: data.cfg.TRADE_HOURS });
      const tierSample = t => Object.keys(data.species).map(Number)
        .find(id => !data.species[id].mega && Math.min(2, tradeTier(data, id)) === t);
      check('交换费用：交易费按档位取表、异色乘 SHINY_FEE，发布只收一半',
        [0, 1, 2].every(t => {
          const id = tierSample(t);
          const fee = (data.cfg.TRADE_FEE || [])[t], shiny = Math.round(fee * (data.cfg.TRADE_SHINY_FEE ?? 5));
          return id != null && tradeFee(data, { id, shiny: false }) === fee
            && tradeFee(data, { id, shiny: true }) === shiny
            && tradePostFee(data, { id, shiny: false }) === Math.round(fee / 2);
        }),
        { 表: (data.cfg.TRADE_FEE || []).join('/'), 倍率: data.cfg.TRADE_SHINY_FEE });
      check('交换门槛镜像 tradeBlock：传说/Mega/收藏/挂出/队伍只剩一只各有说法，任务异色完成后放行',
        (() => {
          const leg = Object.keys(data.species).map(Number).find(id => legendSp(data.species[id]) && !data.species[id].unique);
          const quest = (data.cfg.ONLINE_TRADE_QUEST || []).map(Number).find(id => data.species[id] && questKeyOf(data, id));
          const plain = { uid: 'tr-plain', id: 16, shiny: false };
          const at = (m, s) => tradeBlockReason(data, s || { ...flipSave, team: [m.uid], mons: [m] }, m);
          const qKey = quest != null ? questKeyOf(data, quest) : null;
          const qShiny = quest != null ? { uid: 'tr-q', id: quest, shiny: true } : null;
          return /传说/.test(at({ uid: 'tr-leg', id: leg, shiny: false }))
            && /超级进化/.test(at({ uid: 'tr-mega', id: gemMegaId, shiny: false }))
            && at({ uid: 'tr-fav', id: 16, shiny: false, fav: true }) === '需先取消收藏'
            && at({ uid: 'tr-away', id: 16, shiny: false },
              { ...flipSave, team: [], mons: [], pension: { mons: [{ mon: { uid: 'tr-away' } }] } }).includes('培育屋')
            && at(plain, { ...flipSave, team: [plain.uid, 'other'], mons: [plain, { uid: 'other', id: 19 }] }) === ''
            && at(plain, { ...flipSave, team: [plain.uid], mons: [plain] }) === '队伍至少要留一只'
            && (qShiny == null || (() => {
              // two team members so the "keep one in the team" rule stays out of the way
              const squad = { ...flipSave, team: [qShiny.uid, 'tr-q-2'], mons: [qShiny, { uid: 'tr-q-2', id: 19 }] };
              return /图鉴任务/.test(at(qShiny, squad))
                && at(qShiny, { ...squad, adv: { ...flipSave.adv, gifts: { [qKey]: true } } }) === '';
            })());
        })(),
        { 任务: (data.cfg.ONLINE_TRADE_QUEST || []).join(','), 线缆: data.cfg.LINK_CABLE_PRICE });
      check('连接进化的道具门槛吃商店线缆：包里没有但钱包够商店价也算能进化',
        (() => {
          const price = data.cfg.LINK_CABLE_PRICE ?? 5e5;
          const poor = evolvedBranches(data, { ...flipSave, items: {}, money: price - 1 }, { id: 64, uid: 'lc-a', shiny: false }, 99);
          const rich = evolvedBranches(data, { ...flipSave, items: {}, money: price }, { id: 64, uid: 'lc-b', shiny: false }, 99);
          const owned = evolvedBranches(data, { ...flipSave, items: { 'link-cable': 1 }, money: 0 }, { id: 64, uid: 'lc-c', shiny: false }, 99);
          return !poor.includes(65) && rich.includes(65) && owned.includes(65);
        })(),
        { 价格: data.cfg.LINK_CABLE_PRICE, 分档: (data.cfg.TRADE_TIERS || []).join('/') });

      // A4：道馆/联盟节点元数据要落到模拟步上
      const metaSave = {
        adv: { chapter: 0, unlocked: 999, node: 0, nodes: [
          { type: 'trainer', name: 'L1', league: true, leagueElite: 'IV', team: [[1, 50, 'a']] },
          { type: 'trainer', name: 'G1', gymTrainer: true },
          { type: 'gym', name: 'GYM', bg: 'gym-kanto-1', gym: { leader: 'X', double: true, team: [[1, 40]], power: 1 } },
          { type: 'static', name: 'EV', id: 150, level: 70, zone: 3, elite: 'II', event: true, weather: null },
          { type: 'wild', name: 'T', tower: true, way: true, special: true, phenom: 'sun', areas: ['cave-a'] },
        ] },
        team: [], mons: [], items: {}, money: 0,
      };
      const metaPlan = chapterPlan(data, metaSave);
      check('chapterPlan 把道馆 double / 联盟席位 / gymTrainer 伤害 / 塔与馆主 elite 带进模拟',
        metaPlan.length === 5 && metaPlan[0].league && metaPlan[0].leagueElite === 'IV' && metaPlan[0].power === null
        && metaPlan[1].gymTrainer && metaPlan[1].power === (G.GYM_TRAINERS?.damage ?? .8)
        && metaPlan[2].type === 'gym' && metaPlan[2].double === true && metaPlan[2].fixed.length === 1
        && metaPlan[3].elite === 'II' && metaPlan[3].zone === true && metaPlan[3].event === true
        && metaPlan[3].fixed[0].elite === 'II'
        && metaPlan[4].tower === true && metaPlan[4].zone === false
        // v0.6.2: the three node flags the horde gate reads come straight from the save's nodes
        && metaPlan[4].way === true && metaPlan[4].special === true && metaPlan[4].phenom === 'sun'
        && metaPlan[0].special === false && metaPlan[0].phenom === null,
        metaPlan.map(s => `${s.type}${s.double ? '/2v2' : ''}${s.league ? '/联盟' : ''}${s.elite ? '/✦' + s.elite : ''}${s.tower ? '/塔' : ''}${s.special ? '/特殊' : ''}${s.way ? '/通道' : ''}${s.phenom ? '/异象' + s.phenom : ''}`).join(' '));
      check('每个模拟步都带上自己的天气/夜晚/室内条件（伤害与进化闸门共用）',
        metaPlan.every(s => s.conds && typeof s.conds.night === 'boolean' && 'weather' in s.conds
          && typeof s.conds.indoor === 'boolean')
        && metaPlan[2].conds.indoor === true
        && metaPlan.find(s => s.type === 'static').conds.weather === null,
        metaPlan.map(s => `${s.type}:${s.conds.weather || '-'}/${s.conds.night ? '夜' : '昼'}${s.conds.indoor ? '/内' : ''}`).join(' '));

      // 区域闸门（zh.2）：地下通道问的是 can(mon,'region','sinnoh')，即 Er() 的「与神奥同侧」，
      // 不是主线 ur() 的「只带连接目标地区的宝可梦」。两条规则在连接到别的地区时正好互补。
      const gateMons = () => [
        { uid: 'g-kanto', id: 1, reg: 'kanto' },
        { uid: 'g-sinnoh', id: 387, reg: 'sinnoh' },
        { uid: 'g-unova', id: 494, reg: 'unova' },
        { uid: 'g-kalos', id: 650, reg: 'kalos' },
      ];
      const gateSave = link => ({ adv: flipSave.adv, team: [], mons: gateMons(), items: {}, money: 0, link });
      const regsIn = list => [...new Set(list.map(c => c.mon.reg))].sort().join(',');
      const ugPoolOf = save => projectCandidates(eng, data, save, cap,
        { branches: false, region: UNDERGROUND_REGION, linkStash: false }).map(c => c.mon.uid);
      const toUnova = gateSave({ from: 'sinnoh', to: 'unova', side: 'to' });
      check('地下通道取「与神奥同侧」的候选：连接合众在本侧时，主线只有合众、地下通道恰好相反',
        regsIn(projectCandidates(eng, data, toUnova, cap, { branches: false, region: UNDERGROUND_REGION, linkStash: false })) === 'kalos,kanto,sinnoh'
        && regsIn(projectCandidates(eng, data, toUnova, cap, { branches: false })) === 'unova',
        { 地下通道: regsIn(projectCandidates(eng, data, toUnova, cap, { branches: false, region: UNDERGROUND_REGION, linkStash: false })), 主线: regsIn(projectCandidates(eng, data, toUnova, cap, { branches: false })) });
      const toSinnoh = gateSave({ from: 'kalos', to: 'sinnoh', side: 'to' });
      check('连接目标本身就是神奥时，同侧规则与主线规则重合（两池一致）',
        regsIn(projectCandidates(eng, data, toSinnoh, cap, { branches: false, region: UNDERGROUND_REGION, linkStash: false })) === 'sinnoh'
        && regsIn(projectCandidates(eng, data, toSinnoh, cap, { branches: false })) === 'sinnoh');
      const noLink = gateSave(null);
      check('没有连接时两条规则都全开（四个地区的候选都在池里）',
        regsIn(projectCandidates(eng, data, noLink, cap, { branches: false, region: UNDERGROUND_REGION, linkStash: false })) === 'kalos,kanto,sinnoh,unova'
        && regsIn(projectCandidates(eng, data, noLink, cap, { branches: false })) === 'kalos,kanto,sinnoh,unova');
      check('regAlias 只镜像 zo() 的 kanto2 别名，缺 reg 视作关都（与 Er 的等值判断等价）',
        regAlias('kanto2') === 'johto' && regAlias('sinnoh') === 'sinnoh' && regAlias(undefined) === 'kanto'
        && canUseForRegion(toUnova, { reg: 'kanto2' }, 'sinnoh') === true
        && canUseForRegion({ link: { to: 'johto', side: 'from' } }, { reg: 'kanto2' }, 'sinnoh') === false,
        '连接城都时 kanto2 与城都本体同侧，所以神奥活动不收它');
      // awayUids 的 linkStash：Go() 只把队伍「名单」搬进 link.stash，宝可梦仍在 $.mons
      // （mktOut 行在游戏里是 {mon,…}：_n() @1121926、Qe() @1143250、Se() @1144250 都是 map(g=>g.mon)，
      // 脚本按这个形状读，挂单中的精灵算「不在电脑里」。）
      const stashSave = {
        mons: [{ uid: 'g-stash', id: 1, reg: 'kanto' }], team: ['g-stash'],
        pension: { mons: [{ mon: { uid: 'g-pen', id: 4 } }], eggs: [] },
        under: { slots: [{ mons: [{ uid: 'g-under' }] }] },
        tradeOut: { mon: { uid: 'g-trade' } }, tradeIn: { mon: { uid: 'g-in' } },
        mktOut: [{ mon: { uid: 'g-mkt' }, price: 500 }],
        link: { to: 'kanto', side: 'to', stash: { team: ['g-stash'] } },
      };
      check('link.stash.team 只在主线里排除；培育屋寄存、已派出的地下队伍、挂单都两边排除',
        awayUids(stashSave).has('g-stash') === true
        && awayUids(stashSave, { linkStash: false }).has('g-stash') === false
        && ['g-pen', 'g-under', 'g-trade', 'g-in', 'g-mkt'].every(u => awayUids(stashSave, { linkStash: false }).has(u)),
        { 含名单: [...awayUids(stashSave)].join(','), 不含: [...awayUids(stashSave, { linkStash: false })].join(',') });
      // E() 的另两条锁：糖果工厂 run 里的 src，以及 xe() 当日 under.used
      const blockedAt = Date.parse('2026-12-09T12:00:00Z');
      const parisDay = ts => {
        const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ts).map(x => [x.type, x.value]));
        return `${p.year}-${p.month}-${p.day}`;
      };
      const usedSave = { under: { day: parisDay(blockedAt), used: { 'g-sinnoh': 1, 'g-kalos': 0 } }, candy: { run: { mons: [{ src: 'g-unova' }] } } };
      const staleSave = { under: { day: parisDay(blockedAt - 5 * 864e5), used: { 'g-sinnoh': 1 } }, candy: {} };
      check('under.used 只在巴黎当日生效、糖果工厂的 src 恒排除、used:0 不算已派',
        [...undergroundBlocked(usedSave, blockedAt)].sort().join(',') === 'g-sinnoh,g-unova'
        && undergroundBlocked(staleSave, blockedAt).size === 0
        && undergroundBlocked(null, blockedAt).size === 0,
        { 当天: [...undergroundBlocked(usedSave, blockedAt)].join(','), 跨日: [...undergroundBlocked(staleSave, blockedAt)].join(',') || '空' });
      const busySave = gateSave({ from: 'sinnoh', to: 'unova', side: 'to' });
      busySave.under = { day: parisDay(Date.now()), used: { 'g-kanto': 1 } };
      busySave.candy = { run: { mons: [{ src: 'g-sinnoh' }] } };
      const busyPool = projectCandidates(eng, data, busySave, cap,
        { branches: false, region: UNDERGROUND_REGION, linkStash: false })
        .filter(c => !undergroundBlocked(busySave).has(c.mon.uid));
      check('优化器实际那条管线：同侧 + 今天未派 + 不在糖果工厂，四只只剩 1 只',
        ugPoolOf(busySave).join(',') === 'g-kanto,g-sinnoh,g-kalos' && busyPool.length === 1 && regsIn(busyPool) === 'kalos',
        { 同侧: ugPoolOf(busySave).join(','), 被锁: [...undergroundBlocked(busySave)].join(','), 结果: busyPool.map(c => c.mon.uid).join(',') });
      // 选宠界面的「不可参加」状态：游戏的团队编辑器用 lock（糖厂 / 队 n / ⏱）+ evt-lock 置灰 + lockToast
      // 三重反馈（bundle @2848500），插件的评分覆盖网格必须原样保留，而不是让这些精灵凭空消失。
      const lockAt = blockedAt;
      const lockSave = {
        adv: flipSave.adv, team: [], items: {}, money: 0, link: null,
        mons: [
          { uid: 'k-candy', id: 1, reg: 'kanto', level: 50 },
          { uid: 'k-far', id: 1, reg: 'kanto', level: 99 },
          { uid: 'k-bay', id: 387, reg: 'sinnoh', level: 60 },
          { uid: 'k-used', id: 650, reg: 'kalos', level: 70 },
          { uid: 'k-free', id: 494, reg: 'sinnoh', level: 80 },
          { uid: 'k-both', id: 494, reg: 'sinnoh', level: 30 },
          { uid: 'k-pen', id: 455, reg: 'sinnoh', level: 90 },
          { uid: 'k-done', id: 447, reg: 'sinnoh', level: 20 },
        ],
        pension: { mons: [{ mon: { uid: 'k-pen' } }], eggs: [] },
        candy: { run: { mons: [{ src: 'k-candy' }, { src: 'k-far' }] } },
        under: {
          day: parisDay(lockAt), sent: 2,
          used: { 'k-used': 1, 'k-done': 1, 'k-far': 1, 'k-free': 0 },
          slots: [{ mons: [{ uid: 'k-bay' }, { uid: 'k-both' }] }, { mons: [{ uid: 'k-used' }] }],
        },
      };
      check('地下通道选宠的三条锁按游戏优先级：糖厂 > 别的远征队 > 今日已派，正在编辑的那队不算锁',
        undergroundLock(lockSave, 'k-candy', 1, lockAt).tag === '糖厂'
        && undergroundLock(lockSave, 'k-far', 1, lockAt).tag === '糖厂'
        && undergroundLock(lockSave, 'k-bay', 0, lockAt) === null
        && undergroundLock(lockSave, 'k-bay', 1, lockAt).tag === '队 1'
        && String(undergroundLock(lockSave, 'k-used', 1, lockAt).tag).startsWith('⏱')
        && String(undergroundLock(lockSave, 'k-done', 1, lockAt).tag).startsWith('⏱')
        && undergroundLock(lockSave, 'k-free', 1, lockAt) === null,
        { 编辑中: 'bay 0 的 k-bay 不锁', 锁: [undergroundLock(lockSave, 'k-bay', 1, lockAt).tag, undergroundLock(lockSave, 'k-used', 1, lockAt).tag].join(' / ') });
      const lockedRows = undergroundLockedRows(lockSave, data, 1, lockAt);
      check('灰格清单只收同侧、在电脑里、且真被锁住的精灵：一个种类一条、取最强的那只，培育屋的不上榜',
        lockedRows.map(r => r.species.id).join(',') === '1,650,387,494,447'
        && lockedRows.find(r => r.species.id === 1).mon.uid === 'k-far'
        && lockedRows.find(r => r.species.id === 494).mon.uid === 'k-both'
        && !lockedRows.some(r => ['k-free', 'k-pen', 'k-candy'].includes(r.mon.uid))
        && lockedRows.every(r => r.lock.tag && r.lock.why),
        { 上榜: lockedRows.map(r => r.mon.uid + '(' + r.lock.tag + ')').join(' ') });
      check('连接换边时锁跟着消失：人在关都侧、目标神奥时只有神奥侧的精灵上榜，其余是 allow() 整个移出列表',
        (() => {
          const rows = undergroundLockedRows({ ...lockSave, link: { from: 'kanto', to: 'sinnoh', side: 'from' } }, data, 1, lockAt);
          return rows.map(r => r.species.id).join(',') === '387,494,447'
            && !rows.some(r => ['k-candy', 'k-far', 'k-used'].includes(r.mon.uid));
        })());
      check('⏱ 徽标按巴黎日切计时：日切落在下一天的零点',
        parisDayEnds(lockAt) > lockAt && parisDayIndex(parisDayEnds(lockAt)) === parisDayIndex(lockAt) + 1,
        { 现在: new Date(lockAt).toISOString(), 日切: new Date(parisDayEnds(lockAt)).toISOString() });
      // 覆盖网格的那一步（renderScoreGrid 调用处）：主题不符、已在评分行、已在队伍里的都不该重复出现
      const lockSc = { key: 'under:flooded', at: 1, map: new Map() };
      const lockCtx = { theme: { key: 'flooded' }, bay: 1 };
      const gridLocked = lockedScoreRows(lockSc, [{ id: 1 }, { id: 494 }], new Set(['k-used']), lockCtx, lockSave, lockAt);
      check('灰格并入覆盖网格时再过三道筛：主题对上、种类没被评分行占掉、不在当前队伍里',
        gridLocked.map(r => r.mon.uid).join(',') === 'k-bay,k-done'
        && lockedScoreRows({ ...lockSc, key: 'under:crystal' }, [], new Set(), lockCtx, lockSave).length === 0
        && lockedScoreRows(lockSc, [], new Set(), null, lockSave).length === 0
        && lockedScoreRows(lockSc, [], new Set(), lockCtx, null).length === 0,
        { 上榜: gridLocked.map(r => r.mon.uid + '(' + r.lock.tag + ')').join(' ') });
      // P3：章节数据的回退路径以前完全跳过 kind:'static'，剧情静态站一条评分都没有
      const dcfg = data.cfg;
      const staticInfos = data.chapters.map((c, i) => ({ index: i, steps: c.steps || [], ace: aceOf(data, i) }));
      const staticPairs = [];
      staticInfos.forEach(info => {
        const foes = enemiesFromChapter(data, info).filter(e => e.kind === 'static');
        info.steps.filter(s => s.kind === 'static' && s.id != null).forEach((s, k) => staticPairs.push({ info, s, e: foes[k] }));
      });
      check('剧情静态站进了回退路径：每条 static 步骤一条，血量/伤害沿用整队口径，首领权重 4、普通 3',
        staticPairs.length >= 10 && staticPairs.every(({ info, s, e }) => !!e && e.id === s.id && e.source === s.name
          && e.weight === (s.chapterBoss ? 4 : 3)
          && e.power === (s.power ?? 1)
          && e.hpMult === (1 + (dcfg.ENEMY_HP_PER_ALLY ?? .7) * ((dcfg.TEAM_SIZE ?? 6) - 1)) * (s.power ?? 1)
          && e.damageMult === (dcfg.ENEMY_DAMAGE.static ?? 1) * (s.power ?? 1)),
        { 条数: staticPairs.length, 首条: staticPairs[0] && `${staticPairs[0].e.source} Lv.${staticPairs[0].e.level} ×${staticPairs[0].e.hpMult.toFixed(2)}` });
      check('storyStaticLevel 与游戏同式：步骤自带 level 走 levelAt，否则取前面最后一条道路的带上限 +2，再退到 ace、Lv.50',
        staticPairs.every(({ info, s, e }) => e && e.level === storyStaticLevel(data, info, s) && e.level >= 1
          && (s.level == null || e.level === levelAt(data, info.index, s.level))),
        { 样例: staticPairs.slice(0, 6).map(p => `${p.e.source}${p.s.level != null ? '(定级)' : ''} Lv.${p.e.level}`).join(' ') });
      // Mega 宝石同一套规则：区域取该 Mega 所在道馆的 region（当前 8 团体战都是 kalos）
      const stone = (data.megaGems || []).find(g => baseOfSim(data, g.mega) === 3) || { key: 'venusaurite', mega: gemMegaId };
      const megaSaveLink = link => ({ adv: flipSave.adv, team: [], mons: [], items: {}, money: 0, link, mega: { g: { [stone.key]: [1, 0] } } });
      const mgToUnova = megaSaveLink({ from: 'kanto', to: 'unova', side: 'to' });
      const mgPlain = megaSaveLink(null);
      check('megaTargets 也走同侧规则：卡洛斯的宝石在连接合众时不给合众侧的宝可梦，但主线闸门允许它上阵',
        megaTargets(data, mgToUnova, { uid: 'mg-a', id: 3, shiny: false, reg: 'kanto' }).includes(stone.mega)
        && megaTargets(data, mgToUnova, { uid: 'mg-b', id: 3, shiny: false, reg: 'unova' }).length === 0
        && canJoinTeam(mgToUnova, { reg: 'unova' }) === true
        && megaTargets(data, mgPlain, { uid: 'mg-b', id: 3, shiny: false, reg: 'unova' }).includes(stone.mega),
        { 宝石: stone.key, 区域: ((data.megas || []).find(z => z.id === stone.mega) || {}).region || 'kalos' });

      // another copy (released userscript) may hold an older #pcopt-style; this one must still mount its own
      check('this copy stylesheet is mounted', !!document.getElementById('pcopt-style-' + VERSION));

    } catch (e) {
      check('selftest crashed', false, e.message);
      logError('selftest', e);
    }
    const ms = Date.now() - started;
    const ok = results.every(r => r.pass);
    log(ok ? 'info' : 'warn', 'selftest: ' + (ok ? 'all green' : 'FAILED'), { checks: results.length, ms });
    return { ok, ms, results };
  }

  function boot() {
    log('info', 'boot', { version: VERSION, bundle: bundleUrl()?.split('/').pop() || null });
    // a prepared segment plan survives a reload (the templates live in the save)
    state.segments = store.get('segments', null);
    if (state.segments && !Array.isArray(state.segments.list)) state.segments = null;
    // which candy goal the panel last used: anything unknown falls back to the default
    const candyMode = store.get('candyMode', null);
    if (CANDY_MODES.includes(candyMode)) state.candyMode = candyMode;
    // a previous version's floating panel / quick rows: gone, the blocks replace them
    cleanupLegacy();
    ensureEnglish().catch(e => logError('names: English pack', e));
    // the game's own team picker (legend zones, raids, elite league): put my controls beside its Optimize button
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        try { refreshUi(); } catch (e) { logError('ui: observer', e); }
      });
    }).observe(document.body, { childList: true, subtree: true });
    // a template picked in the game's own bar is the player's choice: the auto-switch leaves that segment alone
    document.addEventListener('click', e => {
      const b = e.target.closest?.('#team-sets button[data-set]');
      if (!b || state.selfClick) return;
      state.manual = { idx: segmentIndex(readSave()), slot: +b.dataset.set, at: Date.now() };
      log('info', 'templates: manual pick in the game', { slot: +b.dataset.set });
    }, true);
    // the mon popup has no uid of its own: remember the last tile clicked before it opens
    document.addEventListener('click', e => {
      const t = e.target.closest?.('[data-uid], [data-pc]');
      const uid = t?.dataset?.uid ?? t?.dataset?.pc;
      if (uid != null) {
        state.lastMonUid = uid;
        // the popup carries no uid: a capture/gift/egg one must not inherit the last tile's mon
        state.candyClick = { uid, at: Date.now() };
      }
    }, true);
    state.hunt = new RoamerHunt();
    state.poke = new PokemonHunter();
    refreshUi();
    ensureData().then(() => {
      refreshUi();
      log('info', 'boot: ready', {
        species: state.data ? Object.keys(state.data.species).length : 0,
        legends: state.legends?.zones?.length ?? 0,
        errors: state.errors,
      });
    }).catch(e => logError('boot: data', e));
    // segment teams: switch the prepared template when the run reaches a Pokémon Center
    setInterval(() => { try { switchSegment(); } catch (e) { logError('segments: switch', e); } }, 700);
    // the game keeps playing in the background: keep the panel in sync
    setInterval(() => {
      if (state.busy) return;
      try { refreshChapter(); refreshUi(); } catch (e) { logError('ui: refresh', e); }
    }, 5000);
  }

  const start = () => { try { boot(); } catch (e) { logError('boot', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  // exposed for tests / manual checks
  window.__pcopt = {
    state, ensureData, runOptimizer, parsePokemonDbChart, buildLearnAll, makeEngine,
    chapterEnemies, chapterInfo, readSave, scoreCandidates, scoreFor,
    applyTeam, bundleUrl, httpGet, canJoinTeam, showMovesPanel, pokeApiSpecies, compareWithPokeApi,
    parseLegends, legendBoss, simulateLegend, pickLegendTeam, evaluateLegendTeam, runLegendOptimizer,
    legendFightOnce, legendOdds, legendParts, legendTeamScore, legendCandidates, refineLegendTeam, logs,
    eliteChronology, carryFor, eliteTierChips, eliteNeeds, itemGateZone, cellsHtml,
    projectCandidates, evolvedBranches, refreshChapter,
    chapterPlan, segmentPlans, prepareSegments, switchSegment, freeTemplates, switchTemplate, simulateChapter, simulateChapterAtCap, searchChapterTeam, rollBattleFoes, simBattle, simAct, simOhko, simGeneric, simRiposte, autoScore, ensureEnglish,
    stageDepth, wildLevelBump, canEvolveMore, hordeOpen, statusResistOf, countStatusing, xpLowFactor,
    spawnPool, spawnRows, conditionalWild, poolHistory, weatherEncounterMult, weightedPool, spawnRowWeight,
    zoneKeyOf, zoneMatches, parisDayIndex, safariDayTypeOf, safariDay, safariFilterHabitat, safariFilterPool,
    daytimePhase, daytimeIndex, hourPhaseIndex, indoorNode, diurnalSpecies, levelAt, firstChapterOf, topPrevo,
    daytimeMatches, gameNight, gameStepWeather, legendSp, legendSpecies, poolOfNode,
    tradeTier, encShare, candyFamily, megaTargets, megaStoneSources, megaRaidZone, megaRaidTeam, megaThreats, roamLevel, adventureTeam, rollStage, stageChain, dexFixup, dexEligible, foeSlots, leagueXpMult, buffMult,
    topStageAt, parentEdge,
    raidDps, raidBoss, raidPicks, raidRankScore, annotateRaidSuggestions, huntDecision, huntPlacement, roamList, huntPacing,
    farmTargets, loopPlan, loopDecision, startZoneLoop, ZoneLooper,
    wHash, weatherAt, nextWindow, specialSpawns, pokeDecision, startPokemonHunt, PokemonHunter,
    undergroundContext, undergroundFoes, pickVsFoes, roamerBoss, selftest, zoneCounterMove, mountHeaderButton, setScores, banContext, banEval, optimizeBans, gameAttackValue,
    // 区域闸门（控制台抽查：canUseForRegion({link:{to:'unova',side:'to'}},{reg:'sinnoh'},'sinnoh') 应为 true，canJoinTeam 同参应为 false）
    awayUids, regAlias, canUseForRegion, undergroundBlocked, UNDERGROUND_REGION,
    undergroundLock, undergroundLockedRows, lockedScoreRows, parisDayEnds, storyStaticLevel,
    // 远征口径（控制台抽查：underFloor(cfg.UNDERGROUND.FOE_RANKS.FROM + 25).band 应为 {low:0,high:1,p:.5}，underProgress 读 save.under.slots[0] 应为当前层）
    underDay, underQuota, underFloor, underLevelCap, underWallMs, underFloorMs, underMult, underBand,
    underExpect, underTaken, underProgress, underUiSig, underExpHtml, zhUgTheme,
    tradeFee, tradePostFee, tradeStatus, tradeBlockReason, shinyTradeBase, questKeyOf,
    planCandies, candyXpFor, candyNeedFor, applyCandyPlan, currentRegion, openRegionKeys, levelCap,
    // 汉化口径（控制台抽查：displayName(70031) 应为「超级妙蛙花」，zhBadgeName('Coléoptère') 应为「虫虫徽章」）
    displayName, zhFormOf, zhFormName, zhZoneName, zhChapterName, zhBadgeName,
    // 控制台抽查与 selftest 入口
    simPlanSeed, simSeedRun, mulberry32, q, qri, SAFE_RATE, SAFE_PROBE_RUNS, atLevel, findSafeLevel, findSafeLevelAsync,
    templateCandidates, runTemplateTest
  };
})();

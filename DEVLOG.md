# duty-bot 开发日志（DEVLOG）

> 版本隔离单位 = 一次 `npm run push`（即一次 git 提交 + 一次部署）。
> 每次 push 完成后在文末追加：`## vN · YYYY-MM-DD · <提交哈希> · <类型>`，
> 正文为提交说明原文 + 实际改动要点。vN 只增不复用，历史条目不改写。
> 当前最新：**v105**（2026-11-28，随本提交落地，排班自动续供 cron——每日 04:10 检查余量 ≤7 天自动 generate 续供一个月，根治生成断供；ensureAhead+test-reserve-check 端点+13 断言新桩，26 套全绿）。上一版 v104（2026-11-25，随本提交落地，动态广场审查修复批——config plaza 字面量 fail-closed+建表脚本幽灵 page_token 容错+选项补值日代班/打印机服务异常，25 套全绿）。上一版 v103（2026-11-19，b9e7e73，审查修复批——①留痕覆盖 image 载荷（姜辰磊案盲区闭合）②PUNCH_LATE_NIGHT_END_HOUR falsy-zero 防御③openId 留痕全长 ④.env.example 补打卡窗两键；24 套 570 断言全绿）。上一版 v102（2026-11-19，d8c0795，打卡窗双窗口修正+照片回执强化——18:00 正常窗∪跨零点补收窗+shanghaiHourNow 统一时钟源+PUNCH_OPEN falsy-zero）。上一版 v101（2026-11-18 提交/11-19 记账，53ceca3，p2p 指令处理留痕+DEVLOG v99/v100/v101 三版合批补录）。（2026-11-22 git 体检批注：指针此前冻结于 v72@11-13 巡检批后未再更新、落后 31 版，本批修复）上一版 v72（2026-11-13，文档巡检同步批：README 测试节补 4 个已上线测试+express 断言 29→38+.env.example 补 ZKLINK_STATE_FILE 键）。上一版 v71（2026-11-09，三档及格线自动勾选——核心45/正式35/梯队20（花名册三级认定档位，open_id 优先姓名兜底），23 套 542 项全绿）。上一版 v70（2026-11-09，打卡时长统计与明细查看（运维台集成：collectWeekly 取数收拢+GET /api/attendance/stats+运维台抽屉富 UI），22 套 344 断言全绿）。上一版 v69（2026-11-05，全量审查卫生批——zklink 死代码/cron 状态口径/photoOnly/express 日志净化，13 套全绿）。
上一版：**v66**（2026-10-30，全量审查修复批：建表 PUT 勘误+快递取件码消毒+test-close 缺省预览+zklink 损坏兜底+文档同步，20 套全绿）。
上一版：**v65**（2026-10-26，考勤白名单独立成文件（与值日白名单解耦）+ 周报名单 71 人，20 套全绿）。
上一版：**v64**（2026-10-26，打卡周报名单补漏：通讯录成员并入 + 归档按人 upsert，20 套全绿）。
上一版：**v63**（2026-10-26，打卡周报改「留档先行 + 短卡发链接」（不再刷逐人名单），20 套全绿）。
上一版：**v62**（2026-10-24，白名单成员不再登记补偿义务（治清后重生）+ 白名单批量+8 并清班次义务，20 套全绿）。
上一版：**v61**（2026-10-23，补偿插入标记：看板「（补偿）」+ 四类私信触点补偿说明行，20 套全绿）。
上一版：**v60**（2026-10-23，预告去重改「占位-确认-释放」三段式（重复卡根治）+ flow 7.7 日期敏感修复，20 套全绿）。
上一版：**v59**（2026-10-22，值日验收节点 24:00 → 次日凌晨 04:00（跨零点会话守卫+对账随迁+归属窗拓宽），20 套全绿）。
上一版：**v58**（2026-10-20，可选插件：梯队评价表考勤时长回填（可拔插）+ 第一组 10.12-10.18 回填，19 套全绿）。
上一版：**v57**（2026-10-18，打卡时长改飞书平台上下班配对 user_tasks + 工作日 06:00 切天 + 缺卡口径，18 套全绿）。上一版：**v56**（2026-10-17，打卡时长口径改定「两两配对」+ push.js PATH 引号修复（v55 部署链回归）+ 文档口径同步，17 套全绿）。上一版：**v55**（2026-10-14，审查修复批：隐私 dump 清理三处 + README/模板/PATH/注释/原子写，17 套全绿；git 历史清洗待裁决）。上一版：**v54**（2026-10-12，部门名单补充层——用户组内部门成员 API 不透出，ZKLINK_ROSTER_DEPT_IDS 拉部门全员合并去重，git 随本提交入库。上一版 v53（2026-10-12，用户组成员端点修正（simplelist）+openId 全链流转（名单→聚合→归档人员列），git 随本提交入库。上一版 v52（2026-10-12，名单源用户组层——考勤组人事域封闭的落地正路：ZKLINK_USER_GROUP_NAME 配置组名，拉流水与呈现名单两处接入+回退链完整，新断言 6 条全绿，git 随本提交入库。上一版 v51（2026-10-12，打卡周报云文档归档改道多维表格批——bitable 归档分支（按人每周一行）+周数/及格配置+新桩 9 断言挂链，git 随本提交入库；名单源（考勤组 93 人）人事域封闭待曼波建用户组。上一版 v50（2026-10-12，wecom-attendance-bot 废止清理联动批——duty 侧仅注释/文档级：quietHours 兼容注释改口径沿用说明+README 去 wecom 同口径措辞，git 随本提交入库；部署待小电脑上线随批补跑。上一版 v49（2026-10-10，全量审查修复批——quietHours 冲刷竞态+身份键唯一化、zklink 云文档归档门控修复，git 3e0c839 已入库；部署待小电脑上线补跑）。上一版 v48f（2026-10-08，`d20043f`，提前预告当日去重批——每人每天每域一条预告，15:05/20:05 收敛为失败兜底）。上一版 v48e（2026-10-08，`af4ea19`，考勤组名配置上线 ZKLINK_ATT_GROUP_NAME+幂等 dotenv）。上一版 v48d（2026-10-08，`06a2f21`，考勤组规则口径——组内没打卡的人 0 时长也要呈现）。上一版 v48c（2026-10-08，`a439589`，打卡周报审查修复批——双子代理交叉验证 15 项全修）。上一版 v48b（2026-10-07，`b25d594`，数据源定案飞书考勤——feishuAttendance 流水三档数据源）。上一版 v48（2026-10-07，`d4f9453`，ZKLink 打卡时长周报归并批——独立仓 zklink-attendance-bot 并入 src/zklink/）。上一版 v47（2026-10-07，`54d1c76`，断网失败自动重试+请假连续加罚恢复+周插入容量持久计数三件套）。上一版 v46（2026-10-07，`3d3246d`，当日中午提醒补位）。上一版 v45（2026-10-07，`1ac2d87`，提前预告扩容 D-7/D-3 双锚点）。上一版 v44（2026-10-07，`d8557a6`，NAS_*→DEPLOY_* 连接键改名批）。上一版 v43（2026-09-28，快递表「备注」列建表脚本补列，已执行生产补列）。 上一版 v42（2026-09-27，`5f24be7`，已上线）。上一版 v41（push.js ENOENT 兼容）。上一版 v40（全量审查修复批，`33ab617`）。上一版 v39（deferred spread 时序修复，`60654f0`）。上一版 v38（对账文案+文档批，`7781ee1`）。更早：v37（b8db8a6，09-25 值日全面检修）、v36（7a7a361，09-24 值日公平性批）。



### v1 · 2026-09-11 · 随本提交落地 · feat

**值日机器人首次上线：排班轮转 / 私信闭环 / 值日助手 / 运维接口（M0 骨架 + M1 引擎 + M2 闭环全量落地）**

- 排班引擎（scheduleAlgo 纯函数）：三岗均等轮转（每人每轮 总负责/工位区/装配区 各×1，09-11 确认取消总负责×2）、配额贪心+按天联合最优分配、间隔软约束、种子可复现；缺勤插入就地安置（4 人日、当周岗位计数最少、人名散列错峰）、连续两次缺勤加罚、下周未生成则排队优先安置
- 私信闭环：D-1 20:00 提醒 → 18:30 询问开监听会话 → 是/否/照片写回（照片下载转存挂本人岗位凭证栏）→ 22:00 收口（置未做完/算当日总状态/登记补偿；写表不延迟仅通知过静默闸门）→ 00:30 对账（兼容手工改表+义务核对）
- 值日助手：p2p 精确指令（值日助手/我要请假/查询我的下一次值日/绑定 X/是/否/生成排班表 admin）+ 群看板 1h 限流；`GET /api/duty/brief` 对外数据接口；`/api/bot/test-*` 干跑运维接口
- 基建：express :3006、node-cron 四任务全过静默闸门、多维表格单一事实来源（字段名可配）、push.js（approval-bot 版改四处，远端 Duty-Management；真实名册/白名单不进 git、显式 SFTP 上 NAS）
- 隐私：名册/白名单 gitignore + example 模板；代码/文档/测试零真实姓名；表格 token 待 M0 回填（`npm run table:create`/`table:check`）
- 测试：排班单测 18 项 + 闭环干跑 34 项（scripts/stub-test-*.js），本地联跑稳定

### v2 · 2026-09-11 · 随本提交落地 · fix

**全仓审计 debug 批：两个 P1 逻辑补洞 + 一串 P2 防御**

- P1 对账补收口：错过 22:00 收口（宕机/重启）后，00:30 对账现在会从上次收口水位（lastCloseDate）起逐日回补——空状态置未做完、登记补偿、重算总状态、清残留会话（最多回看 7 天），closeToday 记录收口水位
- P1 placePending 双插入：加罚产生的同人同周两条义务此前必落同一天（陈旧快照 + 确定性散列）；现在每次就地插入后同步内存周快照，义务标记按 id 定向 mutate（不再整包回写旧快照覆盖并发变更）；目标周已过去的义务标记 expired 留人工裁决，不再插出过去的脏班次
- 附件并发锁：凭证追加按记录串行化（飞书附件整列覆盖，并发互丢），appendReceipt 直接返回新计数（省一次全表拉取）
- 会话日期守卫：过期会话（错过收口残留）清理，「是/否/照片」晚到不认旧日期
- 消息幂等：/api/chat/command 按 messageId 10 分钟去重（hub v66 起透传 messageId），webhook 重投的「我要请假」不再双计补偿
- 其它：/api/bot/test-generate 默认 dryRun（带 confirm 才写表）、test-close 回执绕过静默（手动触发不受限口径对齐）、D-1 提醒跳过已请假/已完结、群看板先占限流戳再发卡（失败回滚）、QUIET_BACKLOG_FILE 可配（积压文件可挪出项目目录，部署不再清掉）、启动时确保状态目录存在
- 回归：排班 18 项 + 闭环 40 项全过

### v3 · 2026-09-11 · 随本提交落地 · feat

**缺勤补偿规则确认落地：已请假与未做完全路径进下周队列**

- 用户确认规则：凡标记为「已请假」或「未做完」的值日人员，一律登记下周补偿插入
- 此前空档：管理员在表格里手工标记的 已请假/未做完 不会登记补偿（只有私信请假和收口置未做完两条路径会）——新增 `syncAbsenceObligations`：00:30 对账时按 姓名+值日日期+原因 去重补登记（含旧版无 dutyDate 字段义务的宽松兼容），对账报告带「补登记 N 条」提示
- 义务结构新增 dutyDate 字段（去重键）；group 限制确认：快递申领群即值日播报群（DUTY_CHAT_ID 单键双用，维持现实现）
- 测试：闭环用例新增「admin 手工标记已请假 → 补登记 → 二次对账去重」3 项，40+3 项全过

### v4 · 2026-09-11 · 316756b · feat

**值日域管辖策略下发——权限管辖范畴/生效范畴归位本项目后端**

- 需求：hub 在值日群的权限口径（管辖哪些群、群里放行什么）此前硬编码在 pm-robot，用户要求这类管辖归位到 duty-bot 后端，hub 只做执行闸门。
- 新增 `GET /api/duty/policy`（`src/services/policyService.js`）：下发管辖范畴（`.env` 的 `DUTY_GROUP_CHAT_IDS`，留空=不限制）+ 生效范畴（看板触发词、`closeBasicCommands`、`keywordPassthrough`、未命中引导语）+ p2p 指令清单（含 绑定 前缀）。
- 群看板加管辖校验（防御直调）：非管辖群请求看板静默拒绝（`assistantService`）；看板触发词改为从自身策略取，与下发口径单一来源。
- 配置：`.env`/`.env.example` 新增 `DUTY_GROUP_CHAT_IDS`（生产=快递申领群）；架构铁律不变——仍不消费消息事件，策略只是 HTTP 下发。
- 回归：新增 `npm run test:policy`（10 项断言：策略结构/管辖判定/看板拒绝与放行/HTTP 端点）；test:flow 补 `DUTY_GROUP_CHAT_IDS=''` 隔离（防真实 .env 管辖列表泄漏进测试），flow/schedule 全过。


### v5 · 2026-09-11 · d57aa0f · feat

**表格接线——值日看板表接入（M0 表格项完成）**

- `.env` 回填 `DUTY_BITABLE_APP_TOKEN`（机器人项目看板库）/ `BITABLE_DUTY_TABLE_ID`（值日看板表 tblhws89lrituaks），并按实际列名写全 `DUTY_FIELD_*` 映射：人员(人员类型主键)/姓名/值日时间/负责区域/附件1·2·3/完成状态/该组总状态。
- 表结构补齐（应用身份直接操作）：新建文本「姓名」列（duty-bot 写姓名与名册匹配的 join 键，原表缺失）；「负责区域」「完成状态」预置单选选项（总负责/工位区/装配区、已做完/已请假/未做完）。列名不改动用户原表命名，全部走 env 映射。
- `scripts/init-duty-table.js`：`该组总状态` 类型断言放宽为文本/单选皆收（`types` 数组），选项校验仅对单选生效——生产表该列为文本，运行时写「今日完成值日」不受影响。
- 验证：`npm run table:check` 9 字段全过（5 条空壳记录无日期自动忽略）；test:flow / test:policy 回归全过；NAS 实测 `/api/duty/brief` 读表正常、`/api/bot/test-generate` dryRun 正常、health 200。
- 遗留：名册仅 1 人（已绑定+admin），**排班生成前必须补全 config/members.json 并让队员发「绑定 姓名」**，否则排班会全压到一人。


### v6 · 2026-09-11 · d94c48f/9bbea91 · feat

**名册自动读通讯录 + 名册/白名单定制窗口**

- 需求：排班名册不再手工维护——自动读飞书通讯录纳入所有队员（open_id 直取组织架构，绑定流程降级为人工纠错兜底）。
- `src/feishu/contacts.js`：全租户部门（自根 fetch_child）× 各部门成员拉取，停用成员不入册、多人多部门合并、输出 name/openId/departments。
- `rosterService.syncFromContacts()`：写回 members.json，**admin 标记按姓名保留**；通讯录为空/失败抛错由调用方兜底（不写坏本地名册）。同步时机：启动 + 生成排班前 + `POST /api/duty/roster/refresh`。
- 定制窗口：`GET /api/duty/roster`（全景：绑定/白名单/队列标记）、`GET|POST /api/duty/whitelist`（增删即时生效）。
- 踩坑：`users/find_by_department` 的 page_size 上限 50，写 100 触发 99992402 field validation failed（9bbea91 修复）；本地探测通过 ≠ 参数合法，部署后必须实测同步。
- 测试：新增 `npm run test:roster`（10 项：同步写回/admin 保留/dept 合并/白名单增删/四个窗口）；flow 测试补 contacts stub；schedule/policy 回归全过。
- NAS 实测：同步 63 人（12 部门、全部自带 open_id、admin 保留 1）；四窗口 200。

### v7 · 2026-09-11 · 95f92b6 · feat

**指令风格统一（/别名全等效）+ 管辖策略在线改写**

- 统一指令风格：`assistantService.handleCommand` 统一去 `/` 前缀——「/值日助手」「/我要请假」「/绑定 X」等与裸词完全等效，与各模块 /指令 风格一致；HELP 文案注明「带不带 / 都可以」。
- 管辖策略可写：新增 `POST /api/duty/policy`（`{groupChatIds:[...]}`，空数组=不限制），写 `config/policy-override.json`（gitignore）在线改写管辖范畴，`getPolicy` 优先读 override、回落 env；`getPolicy`/`isManagedGroup` 改为即时读取（hub 消费端 60s 缓存内跟随）。运维台 duty 卡片已内置管辖群编辑框。
- 策略清单同步：p2pCommands 含裸词 + / 变体（hub 的 isDutyCommandText 直接放行斜杠形态）。
- 回归：test:policy 断言更新（12 词 + 双前缀）全过；flow/roster/schedule 全过。NAS 实测 POST 写入口 ok、`/值日助手` 斜杠形态群看板正常。

### v8 · 2026-09-11 · 随本提交落地 · feat

**今日值日看板改走 webhook 机器人 + 每日 12:00 看板自动播报**

- 需求：看板模块是给 webhook 机器人做的，不是对话型；且要求每日定时 12:00 自动播报。
- 通道切换：`handleGroupBoard` 不再默认走应用身份 im API（`sendCardToChat`），改为经群自定义机器人 webhook POST `{msg_type:'interactive', card}`（与 pm-robot DDL 播报同款通道）。新增 `src/feishu/webhook.js`：`sendCardToWebhook(url, secret, card)`，可选签名（HMAC-SHA256，key=`${timestamp}\n${secret}`），兼容旧版 `StatusCode` 应答，15s 超时；webhook 等同群凭据，URL 只落 `.env`。配置 `DUTY_BOARD_WEBHOOK_URL` / `DUTY_BOARD_WEBHOOK_SECRET`（可选），**留空回退 im API 直发**（旧行为不退化）。触发方式、每群 1h 限流、管辖校验、卡片结构均不变；页脚「私信我」改「私信值日对话机器人」。
- 看板自动播报：新增 `assistantService.broadcastTodayBoard` + cron 第 5 任务 `duty_board_broadcast`（`DUTY_BOARD_BROADCAST_SCHEDULE`，默认 12:00）——今日值日看板卡片经 webhook 推值日播报群，**过 quietHours 闸门**（可重扫任务，静默期积压 09:00 补跑）；无排班记录/未配置 webhook 自动跳过；手动触发 `POST /api/bot/test-board`（默认 dryRun，`{"confirm":true}` 实发，不受静默限制）。
- 分工边界更新：今日值日看板自动播报归 duty-bot（AGENTS.md 职能/联动契约已同步）；M4「昨日值日播报」卡片（昨日结果+语录）仍规划在 pm-robot（待实施）。
- 测试：新增 `npm run test:board`（15 项：payload 形状/签名规则/code!=0 与非 JSON 报错/旧版 StatusCode/通道选择/限流/回退/播报 dryRun/播报实发/无记录与未配置跳过），本地 http 服务实测；其余 stub 回归全过。
- 待办：NAS `.env` 回填 `DUTY_BOARD_WEBHOOK_URL`（值日播报群 webhook，duty-bot-plan.md 有记录）后 `npm run push`；上线后 `test-board` dryRun→confirm 验证卡面。

### v8 · 2026-09-11 · 58237b8 · fix

**通讯录同步瞬时失败自动重试**

- 排查用户反馈「手动刷新通讯录没用」：同步整链约 17 次飞书出站调用，任何一次网络抖动即整轮失败（与 ticket-bot 接单回执瞬断同源），面板只弹失败 toast。
- 修复：`syncFromContacts` 失败后 1.5s 自动重试一次，重试仍失败才抛错兜底。
- 配套：运维台代理超时 12s→30s（实测同步 ~6s）、刷新按钮加忙碌态并在成功后自动展示名册全景。

### v9 · 2026-09-12 · `f2220af` · fix

**值日链路全量修复：每日播报静默跳过改回退直发 + 回填群 webhook + 打卡口语变体 + 文案口径（配 hub v74 群门斜杠修复）**

- 群看板「/值日助手」真实链路修复在 hub 侧（见 hub v74）——v7 的 NAS 实测是直 POST 本服务绕过了 hub 门，真实链路从未通过；本仓 policy 注释同步改为「hub 群门双形态匹配 + 本仓 p2p 去前缀双保险」。
- 每日 12:00 播报此前每天静默跳过（`skipped: webhook_not_configured`，本地与 NAS .env 均未配置该键）：`broadcastTodayBoard` 改为无排班记录才跳过；未配置 webhook → 回退应用身份直发管辖群（与群看板回退同款），webhook 推送失败同样回退，播报不因通道故障中断。
- `.env` 回填 v8 待办的 `DUTY_BOARD_WEBHOOK_URL`（值日播报群 webhook，duty-bot-plan.md 交接记录），push 后 NAS 同步生效；NAS 核对结论：线上 .env 键名与本地一致（同样缺 BOARD 键）。
- 打卡确认口语变体：p2pCommands 增补「是的/好/好了/完成/完成了/做完了/搞定/搞定了」，新增 `inquiryService.confirmVariant`——有当日活跃询问会话等同「是」，无会话返回 `handled:false`+空 reply（hub 落回常规流程，闲聊不接管、不发未识别提示）。
- 文案口径：看板 footer 明示「完成后请**私信**回复『是』」（原文案诱导群内回复，群里的「是」只会得到引导语——「关键词和@指令撞了」观感的直接来源之一）；18:30 询问与 HELP 注明「若同时收到 DDL 逾期确认，『是』会先被其占用，打卡未成功请再发一次」。
- 测试：test:policy 断言更新为 20 词清单；test:board 播报段改断言回退语义（未配置/推送失败 → `via:'app'` 直发管辖群）并补 webhook 故障注入；flow/policy/board 补 `DUTY_BOARD_WEBHOOK_URL=''` 环境隔离（测试不再依赖本地 .env 缺键）；五套件全过。

### v10 · 2026-09-12 · 45fb917 · docs

**.env.example 补 QUIET_BACKLOG_FILE + v9 锚点回填**

- `.env.example` 静默段补 `QUIET_BACKLOG_FILE=/home/qianli/duty-bot-data/quiet-backlog.json`：v9 代码已支持该变量、`.env` 已实际配置，模板欠账补齐（qianli-deploy「新增配置同步改 .env.example」约定；同批 bambu/ticket-bot 静默积压挪址收尾联动）。
- v9 条目锚点回填 `f2220af`（原记「随本提交落地」）。

### v11 · 2026-09-12 · ad2e794 · feat

**动态广场事件流接入 + push.js 运行时数据保护（白名单事故整改）**

- 动态广场：新增 `src/services/plaza.js`，值日完成（handleYes）/ 值日请假（requestLeave）事件写机器人项目看板「动态广场」表（`config.plaza` 默认表内置，`PLAZA_BITABLE_TABLE_ID` 可覆盖）；失败仅 warn 不影响主流程。建表脚本 `scripts/create-plaza-tables.js`（幂等：动态广场 + 网关活跃三表，主键改名走 PUT）入库。
- 【运行时数据保护】push.js 上传私有配置（members/whitelist）前：①NAS 现网版本自动备份到 `/home/qianli/duty-bot-data/backup/`；②本地条目数少于现网时跳过上传并自动回填本地（`PUSH_FORCE_PRIVATE=1` 才强制覆盖）。事故背景：v9 推送曾用本地空 `whitelist.json` 覆盖 NAS 侧 18 人排除名单（不可恢复），规则与整改见顶层 AGENTS「运行时数据保护」。
- README 补白名单权威说明；flow/policy 测试补 plaza 禁用隔离（防测试污染生产表），回归全过。

### v12 · 2026-09-12 · 3f86bcb · fix

**tar 打包排除私有配置（堵住 SFTP 兜底路径绕过守卫的漏洞）**

- v11 的备份+守卫只护住了 fastPut 上传步；SFTP 兜底部署是先 `rm -rf` 清目录再解 tar——本地种子会随 tar 在守卫前覆盖 NAS 现网。本版把 `config/members.json`、`config/whitelist.json` 加入 tar 排除，清目录不再波及（文件由 uploadEnv 的守卫路径唯一写入；git fetch 主路径本就保留未跟踪文件）。

### v13 · 2026-09-12 · 1d522cf · fix

**值日群引导语改纯行动指引（删「专用群/彩蛋照常有效」说明性内容）**

- 用户反馈：引导语不该通知「关键词彩蛋照常有效」这类能力范围说明，提示只保留「应该怎么做」。GROUP_GUIDANCE 删去「本群为值日/快递申领专用群」「关键词彩蛋照常有效」，只留两句行动指引：@我 发送「值日助手」查看今日值日；查询排班、请假、打卡确认请私信机器人。
- hub 断联兜底文案（DEFAULT_GUIDANCE，hub v78）同批同步同一句，下发与兜底口径保持一致。
- 回归：policy/flow/board 套件通过（policy 对引导语只断言含「值日助手」，无需改断言）。

### v14 · 2026-09-12 · 5854556 · fix

**全量 debug 批：白名单成员补偿义务不再丢失 + 文档纠偏**

- 修复：生成排表路径对不在值日队列成员（如白名单/排除名单成员）的补偿插入义务原是静默丢弃（scheduleAlgo 直接 `continue` 且不进未安置上报），却因「不在 unplacedInsertions 即视为已安置」被误标 placed——义务凭空消失，违反「白名单成员补偿义务不豁免」口径，且与 00:30 对账路径（placePending 不豁免）行为分裂。现改为进未安置队列：生成回执如实上报「N 条补偿插入保留在队列」，placePending 照常为其就地安置（本就不查排除名单）。
- 纠偏：README 把未实施的 M4「昨日值日播报」写成进行时（pm-robot 消费 brief），改回「规划中、暂无消费方」；里程碑 M3 两条矛盾行合并为已上线（v65/v74）+ 待真机验收。
- 建表脚本补「网关队员活跃」表 `open_id` 字段（gateway v17 起写入该列，脚本此前落后于线上表结构）。
- `.env.example` 删去 QUIET_BACKLOG_FILE 重复两行中的一行。
- DEVLOG 哈希回填：v10（45fb917）/ v11（ad2e794）/ v12（3f86bcb）/ v13（1d522cf）。
- 回归：schedule/policy/flow/board/roster 五套 stub 全过（schedule 套件含插入语义断言）。

### v15 · 2026-09-13 · e5d9c5c · feat

**M4 落地：值日看板卡「昨日战报」+ 请假当日抽调补位（用户口径拍板）**

- M4「昨日值日播报」落地为**值日群一张卡同时播昨天今天**：buildBoardCard 增「昨日战报」段（昨日三岗状态+照片数，无昨日记录自动省略），12:00 自动播报与群内手动看板共用；原 pm-robot 消费 brief 的方案作废，`GET /api/duty/brief` 保留为通用数据接口，hub 的 `DUTY_WEBHOOK_URL`/`DUTY_BROADCAST_SCHEDULE` 降级为预留未接线键（hub .env.example 注释同批更新）。
- **请假当日补位**（口径：有人请假必须有补位，从远一点的排班抽调）：requestLeave 登记请假后调用新增 `scheduleService.arrangeReplacement`——候选=值日队列（名册−白名单）中在请假日之后仍有排班者，同岗优先、排班日最远者优先；抽调为**加插非对调**（被抽调者远期班次保留），私信告知被抽调人（失败仅日志不阻断请假回执）；请假人仍进下周补偿，总量守恒；找不到候选时空缺（回执与对账报告可见）。未做完（收口才发现）无法当日补位，仍走下周补偿。
- 测试：stub-test-flow 新增 3 条补位断言（同岗插记录/回执说明/私信反查验证当日同岗）+ 旧「目标周空位」断言改为**对账前 planInsertion 快照**（修真实日期敏感误报：安置本身会占掉空位日）；stub-test-board-webhook 新增 2 条卡片内容断言（有/无昨日数据）；schedule/flow/policy/board/roster 五套全过。
- README：缺勤补偿节改写（补位语义）、12:00 播报口径、M4 落地说明、里程碑 M4 销项、pm-robot 预留键注记更新。
- DEVLOG 哈希回填：v14（5854556）。

### v16 · 2026-09-13 · 随本提交落地 · feat

**值日打卡主词改「打卡」+ 询问窗口 DDL 冲突提示（用户拍板，配 hub v81）**

- **打卡主词**：assistantService 新增「打卡/打卡了」路由（效果等同「是」，需先绑定），policy `p2pCommands` 与 hub 失联兜底清单同步加词（含斜杠变体）；「是/是的/好了/完成了/做完了/搞定」兼容保留。全量文案「回复是」→「回复打卡」：HELP、D-1 提醒、18:30 询问、看板 footer、「否」补救提示、照片先到提示、22:00 收口 photoOnly 回执、请假补位通知。
- **询问窗口冲突提示**：新增 `ddlConflictClient`（GET hub `/api/ddl/pending`，60s 缓存 + 2s 超时 + 失联静默降级）——成员有未过期 DDL 逾期确认时，18:30 询问追加「⚠️ 回复『是』会确认那个项目（12 小时内有效），不会完成值日打卡——值日请回复『打卡』」。
- 测试：flow 新增 4 断言（无冲突不加提示/有冲突仅冲突成员加提示/打卡主词打卡成功/「是」兼容路由）；policy 套件 p2pCommands 清单断言 20→24 词；schedule/flow/policy/board/roster 五套全过。
- `.env.example`：`HUB_SERVICE_URL`（默认 http://localhost:3000）。

### v17 · 2026-09-13 · a843c5d · chore

**建表脚本移除网关功能使用/队员活跃两表定义（gateway v18 单表化联动；同会话批次）**

> 编号注记：本条提交信息误标 v16，与同文件上一条「打卡主词」v16 撞号（并发会话所致）——按「以提交哈希为准」改记 v17。



**建表脚本移除「网关功能使用/网关队员活跃」两表定义（随 gateway v18 下线联动）**

- create-plaza-tables.js 只保留 动态广场 + 网关日活跃（口径=机器人交互）：用户拍板监听只留机器人交互强相关后，gateway 不再写两张明细表（gateway v18），防多维表格删表后被旧脚本重建。
- 本地提交暂缓部署：仓内另有在途改动（assistantService/inquiryService/policyService/ddlConflictClient），不宜 git add -A 全量 push；本脚本随下次 duty-bot push 自然带上 NAS，在那之前勿在 NAS 跑旧版建表脚本。
- DEVLOG 哈希回填：v15（e5d9c5c）。

### v18 · 2026-09-13 · 随本提交落地 · refactor

**值日策略移除 keywordPassthrough 生效范畴（配 hub v82，用户拍板：未@关键词回答全群统一）**

- hub 关键词回答全群统一后，管辖策略的 `hubEnforcement.keywordPassthrough` 成为死配置：policyService 删除该字段，stub-test-policy 同步去断言。管辖策略继续下发看板触发词/基础指令关闭/引导语/p2p 指令清单。

### v19 · 2026-09-13 · 随本提交落地 · docs

**文档重审订正：README 打卡主词与策略口径同步（全量文档重审批，无代码改动）**

- 管辖策略下发清单删「关键词回答放行（@与未@）」（v18 已从策略移除该生效范畴）；18:30 询问行补 DDL 冲突提示说明（查 hub /api/ddl/pending）；22:00 收口与私信指令清单改「打卡」主词（是/口语变体兼容保留）——v16 改了代码文案但 README 三处未跟，全量文档重审发现订正。

### v20 · 2026-09-13 · 随本提交落地 · fix

**深度代码审查批：duty-bot 九处确认 bug 修复**

1. 收口幂等：同日第二次真实收口（test-close 默认真实执行）重复登记补偿义务并虚增连续缺勤——只对本轮实际置位的记录调 handleAbsence（flow 新增幂等断言）。
2. 18:30 后当日补位者无询问会话，打卡/照片被拒、22:00 反被记未做完——当日补位立即开监听会话。
3. 看板按岗位 find 只取一条，4 人日隐藏第 4 人（可能恰是顶班者）——按岗位聚合渲染全部记录。
4. 排班算法把未来插入日当 lastDuty，成员在插入日前全被排除——间隔检查加 last < date 前置。
5. placePending 可把插入落到目标周已过去的日期（宕机恢复场景造脏班次）——rangeStart 不早于今天。
6. 写表成功但标 placed 前中断 → 次日重复安置——placePending 逐条即时标记。
7. 18:30 询问/D-1 提醒无逐人异常隔离，一人发送失败全员断——逐人 try/catch 进 skipped。
8. 并发请假竞态（读全表→选候选→写补位）——全局请假串行链。
9. 状态文件损坏被空状态静默覆盖——原子写（tmp+rename）+ 损坏文件另存 .corrupt.bak 保留现场。
回归：五套 stub 全过（flow 新增收口幂等断言、补位断言改结局二选一——4 人队全员在班时无可抽调属正确行为）。

### v21 · 2026-09-13 · 随本提交落地 · feat

**管理端点鉴权 + 部署前测试闸门（体系推荐 R2/R4，用户授权先做）**

- 新增 src/auth.js（gateway 同款模板）：/api/duty/policy、/api/duty/whitelist、/api/duty/roster/refresh、/api/bot/test-* 写/触发端点需 X-API-Token（API_TOKEN 全局共享值，fail-closed）。运维台代理自动带头，手动 SSH curl 需自带。
- push.js 加部署前测试闸门（R4）：五套 stub 全过才部署，SKIP_TESTS=1 可跳。

### v22 · 2026-09-14 · fc83d23 · fix

**修复批量写入双层包裹(排班生成首次全线打通) + push.js 适配部署目标迁移(小电脑)**

- src/feishu/bitable.js `batchCreateRecords` 修复双层包裹:chunk 元素已是 `{fields}` 记录形状,原 `map((fields)=>({fields}))` 再包一层,实际发出 `{fields:{fields:{...}}}`,飞书报 FieldNameNotFound(1254045)——**值日表批量写入自上线以来从未成功过**(值日表一直为空的原因;stub 测试 mock 了 bitable,掩盖了线上故障)。修复后排班生成 90 条一次写入成功(2026-09-15~10-14,白名单 13 人生效,含 Siu/汪沛宇 排除)。
- push.js 适配部署目标迁移:远端路径 /opt/duty-bot、/tmp、/home/qianli → /c/qianli/opt/duty-bot、/c/qianli、/c/home/qianli(git-bash 路径,SFTP 用 WIN 变体),随机器人整体迁移小电脑 DESKTOP-FE1MIGI(192.168.31.57)。
- 排障全过程沉淀:新 skill `.agents/skills/qianli-lab-network/SKILL.md`(网络拓扑/断网排查/Windows 远程管理限制/ pm2 环境快照语义)。
- 部署前五套 stub 测试全过。

### v23 · 2026-09-15 · 随本提交落地 · fix

**全项目深度审查修复批：push.js 守卫时序修复（数据保护关键）+ 路径显式化**

- push.js 私有配置守卫时序修复：原实现 SFTP 分支先 `rm -rf` 清空远端目录（config/ 下名册/白名单/策略覆盖全被删）再读现网文件做守卫——现网永远是空，守卫条件永不触发、备份永远跳过，本地种子无条件覆盖，**正是 2026-09-12 v9 白名单覆盖事故的完整复现路径**（git 分支不受影响，SFTP 降级分支必踩，而 GitHub 不通在本环境常见）。改为连接后先盘点（读现网→备份→判定种子是否过期）再替换目录；本地种子过期时跳过覆盖并把现网内容显式回写；PRIVATE_CONFIG_FILES 增补 config/policy-override.json（管辖群在线改写此前不在保护清单，SFTP 替换即静默回退 env 值）。
- restart 步骤补 PATH 导出：小电脑 SSH 非交互 shell 默认 PATH 无 node/pm2，原写法部署收尾三个 pm2 命令 127（代码已传服务未重启）。
- .env 数据路径显式化：DUTY_STATE_FILE/QUIET_BACKLOG_FILE 由 /home/qianli/... 改 C:/home/qianli/...（Node on win32 对 POSIX 绝对路径按「进程 cwd 所在盘」解析，pm2 cwd 一旦换盘状态文件会静默漂移到新盘重建，会话/补偿义务/缺勤计数清零重开）。
- DEVLOG 头部补建「当前最新」指针行（此前缺失，违反全局工程规则），v22 占位哈希回填 fc83d23。
- 五套桩测试（schedule/flow/policy/board/roster）全过。

### v24 · 2026-09-15 · 随本提交落地 · fix

**R10 鉴权收尾（全项目审查推荐落地批）**

- auth.js 废除 ?token= 查询串传参（R10②）：token 会进访问日志/代理日志，X-API-Token 头为唯一通道；工作区无 query token 消费方（运维台代理走头）。写端点鉴权本身 v22 已铺开，本批纯收口。
- 注：本批部署因本机已随用户离站（校园网，家庭 LAN 不可达）暂缓，代码已推 GitHub，回站后 npm run push 补部署。

### v25 · 2026-09-16 · f0609ad7e4ec7e4754931319d6f425130b24279a · feat

**值日私信链补强：21:00 临门提醒 + 收口私信未做完者本人（取证驱动的引导缺口修复）**

- 取证（09-15 全天日志+state+brief）：六个定时任务全部正常触发、无发送失败/未绑定，但 3 名成员全天零响应被收口「未做完」。缺口不在触发在**触达频次**：18:30 询问后到 22:00 收口无任何再触达，忘了就是未做完；收口后未做完者本人无任何私信（只有管理员摘要），补偿安排完全无感知。
- 新增 21:00 临门提醒（DUTY_LASTCALL_SCHEDULE，gateTask 可重扫）：私信当日仍未完结队员，收口倒计时+分态引导（已传照片者「只需打卡」/未传者「照片+打卡」/做不完→请假或告之未做完后果）。
- 收口私信未做完者本人（missNotices，随收口回执走 gatePayload 一次性补发）：有照片→「传了照片没打卡」文案；无照片→未做完+下周补偿预告+值日助手/管理员引导。photoOnly 字段保留兼容。
- cron 任务 5→6（cron-status 同步）；stub-test-flow 新增 8 组断言（临门提醒分态引导/不打扰已完结/missNotices 覆盖/本人私信含补偿与值日助手引导）。
- 附带取证结论：09-15 看板播报（webhook 推送 3 条记录）、询问、提醒、收口、对账均正常；未做完非系统故障，是触达与响应问题，本批从触达侧收敛。

### v26 · 2026-09-16 · 0a221735b4cc654606b74860af1ef356d7539b3d · fix

**全量 debug 回归批：临门提醒会话补建 + 收口私信幂等 + 管理摘要标注**

- sendLastCall 发送成功后补建监听会话（与 askToday 同构，via:lastcall 标记）：18:30 询问失败/成员后才绑定/state 重置的场景下，21:00 提醒是有效触点——不建会话成员回「打卡」会被回「没有进行中的值日确认」并误记未做完（审查发现）。
- missNotices 加 markedNow 幂等守卫：同日手动 test-close + cron 双跑时，收口「未做完」私信不再重发（此前只拦补偿义务，私信会重发）。stub-test-flow 补二次收口断言。
- 管理员收口摘要逐人标注「未绑定未通知」（此前未绑定者收不到私信且无处可见）。
- 新增 POST /api/bot/test-lastcall（dryRun 同款，手动验证用）。

### v27 · 2026-09-16 · edeb720c18f168dcc23beec3d78e56189419a466 · docs

**NAS 残留清扫（docs，无行为变更）**

- .env.example 部署段：旧 NAS 地址占位（10.x.x.x / qianli）→ 小电脑实际值（192.168.31.57 / mechax），注释对齐 wecom 版（NAS_ 为历史命名，语义=部署目标）。
- push.js 头注释「配置进 NAS」等 3 处、init-duty-table 输出「本地与 NAS 同源」→ 部署目标口径。

### v28 · 2026-09-16 · 随本提交落地 · fix

**照片凭证修复：下载换消息资源接口（用户图片此前 100% 失败，功能上线以来零成功）**

- 取证（09-16 21:25 目标机日志）：5 张私聊照片链路前段全通（网关→hub→duty-bot、当日会话校验均过），全部死于下载步 `下载图片失败: 234001`；翻遍历史日志成功记录为 0——「传不上去」属实且必现。
- 根因：`GET /im/v1/images/{image_key}` 按飞书官方语义**只能下载机器人自己上传的图片**，用户发送的图片一律 `234001: Invalid request param`。改用官方指定的消息资源接口 `GET /im/v1/messages/{message_id}/resources/{file_key}?type=image`（`downloadImage` 签名加 `messageId` 前置参数，载荷里本就带）。
- 线上实弹验证（部署前，目标机假参/真凭证）：旧接口假 key 复现 234001 基线；新接口假参报「message_id 格式无效」（形状/鉴权被接受）；顺带确认 `drive:file:upload` 已具备（1×1 测试图 upload_all 成功出 file_token，未写表）——此前 feishu-permissions.txt 是过期清单，无需补授权。
- stub-test-flow：downloadImage 桩记录入参，新增断言「下载走消息资源接口：收到 (messageId, imageKey)」；五套桩测试全过。
- 教训沉淀：接线时只对了「有没有下载图片的接口」，没核对接口的适用范围（机器人上传图 vs 用户消息图）；桩替身把 downloadImage 整个 mock 掉，测试绿≠线上通。

### v29 · 2026-09-17 · 随本提交落地 · feat

**快递助手上线（快递申领群专属）+ quietHours 双格式兼容 + brief 注释口径**

- 新增 `expressService`：@机器人「/快递」开 5 分钟登记窗口（群发引导，窗口内群里直接发取件码文字/快递照片即登记）；窗口内非@消息由 hub 观察转发收集（`type:'express_observe'`，本仓仍不消费消息事件，无窗口静默零打扰）；登记写「机器人项目看板」base 的「快递」表（用户手工建表：发起人=用户主键/快递内容/取件码/是否取件 未取·已取；`create-plaza-tables.js` 幂等补 登记时间/取件时间/消息ID 三列，是否取件由机器人填写）。
- 每小时整点未取播报（`EXPRESS_BROADCAST_SCHEDULE`，取件码+编号清单，无未取不发，过静默闸门冲刷重查）；取件确认「已取n」（多件必带编号，编号以最近播报/查询快照对账、两次播报间稳定、播报/查询时重排）、「已取」（仅一件）、「全部已取」，回写 是否取件=已取+取件时间；「查询当前快递」即时清单。
- policy 新增 `groupCommands`（群内指令子集：值日助手/快递助手/快递/查询当前快递）与 `p2pCommandPatterns`（已取n/全部已取 词形）下发，p2pCommands 并入快递五词；仅快递群（=管辖群）@ 与私聊触发。
- quietHours `QUIET_HOURS_*` 兼容纯小时数字与 HH:mm 两种格式（跨仓同名键不再静默回落默认，分钟非 0 warn 取整点）；getBrief「pm-robot 播报数据源」注释改「通用数据接口」口径（README/index.js 同批）。
- 建表脚本：快递表补列 + TableNameDuplicated 容错（表不在列表但建同名报重名=回收站占名，大声告警跳过——本次发现「动态广场」处于该状态，见顶层记录）。
- 测试：新增 `scripts/stub-test-express.js`（29 项：开窗/重复开窗/文字登记/messageId 去重/图片配对补挂/纯图新建/指令词防御/无窗口静默/关窗摘要编号/查询重排/取件回写/失效编号/全部已取/播报文案），push.js 闸门接入 `test:express`；policy 桩断言更新到 32 词+词形+express 开关；全套 6 套全绿。
- 文档：README「快递助手」节+定时任务表补每小时播报行；.env.example 补 EXPRESS_* 六键。

### v30 · 2026-09-17 · 随本提交落地 · feat

**值日收口 22:00 → 24:00（午夜），临门提醒 21:00 → 23:00（用户口径：大家下班晚）**

- config 默认值 + 本仓 .env：DUTY_DEADLINE_SCHEDULE 0 0 22 → 0 0 0；DUTY_LASTCALL_SCHEDULE 默认 21:00 → 23:00（保住「还剩约 1 小时」文案语义）。
- **跨日归属修复**：24:00（0 点）已跨日，closeToday 默认取「今天」会落空查到新一天空记录——runClose/closeToday 增 `dateStr` 显式归属日期，cron deadline runner 按上海时间回退 30 分钟计算（0:00-0:30 窗口=值日当天 D 日；收口时刻若改回白天则=当天，双向兼容）。
- 用户可见文案全量同步（询问/打卡回执/临门提醒/值日助手帮助/看板卡脚注）：「22:00 收口」→「24:00（午夜）收口」，「22:00 前均可补传」→「收口前均可补传」。
- 文档：README 定时任务表、.env.example、registry、机器人总成指南（MD+HTML）同步。
- 测试：flow 桩断言更新，全套 6 套全绿。

### v31 · 2026-09-17 · 随本提交落地 · fix

**值日照片多图收录 + 收录日志（配合 v28 消息资源接口的首次实弹观察）**

- 两天运行核查结论：9-16 两位队员打卡已正常写入（莫雨衡/陈渝 已做完，收口 22:00 正常触发）；但当晚 21:25/21:45 有 8 次照片上传全部失败（234001，旧 /im/v1/images 接口对用户图片必然失败）——全部发生在 v28 修复部署（23:38）**之前**，v28 换消息资源接口并做过实弹验证，之后尚无新照片样本。
- **多图支持**：富文本/post 一次多张此前只收第一张（hub 仅透传 imageKeys[0]）——hub 三处图片转发全量透传 `imageKeys`，handleImage/快递 observeImage 逐张下载合并收录，回执改为「📸 已收到（共 N 张），写入岗位凭证栏（该岗累计 X 张）」。
- **收录日志**：照片成功收录此前零日志（排障盲区）——新增 `[图片] 已收录 N 张 → 姓名/岗位（累计 X，消息尾号 xxx）`。
- 测试：flow 桩扩多图用例（2 张载荷 → 3 次下载 → 附件 3 张 → 累计回执），全套 6 套全绿。

### v32 · 2026-09-19 · 随本提交落地 · fix

**补偿义务满周顺延 + 请假链路提速 + flow 断言定向（R26 + 杨杨文琦请假事件）**

- **满周顺延**（compensationService `placePending`）：目标周已生成但该队员当周天天有班（小队多条补偿义务同周）时，原实现静默留队直到过期人工裁决——现自动顺延下一周（`weekStart+7`、`deferCount` 计数），对账报告新增「顺延 N 条」与明细行，返回值 additive 新增 `deferred`；新周未生成时下轮自然转回「留队等生成」分支，不死循环。
- **请假链路提速**（inquiryService）：「私信被抽调人」改后台发送不 await——请假链路整串是表读写+私信，串行发完才回执会顶爆 hub 转发超时（09-18 杨杨文琦案：三条补偿义务 20:06 全部登记成功，但 hub 20:07/21:56×3 超时误报「服务不可用」，用户 4 次交互全没等到回执后重试 3 次；hub 侧 15s+超时文案见 hub v100）。
- **flow 断言定向**：「队员D 义务按目标周空位处置」原检查全局 `stillQueued.length`，被同周其它队员义务误伤——09-17 全绿 09-18 红的「日期敏感断言」第三次复发即此因（插桩诊断确认 D 已正确安置、留队的是 C 的满周义务；诊断用临时副本已删）。断言改查 D 义务自身 `placed`，并新增「满周义务顺延不丢（placed 或 weekStart 后移）」断言。
- README：缺勤补偿节补顺延口径、定时任务对账行同步。
- 测试：六套全绿（flow 含定向断言与顺延新断言）。

## v33 · 2026-09-20 · 随本提交落地 · fix

**全量 debug 批：快递表读取限频重试 + cron 状态计数失真修复**

- **快递表读取限频重试**：整点未取播报与看板播报、ticket 整点检查、gateway 30 分钟 upsert 同刻叠加，共享 base 偶发 1254290 TooManyRequest，整点播报曾整轮失败（生产 error 日志实测）。`listExpressRecords` 现对 1254290 做短退避重试（2s/4s 两次；读操作幂等），仍失败按原错误抛出走既有兜底。登记窗口写路径不重试（写非幂等，维持原语义）。
- **cron 状态计数失真**：`getCronStatus` 判 `tasks.length === 6`，快递播报任务加入后实际 7 个任务，`running` 恒为 false——运维台/健康面板运行状态失真。改 `>= 6` 并暴露 `taskCount`。
- 测试：六套桩全过（express 29 项含既有断言不受影响）。

## v34 · 2026-09-20 · 随本提交落地 · chore

**用户拍板：动态广场机器人停写（PLAZA_ENABLED 开关）**

- 2026-09-20 用户拍板：动态广场相关功能由用户自维护，机器人只对各自现有业务看板负责。plaza.js `enabled()` 加 `PLAZA_ENABLED` 开关（默认关，显式设 `1` 才恢复写入）——停写后即使用户把「动态广场」表从回收站恢复/重建，机器人也不会往里灌数据；表在回收站期间的 TableIdNotFound warn 同步终结。
- 值日完成/值日请假两处广场钩子保留代码不动（fire-and-forget 语义不变），仅由开关关断；`.env.example` 补注释。
- 测试：flow/express 套件全过。

### v35 · 2026-09-24 · 7816439 · fix

**复查修复批：快递图片窗口守卫 + 排班补偿义务即时落账（附 09-22 文档回填入库）**

- 提交说明：fix: 快递群图片直调路径补窗口守卫+排班生成补偿义务逐日即时标记placed+新增stub-test-generate-place入闸门
- **快递图片窗口守卫（P2）**：expressService.handleImagePayload（hub group 图片直调入口，不过 observe）缺「窗口活跃」检查——无窗口发图会写「未留码」脏记录，且 win=null 时补图配对条件恒真、可把历史任何无图未取记录补上图。补齐与 observe() 同款守卫（closeWindowIfDue + windowActive + chatId 匹配），注释声称的「无窗口静默」就此名副其实。
- **排班补偿义务 placed 逐日即时标记（P2）**：generate 原在全部写表完成后统一标记 placed——约 30 次 batchCreate 中途抛错时已写日未落账，重试生成会把未标记义务二次安置成双倍插入。改为逐日写表成功即按 isInsertion 定向 mutate（placePending v32 同款防御）。
- **测试**：新增 scripts/stub-test-generate-place.js（可控失败写表桩：中断后 placed 与已写日一致 / 重试只安置一次，4 断言，旧代码必红）；stub-test-express 补图片窗口三断言（29→32）；push 闸门与 package.json 补至全量 7 套；README 测试节补 express/generate-place。
- **文档回填（09-22 遗留批随本提交入库）**：.env.example（LASTCALL 23:00 / DEADLINE 0:00 对齐代码默认 + 状态文件路径勘误）、AGENTS.md（定时链时刻 + 快递域联动契约 + M4 口径）、README（test-* 语义拆行 + 部署路径勘误）。

### v36 · 2026-09-24 · 7a7a361 · feat

**值日公平性修复批：请假不再触发加罚 + 补位按近期密度 + 请假两步确认 + D-7 值日预告**

- 提交说明：feat: 值日公平性批——加罚只计未做完+补位近14天密度选人+请假两步确认+D-7值日预告（pm v111 fallback 词形同批）
- **背景**：排查「某队员被排 7 次（全员第一，中位 2）」发现惩罚雪球：一次请假 12 秒内触发「连续两次缺勤加罚」被翻倍成两条补偿；加罚插入的班次又使其成为补位抽调「远期班次最远」的第一候选（多班=假余量），补位再+1。机器无错账（108 条记录逐条对账+义务账本+日志三边互证），是三条规则叠加的系统性挤压。
- **①加罚只计「未做完」**（compensationService.handleAbsence）：主动请假不计入连续缺勤（合规安排——可提前查班、请假即有补位、补偿总量守恒——不同罪）；连续两次「未做完」仍加罚。请求回执的加罚提示行保留（penalty 恒 false，规则恢复时零改动）。
- **②补位选人改近期密度**（scheduleService.arrangeReplacement）：排序第二键从「远期排班日最远（假余量）」改为「近 14 天（目标日前推）已值次数最少（真负担轻）」；同岗优先与姓名稳定序不变；日志同步改「近14天已值 N 次」。
- **③请假两步确认**（inquiryService + assistantService + policyService + stateStore）：「我要请假」只登记意向（pendingLeaves，10 分钟惰性过期）并点名班次日期，「确认请假」才走原请假链路（按 recordId 精确执行，期间班次已变更则拒绝并指引重新发起），「取消请假」撤销——旧版直取最近班次立即置请假，误触一次就少一个班且牵动补位/补偿不可撤回。新词形 4 个（确认请假/取消请假 + 斜杠变体）进 p2pCommands（hub 直传放行依据）。
- **④D-7 值日预告**（inquiryService.sendWeekAheadRemind + config.schedule.weekRemind + cron duty_week_remind + /api/bot/test-week-remind）：每日 20:05（DUTY_WEEK_REMIND_SCHEDULE 可配）私信一周后的当日值日队员（岗位+职责+请假引导）；可重扫任务过静默闸门；动机=补偿/插入班次往往临近才发现，提前点名留足请假余量。
- **联动**：pm-robot v111 同批同步 dutyPolicyService fallback 词形（duty-bot 失联兜底时新词形可放行）。
- **测试**：stub-test-flow 重构请假场景为两步（第一步意向/表格无变化/取消→确认失效/第二步生效）+ 新增 7.5 小节（加罚口径 6 断言 + 补位密度 2 断言，置于对账后避免污染 brief 断言；target 取生成范围外 today+35 保证候选集确定）+ 新增 D-7 预告 3 断言；stub-test-policy p2p 清单断言 32→36 含新词形 4 词；全量 7 套 + pm duty-branch 全过。
- **文档**：README（排班规则加罚/补位口径、定时任务表 D-7 行、值日助手指令节、API 表 test-week-remind）、dashboard/registry.js（duty commands+定时任务描述）、用户侧《机器人总成使用指南.html》（播报节奏+请假两步+时刻总表）、《机器人总成使用指南.md》（维护者手册同步）。


### v37 · 2026-09-25 · b8db8a6 · feat

**值日体系全面检修：请假当日空缺 + 安置优先级重构 + 周插入容量 + 排班重排端点**

- 提交说明：feat: 值日全面检修——请假当日空缺废补位+补偿安置请假空缺位优先+周插入容量防雪球+/api/bot/rebalance 重排清理存量超员
- **背景**：用户拍板①「请假当日空缺」替代抽人补位；②检修「同一天 3 人以上值日」的存量超员（09-19~09-24 雪球产物：09-27/09-28 各 5 人，未来 20 天几乎天天 4 人）。
- **①请假当日空缺**：废除 arrangeReplacement 补位抽调（函数删除）——被抽调者无准备无意愿烂尾率高（09-24 补位班全员未做完即此因），且抽调是加插推高当日人数。请假回执/HELP_TEXT/文档同步改空缺口径。
- **②安置优先级重构**（scheduleAlgo.planInsertion）：补偿/加罚安置先找目标周内「请假空缺位」（某日某岗仅有已请假记录=实际空缺，同岗回填新记录，实际干活人数不变、不超员）；无请假位才落当周人数最少日（4 记录日，受容量约束）。placePending 快照带上 status 供判定。
- **③周级插入容量**（DUTY_WEEKLY_INSERTION_ALLOWANCE，默认 2）：非请假位插入每周限 K 条，超出顺延下周（deferReason=weekly_allowance）；填请假位不占容量。placePending 与 generateSchedule 的义务安置同受约束——根除「欠账集中安置把一周插成天天 4 人」的雪球机制。
- **④排班重排**（scheduleService.rebalance + POST /api/bot/rebalance）：清理「今天之后未完成」班次→义务重置（placed 落点被删的回退未安置）→从明天起重排（每天严格 3 人）；历史与已定状态（已请假/未做完）保留留痕并计入配额反推（占配额防同人同日重排）；执行前全表原始记录 JSON 自动备份到数据目录 backup/（不备份不删除）；默认 dryRun 预览、confirm=true 才执行。generate 支持显式 startDateStr/extraHistoryRecordIds/weeklyAllowance 覆盖（重排场景专用）。
- **测试**：flow 重构——补位断言改「当日空缺无第 4 条/无补位私信」；新增 7.5 三组（planInsertion 请假位优先/周容量 K=2 第三条留队/rebalance 预览+执行+重排后每周 4 人日≤K）；bitable stub 补 batchDeleteRecords；主流程 env K=10 保旧断言稳定。全量 7 套过。
- **文档**：README（排班规则四节重写+API 表 rebalance+.env.example）、registry、用户侧 HTML/MD。

## v38 · 2026-09-25 · `7781ee1` · fix+docs

**请假口径文案收尾 + 隐私残留清理 + 全量审查文档批（审批对齐）**

- 提交说明：fix: 请假补位文案收尾（D-7 预告/请假确认改同日兼顾口径）+ 对账报告区分容量顺延 + reb_*.json 隐私残留清理 + 全量审查文档批
- **文案收尾（用户可见，v37 漏网）**：inquiryService D-7 值日预告与「我要请假」确认文案仍写「会安排补位/由其他队员补位」，与 v37 废补位口径矛盾（第一步说补位、确认后说空缺）——统一改为「当日该岗由同日队员兼顾，下周自动补插一次值日」。
- **对账报告**：顺延原因区分 deferReason=weekly_allowance（「含当周插入容量已满」）与满周顺延（「当周该队员天天有班」），README 宣称的「对账报告可见」落到原因层面。
- **隐私残留清理**：reb_confirm.json / reb_preview.json（rebalance 一次性运维输出，含全员真实姓名与排班明细，v37 哈希回填提交误入库）已从历史抹除——删除 amend 进原 docs 提交后 force push（b8c1d59 → ceeb77b），远端历史不再含姓名；.gitignore 补 reb_*.json 防再犯。
- **文档批（全量审查对齐）**：AGENTS 补 D-7 20:05 预告/两步确认词形/imageKeys 多图/快递归属信号；README API 表补 policy(POST)/roster/whitelist 四行、图片载荷补 imageKeys、当日总状态口径改「全部记录均已做完」；.env.example 补 DUTY_WEEK_REMIND_SCHEDULE、头注释去「6 段式」、状态文件示例带盘符；bot.js/webhook.js 头注释改值日战报现状。
- **测试**：全量 7 套桩过（schedule/flow/policy/roster/board/express/generate-place）；改动仅文案字符串与报告渲染，无逻辑分支变化。

## v39 · 2026-09-25 · `60654f0` · fix

**复查修复：对账报告 deferReason 时序缺陷（v38 修复自身漏网）+ 旧口径注释清理**

- 提交说明：fix: deferred spread 时序缺陷——容量/满周顺延显式携带 deferReason/deferCount（复查批）+ 旧口径注释清理
- **缺陷（独立复查发现）**：v38 的对账报告按 `deferReason==='weekly_allowance'` 区分顺延原因，但 `deferred.push({ ...o })` 的 `o` 来自独立 `load()` 快照，而 `stateStore.mutate` 是「读盘-改-写盘」语义（写盘副本与局部对象不共享引用）——mutate 里设置的 `deferReason` 不会出现在 spread 出的元素上：首次容量顺延恒误报「天天有班」，反向满周顺延会带入持久化的陈旧 `weekly_allowance` 误报「容量已满」。
- **修复**：两条顺延路径 push 时显式携带 `deferCount`（+1 后值）与 `deferReason`（容量='weekly_allowance'/满周=''），满周路径 mutate 里同步 `delete o2.deferReason` 防持久化层脏读。
- **注释清理**：compensationService:28（请假即有补位→同日兼顾）、inquiryService:77/:402、stateStore:11、assistantService:50 等按 v37 后口径改写。
- **测试**：stub-test-flow 补条件断言「满周顺延报告口径为天天有班」（当前桩日期下 C 的义务被安置未触发顺延分支，断言作为该分支护栏保留）；全量 7 套桩过。

## v40 · 2026-09-26 · `33ab617` · fix

**七仓全量审查修复批（P1×4 + P2×5）**

- 提交说明：fix: 全量审查修复——幂等键/补偿义务回退/请假精确化/静默积压合并等
- **P1×4**：①消息幂等键 messageId→messageId+载荷类型（hub 对图文混合消息拆两次转发带同 messageId，第二次恒被丢——取件码文字+照片同发时照片必丢）；②generate 路径 markPlaced 补写 placedDate（rebalance 义务重置要求 placed&&placedDate，缺失则补偿义务静默丢失）；③confirmLeave 按 pending.recordId 精确请假（原第二参恒 undefined 退化为按姓名取最早班次可错班）；④quietHours gateTask 同名任务积压合并只留最新槽位（快递整点播报静默窗逐小时堆积、09:00 冲刷同一清单连发 7 遍）。
- **P2**：push.js planPrivateConfig 区分 ENOENT 与其他错误（瞬时 SFTP 故障不再绕过守卫）、tar exclude 补 policy-override.json；README 间隔措辞对齐实现（≥3 天口径）；photoOnly 死分支删除（测试载荷同批迁生产形态）；compensationService 对账顺延原因按 deferReason 分列。
- 遗留（另批）：rebalance 保留请假记录与重排同日冲突（排班核心，需生成侧注入保留快照）。
- 测试：七套全绿，flow 套新增 placedDate 与 photos 分支断言。

## v41 · 2026-09-26 · 随本提交落地 · fix

**push.js 私有配置守卫误伤修复：ENOENT 判定兼容 ssh2 数字码 2**

- 提交说明：fix: push.js 私有配置守卫 ENOENT 判定兼容 ssh2 数字码 2（部署中止修复）
- v40 的守卫收紧只比对字符串 `'ENOENT'`，但 ssh2 原生 SFTP 对远端文件不存在抛的是 `{code: 2, message: 'No such file'}`（SSH_FX_NO_SUCH_FILE 数字码）——「远端没有、本地也没有」的正常场景（`config/policy-override.json` 两端均不存在）被误判为「无法确认现网内容」直接中止部署，v39/v40 首次上线即触发（实测两次卡在同一处，代码同步与重启均未执行）。
- 修：`planPrivateConfig` 放行条件补数字码 2；其余读取错误维持中止语义不变（v40 意图保留——非「确定不存在」的失败仍人工确认后再推）。
- 影响面：仅部署工具 push.js，服务端代码与 v40 完全一致，无行为变化。

## v42 · 2026-09-27 · 随本提交落地 · fix

**第二轮全量对抗审查修复批（P1×3 + 管理面收紧）**

- 提交说明：fix: 第二轮对抗审查——rebalance 占位恢复严格3人/绑定防抢占/生成互斥/全部已取两步确认等
- **P1×3**：①test:flow 断言把生成期合法补偿插入误当补位（9-27 起日期敏感误报卡部署闸门）——断言改对比请假前快照；②rebalance 保留记录不进生成器日占用表→该日叠满 3 新排（实测 5 记录日，破坏严格 3 人不变量）——kept 记录按日期/岗位种进 assignments 预置，基排按剩余容量补（两处断言转绿）；③rosterService bindOpenId 不查已绑定→任何队员可抢占他人绑定代打卡——已绑定拒绝并提示找管理员。
- **P2**：3006 改仅回环监听（对齐 approval/ticket）；收口归属日改上海时钟 <06:00 归前一日（防触发延迟把新当天整日置未做完）；「全部已取」两步确认（60 秒内回复「确认全部已取」）+ 已取n 记录确认人（备注列，缺列降级）；members/whitelist 原子写（tmp+rename）；generate/rebalance/placePending 全局 schedule 锁（双管理员同刻生成不再整月双写）；push.js 覆盖前重读二次判定+JSON 损坏中止不回填、tar 补 reb_*.json；inquiryService 死变量删、看板回退逐群 try/catch。
- 测试：七套全绿；roster 增抢占负例、policy 增 gateTask 合并断言、express 增两步确认断言。
- 部署须知：3006 回环后 LAN 探测 ✗ 属预期；快递表建议补「备注」列（记录取件确认人）；「全部已取」两步确认提前告知群员。

## v43 · 2026-09-28 · 随本提交落地 · chore

**快递表「备注」列落地收尾（建表脚本补列）**

- v42 部署须知遗留项收尾：`create-plaza-tables.js`「快递」表幂等补列清单加「备注」（type 1 文本）——取件确认人落列。v42 代码侧（`expressService.markPicked` 写备注+缺列降级）已上线，生产 base 此前缺该列、确认一直走「仅写已取」的降级分支。
- 本批已执行脚本：生产 base「快递」表（tblhQuGY9ZdqDSpc）✓ 补「备注」列成功——此后「已取n/全部已取」确认自动记录确认人，降级分支退为兜底语义。
- 动态广场 missing-in-trash 告警为已知预期（2026-09-20 拍板用户自维护，表在回收站，`PLAZA_ENABLED` 停写）。
- 七套 stub 全绿（exit 0）；纯建表脚本工具改动，运行时代码零变化。

## v44 · 2026-10-07 · 随本提交落地 · chore

**NAS_*→DEPLOY_* 连接键改名批（旧 NAS 残留清理，曼波定）**

- push.js 读键/注释/报错文案（nasConfig→deployConfig）、.env.example、AGENTS.md 部署行、本地 .env 键改名（push 时覆盖部署目标同批生效）；
- README 并入上批遗留文档对齐：快递表「备注」列（v43 引入）说明、cron 时刻数八个口径；
- 不影响运行时行为（部署连接键服务进程不消费）；2026-09-12 v9 事故记录保持原貌。

## v45 · 2026-10-07 · `1ac2d87` · feat

**提前预告扩容：D-7/D-3 双锚点、每个锚点一天 3 次点名（曼波新需求）**

- 需求口径：提前一周和提前三天都要提醒，一天通知 3 次——原 D-7 单槽位（20:05）扩展为 D-7 与 D-3 各点名一轮，每天 10:05/15:05/20:05 各一次（统一取 :05，与快递整点播报、D-1 20:00 次日提醒错峰）；
- 实现：`inquiryService.sendAheadRemind({daysAhead})` 泛化（D-3 文案追加「临期尽早请假方便补偿」提示；`sendWeekAheadRemind` 保留为 D-7 兼容入口）；`config.schedule.weekRemind` → `aheadRemind{days,schedules}`（`DUTY_AHEAD_REMIND_DAYS=7,3`、`DUTY_AHEAD_REMIND_SCHEDULES` 分号分隔多条 cron，旧键 `DUTY_WEEK_REMIND_SCHEDULE` 废弃）；cron 同一 runner 挂全部槽位、静默积压按任务名合并（各槽位内容一致，冲刷重跑无损失）；`POST /api/bot/test-week-remind` 支持 body `{"daysAhead":3}`；
- 定时任务数 8 → 13（6 常规 + 提前预告 2 域×3 槽位 + 收口），cron-status 的 running 阈值 ≥6 不变；
- 文档同步：.env.example / README（定时任务表、API 表、配置段）/ AGENTS.md 私信链行；
- 测试：flow 桩第 10 节扩为 D-7/D-3 双断言（daysAhead 透传、「三天后」文案、临期提示）；七套 stub 全绿（exit 0）。

## v46 · 2026-10-07 · `3d3246d` · feat

**当日中午提醒补位：D 日 12:05 私信点名 + 提前开启监听会话（曼波新需求）**

- 需求口径：当天中午也要提醒——此前 D 日 18:30 询问前队员无任何私信触达（12:00 看板播报是群卡非私信），午间补一枪：点名+岗位职责+打卡/请假引导，并**提前开启监听会话**，下午完工即可打卡/传照片，不必等到 18:30；与 12:00 看板播报错峰取 12:05；
- 实现：`inquiryService.sendNoonRemind`（已置状态跳过、未绑定跳过、逐人异常隔离，与 18:30 询问同款守卫；18:30 询问照常重发，形成 12:05/18:30/23:00 当天三次触达）；`config.schedule.noonRemind`（`DUTY_NOON_REMIND_SCHEDULE` 默认 `0 5 12 * * *`）；cron 注册 `duty_noon_remind`（可重扫任务过静默闸门）；`POST /api/bot/test-noon-remind` 手动触发（dryRun 预览，非 dryRun 开启当日会话）；
- 定时任务数 13 → 14；文档同步：.env.example / README（定时任务表、API 表、配置段）/ AGENTS.md 私信链行；
- 测试：flow 桩新增第 11 节（中午点名命中、监听会话提前开启断言）；七套 stub 全绿（exit 0）。

## v47 · 2026-10-07 · `54d1c76` · fix+feat

**三件套：断网静默丢任务修复 + 请假连续加罚恢复 + 周插入容量持久计数（曼波定）**

- **① 失败不再静默（10-05 事故复盘）**：10-05 晚主机连不上飞书 API（fetch failed），18:30 询问/20:00/20:05/23:00 提醒整晚静默失败、无人知晓，五名队员（含王义辰，群内投诉「值日当天没收到消息」）半夜被直接收口「未做完」。修复：quietHours.gateTask 非静默直跑失败 → 登记积压按指数退避自动重试（1min 起、15min 封顶、默认 8 次，`QUIET_RETRY_BASE_MS`/`QUIET_RETRY_MAX_ATTEMPTS` 可调）；重试若落进静默窗口推迟到窗口结束（静默语义不因重试破例，runFlush 加防越窗守卫）；重试耗尽转失败补报账目（.quiet-backlog.json 增 failures 段，旧格式兼容），cron 注入的管理员私信补报器在「确认网络恢复的任务首次成功/冲刷有成功/启动且不在静默窗」时机触发，补报成功才清账；`/api/bot/cron-status` 暴露 pendingFailureReports + 最近失败摘要。
- **② 请假连续两次恢复加罚（曼波口径，废除 09-24 豁免）**：请假与未做完共用同一条连续计数，连续两次「已请假/未做完」（含混合）→ 目标周额外多插 1 条补偿义务（加罚后清零；完成值日即清零不变）。每次缺勤本身仍各登记 1 条（总量守恒不变），加罚是额外代价。
- **③ 周插入容量持久计数（「天天超过 3 人」根因修复）**：诊断发现周容量闸门（每周 2 条非回填插入）的 weeklyInserted 每次生成/对账运行各自从 0 起算——每晚 00:30 对账各插 2 条、一周累积 14 条非回填插入（生产账目：60 条义务、9-28 以来安置 42 条，10-05~10-11 一周 14 条，天天 4-5 人完全对账）。修复：generate 与 placePending 两条安置路径的容量初值均取义务账目各周已安置非回填数（placedDate 归周、placedFillLeave 豁免），闸门跨运行持久生效；generate 的 markPlaced 补记 placedFillLeave。超员构成=基础 3 人（轮转正常）+ 义务插入堆积，回填请假位不占容量（设计口径，实际干活人数不变）。
- 测试：flow 7.5 改新加罚口径（连续请假第二次触发加罚/账目 3 条/streak 清零）+ 新增 7.7 周容量持久计数用例；policy 新增 ③.6 失败重试/耗尽转补报/notifier 清账四断言；schedule 新增 3.5 账目初值（已满留队/半满插 1/回填豁免）三断言；七套 stub 全绿（exit 0）。
- 部署须知：存量超员（10-08~10-20 已写表的 4-5 人日）不会自动消失，如需消化走 `/api/bot/rebalance`（重排后义务按新口径逐周安置，每周最多 +2 非回填）；15 条未安置义务按新口径排队消化（约 2 条/周 + 回填位），要提速可临时调大 `DUTY_WEEKLY_INSERTION_ALLOWANCE`。
  **拍板（2026-10-07 曼波）**：不跑 rebalance、不调容量——存量超员随日期自然过去（10-21 起回落 3 人/天），未安置义务按 2 条/周 + 回填位慢慢消，defer 链在每晚对账报告可见。10-05 断网当晚被收口「未做完」的记录保持原样（含王义辰），补偿义务照常登记。

### v48 · 2026-10-07 · 随本提交落地 · feat

**ZKLink 打卡时长周报归并批（曼波定「复用现有应用和分发以及触发逻辑，归并到 duty-bot」）**

- 背景：实验室 ZKTeco 打卡机数据上传 ZKLink 云考勤（zklink.zktecoiot.com，考勤组/规则平台侧已配好）；曼波要求每周自动统计打卡时长 → 值日群 webhook 播报 → 云文档留档全部记录。本批将当日早些时候的独立仓 zklink-attendance-bot（顶层 v139 开仓，:3017）整体归并进本仓 `src/zklink/`，独立仓删除。
- **复用三件（归并核心）**：①云文档留档应用身份复用 `APP_ID/APP_SECRET`（wiki 节点 token 经 get_node 换算，ZKLINK_ARCHIVE_DOC_TOKEN，曼波指定 NFUS…）；②播报分发复用值日看板同一条群 webhook（曼波确认 `DUTY_BOARD_WEBHOOK_URL` 即他要的那条，`ZKLINK_WEBHOOK_URL` 可覆盖）；③触发复用 cron/index.js 的 gateTask 体系（静默闸门/积压/失败重试/管理员补报全自动继承）。
- 新增模块 `src/zklink/`（config/report/importService/zklinkClient/store/feishuDoc/card/service 八件）：周播 `ZKLINK_BROADCAST_CRON`（默认周一 09:30 上海）+ 每小时 5 分自判补发对表（gateTask 积压只管静默窗口内错过，进程死了的漏播由 watchdog 兜住；首启无水位不补发防部署即广播）；时长口径=按人按上海挂钟日「末卡−首卡」、孤条不计、跨零点切断；播报与云文档留档独立水位（重试只补未完成通道；留档未配置=skipped，本地 duty-bot-data/zklink/archive/ JSON 全量+CSV 兜底）。
- 数据源双通道：`import` 默认（ZKLink 网页端考勤组维度导出 → POST /api/attendance/import，容错列匹配兼容「打卡时间」单列与「日期+时间」分列，多时间列统计模板明确报错挡下）；`http` 直拉（平台=qiankun 微前端壳+OAuth Bearer 指纹，端点候选内置，凭据到位后 `node scripts/zklink-probe.js` 校准回填再切）。
- 端点挂 :3006（`/api/attendance/policy|members|import|preview|test-broadcast`，鉴权复用 API_TOKEN）；打卡名单并入打卡 state（不新增 push 私有配置守卫面）；`.env` 新增 ZKLINK_* 十一键（ZKLINK_DATA_DIR=C:/home/qianli/duty-bot-data/zklink 等）；xlsx 入依赖；push.js 闸门改 `npm run test` 聚合（新建）+ tar 排除补 `.zklink-state.json`/`zklink-data`。
- 测试：新增 6 套 120 断言（窗口 17/时长 22/导入 24/客户端 28/卡片块 15/留档 14），全仓 13 套全绿；冒烟验证周播/watchdog cron 挂载与原值日功能无恙。踩坑：`feishuDoc` 初版漏导出 `appendDocBlocks`（桩测试当场拦下）；duty-bot cron 为 6 段式（含秒），zklink cron 解析兼容 5/6 段。
- 遗留：①云文档留档激活需给共用应用开 docx 权限 + wiki 只读 + 加为留档文档协作者（飞书后台人工，未配时本地兜底、卡片照发）；②http 直拉待曼波提供 ZKLink 账号（probe 校准）；③每周播报前需有人完成 ZKLink 网页端导出+导入（或配好 http 通道后全自动）。

### v48b · 2026-10-07 · 随本提交落地 · feat

**数据源定案飞书考勤（曼波确认「考勤组建在飞书考勤、数据在飞书侧」，ZKLink 网页 SSO 账号与数据无关）**

- 新增 `src/zklink/feishuAttendance.js`（ZKLINK_DATA_SOURCE=feishu 推荐档）：`POST /attendance/v1/user_flows/query`（规格自飞书官方文档 Apifox 镜像核对：user_ids=employee_id、check_time_from/to 秒级字符串、响应 data.user_flow_results[]、check_time 秒、comment="上班打卡"、check_result Invalid=无效打卡）拉窗口内打卡流水 → 统一记录流（Invalid 标注 exception_type=无效打卡）；人员=通讯录全员 user_id（contact user_id_type=user_id 遍历，`ZKLINK_ATT_USER_IDS` 可显式收窄）；应用身份复用 APP_ID/SECRET。
- 数据源三档定型：feishu（推荐全自动）/ import（ZKLink 网页导出上传兜底）/ http（ZKLink 接口直拉，仅独立账密账号；飞书 SSO 账号走 ZKLINK_ACCESS_TOKEN 静态 token 模式）。
- `.env` 切 feishu 档；测试新增 stub-test-zklink-feishu-att.js 16 断言（显式名单/通讯录解析+姓名映射/考勤组/三档解析），全仓 14 套全绿。
- 权限前置（飞书后台人工，报错 99991672 自带一键开通链接）：attendance:rule:readonly + 打卡流水 scope + contact:user.employee_id:readonly；未开权限时周报失败告警卡带指引，开齐后 watchdog 自动补。

### v48c · 2026-10-08 · 随本提交落地 · fix

**打卡周报代码审查修复批（TRAE-code-review 双子代理交叉验证：17 候选→15 成立→全修）**

- 🔴 major 三件：①数据源类失败绕过告警去重（guardedRun 失败先落 lastError 再告警，恢复自动清除）——否则权限缺失等失败会借 watchdog/gateTask 重试链每小时红卡轰炸值日群；②`BATCH_USER_LIMIT` 100→50（官方 user_ids 上限 50，子代理自文档镜像核实，>50 人名单原先必然失败）；③周播 runner 去掉吞错 `.catch(()=>{})`，失败交 gateTask 重试链+管理员补报（与全仓 runner 口径一致；alertedWeekKey 保证不重复告警）。
- 🟡 minor 十二件：失败分支 delivery 水位补周期门控（历史周补播失败不再污染当前周快照）；feishuAttError hint 改为直接指引报错内 scope/一键链接（原文案引用 .env 不存在的记录）；policy 窗口标注 attGroupId 仅 http 档生效；两处退化断言改真断言（静态 token Authorization 头真验/子部门递归独立返回路径验证）；parseCron 导出+回退 warn+5 断言（5/6 段/每小时回退/列表步进回退/垃圾输入，审查时覆盖缺口补齐）；zklink-data/.zklink-state.json 入 .gitignore（PII 防入库）；test-broadcast 重入返回可读 409；飞书考勤三处 res.json 补容错（非 JSON 响应给可读错误）；alertFailure 未用的 manual 参数删除；README 披露两条已知边界（云文档多批追加非原子/watchdog 只补最近周期）与 preview 无鉴权口径。
- 误报剔除 4 项（双子代理一致）：user_flows/query 无分页（官方文档核实）、state 并发竞态（同步写盘原子）、周窗口边界（测试覆盖）、端点鉴权与凭据泄漏（fail-closed 齐全）。
- 全仓 14 套测试全绿（zklink 系 +5 断言，修正一处审查测试自身期望写反：每小时 cron 形态应回退而非解析成功——parseCron 只服务周播形态）。

### v48d · 2026-10-08 · 随本提交落地 · feat

**考勤组规则口径（曼波定：组内没打卡的人 0 时长也要出现在周报里）**

- 缺口：feishu 档名单原本由打卡记录派生——没人打卡的周名单为空，未打卡者直接消失。聚合层本就支持零记录者列 0 天（王五 0 天断言一直在），缺的是名单来源。
- 新增 `resolveGroupMembers()`：名单以**飞书考勤组成员**为准——组选择 ZKLINK_ATT_GROUP_NAME（组名直觉）> ZKLINK_ATT_GROUP_ID > 平台仅一个组自动取用；成员字段多形态容错（member.member_list/members/member_ids）；姓名经通讯录映射、组外人员 userid 兜底。取不到时（未配置/无 attendance:rule:readonly 权限/组不匹配）回落通讯录全员并 warn，不炸周报。
- service.js feishu 分支接入：members = 考勤组成员 ∪ 既有名单；0 打卡者 0 天 0 时长 + 周报卡橙色头提醒（聚合层现成行为）。
- 测试 +5 断言（组名匹配/姓名映射/组外兜底/未配置原因/无成员列表权限提示）共 21，全仓 14 套全绿。
- 待曼波：.env 填 ZKLINK_ATT_GROUP_NAME（考勤组名）；考勤组列表接口需 attendance:rule:readonly 权限（未开则自动回落通讯录全员口径，周报不炸）。

### v48f · 2026-10-08 · 随本提交落地 · fix

**提前预告当日去重——「一天 3 次保触达」废除重复点名，收敛为失败兜底（10-08 曼波反馈：连下周才值日的也被一天三连发）**

- 事故现场（10-08 首个完整运行日）：v45 的 D-7/D-3 × 10:05/15:05/20:05 三槽位预告无任何去重——唯一跳过条件是 `rec.status` 已置，而未来班次 status 必为空，10-15（D-7）与 10-11（D-3）排班队员每人当天各收 3 条一模一样的预告（双 roster 者同一分钟 2 条×3 轮=6 条）；出日志三对触发全在案。私聊链路本身无恙（当日零发送失败、指令回路正常），纯设计口径问题。
- 修复：stateStore 新增 `aheadReminded` 域（键 `发送日|daysAhead` → openId 集，写入时清非今日键防膨胀）；`sendAheadRemind` 发送成功即记账、发送前查账——**每人每天每域只发一条**，15:05/20:05 槽位自动退化为「只补首枪发送失败者 + 期间新入排班者」，v45 保触达初衷改由失败兜底真承担（顺带补上原设计「单槽位发送失败当天即漏」的洞）。dryRun 不读不写账目（预览口径不变）；跨日键自然过期，rebalance 新增队员照常收到。
- 测试：flow 桩 bot 注入失败开关（`memory.dmFailFor`），新增 10.5 节 4 断言（D+5 独立域：第一枪失败者不记账/第二枪失败补发+已发者去重跳过/两枪合计每人仅 1 条）；cron/README/AGENTS/.env.example 口径同步。
- 生效口径：10-08 当天三槽位（最晚 20:05）已全部跑完，部署后自次日 10:05 首枪起即为去重口径——每人每天每域一条，15:05/20:05 只补失败者。

## v49 · 2026-10-10 · 3e0c839 · fix

全量审查修复批（曼波令：记忆同步+全仓审查+debug+桌面方案文档+push 一并完成；五路审查子代理扫全仓后逐项定修）。

- **quietHours 冲刷收尾竞态修复**（自 ticket-bot 09-27 同款移植）：runFlush 收尾原 `writeStore(remaining, ...)` 以「本轮快照-已结算」覆盖整个积压文件，冲刷期间并发落盘的 gatePayload/registerRetry 条目被静默丢——改为收尾前重读文件、按条目身份键剔除本轮已结算后合并保存；failures 失败账目侧取重读值兜住并发追加。
- **积压条目身份键唯一化**（与 ticket-bot/hub/approval/bambu 五仓同批）：原身份键含毫秒级 `queuedAt`，同一毫秒入队的两条积压键碰撞，冲刷时同轮结算的一对会被 settledKeys 误吞——gateTask/gatePayload/registerRetry 入队签发 `crypto.randomUUID()`，存量无 id 条目回落旧键兼容。
- **zklink 云文档归档门控修复（P1）**：runWeekly 门控误写 `config.feishuAppConfigured`（zklink config 只导出 `appConfigured`）恒 undefined → 云文档留档通道从未执行且水位照常推进掩盖事实（v48c 15 项全修漏网）；改 `config.appConfigured`。
- 新增两套桩测试入 test 链：`stub-test-quiet-flush.js`（冲刷竞态 9 断言，含 failures 账目不丢）、`stub-test-zklink-archive.js`（runWeekly 级归档门控两态 8 断言，自 spawn 子进程切换 config 装载态）。
- 部署状态：git 已推 GitHub（3e0c839），SFTP/SSH 部署因小电脑离线挂起（本机在校园网侧 10.253.x + Radmin 对端 26.6.74.79 不通）——小电脑上线后重跑 npm run push 补部署，无新版本。
- 测试：npm test 16 套全过。遗留台账（zklink store 原子写、快递逐群隔离等）见桌面《qianli-全量审查与优化拓展方案-20261010.md》§五。

## v50 · 2026-10-12 · 随本提交落地 · chore

**wecom-attendance-bot 项目废止清理联动（顶层 v146 批，曼波拍板「企业微信的全部清理，不用了」）**

- duty 侧改动仅两处文档级：`src/utils/quietHours.js` 冲刷兼容注释改「历史 wecom 口径沿用，2026-10-12 废止后保留兼容」（行为零改动，HH:mm 格式兼容保留）；README 打卡周报 API 节去「与 wecom-attendance 同口径」措辞（wecom 项目已删，防悬空引用）。
- zklink 模块注释中对 wecom-attendance-bot 2026-09-16 导入事故教训的引用**有意保留**（历史记录，教训仍有效）。
- 测试疑云已破（本批收尾实测）：凌晨 02:47 跑批 `npm run test:quiet-flush` 1 通过/8 失败，逐层定位=**静默窗口假挂**——duty 版 runFlush 有「防越窗兜底」静默守卫（窗口内推迟冲刷直接 return，语义正确），测试移植自 ticket-bot 时漏设 `QUIET_HOURS_DISABLED=1`（该 env 模块加载时读取）；补设后 9/0 全绿。v49 DEVLOG「16 套全过」无虚言（白天跑批不在窗口）。**系统性教训：所有依赖播报行为的桩测试在 02:00-09:00 跑批必假挂**，测试文件应在 require 前统一禁用静默。其余 15 套全绿。
- 部署：git 先行，SFTP/SSH 待小电脑上线随批补跑（同 v49 挂起状态）。

## v51 · 2026-10-12 · 随本提交落地 · fix

**打卡周报云文档归档改道多维表格（周报 09:30 触发失败排障的落地件）**

- **排障链条**：周一 09:30 周报准点触发、值日群卡投递成功（delivery.feishu=true），失败的是云文档留档通道——v49 门控修复后该通道首次真执行：①先撞 99991672（缺 docx:document scope，曼波已开）；②再撞 1770002——**归档 token（曼波指定 wiki 节点）指向多维表格「打卡记录」（obj_type=bitable）而非 docx**，docx API 对 bitable obj_token 必然 not found。docx 分支自 v48 以来从未成功落档过。
- **修复**：feishuDoc 新增 bitable 归档分支，archiveToDoc 按 objType 分派（service/通道水位零改动）——按人每周一行：人员（bitable User 字段只收 open_id，employee_id 报 1254066 UserFieldConvFail 实锤）/该周时长（fmtDuration 文本）/是否及格（ZKLINK_PASS_HOURS 小时数，未配置=不写该列）/第几周（ZKLINK_WEEK1_START 锚点换算，2026-09-07 起算=曼波口径当日第 6 周）；字段按 type 识别（11/1/7/2，字段名改名无感）；同周已有行幂等跳过（records 返回 fields 键=字段名非 field_id，实测修正）；通讯录可见范围外的人无 open_id——人员列留空但时长照写（warn 汇总，不阻塞）。
- **配置**：.env 新增 ZKLINK_ARCHIVE_TABLE_ID=tblTPBARwRV2fggs（曼波链接 ?table= 参数）、ZKLINK_WEEK1_START=2026-09-07；ZKLINK_PASS_HOURS 待曼波给及格口径后补。
- **新桩**：stub-test-zklink-bitable.js 9 断言（objType 分派/字段识别/周数换算边界/及格判定/降级/幂等）挂入 test 链，全 17 套全绿。
- **排障旁证（进档备查）**：①考勤组「超级千里考勤」93 人活在飞书人事(企业版)假勤域——标准考勤 API（groups/shifts/按人查）全部 code=0 空列表，attendance:rule:readonly 一直开着也看不到，产品域边界绕不开；②通讯录部门树漂移 26→13（上午→中午），上周打卡的 6 人全部不在可见名单——fetchFlows 的 user_ids 来源名单若不修，下周起打卡数据会丢（名单源方案待曼波拍板：推荐建用户组，user_groups API 已验证可读）；③bitable 5 条空架子行有意不动（运行时数据保护）。
- 部署：git 先行，随批补跑 SFTP 上线。

## v52 · 2026-10-12 · 随本提交落地 · feat

**名单源用户组层（v51 排障旁证的落地正路）**

- 背景：考勤组「超级千里考勤」93 人活在飞书人事(企业版)假勤域、标准考勤 API 永远不可见（groups/shifts/按人查 code=0 空，scope 一直开着）；通讯录部门树漂移 26→13 且上周打卡 6 人全不可见——fetchFlows 拉取名单缩水=数据丢失风险。曼波拍板以**用户组**建考勤名单（「考勤组」，多对多不干扰既有职能组）。
- 实现：feishuAttendance 新增 fetchUserGroupRoster（/contact/v3/user_groups 按名定位+/users 分页拉成员）；resolveUserIds 与 resolveGroupMembers 各插一层——优先级=ATT_USER_IDS 显式 > 考勤组(保留) > **用户组** > 通讯录兜底；用户组未命中带两层原因说明，行为可观测（组到位/缺失均有日志）。
- 配置：.env 新增 ZKLINK_USER_GROUP_NAME=考勤组。
- 桩：feishu-att 场景 7/8 新增 6 断言（考勤组空走用户组/成员带姓名/resolveUserIds 优先组员/未命中回落通讯录两层原因），26 断言全绿。
- 部署：git 先行随批上线；组在 API 侧可见后 watchdog/下轮自动用新名单（无需再发版）。

## v53 · 2026-10-12 · 随本提交落地 · fix

**用户组成员端点修正 + openId 全链流转**

- v52 的成员端点 `/user_groups/{id}/users` 是 404 幻影端点（真实组在手上一拉即现）；修正为 `/contact/v3/group/{id}/member/simplelist`（member_id_type=user_id），响应键=data.memberlist（非 items）。
- openId 全链流转：simplelist 不带姓名/open_id——成员逐个查 users/{user_id}（并发 5）补 name+open_id；aggregateDuration nameMap→memberMap（{name,openId}），agg.users 带 openId；archiveToBitable 人员列优先 u.openId（名单直出），全树映射降为兜底——用户组成员不在通讯录部门树也能写人员列。
- 桩适配：feishu-att 场景 7/8 换 simplelist+详情形态（+openId 断言，27 断言）；archiver 修 userNames 取名形态（14 断言）；全 17 套全绿。
- 曼波侧进行时：用户组「考勤组」已建（API 可见 25 人→目标 73，成员添加中）。

## v54 · 2026-10-12 · 随本提交落地 · feat

**部门名单补充层（73 人名单的最后一块拼图）**

- 谜底：用户组「考勤组」成员 73 = 23 直接个人 + **2 个部门成员（梆队/贝习）**——simplelist 只透出直接个人，部门成员 API 不透出（memberlist 全 user 条目实锤），组人数与 API 拉取数对不上即此因。
- 实现：ZKLINK_ROSTER_DEPT_IDS（管理后台自定义部门 ID，逗号分隔）→ fetchDeptRoster：GET /contact/v3/users?department_id_type=department_id 分页拉成员 + 路径式 /departments/{id}/children 子部门递归（query 形态是 99992380 幻影参数），与直接成员按 userid 去重合并。
- 实测：梆队（5d4fb86d9e6987bd=「见习」部 13 人：电控硬件见习 9+机械见习 2+直挂 2）全树可读；贝习 ID 待曼波补（.env 追加即生效，无需发版）。
- 桩 27 断言全绿；部署随批上线。

## v55 · 2026-10-14 · 随本提交落地 · fix

迁移后全量审查修复批：**P1 隐私**——`.tmp-kaoqin-roster.json`（117 行真实姓名+open_id 考勤调试 dump）随 50f019a 被 `git add -A` 收编推远端，违反本仓隐私铁律：已删工作区+git 跟踪、`.gitignore` 补 `.tmp-*`/`*.tmp.json`、部署目标同款文件已 SSH 清理；**git 历史清洗待曼波单独裁决**（force push 类破坏性操作，两机协同成本高）。**P2×3**——README 五处活性「NAS」字样改「部署目标」（M5 历史条目保持原貌）；`.env.example` 补 ZKLink 域 17 键（占位，源=本地 .env 键名盘点）；hub 兜底策略词形缺失在 hub 仓同批修。**P3×4**——push.js:245 远端 PATH 串精简（去 0d00 六处/pcsuite/MinGW/debris，保留双 node + mingw 核心）；stateStore.js absenceStreaks 注释按 v47 口径更正（请假计入加罚）；inquiryService sendLastCall JSDoc 21:00→23:00 对齐 config；zklink/store.js saveState 原子写（tmp+rename，写半被杀不再产生损坏 JSON 卡死周报链）。测试：`npm run test` 17 套全链 exit 0。

## v56 · 2026-10-17 · 随本提交落地 · fix

**ZKLink 打卡时长口径改定「两两配对」（曼波 2026-10-15 定）+ push.js 部署链回归修复**

- **时长口径（曼波改定）**：由「单日末卡−首卡」改为**当日打卡按时间排序顺序两两配对（第1→第2、第3→第4…），每段=段末−段首，周时长=Σ各段**；每张卡最多当一次配对节点，奇数张时末张落单不计（新增 leftover 标记，卡面/云文档附「落单 N 卡」）；跨天相邻卡不配对（挂钟日切断），恰 1 条仍记 0（孤条）。动机：旧口径把「上午打一次、晚上打一次」当连续工时，分段打卡日的时长被系统性放大。
- **实现面**：`src/zklink/report.js` aggregateDuration 配对状态机（openFrom）+ 用户/全局 leftoverCards 汇总 + CSV 日明细加「落单卡」列（8→9 列）；`card.js` 汇总行附孤条/落单双计数、hasIssue 纳入落单、口径行改写；`feishuDoc.js` 口径说明与合计行同步；桩测试 duration 22→25、card 14→15 断言同步（含奇数卡落单/跨天切断/CSV 落单列）。
- **P1 部署链回归（v55 引入）**：v55「push.js PATH 精简」把含空格的 PATH 值写成 `export PATH=/c/Program Files/nodejs:…`（未加引号）——bash 按空格劈开赋值，export 报 `not a valid identifier`、npm 找不到，**部署在 npm install 步 exit 127**（2026-10-17 15:55 运维台 push 实锤：代码包已落盘、依赖/重启未执行，进程仍跑旧代码）。修复：PATH 值整体加双引号。
- **文档同步**：README 两处旧口径（定时任务表行 + 专节时长口径/周报卡描述）改「两两配对」；顶层 `dashboard/registry.js` duty notes、《机器人总成使用指南.md》§四、桌面使用指南 HTML 同批联动（工作区外）。
- 测试：`npm run test` 17 套全绿；部署后目标机复核 src mtime 与 pm2 重启。

## v57 · 2026-10-18 · 随本提交落地 · fix

**打卡时长改飞书平台上下班配对（曼波 2026-10-18 定：平台配对才是对的，工作日 06:00 切天）**

- **口径改定**：feishu 档数据源由打卡流水 `user_flows` + 本地两两配对，切到**打卡结果 `user_tasks`**（平台按班次配好 check_in/check_out）。工作日边界 **06:00**（06:00–次日 05:59），跨天班次计入起始日；同一天多个班段（含加班段）逐段累加；单边卡标「缺卡」、不计时长（`NoNeedCheck` 单边卡不算缺卡）。**不设 12h 上限**——20h 班段是工作设计本身，不是脏数据。
- **为什么**：旧口径按自然日切断，真实夜班（如 19:58→次日 01:03）被丢；次日 00:xx 下班卡被当新一天上班卡，跟下午卡配出 15–22h 假段。实测同周：贺韵洁 77h46→平台 26h25、王义辰 73h37→38h20、陈夏菲 68h15→36h08、林心怡 57h29→21h16；张郭浩 7 张单边卡旧口径 8h07、平台配对 54h26 均不可信，新口径按缺卡处理（3 段全为单边/超长跨天，无有效上下班对）。
- **实现面**：`feishuAttendance.fetchTaskSessions`（user_tasks/query：批次 50、`need_overtime_result=true`、上海 `YYYYMMDD` 周一~周日；`type` 是记录生成方式不是上下班方向，方向以平台 check_in/check_out 记录为准）；`report.aggregateSessions`（按平台 day 聚合、多段累加、缺卡计数、名单零记录 0 时长）；`service` feishu 档切新链；`card`/`feishuDoc`/`renderCsv` 按 `agg.mode` 分支（sessions=有效班次/缺卡；pairs=旧流水孤条/落单，保留给 import/http 兜底档）。
- **测试**：新增 `scripts/stub-test-zklink-sessions.js`（30 断言：同一天多段/跨天班段/NoNeedCheck/缺卡/CSV 缺卡列/卡片头与摘要/云文档块/user_tasks 请求形态与归一化）；`npm run test` **18 套全绿**。
- **文档**：README 定时任务表行、打卡专节时长口径/周报卡/数据源三档/桩测试套数同步；`DEVLOG` 顶部指针回填 v57。
- **部署**：`npm run push` 上线；2026-10-19 周一 09:30 播报起用平台口径（工作日 06:00–次日 05:59，周窗口 10-12~10-18 完整覆盖到 10-19 05:59）。


## v58 · 2026-10-20 · 随本提交落地 · feat

**可选插件：梯队评价表考勤时长回填（曼波 2026-10-20 定，可拔插）+ 第一组 10.12-10.18 回填**

- **需求**：wiki「27机械组梯队评价」bitable（15 名梯队队员 × Week5/week6/week7 三组记录）的「考勤时长」数字列（格式 0.0，合格公式按 6/16/20 小时判）：把上一周 10.12-10.18 填进第一组（视图 week6；表内选项名 Week5 为历史标签），之后每周推进一组。
- **实现**：`src/plugins/rosterFill/` 自包含插件（config + index + `scripts/roster-fill.js` 手动脚本）。数据复用 zklink `fetchTaskSessions` + `aggregateSessions`（平台上下班配对、06:00 切天、跨天计入起始日），只写「考勤时长」列（小时，1 位小数，`Math.round(h*10)/10`）；成员按表内「梯队队员」open_id 优先、姓名兜底；组序号 = `(目标周一 − ROSTER_FILL_FIRST_WEEK_START)/7`；cron 默认周一 09:40 上海（周报 09:30 之后）取上一周。
- **插拔**：`ROSTER_FILL_ENABLED=1` 才在 `src/index.js` 条件加载 `startIfEnabled()`；关闭即不注册 cron，删插件目录 + 一行调用即完全移除；核心排班/周报链路零依赖。未匹配行保留原值并打印；组序号超出表内组数时报错跳过。
- **首次回填**：`node scripts/roster-fill.js --week-start 2026-10-12 --confirm`（15 人全部匹配；10.12-10.18 完整周；之后 10-26 09:40 自动填第二组 10.19-10.25）。
- **测试**：新增 `scripts/stub-test-roster-fill.js` 16 断言（组映射/上一周/open_id 优先/未匹配/只写时长列/dry-run/覆盖/跳组越界）；`npm test` **19 套全绿**。
- **文档**：README 新增可选插件专节 + 测试清单；`.env.example` 补 ROSTER_FILL_* 键（占位）。




## v63 · 2026-10-26 · 随本提交落地 · feat

**打卡周报改「留档先行 + 短卡发链接」（曼波 2026-10-26 定：长名单卡影响队员工作）**

- **改动**：①播报卡瘦身——由「汇总 + 40 行逐人名单 + 口径」改为「一行合计 + 留档链接 + 口径」四元素短卡，明细去留档「打卡记录」wiki 表按周看（第几周列，队员点开即达，链接域名可 ZKLINK_ARCHIVE_LINK_BASE 覆盖）；②**留档先行**——归档成为发卡前置条件：归档失败不发卡（链接指向空库没有意义），交重试链/watchdog 补跑后再发；归档未配置（skipped）时照发短卡（无链接行）。feishuDoc 新增 archiveLink()。preview 端点 /api/attendance/preview 保留 userLines 供人工核对。
- **测试**：zklink-card 套件按短卡结构重写（18 断言：链接/无逐人名单/四元素/空数据/头色）；sessions 套件卡片下标适配；zklink-archive 桩补 archiveLink；flow 7.5 队员X 测试义务清理（周一=账期周首日时被安置进今天污染 brief 断言，又一个日期敏感）。npm test 20 套全绿。

## v62 · 2026-10-24 · fb06055 · fix

**白名单成员不再登记补偿义务 + 白名单批量 +8（曼波 2026-10-24 定）**

- **治本（清后重生的根因）**：徐锦苑 10-22 清掉的义务又出现——syncAbsenceObligations 从历史「已请假」记录重新登记时只查活跃义务去重、不查白名单，取消区里的条目等于失忆。修复：handleAbsence 与 syncAbsenceObligations 双入口跳过白名单成员（白名单=值日豁免名单，登记了也无法安置、清了会再生）。flow 加双入口跳过断言。
- **批量加白（+8）**：李雪晗、江洋、杨佳琳、傅国钊、倪憬然、何思源、郑翔宇、徐锦苑（已在）。注意点：①傅国钊通讯录注册名为「傅国钊_Felix」，两个名字都入白名单防改名；②倪憬然、何思源名册暂无此人，按原文先加白（将来同步进来即排除）。白名单 21→29。
- **生效清理**：江洋 10-26（周一）已请假班次删除（白名单者的请假记录无意义且会触发 sync 再生）；3 条 11-16 待安置义务（李雪晗/江洋/徐锦苑）移入取消区（累计 41）。备份 whitelist-apply-backup-2026-10-24T03-00-00-716Z.json。
- **文档**：本地种子同步 29 人；config.js 注释补「白名单=值日豁免名单」语义。

## v61 · 2026-10-23 · 随本提交落地 · feat

**补偿插入标记（曼波 2026-10-23 定）：看板「（补偿）」+ 私信触点补偿说明行**

- **背景**：蒋梓来「怎么一下子给我这么多值日」——补偿插入的班次在所有触点上与常规轮值无差别，成员不知道多出来的班从哪来。
- **实现**：compensationService 新增 getInsertionNamesByDate(date)（同步读义务账本：placed 且 placedDate=该日期；取消区不算）。落点四处：①值日看板卡（今日 + 昨日战报）名单标「（补偿）」；②D-7/D-3 预告、③12:05 中午提醒、④18:30 询问、⑤23:00 临门——补偿插入者额外附「ℹ️ 本次为补偿值日（此前缺勤的补充安排）」。
- **测试**：flow 新增两断言（看板 placed@今日 标「（补偿）」且他人不标；中午提醒补偿成员收说明行）；npm test 20 套全绿。

## v60 · 2026-10-23 · 随本提交落地 · fix

**提前预告重复卡根治：去重账本改「占位-确认-释放」三段式（曼波 2026-10-23 报：蒋梓来一天两张 D-3 卡）**

- **故障**：D-3 预告（10-26）蒋梓来同日收到两张卡。取证：10-26 应提醒 3 人，去重账本 `2026-10-23|3` 只有 2 条标记——旧实现「发送成功后才记账」，蒋的卡发出但标记未落（部分失败/中断场景），后续槽位/重试按「未标记」重发。v48f 的「每人每天每域一条」依赖标记完整性，标记与发送非原子即出洞。
- **修复**：账本值改两态（true=已确认 / 'claimed'=已占位）。发送前先**占位**（占位失败=今日已发，跳过），发送成功后**确认**，发送失败即**释放**（下一槽位照常补发）；每轮开始释放上次崩溃残留的未确认占位。同一次运行内同成员多条班次记录（补偿插入场景）也从「逐条发」收敛为「只发一条」。重试/兜底槽位从此不可能重发。
- **文案构造后置**：预告文案抽 buildAheadText，去重命中先行，省无谓 IO。
- **测试**：flow 10.5 节加「同 run 同人多记录只发一条」回归断言（队员C 同日两班）；新增夹具还原清理（防污染后续用例）。**flow 7.7 日期敏感修复**：目标周被生成月铺满后，队员可能天天有班 → planInsertion 无候选 → 走「满周顺延」而非被测的容量闸门（10-22 过、10-23 挂实锤，stash 对照确认与本批无关）；改为清空目标周班次 + 留一条他人记录，用例确定命中 weekly_allowance 分支。
- **运维同步**：部署后手工把蒋梓来记入今日 |3 账（他已被提醒过两次），防 15:05 兜底槽位第三张卡。

## v59 · 2026-10-22 · 随本提交落地 · feat

**值日验收节点改值日次日凌晨 04:00（曼波 2026-10-22 定，原 24:00）**

- **动机**：夜班同学（实测班段 06:30→02:47、08:10→04:13）在 24:00 收口时还没下班，验收必然「未做完」——验收节点随工作节奏延到次日凌晨 04:00。
- **收口/对账随迁**：DUTY_DEADLINE_SCHEDULE 默认与 .env 改 `0 0 4 * * *`；对账必须随迁 `0 30 4 * * *`（原 00:30 会跑在收口之前，把当天空状态误置未做完）。04:00 收口落静默窗（02:00–09:00）：**写表动作不延迟立即执行**，仅收口回执（未做完私信+管理员摘要）过闸门 09:00 补发；对账为可重扫任务，积压 09:00 冲刷重跑。
- **跨零点会话守卫（本批核心）**：sessionRecord 原按 `session.date !== todayStr()` 拒绝——零点后打卡「今天没有进行中的值日确认」。新增 dates.dutyDateStr（值日业务日：上海 <06:00 算前一日），守卫改按业务日判定，00:00–04:00 的「打卡/照片/否」还算值日当天；04:00 收口清会话后自然失效。
- **收口归属窗拓宽**：cron deadline runner 归属判定 <06:00 → **<10:00**（04:00 收口 +6h 容错，与原 0 点收口 +6h 同宽——宿主休眠/积压延迟补触超 2h 就会误归属新当天、把新当天整日误置未做完）；手动 test-close 白天触发语义不变。
- **临门提醒保留 23:00**：03:00「收口前 1 小时」落静默窗会被积压到 09:00、彻底失去临门意义——时刻不动，文案改「验收到次日凌晨 4:00（今晚做不完可凌晨补打卡）」；sendLastCall 取值日业务日定位（容错跨零点触发）。HELP/看板 footer/中午提醒/询问/否回执/照片回执文案同步 04:00 口径。
- **测试**：新增 scripts/stub-test-midnight-accept.js（11 断言：冻结时钟 00:30 验证跨零点打卡/过期会话清理/收口归属/临门定位）；flow 套件注入业务日钉住（白天恒等式，防 00:00–06:00 运行误伤）+ 临门断言改新文案（锚定独有句式防前序询问 DM 污染计数）；npm test **20 套全绿**。
- **文档**：AGENTS 私信链、README 定时任务表（临门/收口/对账三行）+ 配置清单、.env/.env.example 注释同步。

## v64 · 2026-10-26 · 随本提交落地 · fix

**打卡周报名单补漏：通讯录非白名单成员并入 + 归档按人 upsert（曼波 2026-10-26 定「不在白名单但没显示的人补上」）**

- **故障**：第 7 周（10-19~10-25）周报只有 70 人，电控组莫雨衡天天满勤却不在表里。取证：通讯录 90 人**全部**有考勤任务（都在考勤组），名单源却只有用户组「考勤组」22 人 + 梯队部门 48 人 → 漏 20 人。其中 18 人都在值日白名单里（顾问/正式等零打卡成员），真正「非白名单且漏报」的只有莫雨衡、张天煦两人。
- **名单口径（本批核心）**：周报名单 = 原名单（用户组 + `ZKLINK_ROSTER_DEPT_IDS`）**∪ 通讯录全员中不在 `config/whitelist.json` 的人**；白名单（值日豁免名单）成员不补，避免一排 0 时长噪音。拉数与呈现同源：补齐成员经 `fetchTaskSessions(..., { extraMembers })` 并入查询名单（按 userid 去重、空 id 过滤），再并入 `members` 供零时长呈现。
- **通讯录树遍历修复（潜伏 bug）**：根部门 `department_id=0` 的 users 列表恒为空（实测），旧 `listUsersWithUserId`/`fetchOpenIdMap` 靠用户 `department_ids` 反向发现子部门——从根拉不到人就永远发现不了任何部门，恒返回 0 人；service 里「回落通讯录全员」这条兜底一直是空转。改走 `/departments/{id}/children` 路径式递归（两处同探法），`listUsersWithUserId` 同时带出 `open_id`（归档人员列）。
- **归档改按人 upsert**：原「同周已有行即整周跳过」让名单修正无法补写（第 7 周 70 行实锤）。现按人员列 open_id（无则姓名）幂等比对：缺的人 `batch_create`、时长/及格变化的行 `batch_update`、其余不动；记录分页拉取（>500 行不丢周）。重跑完全幂等，历史周也可按需补人。
- **测试**：bitable 套件 14 断言（新增 upsert 建行/更新/完全幂等，去掉整周跳过）；feishu-att 新增 2b 段（根部门空 + children 拉人 + open_id 透出）；sessions 新增 3b 段（extraMembers 入查询、去重、空 id 过滤）；`npm test` **20 套全绿**。
- **干跑（真实数据）**：72 人（有打卡 67）/ 358 段有效 / 缺卡 0 / 合计 2320h33m；莫雨衡 7 天 78h43m、张天煦 0 时长（非白名单零打卡）。第 7 周表 70→72 行由部署后补跑 upsert 落库。
- **文档**：README 周报卡/云文档留档/名单口径/测试清单同步 v63+v64。

## v65 · 2026-10-26 · 随本提交落地 · fix

**考勤白名单独立成文件（曼波 2026-10-26 定：张天煦在考勤组白名单，也不该记入周报）**

- **纠正 v64 的口径错误**：v64 拿值日白名单（`config/whitelist.json`）当考勤豁免源，但两份名单不是一回事——值日白名单里张郭浩（44h）、郑翔宇（20.9h）、杨佳琳（14.6h）等 8 人本周在正常打卡，按它排除会把在岗队员误伤；而张天煦不在值日白名单、却在考勤组白名单，v64 反而把他补进了周报。
- **新文件** `config/attendance-whitelist.json`（`{names:[...]}`，已进 .gitignore + example 模板）：免打卡/不记入周报的人名清单，当前 23 人（18 位顾问/正式等零打卡成员 + 张天煦 + 汪沛宇/傅国钊/倪憬然/何思源 四位名册里暂无的既有豁免名）。周报名单补齐只按这一份过滤；文件缺失/损坏按「不排除任何人」处理并 warn——宁可多列 0 时长，不静默藏人。
- **部署链**：push.js `PRIVATE_CONFIG_FILES` 增列（现网条数守卫/备份/回填同享），打包 `--exclude` 防隐私入库；`src/zklink/config.js` 新增 `loadAttendanceWhitelist()`。
- **干跑（真实数据）**：71 人（有打卡 67）/ 358 段有效 / 缺卡 0 / 合计 2320h33m；莫雨衡 78h43m，张天煦不再出现。
- **测试**：feishu-att 套件新增第 9 节（名单读取 trim/坏 JSON/缺文件三态）；`npm test` 20 套全绿。
- **运维**：第 7 周表删掉先前误补的张天煦行（72→71），其余 71 行不动。

## v66 · 2026-10-30 · 随本提交落地 · fix

**全量审查修复批（子代理只读审查 + 主会话修复，20 套全绿）**

- **P1 · 建表脚本主键改名 PUT 勘误**：`bitable.js renameField` 用 PATCH 调「更新字段」接口必失败——同仓 create-plaza-tables.js 踩坑注释明写该接口是 PUT；`npm run table:create` 的自动化主键改名步恢复可用（不影响在跑服务）。
- **P1 · 快递取件码消毒**：登记入库（registerText）与播报/关窗摘要渲染出口双侧重剥 `<at ...>` 字面串——取件码=窗口内任意成员的任意文字，text 消息渲染会解析该语法，原样透传可随整点播报进群 @所有人（hub/ticket 侧 sanitize 同款第一类语法；text 消息不渲染 markdown 链接，只剥 at 标签）。
- **P2 · /api/bot/test-close 缺省改 dryRun**：收口会置「未做完」+登记补偿义务且无事后撤销机制，白天误触=当班队员各多一次补偿值日；现缺省预览、`{"confirm": true}` 显式实跑，对齐 test-generate/test-board 口径，回执带 hint。
- **P2 · zklink 状态文件损坏兜底**：loadState 照主 stateStore 模式——损坏另存 .corrupt.bak 后按空状态启动+告警；此前直接 throw 且 guardedRun 失败路径的 mergeSaveState 也调 loadState，坏文件会让周报重试链永远失败。
- **P2 · 文档同步**：.env.example 头部去 NAS 命名；ZKLink 段补 6 个现役键（WEEK1_START/ATT_USER_IDS/ATT_WHITELIST_FILE/WEBHOOK_URL/PASS_HOURS/ARCHIVE_LINK_BASE）+ ZKLINK_WEEK 无效键勘误 + 「feishu 档需配齐账密」过时注释修正（那是 http 直拉档）；README 隐私约定「两个文件」→4 个（push.js 实为 members/whitelist/attendance-whitelist/policy-override）；值日助手 HELP_TEXT 打卡时点同步 v46 行为（中午提醒起即可打卡，原写 18:30 询问后）。
- 审查遗留待确认（未修）：usage 上报缺口（值日打卡/请假/快递登记不进功能使用分布——主修点在 hub 值日分支还是 duty handleCommand 出口待裁定）；归档链接恒拼 /wiki/ 前缀（纯 docx token 形态会 404，现网恒为 wiki 节点）；收口无补触（进程死亡跨 04:00 窗口靠对账兜底最长延迟 1-2 天）；push.js restart PATH 仅便携版 node（现网一致，按机检查以实测为准）。

## v67 · 2026-11-03 · 随本提交落地 · feat

**总负责私信提醒附加强调行（曼波 2026-11-03 定：大垃圾桶清理+套袋最易漏，私信专项点名）**

- **新机制** `POSITION_EXTRA_LINES` + `positionDutyLines()`（inquiryService）：岗位级附加强调行映射，当前仅总负责 →「⚠️ 特别强调：要清理大垃圾桶，并套上大垃圾袋！」；五类私信触点（D-7/D-3 提前预告、D-1 20:00 次日提醒、12:05 中午提醒、18:30 当日询问、23:00 临门提醒）的职责行下统一追加，工位区/装配区文案不变。
- **口径边界**：「值日助手」查询回执（`positionDutyText`）与收口未做完回执不带强调行——前者是被动查询说明、后者是事后告知，都不是值日提醒；临门提醒原本不带职责行，仅在首行下插入强调行。
- **测试**：新增 7 条断言覆盖五触点正例（总负责预览/实发文本含强调行）+ 询问/中午两处负例（工位区/装配区不含）：flow 套件 +6（D-1 与中午用自建夹具班次 dryRun 断言后即删防污染后续用例；D+5 预告非 dryRun 的 sent 元素无 preview，断言取 memory.dmCalls 实发文本）、midnight-accept +1（临门正例）；`npm test` 20 套全绿。
- **文档**：README 定时任务表后新增「私信提醒文案口径」段（五触点带强调行/查询与收口回执不带）。
## v68 · 2026-11-05 · 随本提交落地 · fix

**全量审查 P1 收口批（曼波令 qianli 全项目群全量审查，duty 域报告两条 P1）**

- **P1 token 获取无超时（src/feishu/client.js）**：getTenantAccessToken 的 fetch 是全仓唯一无 signal 的出站请求——requestAPI 的 15s 超时在 token 拿到之后才起算，token 端点挂起会阻塞整条事件管道与全部定时任务（ticket-bot v94 对账卡死 48.8h 事故同款病灶；出站超时横切审计确认本仓此为全群唯一真缺口）。修复：补 AbortSignal.timeout(15000)。
- **P2 顺手（同文件）**：token 响应 res.json() 无 .catch——代理返 HTML 抛 Unexpected token 晦涩错误；对齐 requestAPI 写法，解析失败抛带 HTTP status 的可读错误。
- **P1 状态竞态的诚实裁定**：审查建议全局 mutex，实测 mutate 本体纯同步（load→fn→save 无 await），单次调用在事件循环内天然原子，29 个调用点全为同步回调——加锁是无效仪式；真正的雷是「未来有人往回调里塞 await」。处置：mutate 显式拒绝异步回调（抛可读错误指路整链锁范式）+ 注释立规，新增 scripts/stub-test-state-store.js 3 断言（同步读改写落盘/异步回调被拒/被拒不落盘）。
- **P2 push.js tearingDown 守卫**：conn.end() 收尾后服务端 RST 回包把成功部署误报为失败退出码 1（收尾 ECONNRESET 误报由人的经验固化为代码守卫）。
- **测试**：11 套桩全绿（flow/express 35/schedule/policy/midnight 12/zklink 33/board/roster/generate-place 4/roster-fill 16/quiet-flush 9 + state-store 3）。
## v69 · 2026-11-05 · 随本提交落地 · chore

**全量审查 P2/P3 卫生批（同批全量审查 duty 域余项；dev-worker-b 完成开发，主线验收）**

- **P2 zklink 死代码**：fetchFlows（user_flows 旧流水口径，v57 起无生产调用方）摘出 module.exports 并删除；文件头 1-17 行注释从 user_flows/query 改写为 user_tasks 平台配对（fetchTaskSessions）现状——消除「核心接口」误导文档（zklink 桩测同步改引）。
- **P2 cron 状态口径**：getCronStatus 的 running 判定从 `tasks.length >= 6` 数量粗判改为关键任务名齐备校验（新增 scripts/stub-test-cron-status.js 14 断言）——运维台能区分「进程在但某任务没起来」与「全挂」。
- **P3 photoOnly 死数据**：closeToday 返回结构中从未被消费的 photoOnly 数组删除（sendCloseNotifications 只认 missNotices/adminText）。
- **P3 express 日志净化**：registerText 日志改用 stripAtTags 净化后的取件码（与写入字段同源）。
- **测试**：13 套全绿（12 原套 + cron-status 14 断言）。
## v70 · 2026-11-09 · 随本提交落地 · feat

**打卡时长统计与明细查看（千里运维台集成，「打开即自动统计」，曼波点名）**

- **取数口径收拢**：runWeekly 开头「取窗口→按数据源拉记录→名单合并→聚合」整块抽成 collectWeekly({offset, range})（service.js）——播报链与统计共用唯一取数口径，算法不得分叉（伴随核查逐字比对 HEAD 确认行为保持）；webhook 门控留在 runWeekly，统计视图不依赖播报配置。
- **本周至今窗口**：report.js 新增 currentWeekWindow(nowMs)——本周一 00:00（上海）→ now 进行中不封口（key=current-<周一日期>，不参与播报水位）；伴随核查跨周一/三/日边界验证 start 恒为本周一。
- **统计载荷**：service.js 新增 buildStatsPayload({offset, range})——totals + 逐人 days[] 逐日合计 + sessionDetails[] 逐班段（时刻服务端 fmtClock 预格式化，防浏览器时区坑）；range=current 时「今天已打上班卡未收下班卡」的单边段标 ongoing，user/day/totals 三级缺卡扣减（进行中不误报缺卡）；pairs 档（import/http）sessionDetails 恒空、totals.mode 统一补齐。index.js 新增 GET /api/attendance/stats（只读无 token，同 preview 档）。
- **运维台集成（qianli/dashboard）**：server.js 代理路由（SSH→:3006 curl，55s/60s 长超时，range/offset 白名单化防注入；不设缓存=打开即统计语义）；registry duty 窗口加 attendance-stats 项（quickActions 测试套数 20→22 顺手改准）；index.html 抽屉富 UI——周选择器（本周至今/最近完整统计周/前 1~3 周）+ KPI 条 + 逐人表格按时长排序 + 点行展开逐日合计与班段明细（缺卡红/进行中/跨天徽标），打开自动统计、换周重算、可手动重新统计。
- **测试**：新增 scripts/stub-test-attendance-stats.js 23 断言（current/week 双窗口、ongoing 扣减、名单内零记录兜底、pairs 降级；日期全部相对锚点动态生成——「周一清早窗口刚开几分钟」实测翻车过一次后改固定上上周窗口，防日期敏感）；npm test 22 套全绿（344 ✅）。
- **已知口径**：NoNeedCheck 单边卡在当周视图会标「进行中」（本就非缺卡，扣减经 Math.max(0,…) 钳制无计数副作用）；端到端实测 20s 返回（SSH+飞书现算），上周窗口 69/72 人打卡 372 段 2383h 形状正确。
## v71 · 2026-11-09 · 随本提交落地 · feat

**三档及格线自动勾选（曼波定口径：核心 45 / 正式 35 / 梯队 20 小时/周）**

- **口径落地**：config.js 新增 passRules 三键（ZKLINK_PASS_HOURS_CORE/FORMAL/ECHELON）+ 分档表定位（ZKLINK_GRADE_WIKI_TOKEN/ZKLINK_GRADE_TABLE_ID）；旧单一线键 ZKLINK_PASS_HOURS 废止（从未启用）。档位真源=27赛季花名册 bitable「三级认定」列（核心 20/正式 9/梯队 39/顾问 6）。
- **passRule.js 新模块**：loadGradeMap（open_id 匹配优先免疫重名、姓名兜底，5 分钟缓存）+ judgePass（花名册外/无档位/该档无线 → null 不判定留空）+ passEnabled 门控；判定失败降级=本轮不写列、不炸播报主链。
- **归档链接线**：archiveToBitable 拉花名册逐人判定写「是否及格」，幂等 patch（值变才写）——人工误勾自动纠错；feishuDoc↔passRule 循环依赖用延迟 require 解开（替换式导出会拿空引用，文件头注释立规）。
- **历史补勾**：scripts/backfill-pass-column.js（dryRun 缺省 --confirm 实写，幂等可重跑）逐周走播报同口径取数→archiveToDoc 分派写表，不发 webhook 不动水位；week1~week9 全量补齐，附带历史周时长刷新为平台当前真值。
- **测试**：stub-test-pass-rule.js 23 断言（三档取线/门控/花名册解析含分页 trim 缓存/judgePass 九分支）；stub-test-zklink-bitable 17 断言适配三档契约+新增「误勾自动纠错」回归；npm test 23 套 542 项全绿。
- **实证**：补勾后全表 9 周收敛（week9 55 达标/14 未达标/3 花名册外留空）；韦可屹九周线 0×5→32h→11h→42h(差2.6h)→63h33m 首次达标 true；撤销「韦可屹冤案」误判——他核心档 42h23m<45h 人工勾 false 本就正确，错在主线发言按正式线估算。

## v72 · 2026-11-13 · 024847d · docs

**文档巡检同步批（2026-11-12 全仓文档一致性巡检，纯 docs 无行为改动）**

- README 测试节补 4 个已上线但未列入的测试脚本：quiet-flush（2026-10-10 静默冲刷竞态回归）/ attendance-stats（v70 打卡时长统计载荷）/ pass-rule（v71 三档及格线）/ midnight-accept（2026-10-22 收口跨零点）——顶层 AGENTS「行为改动必须过桩测试（各仓 README『测试』节有清单）」以该节为引用点，长期滞后会让闸门清单失真；
- README express 桩断言数 29→38（`node scripts/stub-test-express.js` 实跑为准；at 标签净化/备注确认人等后加断言未同步）；roster-fill 16 断言实跑核对无误未动；
- `.env.example` 补 `ZKLINK_STATE_FILE` 注释键（README:188 与 src/zklink/config.js:93 均实读，唯独模板缺）；
- 头部指针补正：v70/v71 push 时漏更「当前最新」行（指针停 v69），本批随 v72 一并补齐链。
## v97 · 2026-11-16 · 随本提交落地 · feat

**请假代班指定闭环（曼波令：私信请假确认时指定代班人，回执后自动改班）**

- **交互流**：我要请假 → 确认请假 [姓名]（前缀词形，switch 精确匹配吃不下带参）→ 私信代班人（10 分钟回执窗）→ 确认代班=一次性完成换人写表+补偿登记+双方回执+动态广场记「值日代班」；拒绝代班/超时=通知请假人可再指定一轮（subRound 限两轮，用尽提示转补偿）。
- **数据模型（曼波两口径 2026-11-16 定）**：代班成功=班记录人员+姓名字段改为代班人（status 不动=正常值日，看板/询问/临门/收口单一事实源自动认人）；请假人补偿照记（班被代=当日空缺被解决，但请假义务不豁免）。冲突检查=代班人当天还有班时回执提示风险但放行。
- **实现**：新增 src/services/substituteService.js（requestSubstitute/confirmSubstitute/rejectSubstitute/sweepSubstituteTimeouts/cancelByLeaveOpenId）；dutyTableService.updateAssignee（换人写表）；stateStore 增 pendingSubstitutes（代班人侧会话）+pendingLeaves.substitute/subRound（请假人侧）；cron 每分钟 duty_substitute_sweep（无请求轻扫+超时通知，过静默闸门）；写表互斥挂 withScheduleLock（与排班生成/补偿安置同链）。
- **指令契约**：p2pCommandPrefixes 增「确认请假 」前缀（带参整句 hub 放行）；p2pCommands 增确认代班/拒绝代班（裸词+斜杠）；HELP_TEXT 更新。stub-test-policy 37→41 项、cron-status 16→17 任务守卫同步。
- **测试**：stub-test-substitute.js 23 断言（双会话/私信/换人字段/补偿照记/轮次流转/超时清扫 TTL 刷新/取消联动）。调试坑：桩 mock 用默认字段名「日期/岗位」而真表 env 映射为「值日时间/负责区域」——dotenv 在测试进程同样生效，mock 数据必须按 env 真名构造。24 套 565 断言全绿。
- **生产验证**：/api/bot/cron-status registeredTasks 含 duty_substitute_sweep（taskCount=17）。
## v98 · 2026-11-17 · 随本提交落地 · feat

**代班强制口径（曼波令：请假必须有人代班才通过；带姓名也算请假照记补偿加罚）**

- **口径变更**（v97「带姓名=可选代班、裸确认=空缺走补偿」并行路废止）：①裸「确认请假」不再生效，提示补姓名（代班强制）；②「确认请假 姓名」→ 私信代班人拿回执 →「确认代班」后请假才成立（换人写表+请假人**照记补偿义务含连续两次加罚**）；③拒/超时可再指定一轮（subRound≤2）；④两轮失败=**请假不成立**——班保持原状、不置请假状态、零补偿义务，告知联系管理员调整排班。
- **实现**：inquiryService.confirmLeave 简化为「裸确认引导 / 带姓名转发 substituteService」（旧空缺补偿旁路删除，withLeaveLock 私信链保留给其他调用）；substituteService 文案全链路对齐新口径（request/confirm/reject/sweep 四函数回执）。
- **测试**：substitute 23→25 断言（+裸确认引导+会话保留）；flow 套件请假段改完整代班流（裸确认引导→指定队员C→C 确认→换人断言+补偿照记），「已请假记录」类断言改「换人事实」断言（v98 后私信请假不再产生已请假记录）；对账断言放宽为「义务被安置或顺延不静默留队」（v98 后无请假空缺位，canPlace 模拟恒 false 而真实安置走远期顺延）。24 套 570 断言全绿。
- **顺手**：清理生产 state 三条 9~10 月僵尸 pendingLeaves（旧版无清理机制遗留，TTL 惰性判定本已失效，纯卫生）。
- **生产验证**：裸确认实测回引导文案。
## v99 · 2026-11-18 · 随本提交落地 · feat

**照片强制验收（曼波令：不拍照不算通过+水印推荐）**

- **收口判定**：closeToday 增分支——「已做完但零照片」也置「未做完」（补偿义务照 MISS 口径登记）；photos 标记区分两种收口私信（打卡无照片=专属文案「不拍照不算通过」/纯未打卡=「缺一不可」文案）。
- **触点文案**：handleYes（无照片回执明示「收口前不补照片将按未做完处理+水印推荐」）/临门提醒/次日预告/中午提醒/当日询问/值日助手 HELP_TEXT——全链路统一「照片必须+水印模式推荐」。
- **测试**：flow 收口场景适配 v99（队员A 打卡无照片也 MISS → 3 人收口；加罚段重置 A 的 streak 隔离场景）。24 套 570 断言全绿。
- **部署注**：push 时部署目标（小电脑）SSH 不在线（ping 不通，疑似重启/断电），源码已本地提交（e0b647c），目标机恢复后重新 npm run push。
## v101 · 2026-11-19 · 53ceca3 · fix

**指令处理留痕 + 姜辰磊零回执排查（v99/v100 同批部署完成）**

- **p2p 指令留痕**（index.js）：打卡/请假等 p2p 业务指令处理完成记一行 `[指令] p2p <词形> openId=… reply=有/无`——此前成功路径零日志，队员反馈「没回执」时无法判定请求是否到达（姜辰磊 11-18 三连打卡排查实锤此痛点）。
- **姜辰磊案取证**（IM 消息接口逐条时间戳）：11-18 17:40/18:35 三张照片+18:35 打卡全部无回执，值日表状态空凭证 0；同窗口 duty-bot 无业务日志无 error——疑似 hub 15s 超时兜底（吕佳钰 11-17 曾收到「值日服务响应较慢」文案实证超时路径存在）掩盖了 duty-bot 侧处理失败。留痕上线后同类问题可直接定位。生产模拟打卡实测：回执正常（v99 照片强制文案生效）。
- 部署注：昨天起小电脑两度离线（曼波切网），本批含 v99/v100/v101 三版一次 push；为验证通道向姜辰磊发了 3 条调试私信（无害说明）。
## v102 · 2026-11-19 · d8c0795 · feat

**打卡窗双窗口修正 + 照片回执强化（2026-11-22 git 体检批补条目——原提交漏记 DEVLOG，自提交说明重建）**

- ①打卡窗改「18:00 正常窗 ∪ 00:00-04:00 跨零点补收窗」（10-22 口径回归，白天 04-18 拒绝）；②shanghaiHourNow 走 utils/dates.shanghaiParts 统一时钟源（桩可冻结+防双源漂移）；③PUNCH_OPEN falsy-zero 修复（Number('0')||18 把合法 0 吞掉）；④照片回执补口径（已完成=凭证齐可补拍/未打卡=18:00 后打卡监听不断）。

## v103 · 2026-11-19 · b9e7e73 · fix

**审查修复批（2026-11-22 git 体检批补条目——原提交漏记 DEVLOG，自提交说明重建）**

- ①留痕覆盖 image 载荷（照片链路到达/回执留痕，姜辰磊案盲区闭合）；②PUNCH_LATE_NIGHT_END_HOUR falsy-zero 同款防御；③openId 留痕全长；④.env.example 补打卡窗两键文档。审查流程：TRAE-code-review 全 diff 扫描+双验证降级自审（5 项发现剔除 1 误报）；24 套 570 断言全绿。

## v104 · 2026-11-25 · 随本提交落地 · fix

**动态广场审查修复批（曼波令「都修理」）——plaza 配置 fail-closed 对齐 + 建表脚本幽灵 page_token 容错**

- src/config.js plaza 块 appToken/tableId 字面量兜底清除（纯 env `|| ''`）——fail-closed 对齐 ticket v98/bambu v121 同族标准：PLAZA_ENABLED=1 且未配键时静默停写，杜绝写向回收站的旧广场表
- scripts/create-plaza-tables.js listTables() 单发不翻页——飞书 tables list「幽灵 page_token」实测（全量返回后仍发非空 page_token，追翻第二页必 1254001 WrongRequestBody；fields 翻页 code=0 但 next 永真），运维台「动态广场建表」按钮恢复可用
- 事件类型 options 补齐至钩子事件全集 27 类——cross-check 漏网扫描揪出 bambu dispatcher 系 14 类未入选项（机端直打/收尾/闸放行、持闸机直打警告、挂态自愈、存储熔断/恢复、人工终止、视觉取件确认、取件放行、取件闸自动放行、过时闸清理、板上件待取、打印机服务半死），连同「值日代班」「打印机服务异常」全量补齐，杜绝恢复广场后缺选项写表失败
- 实跑验证通过：动态广场正确触发回收站容错（⛔ missing-in-trash 大声告警+不阻断），scripts/plaza-tables.json 随本批刷新
- 新桩 stub-test-plaza-config 7 断言接链（config 纯 env×4 + 脚本选项×2 + 无翻页回归锚×1），npm test 24→25 套全绿

## v105 · 2026-11-28 · 随本提交落地 · feat

**排班自动续供 cron（C 项，曼波点头）——根治生成靠人肉按钮的断供风险**

- 背景：11-26~28 值日播报空窗事故（evt_026）根因之一=排班生成是纯手动管理动作，上一次生成只供到 11-28，无人续供即断供
- src/services/scheduleService.js 新增导出 ensureAhead({dryRun})：最后已排日期距今 ≤ config.generate.reserveDays（默认 7，无排班=-1 立即触发）→ 自动 generate 续一个月；幂等，供给充足时纯读表 no-op
- src/config.js：schedule.reserveCheck（DUTY_RESERVE_CHECK_SCHEDULE 默认 0 10 4 * * *，每日 04:10）+ generate.reserveDays（DUTY_RESERVE_DAYS，falsy-zero 防御显式 Number.isFinite，0 为合法值）
- src/cron/index.js：注册 duty_reserve_check——生成纯写表无通知，04:10 落静默窗由 gateTask 延至 09:00 冲刷执行（可重扫语义，冲刷以最新余量重查，仍早于 12:00 看板播报）
- src/index.js：POST /api/bot/test-reserve-check（默认 dryRun 预览，confirm 实跑）
- 新桩 stub-test-reserve 13 断言接链（require.cache 注入 dutyTableService 桩：余量充足 no-op/耗尽触发/无排班立即触发/DUTY_RESERVE_DAYS=0 falsy-zero 不回退/cron+端点接线锚），npm test 25→26 套全绿
- README 测试节/.env.example 两键同步；生产验证：真实表余量 30 天 → ensureAhead 正确不触发

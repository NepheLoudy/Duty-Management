# duty-bot · 值日提醒机器人

实验室/战队值日排班与提醒机器人：一张多维表格 + 队员私信闭环。排班轮转、缺勤补偿、
私信提醒与收口、照片凭证写表、值日助手（私信说明/群看板 + 每日看板自动播报）、
对外值日数据接口。

完整规划见工作区 `duty-bot-plan.md`（含隐私信息，仅本地留存，不入 git）。

## 架构位置（铁律合规）

- 独立项目（仓库根目录，与 approval-bot 平级），**纯定时任务 + 被动指令服务**，无自己的长连接；
- 队员私信与群指令：gateway（唯一长连接）→ hub（project-management-robot）→ 本服务
  `POST /api/chat/command`；**不在网关为本项目加消息直连路由**；
- **名册自动读飞书通讯录**：启动/生成排班前/`POST /api/duty/roster/refresh` 时全员同步
  （open_id 直取组织架构，无需逐人绑定；「绑定 姓名」降级为人工纠错兜底，admin 标记按姓名保留）；
  白名单（`config/whitelist.json`）仍为排除名单；定制窗口：`GET /api/duty/roster`、
  `GET|POST /api/duty/whitelist`（规则见顶层 AGENTS「机器人后端定制窗口」）；
  **白名单/名册的权威在部署目标侧文件**（运维台直写，现=小电脑），本地 `config/*.json` 只是种子——
  push.js 上传前会自动备份部署目标现网版本，本地条目数少于现网时跳过上传（`PUSH_FORCE_PRIVATE=1` 强制覆盖），见顶层 AGENTS「运行时数据保护」；
- **值日域管辖策略（权限管辖范畴/生效范畴）以本项目为单一事实来源**：`.env` 的
  `DUTY_GROUP_CHAT_IDS` 配置管辖群，经 `GET /api/duty/policy` 下发给 hub——看板触发词、
  基础指令关闭、未命中引导语、p2p 指令清单都随策略下发（关键词回答已全群统一，
  不再属于值日策略生效范畴，2026-09-13）；
  hub 群内闸门照此执行，本服务失联时 hub 以其本仓 env 短暂兜底；
- 定时私信提醒/收口为主动发送（Open API，应用身份），不受对话铁律限制；
- 群看板卡片走**群自定义机器人 webhook**（`DUTY_BOARD_WEBHOOK_URL`，非对话型 im API；
  未配置时回退应用身份直发）；**每日 12:00 自动播报同一张值日看板卡（今日 + 昨日战报）**
  （`DUTY_BOARD_BROADCAST_SCHEDULE`，过静默闸门；未配置 webhook 或推送失败时同样回退
  应用身份直发管辖群，无排班记录自动跳过）；
- **M4「昨日值日播报」已于 2026-09-12 落地**：以 duty-bot 自身看板卡扩展实现（昨日战报段），
  原规划「pm-robot 经 webhook 渲染发送」的方案作废，`GET /api/duty/brief` 保留为通用数据接口。

## 数据模型（多维表格 = 单一事实来源）

每日一组 3 条记录（每人一条），按「日期」分组：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| 姓名 | 文本（主键） | 全员照常排班；未绑定成员靠姓名识别 |
| 人员 | 人员 | 已绑定成员写入（可直接取 open_id 私信） |
| 日期 | 日期 | 分组依据 |
| 岗位 | 单选 | 总负责 / 工位区 / 装配区 |
| 凭证-负责 / 凭证-工位 / 凭证-装配 | 附件 ×3 | 照片按本人岗位入列，每人只填自己那列 |
| 完成状态 | 单选 | 已做完 / 已请假 / 未做完（空=待定） |
| 当日总状态 | 单选 | 今日完成值日（三条记录同步写） |

当日总状态判定：三个附件栏各有 ≥1 个附件 **且** 当日**全部记录**完成状态均为已做完
（基准 3 人日即 3 条；缺勤插入日为 4 条、含已请假记录的日子也按全量口径判，比"仅 3 条"更严）。

> 生产表（2026-09-11 接线）：`机器人项目看板` 库 ·「值日看板」表，列名经 `.env` 的 `DUTY_FIELD_*`
> 映射——姓名 / 人员(人员) / 值日时间(日期) / 负责区域(岗位) / 附件1·附件2·附件3(凭证×3) /
> 完成状态 / 该组总状态(当日总状态；文本列或单选皆可，`npm run table:check` 两者均收)。

> 轮转配额为**三岗均等**：每人每轮 总负责/工位区/装配区 各 1 次（3 班次/轮，一轮恰好 N 天），
> 与「每天三岗位各一人」数学自洽；每天严格一岗一人，同岗两人仅出现在缺勤插入日。
> （2026-09-11 确认：不再要求总负责×2。）

## 排班规则

- **生成**：管理员（名册 `admin:true`）私信「生成排班表」→ 从表格最后一个已排日期的次日
  （空表则明天起）按日历生成 1 个月；轮转跨批次连续（配额从表格既有记录反推，不存双份状态）；
  生成后回执条数、起止日期与每人配额核对表；
- **约束**：同日人员互不相同、三岗位各一人；岗位配额精确（每人每轮三岗各 1）；两次值日间隔
  至少 2 个整天（即两次值日相隔 ≥3 天，实现口径 `diff > 2`；软约束，人少放宽）；岗位分配顺序按日期轮换+种子随机（同参数可复现）；
- **缺勤补偿**（可突破轮次上限）：已请假/未做完 → 下周（自然周）插入 +1 次：
  下周已生成就地插入；未生成则排队、生成时优先安置；
  已生成但**周插入容量已满**（`DUTY_WEEKLY_INSERTION_ALLOWANCE`，默认每周 2 条非请假位插入，
  2026-09-25 检修新增——防欠账集中安置把一周插成天天 4 人，09-19~09-24 雪球即此因）则自动顺延下一周
  （deferCount 计数、对账报告可见）；**容量计数以义务账目为准跨运行持久**（2026-10-07 v47 修复——
  此前每次生成/对账运行各自从 0 起算，每晚对账各插 2 条、一周可累积 14 条非回填插入，
  10 月上旬天天 4-5 人即此因；现在初值取账目各周已安置的非回填义务数）；
  **连续两次「已请假」或「未做完」（含混合）**额外多插 1 次（该缺勤周期共 3 次；
  2026-10-07 v47 口径：请假恢复计入连续计数——连续两次请假说明时间安排持续冲突，
  下轮多插一次既补总量也作提示；废除 09-24 的「主动请假不计入」豁免）。
- **安置优先级（2026-09-25 检修）**：补偿/加罚安置先找目标周内的**请假空缺位**
  （某日某岗仅有已请假记录=实际空缺，同岗回填一条新记录，实际干活人数不变、不产生超员）；
  无请假位才落到当周人数最少的日子（产生一个 4 记录日，受周容量约束）；
- **请假当日空缺（2026-09-25 口径，替代旧「抽人补位」）**：请假后当日该岗空缺、由同日另两位
  队员兼顾——补位抽调的人无准备无意愿烂尾率高（09-24 补位班全员未做完即此因），且抽调是加插
  会推高当日人数。请假人仍进下周补偿（总量守恒）；
- **请假两步确认**（2026-09-24）：「我要请假」只登记意向并点名班次日期，回复「确认请假」才生效
  （10 分钟内有效，误触回「取消请假」）——旧版直取最近班次立即置请假，误触一次就少一个班且牵动补偿，无法撤回；
- **排班重排**（2026-09-25 检修，`POST /api/bot/rebalance`）：清理「今天之后未完成」的班次并
  从明天起重新生成（每天严格 3 人）；历史与已定状态（已请假/未做完）记录保留留痕，被删班次对应
  的补偿义务重置为未安置、随新排班按新优先级重新安置。执行前自动全量备份到数据目录 `backup/`，
  默认 dryRun 预览、`{"confirm":true}` 才执行。用于消化存量超员（09-19~09-24 雪球产物）。

## 定时任务（Asia/Shanghai，全部可配，过晚间静默闸门）

| 时刻 | 任务 | 说明 |
| --- | --- | --- |
| D-7 / D-3 ×每天 3 槽位 | 值日预告 | 私信提前 7 天与 3 天的当日值日队员（岗位+职责+请假引导，D-3 附临期尽早请假提示；2026-09-24 新增 D-7 单槽位、2026-10-07 v45 起扩为 D-7/D-3 双锚点×每天 3 槽位——补偿/插入班次提前点名留足请假余量；**2026-10-08 v48f 当日去重：每人每天每域只发一条**，10:05/15:05/20:05 后两个槽位退化为失败兜底（只补首枪发送失败者/期间新入排班者），原「一天 3 次保触达」重复点名口径废除；`DUTY_AHEAD_REMIND_DAYS` / `DUTY_AHEAD_REMIND_SCHEDULES`） |
| D-1 20:00 | 次日提醒 | 私信明日值日队员（岗位+职责+请假引导） |
| D 日 12:05 | 当日中午提醒 | 私信当日值日队员点名+职责，并**提前开启监听会话**（下午完工即可打卡/传照片，不必等 18:30；18:30 询问照常重发，已置状态自动跳过；2026-10-07 v46 新增——当天 18:30 前无任何私信触达是遗漏触点，12:00 看板播报是群卡非私信；`DUTY_NOON_REMIND_SCHEDULE`） |
| D 日 18:30 | 当日询问 | 私信询问，开启监听窗口（打卡/否/照片）；成员有未过期 DDL 逾期确认时额外附冲突提示（查 hub /api/ddl/pending，失联降级不加） |
| D 日 23:00 | 临门提醒 | 私信当日仍未完结队员，文案告知验收延长至次日凌晨 4:00（今晚做不完可凌晨补打卡；已传照片者提示只需打卡）；2026-09-16 新增。保留 23:00 深夜触达——03:00 落静默窗会被积压到 09:00，失去临门意义 |
| D+1 日 04:00 | 收口（验收） | 未「打卡」置未做完（只传照片没打卡同样置未做完并回执提示）；算当日总状态；生成补偿义务。**写表动作不延迟**，仅回执通知过闸门（09:00 补发）；2026-10-22 曼波改 24:00→次日 04:00（夜班同学午夜完不成，验收窗跨零点 00:00–04:00 打卡仍算当天），跨日归属由程序自动判定（<10 点=前一日） |
| 每日 04:30 | 对账 | 收口之后跑（否则会在验收前把当天空状态误置未做完）；重算昨日总状态（兼容手工改表）、核对补偿插入义务（未安置补插/满周顺延下周）、回执管理员；落静默窗内积压 09:00 冲刷重跑（可重扫语义） |
| 每小时整点 | 快递未取播报 | 「快递」表当前未取清单（取件码+编号）发快递群（`EXPRESS_BROADCAST_SCHEDULE`，2026-09-17 快递助手）；无未取跳过不发 |
| 周一 09:30 | 打卡时长周报 | 飞书考勤上周打卡时长统计（平台上下班配对，工作日 06:00 切天，跨天班次计入起始日；单边卡标缺卡）→ 值日群 webhook 周报卡 + 飞书云文档留档（v48 归并，`ZKLINK_BROADCAST_CRON`，见下方专节） |
| 每小时 5 分 | 打卡周报补发对表 | 已过本周发送时刻且水位落后才动作（gateTask 积压只管「静默窗口内错过」，进程死了的漏播由这里兜住；首启无水位不补发） |
| 每日 12:00 | 看板自动播报 | 值日看板卡片（**今日三岗 + 昨日战报，一个面板同时播昨天今天**）经群自定义机器人 webhook 推到值日播报群；未配置 webhook 或推送失败时回退应用身份直发管辖群（两者都不可用才跳过）；无排班记录跳过 |
| 每日 04:10 | 排班自动续供检查 | 「最后已排日期」距今 ≤7 天（`DUTY_RESERVE_DAYS`）自动 generate 续供一个月（v105 事故批，根治生成断供）；生成不发消息，落静默窗延至 09:00 冲刷执行（可重扫）；供给充足时纯读表 no-op（`DUTY_RESERVE_CHECK_SCHEDULE`） |

私信提醒文案口径（2026-11-03 起）：**总负责岗**的五类私信触点（预告/次日/中午/询问/临门）在职责行下
额外附加强调行「⚠️ 特别强调：要清理大垃圾桶，并套上大垃圾袋！」（大垃圾桶清理最易漏，专项点名）；
工位区/装配区文案不变，「值日助手」查询回执不带强调行，收口未做完回执不带。

晚间静默窗口（默认 02:00–09:00）内：提醒/询问/对账登记积压、09:00 整点以最新数据重跑；
收口回执为一次性通知，落盘按序补发；对话回复与 `/api/bot/test-*` 手动触发不受限。
**执行失败自动重试**（2026-10-07 v47，10-05 断网静默丢整轮提醒的事故复盘）：非静默时段任务
直跑失败（典型：连不上飞书 API 的 fetch failed）不再静默丢弃——登记积压按递增间隔重试
（`QUIET_RETRY_BASE_MS` 起、指数退避至 15 分钟封顶、共 `QUIET_RETRY_MAX_ATTEMPTS` 次），
重试若落进静默窗口推迟到窗口结束；重试耗尽转**失败补报账目**，网络恢复后的首个成功时机
由 cron 注入的补报器私信管理员（补报成功才清账）；`/api/bot/cron-status` 的 quietHours
段暴露 `pendingFailureReports` 与最近失败摘要；`running` 判定=核心任务名齐备
（2026-11-05 改口径：7 个固定名任务 + 提前预告按配置域展开的真实名；zklink 周报/
watchdog 与 rosterFill 插件按配置启停不参与判定，`taskCount` 为原始任务数、
`registeredTasks` 列在册任务名——旧 `tasks.length >= 6` 阈值判据会被可选任务数带偏）。

## 值日助手（指令，hub 转发）

- 私信（精确匹配）：`值日助手`（用法说明）、`查询我的下一次值日`、
  `我要请假` → `确认请假`（**两步确认**，2026-09-24；`取消请假` 撤销，意向 10 分钟过期）、
  `绑定 姓名`、`打卡` / `打卡了`（**完成打卡主词**，2026-09-13 起）/ `否`、`生成排班表`（仅管理员）；
  「是」与打卡口语变体（`是的`/`好`/`完成了`/`做完了`/`搞定` 等）兼容保留，
  在**有当日活跃询问会话**时等同「打卡」，无会话静默交还 hub（不发未识别提示，不接管闲聊）；
- 群聊（@机器人）：`值日助手` → 今日值日看板卡片（带不带 `/` 均可，hub 群门双形态
  匹配后转发），每群 1 小时限流，命中静默。
  卡片经群自定义机器人 webhook 发送（`DUTY_BOARD_WEBHOOK_URL`，可选
  `DUTY_BOARD_WEBHOOK_SECRET` 签名），限流/管辖按来源群 chatId 计；未配置时回退应用身份直发。

## 快递助手（2026-09-17 新增，快递申领群专属，仅群 @ 与私聊触发）

- `快递`（带不带 `/` 均可，群 @ 或私聊）：开启 **5 分钟登记窗口**并群发引导——窗口内群里
  直接发「取件码」文字（可跟一张快递照片），逐条登记进「机器人项目看板」base 的**「快递」表**
  （发起人=消息发送者、快递内容=照片、取件码、是否取件=未取由机器人填写；表结构用户手工建，
  `create-plaza-tables.js` 幂等补 登记时间/取件时间/消息ID/备注 四列，备注列供取件确认人留痕 v43）。窗口结束群发登记摘要并现场编号。
- 窗口内非@消息由 **hub 观察转发**（`maybeForwardExpressObserve` → `POST /api/chat/command`
  `type:'express_observe'`）收集——duty-bot 仍不消费消息事件；无窗口时静默忽略，零噪音。
- `查询当前快递`：当前未取清单与编号（查询即刷新编号，按登记顺序 1..N）。
- 取件确认（群 @ 或私聊）：`已取n`（多件必须带编号，按最后一次播报/查询的编号快照对账，
  两次播报之间编号稳定）、`已取`（仅一件时生效）、`全部已取`；确认后回写「是否取件=已取 + 取件时间」，
  下次播报自动重排编号。
- 每小时整点自动播报未取清单（过晚间静默闸门，冲刷以补发时刻最新数据重查；无未取不发）。
- 配置：`EXPRESS_GROUP_CHAT_IDS`（留空回落值日管辖群）/ `EXPRESS_WINDOW_MINUTES`（默认 5）/
  `EXPRESS_BROADCAST_SCHEDULE` / `EXPRESS_TABLE_ID`（默认已内置）/ `EXPRESS_ENABLED`。
- 桩测试：`scripts/stub-test-express.js`（38 项：窗口/登记/配对/去重/编号/取件/播报等）。

## ZKLink 打卡时长周报（2026-10-07 v48 归并，src/zklink/）

实验室 ZKTeco 打卡机上传 **ZKLink 云考勤**（`zklink.zktecoiot.com`，考勤组/规则平台侧已配好），
本模块每周自动统计打卡时长 → 值日群 webhook 播报 → 飞书云文档留档本次全部记录。
（原独立仓 `zklink-attendance-bot` 同日归并废止：复用本仓应用身份做 docx 留档、复用
`DUTY_BOARD_WEBHOOK_URL` 分发、复用 gateTask 触发体系。）

- **时长口径（2026-10-18 曼波定）**：以飞书考勤「打卡结果」的平台上下班配对为准——工作日边界 **06:00**（06:00–次日 05:59），平台按班次把上班/下班卡配成班段，跨天班次计入起始日；同一天多个班段逐段累加（加班段计入）；单边卡标「缺卡」不计时长（平台 NoNeedCheck 的单边卡不算缺卡）；名单内未打卡者 0 时长呈现。`import`/`http` 兜底档仍用原始流水两两配对（旧口径）；
- **周报卡（2026-10-26 v63 起短卡）**：只发「合计 + 留档链接」，不再往群里刷逐人名单
  （长名单影响队员工作），明细以周为单位看留档表；经值日看板同一条
  群 webhook 发送（`ZKLINK_WEBHOOK_URL` 可覆盖，缺省回落 `DUTY_BOARD_WEBHOOK_URL`）；
- **云文档留档**：wiki 节点 `obj_type=docx` 时每周一节（heading2 周标题 → 口径/合计 → 本周汇总逐人 →
  打卡明细逐条）；`obj_type=bitable`（现网「打卡记录」）时按人每周一行，同周按人 upsert——
  缺的人补建、时长/及格变化更新（v64）、其余不动，重跑幂等；
- **三档及格判定**（2026-11-09 v71 曼波定：核心 45 / 正式 35 / 梯队 20 小时/周）：`ZKLINK_PASS_HOURS_CORE/FORMAL/ECHELON`
  三键 + `ZKLINK_GRADE_WIKI_TOKEN`/`ZKLINK_GRADE_TABLE_ID`（档位真源=27赛季花名册「三级认定」列）配齐后，
  归档时自动重算「是否及格」列——open_id 匹配优先（免疫重名）、姓名兜底，花名册外/无档位者留空不判定，
  人工误勾值随重算自动纠正（值变才 patch）；判定失败降级=本轮不写该列、不炸播报；历史补勾走
  `scripts/backfill-pass-column.js`（dryRun 缺省、`--confirm` 实写，幂等可重跑）；
  `ZKLINK_ARCHIVE_DOC_TOKEN` 兼容 wiki 节点 token（自动 get_node 换算，需应用 wiki 只读权限）
  与 docx token；应用身份复用 `APP_ID/APP_SECRET`（需 docx 权限 + 应用被加为文档协作者）；
  未配置时本地兜底、卡片照发；本地 `duty-bot-data/zklink/archive/` 每周落盘 JSON 全量 + CSV；
- **数据源三档**（`ZKLINK_DATA_SOURCE`）：`feishu` **推荐（2026-10-07 定案：数据在飞书考勤，
  曼波在飞书「考勤」应用建的考勤组）**——`POST /attendance/v1/user_tasks/query` 拉**打卡结果**
  （平台上下班配对，工作日 06:00–次日 05:59 切天，跨天班次挂在起始日；`need_overtime_result=true`），
  应用身份复用 `APP_ID/APP_SECRET` 全自动无人值守；名单以**飞书考勤组成员为准**（曼波 2026-10-08 定「考勤组规则」：
  组内没打卡的人 0 时长也要呈现；`ZKLINK_ATT_GROUP_NAME` 填组名 / 仅一个组自动取用；取不到回落通讯录全员），
  但考勤组真实成员在人事假勤域读不到，实际名单 = 用户组（`ZKLINK_USER_GROUP_NAME`）+ 部门补充
  （`ZKLINK_ROSTER_DEPT_IDS`）**∪ 通讯录全员中不在考勤白名单（`config/attendance-whitelist.json`）的人**
  （2026-10-26：用户组只挂 22 人、梯队部门 48 人，电控组等成员会整片漏报；
  考勤白名单独立于值日白名单——后者含正常打卡的现役队员，不能拿来过滤考勤），
  拉数人员=名单经 user_id 展开（`ZKLINK_ATT_USER_IDS` 可显式收窄）；飞书后台需开考勤权限（`attendance:rule:readonly`、
  打卡结果 `attendance:task:readonly`、`contact:user.employee_id:readonly`，报错 99991672 自带一键开通链接）。
  `import` 兜底——ZKLink 网页端（考勤 → 打卡记录）导出 xlsx/csv →
  `POST /api/attendance/import` 上传（容错列匹配，「打卡时间」单列与「日期+时间」分列都认，
  多时间列统计模板明确报错挡下；该档仍用旧流水配对口径）。`http` 仅限独立账密账号——ZKLink 平台是 qiankun
  微前端壳 + OAuth Bearer 指纹；飞书 SSO 登录账号无独立密码，可走 `ZKLINK_ACCESS_TOKEN`
  静态 token 模式（浏览器 F12 抠 token，过期告警提醒再贴）；
- **水位**：`lastSentWeekKey`/`delivery {feishu, archived}` 在打卡 state（`ZKLINK_STATE_FILE`，
  部署目标放 duty-bot-data/zklink/）；播报与留档独立水位，重试只补未完成通道；首次成功前
  无水位不自动补发（防部署即广播）；
- **名单**：打卡 state 内 `members`（导入自动派生合并 + `/api/attendance/members` 手工增删），
  不设独立私有配置文件；
- 桩测试：`stub-test-zklink*.js` 10 套（窗口+parseCron / 时长聚合 / 导入 / 客户端 /
  卡片块 / 留档 wiki 换算与分批 / 飞书考勤数据源（含通讯录树遍历）/ **平台班段 sessions（user_tasks 配对、06:00 切天、缺卡、名单补齐）** /
  多维表格归档（按人每周一行 + 同周 upsert））；
- 已知边界（2026-10-08 审查披露）：①云文档分批追加非原子，多批中途失败后重试会重复
  已写入批次的小节（人肉删即可，未做内容级去重）；②watchdog 只补最近一个周期，宕机跨
  多周时中间周需人工 `test-broadcast` 带 `weekOffset` 逐周补；③`preview` 端点无鉴权
  （仅回环监听+只读约定），响应含全员时长明细。

## 可选插件：梯队评价表考勤时长回填（2026-10-20，可拔插）

- **用途**：把每周平台班段统计的考勤时长（小时，1 位小数）写进目标 bitable 的「考勤时长」
  数字列。目标表按「时段」分组（15 名梯队队员 × 3 组），第一组 = 10.12-10.18（视图 week6；
  表内选项名 Week5 是历史标签），之后每周推进一组。
- **触发**：`ROSTER_FILL_CRON`（默认周一 09:40 上海，打卡周报 09:30 之后）→ 取上一周周一，
  组序号 = `(目标周一 − ROSTER_FILL_FIRST_WEEK_START) / 7` → 只写该组记录的「考勤时长」。
- **匹配**：表内「梯队队员」open_id 优先，姓名兜底；未匹配的行保留原值并打印名单。
- **手动**：`node scripts/roster-fill.js --week-start 2026-10-12`（默认 dry-run，
  `--confirm` 写入；`--no-overwrite` 保留已有值）。
- **配置**：`ROSTER_FILL_ENABLED=1` + `ROSTER_FILL_APP_TOKEN` / `TABLE_ID` /
  `FIELD_MEMBER/DURATION/PERIOD` / `FIRST_WEEK_START`，见 `.env.example`。
- **拔掉**：`ROSTER_FILL_ENABLED=0` 即停 cron；删 `src/plugins/rosterFill/` +
  `src/index.js` 里的一行启动调用即完全移除，核心链路零依赖。
- **边界**：只写时长列，不动请假/效率减免/时长警示/合格公式；组序号超出表内组数时跳过并告警。
- **测试**：`npm run test:roster-fill`（16 断言：组映射/上一周/open_id 优先/未匹配/只写时长列/dry-run/覆盖/越界）。

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查（含静默窗口状态） |
| POST | `/api/chat/command` | hub 指令转发：`{command, openId, chatType, chatId?, messageId?, args?}`；图片 `{type:'image', openId, imageKey\|imageKeys, messageId}`（v31 起多图数组）；返回 `{reply}`，reply 空串=已自行处理（群看板卡片）或未接管（无会话口语变体，hub 落回常规流程） |
| GET | `/api/duty/policy` | 定制窗口：值日域管辖策略全景（管辖群/生效范畴/词形放行清单/p2p 指令清单，hub 短缓存消费的单一事实来源） |
| POST | `/api/duty/policy` | 管辖群在线改写（X-API-Token）：改 `DUTY_GROUP_CHAT_IDS` 无需重启 |
| GET | `/api/duty/roster` | 名册全景（通讯录自动同步 + 绑定 + admin 标记） |
| POST | `/api/duty/roster/refresh` | 手动触发一轮通讯录同步（X-API-Token） |
| GET | `/api/duty/whitelist` | 运维台白名单（值日排除名单）读取 |
| POST | `/api/duty/whitelist` | 白名单增删（X-API-Token，运维台定制中心直写通道） |
| GET | `/api/duty/brief` | 昨日结果+今日名单一次取齐（M4 已由看板卡自身实现；本接口保留为通用数据接口） |
| POST | `/api/bot/test-remind` / `test-week-remind` / `test-noon-remind` / `test-ask` / `test-lastcall` / `test-close` / `test-reconcile` | 手动触发（body `{"dryRun":true}` 只预览不发送/不落表；`test-week-remind`=提前预告，body 可带 `{"daysAhead":3}` 缺省 7，v45 起 D-7/D-3 通用；`test-noon-remind`=当日中午提醒，非 dryRun 会开启当日监听会话） |
| POST | `/api/bot/test-generate` / `test-board` | 手动触发（**默认即预览**，body `{"confirm":true}` 才正式生成/实发） |
| POST | `/api/bot/test-reserve-check` | 排班自动续供检查（v105）：默认 dryRun 预览余量，`{"confirm":true}` 实跑——余量 ≤7 天自动 generate 续一个月，供给充足纯 no-op |
| POST | `/api/bot/rebalance` | 排班重排（2026-09-25）：默认预览删除/义务重置清单，`{"confirm":true}` 执行（先自动全量备份） |
| GET | `/api/bot/cron-status` | 定时任务与静默状态 |
| GET | `/api/attendance/policy` | 打卡周报定制窗口：数据源/考勤组/通道配置/名单/水位全景（只读） |
| POST | `/api/attendance/members` | 打卡播报名单增删 `{action:add/remove, userid, name}`（X-API-Token） |
| POST | `/api/attendance/import` | 打卡明细导入 `{dataBase64, filename?}`（X-API-Token；解析入库+名单自动合并） |
| GET | `/api/attendance/preview?weekOffset=N` | 打卡周报干跑预览（拉数渲染不发送，含云文档块数） |
| GET | `/api/attendance/stats?range=current\|week&weekOffset=N` | 打卡时长统计（2026-11-09 v70，只读；运维台统计视图数据源——`range=current`=本周至今进行中窗口，当周未收卡的单边段计 `ongoing` 不算缺卡；返回 totals+逐人 `days[]` 逐日+`sessionDetails[]` 逐班段，时刻已按上海预格式化） |
| POST | `/api/attendance/test-broadcast` | 打卡周报手动播报+留档 `{dryRun?, weekOffset?}`（X-API-Token） |

## 配置

`.env` 真值不进 git（本地 .env 是部署源头，push 时覆盖部署目标；`DEPLOY_*` 键，现=小电脑 192.168.31.57:22），键位清单见 `.env.example`：
共用应用凭据、表格 token、字段名映射、cron 时刻（D-1 次日提醒、提前预告天数与每日槽位 `DUTY_AHEAD_REMIND_DAYS/SCHEDULES`、
12:05 中午提醒、18:30 询问、23:00 临门、次日 04:00 收口、04:30 对账、看板 12:00 播报、快递整点播报）、生成跨度/间隔、`DUTY_ADMIN_OPEN_IDS`
（可选覆盖）、看板限流、看板 webhook 通道（`DUTY_BOARD_WEBHOOK_URL/SECRET`）、
`DUTY_STATE_FILE`（**生产必须放项目目录之外**，SFTP 部署会清空
`/c/qianli/opt/duty-bot`）、`QUIET_HOURS_*`、部署连接。

### 隐私约定（重要）

- **`config/members.json`（真实名册，含 open_id）、`config/whitelist.json`（值日白名单）与
  `config/attendance-whitelist.json`（考勤白名单：免打卡/不记入打卡周报的人）已在 .gitignore，
  永不进 git**；仓库只保留 `*.example.json` 模板；
- push.js 打包与 git 之外，会显式把 4 个私有配置（members/whitelist/attendance-whitelist/policy-override）SFTP 到部署目标（git 路径部署仓库里没有它们）；
- 代码、文档、注释、测试一律不出现真实姓名/open_id/群凭据（用「管理员/队员A」代称）；
- 运行状态 `.duty-state.json`、积压 `.quiet-backlog.json` 同样不入 git。

## 测试与建表脚本

```bash
npm run test:schedule   # 排班引擎单测（纯函数：轮转/插入/配额/复现性）
npm run test:flow       # 私信闭环干跑（内存表格：询问→是/照片→收口→补偿→请假→对账→指令）
npm run test:policy     # 管辖策略（policy 下发/管辖判定/看板拒绝与放行）
npm run test:roster     # 名册同步与定制窗口（通讯录同步/白名单）
npm run test:board      # 看板 webhook 通道（payload/签名/错误路径/通道选择/限流）
npm run test:express    # 快递助手（窗口/登记/配对/取件/播报/图片窗口守卫）
npm run test:generate-place  # 排班生成补偿义务 placed 即时标记（中断不双倍补偿）
npm run test:zklink-sessions  # 打卡结果平台配对（user_tasks / 06:00 切天 / 缺卡）
npm run test:cron-status      # cron 状态口径（running=核心任务名齐备，可选任务不干扰）
npm run test:roster-fill      # 梯队表考勤时长回填插件（组映射 / 只写时长列 / dry-run）
npm run test:quiet-flush      # 晚间静默冲刷竞态回归（2026-10-10 自 ticket-bot 同批移植）
npm run test:attendance-stats # 打卡时长统计载荷（v70：totals+逐人逐日+逐班段 / ongoing 不算缺卡 / pairs 档降级）
npm run test:pass-rule        # 三档及格线判定（v71：三档取线 / 花名册 open_id+姓名双映射 / judgePass 门控）
npm run test:midnight-accept  # 值日验收跨零点（2026-10-22 收口 24:00→次日 04：凌晨 00:00–04:00 打卡/照片还算值日当天）
npm run test:plaza-config     # plaza 配置纯 env fail-closed + 建表脚本联动（2026-11-25 审查批）
npm run test:reserve          # 排班自动续供阈值判定 + cron/端点接线锚（v105 事故批）
npm run table:check     # 校验 .env 配置的表格字段是否符合约定
npm run table:create    # 自动新建 Bitable+排班表（打印 app_token/table_id 供 .env 回填）
```

## 部署

严格照 `.agents/skills/qianli-deploy/SKILL.md`：

1. 唯一入口 `npm run push "提交说明"`（提交 → 推送 → 部署目标 → pm2 重启）；
2. push.js 与 approval-bot 同构，四处差异：`TAR_NAME=duty-bot-deploy.tar.gz`、
   `REMOTE_DIR=/c/qianli/opt/duty-bot`、`GIT_REMOTE=https://github.com/NepheLoudy/Duty-Management.git`（建仓前
   git push 失败会自动走 SFTP 直传）、`PM2_NAME=duty-bot`（首启后 `pm2 save`）；
3. `.env` 与真实名册/白名单每次 push 显式 SFTP 到部署目标（不进 git）；
4. 上线验证：pm2 online → `/api/health` 200 → `test-generate` dryRun 预览 → `test-remind`/
   `test-ask` dryRun 预览（手动触发不受静默限制）。

## M0 上线清单

1. 表格：`npm run table:create`（或手动按上表建表）→ `.env` 回填 → `npm run table:check` 通过；
2. 名册：按 `config/members.example.json` 补全 `config/members.json`（姓名必填、openId 未绑定留空、
   管理员加 `"admin": true`）；白名单 `config/whitelist.json` 只写人名；
3. 绑定：成员首次私信「值日助手 → 绑定 姓名」（管理员账号可直接预填 openId）；
4. 权限核对：共用应用需 `im:message`（发私信）、`im:image`（读图片）、bitable 读写、
   `drive:file:upload`（图片转存附件）；机器人「可用范围」需含全体队员；
5. pm-robot `.env`：`DUTY_CHAT_ID` / `DUTY_WEBHOOK_URL` / `DUTY_BROADCAST_SCHEDULE`（M4 预留键——播报已由 duty-bot 自身看板卡实现，键保留未接线）。

## 里程碑状态

- ✅ M0 骨架 + 配置 + 建表脚本（表格 token 回填后跑 `table:check` 收口）
- ✅ M1 排班引擎（纯函数 + 单测 18 项全过）
- ✅ M2 私信闭环（stub 全流程 34 项全过；真机验证待表格与名册就绪）
- ✅ duty-bot 侧 `/api/duty/brief` 与值日助手指令层（hub 转发分支为 M3，与 hub 同批上线）
- ✅ M3 hub 转发（chatService 值日分支 + p2p 图片最小转发 + 群看板，v65/v74 上线）
- ✅ M4 昨日值日播报（2026-09-12 落地：duty-bot 自身看板卡扩展「昨日战报」段；原 pm-robot 方案作废）
- ✅ M5 首次 `npm run push` 上线（2026-09-11，仓库 Duty-Management，NAS pm2 duty-bot）+ 顶层 AGENTS.md/DEVLOG 联动归档
- ⬜ M3 全链路真机验收（代码已上线 v65/v74，待表格/名册就绪后走一遍）

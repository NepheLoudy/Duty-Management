const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function parseArrayConfig(value) {
  if (!value) return [];
  return value.split(',').map(v => v.trim()).filter(v => Boolean);
}

// 提前预告天数（逗号分隔，如 7,3）；非法/空回落默认 [7,3]
function parseAheadDays(value, fallback) {
  const days = parseArrayConfig(value).map((s) => Number(s)).filter((n) => Number.isFinite(n) && n >= 1);
  return days.length ? days : fallback;
}

// ============================================================
// duty-bot（值日提醒机器人）
// 与所有 qianli 项目共用同一个飞书应用（APP_ID 相同）。
// 本项目不消费消息事件：队员私信/群指令由 gateway → hub（对话型机器人）
// 转发到 POST /api/chat/command；定时提醒/收口用应用身份经 Open API 主动发送。
// 多维表格（排班表）为单一事实来源，轮转状态每次生成时从表格记录反推。
// ============================================================

const ROOT = path.join(__dirname, '..');

// 三个值日岗位（固定取值，排班算法与表格单选项共用）
const POSITIONS = ['总负责', '工位区', '装配区'];

// 完成状态单选取值（与表格「完成状态」字段的选项一致）
const STATUS = {
  DONE: '已做完',
  LEAVE: '已请假',
  MISS: '未做完',
};

// 当日总状态唯一取值：三个附件栏各有照片且三条记录均为已做完时写入
const DAY_STATUS_DONE = '今日完成值日';

module.exports = {
  port: process.env.PORT || 3006,

  feishu: {
    appId: process.env.APP_ID || '',
    appSecret: process.env.APP_SECRET || '',
  },

  plaza: {
    // 动态广场事件流（机器人项目看板「动态广场」表，供多维表格仪表盘展示）
    // 2026-11-25 审查批 fail-closed 对齐（ticket v98/bambu v121 同族）：纯 env 未配即 ''——
    // PLAZA_ENABLED=1 而未配键时静默停写，杜绝写向回收站的旧广场表
    appToken: process.env.PLAZA_BITABLE_APP_TOKEN || '',
    tableId: process.env.PLAZA_BITABLE_TABLE_ID || '',
  },
  bitable: {
    appToken: process.env.DUTY_BITABLE_APP_TOKEN || '',
    tableId: process.env.BITABLE_DUTY_TABLE_ID || '',
  },

  // 表字段名映射（手动建表字段名不同时只改 .env，不动代码）
  fields: {
    user: process.env.DUTY_FIELD_USER || '人员',
    name: process.env.DUTY_FIELD_NAME || '姓名',
    date: process.env.DUTY_FIELD_DATE || '日期',
    position: process.env.DUTY_FIELD_POSITION || '岗位',
    status: process.env.DUTY_FIELD_STATUS || '完成状态',
    dayStatus: process.env.DUTY_FIELD_DAY_STATUS || '当日总状态',
    receipts: {
      '总负责': process.env.DUTY_FIELD_RECEIPT_LEADER || '凭证-负责',
      '工位区': process.env.DUTY_FIELD_RECEIPT_WORKSTATION || '凭证-工位',
      '装配区': process.env.DUTY_FIELD_RECEIPT_ASSEMBLY || '凭证-装配',
    },
  },

  positions: POSITIONS,
  status: STATUS,
  dayStatusDone: DAY_STATUS_DONE,

  // 本地名册/白名单（真实文件含姓名与 open_id，永不进 git，仓库只保留 *.example.json）
  membersFile: process.env.DUTY_MEMBERS_FILE || path.join(ROOT, 'config', 'members.json'),
  whitelistFile: process.env.DUTY_WHITELIST_FILE || path.join(ROOT, 'config', 'whitelist.json'),

  // 排班生成权限：显式配置优先，否则取名册里 admin:true 的成员
  adminOpenIds: parseArrayConfig(process.env.DUTY_ADMIN_OPEN_IDS),

  schedule: {
    prevRemind: process.env.DUTY_PREV_REMIND_SCHEDULE || '0 0 20 * * *',
    // 提前预告（2026-10-07 新口径，替代原 D-7 单槽位 DUTY_WEEK_REMIND_SCHEDULE）：
    // 每个提前天数（默认 7 与 3）在下列每个时刻各私信点名一次——默认 10:05/15:05/20:05
    // 一天 3 次，统一取 :05 与快递整点播报、D-1 20:00 次日提醒错峰；
    // schedules 为 node-cron 表达式列表（分号分隔），同一 runner 挂全部槽位
    aheadRemind: {
      days: parseAheadDays(process.env.DUTY_AHEAD_REMIND_DAYS, [7, 3]),
      schedules: (process.env.DUTY_AHEAD_REMIND_SCHEDULES || '0 5 10 * * *;0 5 15 * * *;0 5 20 * * *')
        .split(';').map((s) => s.trim()).filter(Boolean),
    },
    ask: process.env.DUTY_ASK_SCHEDULE || '0 30 18 * * *',
    // 当日中午提醒（2026-10-07 v46 新增）：D 日 12:05 私信当日队员点名+职责，
    // 并提前开启监听会话（下午完工即可打卡）；12:05 与 12:00 看板播报错峰
    noonRemind: process.env.DUTY_NOON_REMIND_SCHEDULE || '0 5 12 * * *',
    // 收口前临门提醒（2026-09-16 新增）。保留 23:00 深夜触达——验收虽延至次日 04:00，
    // 但 03:00 落在静默窗（02:00–09:00）会被积压到 09:00 冲刷，彻底失去「临门」意义；
    // 文案改为告知验收延长（凌晨 4:00 前打卡均有效）
    lastCall: process.env.DUTY_LASTCALL_SCHEDULE || '0 0 23 * * *',
    // 值日验收收口（2026-10-22 曼波改：24:00 → 值日次日凌晨 04:00，夜班同学 24:00 前
    // 完不成）。0 点后已跨日：归属日期由 cron deadline runner 显式判定（<10 点=前一日 D 日）。
    // 注意：04:00 在静默窗内——写表动作不延迟立即执行，仅收口回执通知过闸门 09:00 补发
    deadline: process.env.DUTY_DEADLINE_SCHEDULE || '0 0 4 * * *',
    // 对账（随收口改 04:30，2026-10-22）：必须在收口之后跑（否则会在验收前把当天
    // 空状态误置未做完）。04:30 落静默窗内 → gateTask 登记积压、09:00 冲刷重跑（可重扫语义），
    reconcile: process.env.DUTY_RECONCILE_SCHEDULE || '0 30 4 * * *',
    // 每日自动播报今日值日看板（群自定义机器人 webhook 通道，过静默闸门）
    boardBroadcast: process.env.DUTY_BOARD_BROADCAST_SCHEDULE || '0 0 12 * * *',
    // 排班自动续供检查（v105 事故批新增）：每日 04:10 查「最后已排日期」余量，≤7 天自动
    // generate 续一个月。生成不发任何消息；04:10 在静默窗内 → gateTask 延至 09:00 冲刷执行
    reserveCheck: process.env.DUTY_RESERVE_CHECK_SCHEDULE || '0 10 4 * * *',
  },

  generate: {
    // 排班自动续供余量阈值（v105 事故批）：最后已排日期距今 ≤ 此天数 → 自动 generate 续供。
    // falsy-zero 防御（v100 教训）：显式 Number.isFinite 判定，0 为合法阈值不回退默认
    reserveDays: (() => { const raw = process.env.DUTY_RESERVE_DAYS; const v = raw === undefined || raw === '' ? NaN : Number(raw); return Number.isFinite(v) && v >= 0 ? v : 7; })(),
    // 每周补偿/加罚「非请假位插入」的容量上限（2026-09-25 检修新增）：超过的义务自动
    // 顺延下一周，防止欠账集中安置把一周插成天天 4 人（09-19~09-24 雪球即此因）。
    // 填入「请假空缺位」的安置不占此容量（实际干活人数不变）。
    weeklyInsertionAllowance: parseInt(process.env.DUTY_WEEKLY_INSERTION_ALLOWANCE || '2', 10),
    // 每次生成的跨度（日历月数，从最后一个已排日期的次日起）
    months: Math.max(1, parseInt(process.env.DUTY_GENERATE_MONTHS, 10) || 1),
    // 同一人两次值日的最小间隔天数（软约束，候选不足时自动放宽）
    minIntervalDays: parseInt(process.env.DUTY_MIN_INTERVAL_DAYS, 10) || 2,
  },

  board: {
    // 群内「值日助手」看板限流（毫秒，每群一次）
    rateLimitMs: (parseInt(process.env.DUTY_BOARD_RATE_LIMIT_MINUTES, 10) || 60) * 60 * 1000,
    // 今日值日看板发送通道：群自定义机器人 webhook（非对话型 im API）；
    // 留空 = 回退应用身份 im API 直发（旧行为）
    webhookUrl: process.env.DUTY_BOARD_WEBHOOK_URL || '',
    webhookSecret: process.env.DUTY_BOARD_WEBHOOK_SECRET || '',
  },

  // 值日域管辖策略（权限管辖范畴/生效范畴的单一事实来源在本项目）：
  // groupChatIds = 值日专用群（快递申领群等，逗号分隔 chat_id）；
  // 经 GET /api/duty/policy 下发给 hub 消费，hub 群内闸门以此为准。
  // 留空 = 不限制（群看板来者不拒，兼容旧部署）
  jurisdiction: {
    groupChatIds: parseArrayConfig(process.env.DUTY_GROUP_CHAT_IDS),
  },

  // 快递助手（快递申领群专属，2026-09-17）：
  // 窗口登记 → 「机器人项目看板」base 的「快递」表（用户手工建表，脚本只补缺失列）；
  // 每小时整点未取播报（过静默闸门）；群清单留空回落值日管辖群
  express: {
    enabled: process.env.EXPRESS_ENABLED !== '0',
    appToken: process.env.EXPRESS_BITABLE_APP_TOKEN || 'ZlVZbXDkRayUzSsFRiycznmZn5b',
    tableId: process.env.EXPRESS_TABLE_ID || 'tblhQuGY9ZdqDSpc',
    windowMinutes: Math.max(1, parseInt(process.env.EXPRESS_WINDOW_MINUTES, 10) || 5),
    groupChatIds: parseArrayConfig(process.env.EXPRESS_GROUP_CHAT_IDS),
    broadcastSchedule: process.env.EXPRESS_BROADCAST_SCHEDULE || '0 0 * * * *',
    fields: {
      code: process.env.EXPRESS_FIELD_CODE || '取件码',
      image: process.env.EXPRESS_FIELD_IMAGE || '快递内容',
      senderUser: process.env.EXPRESS_FIELD_SENDER || '发起人',
      regTime: process.env.EXPRESS_FIELD_REG_TIME || '登记时间',
      picked: process.env.EXPRESS_FIELD_PICKED || '是否取件',
      pickedAt: process.env.EXPRESS_FIELD_PICKED_AT || '取件时间',
      messageId: process.env.EXPRESS_FIELD_MESSAGE_ID || '消息ID',
      // 取件确认人备注（2026-09-27 新增）：「已取n/全部已取」确认时记录确认人；
      // 表里没建该列时写备注失败会自动降级为只写已取（见 expressService.markPicked）
      remark: process.env.EXPRESS_FIELD_REMARK || '备注',
    },
  },

  // 运行时状态（监听会话/补偿义务/看板限流时间戳/连续缺勤计数/快递窗口与编号）
  // 生产环境必须配到项目目录之外（SFTP 部署会清空 /opt/duty-bot）
  stateFile: process.env.DUTY_STATE_FILE || path.join(ROOT, '.duty-state.json'),
};

const cron = require('node-cron');
const config = require('../config');
const quietHours = require('../utils/quietHours');
const { shanghaiParts, addDays } = require('../utils/dates');
const inquiry = require('../services/inquiryService');
const compensation = require('../services/compensationService');
const substitute = require('../services/substituteService');
const assistant = require('../services/assistantService');
const express = require('../services/expressService');
const roster = require('../services/rosterService');
const schedule = require('../services/scheduleService');
const bot = require('../feishu/bot');
const zklinkService = require('../zklink/service');
const zklinkConfig = require('../zklink/config');

// ============================================================
// 定时任务（node-cron 6 段式 + Asia/Shanghai）：
//   1. 次日提醒   DUTY_PREV_REMIND_SCHEDULE  (0 0 20 * * *,  D-1 20:00 私信明日队员)
//   1.5 提前预告  DUTY_AHEAD_REMIND_SCHEDULES (默认 0 5 10/15/20 * * *,
//                 D-7 与 D-3 每天各 3 个槽位，2026-10-07 起替代原 D-7 单槽位 20:05；
//                 每人每天每域只发一条（v48f 去重），后续槽位只补首枪失败者/新入排班者)
//   2. 当日询问   DUTY_ASK_SCHEDULE          (0 30 18 * * *, D 日 18:30 私信询问，开启监听窗口)
//   2.5 中午提醒  DUTY_NOON_REMIND_SCHEDULE   (0 5 12 * * *,  D 日 12:05 私信点名+职责，
//                 提前开启监听会话（下午即可打卡），v46 新增)
//   3. 收口       DUTY_DEADLINE_SCHEDULE     (0 0 4 * * *,   值日次日凌晨 04:00（2026-10-22 曼波改）：
//                                                 置未做完/算总状态/生成补偿；已跨日，归属日期由 runner 判定)
//   3.5 临门提醒  DUTY_LASTCALL_SCHEDULE      (0 0 23 * * *,  D 日 23:00 私信未完结队员，文案告知验收延至次日 04:00)
//   4. 对账       DUTY_RECONCILE_SCHEDULE    (0 30 4 * * *,  收口后 04:30 对账；落静默窗 → 积压 09:00 冲刷重跑)
//   5. 看板播报   DUTY_BOARD_BROADCAST_SCHEDULE (0 0 12 * * *, 每日 12:00 webhook 推今日值日看板)
//
// 晚间静默（02:00–09:00，Asia/Shanghai，可配）：
//   - 中午提醒/提前预告/次日提醒/当日询问/对账/看板播报为可重扫任务 → gateTask，窗口内登记积压，
//     冲刷时重跑整个任务函数（以补发时刻最新数据重查）；
//     提前预告同一域（同 daysAhead）挂多个 cron 槽位，积压按任务名合并只留最新槽位——
//     各槽位内容一致，合并冲刷无损失；
//   - 收口的写表动作不延迟（静默期语义），永远立即执行；只有收口回执通知
//     属一次性事件通知 → gatePayload 落盘、窗口结束整点按序补发；
//   - 人工当下主动触发（/api/bot/test-* 手动接口，含 dryRun）不受限。
// ============================================================

let tasks = [];

/**
 * cron 任务命名登记表（getCronStatus 的 running 判据）：
 * key=quietHours 任务名（gateTask 积压冲刷同名合并的口径）；value=任务注册处中文标签。
 * 收口（duty_close）不走 scheduleTask、zklink/watchdog/rosterFill 插件按配置启停，
 * 不进本表——running 只认核心任务齐备，附加任务数不再参与判定（2026-11-05 口径修正：
 * 旧判定 tasks.length >= 6 数错任务源， zklink 两个可选任务一启就把「缺核心任务」
 * 的残废态误判成 running，或反之把「任务全齐但总数没到阈值」误判成未运行）。
 */
const CRON_TASK_LABELS = {
  duty_prev_remind: '次日值日提醒',
  duty_ahead_remind: '提前值日预告',
  duty_ask: '当日值日询问',
  duty_noon_remind: '当日中午提醒',
  duty_lastcall: '收口前临门提醒',
  duty_reconcile: '值日对账',
  duty_substitute_sweep: '代班超时清扫',
  duty_board_broadcast: '看板自动播报',
  duty_express_broadcast: '快递未取播报',
  duty_reserve_check: '排班自动续供检查',
};

function scheduleTask(expr, name, label, runner) {
  const task = cron.schedule(expr, () => {
    console.log(`[定时任务] 触发${label}`);
    quietHours
      .gateTask(name, quietHours.shanghaiStamp(), runner, label)
      .catch((err) => console.error(`[定时任务] ${label}失败:`, err.message));
  }, { timezone: 'Asia/Shanghai' });
  task.taskName = name; // getCronStatus 按任务名齐备判定 running（见 CRON_TASK_LABELS）；
  // 入册由调用处 tasks.push(scheduleTask(...)) 完成（本仓惯例），此处不重复 push
  console.log(`[定时任务] ${label}已启动: ${expr} (Asia/Shanghai)`);
  return task;
}

/** 启动全部定时任务 */
function startCronJobs() {
  stopCronJobs();

  // 静默积压冲刷执行器：与 cron 回调共用同一执行链（重跑整个任务函数）
  const quietTaskRunners = {
    duty_prev_remind: () => inquiry.sendPrevDayRemind(),
    duty_noon_remind: () => inquiry.sendNoonRemind(),
    duty_ask: () => inquiry.askToday(),
    duty_lastcall: () => inquiry.sendLastCall(),
    duty_reconcile: () => compensation.reconcile(),
    // 代班超时清扫（2026-11-16 v97）：每分钟扫 pendingSubstitutes 过期项——
    // 无网络请求（读 state+过期判断），有超时项才发私信；通知过静默闸门
    duty_substitute_sweep: () => substitute.sweepSubstituteTimeouts(),
    duty_board_broadcast: () => assistant.broadcastTodayBoard(),
    duty_express_broadcast: () => express.broadcastPending(),
    // 排班自动续供（v105 事故批）：余量 ≤7 天自动 generate 续一个月；生成不发消息，
    // 04:10 在静默窗 → gateTask 延至 09:00 冲刷执行（可重扫语义，冲刷时以最新余量重查）
    duty_reserve_check: async () => {
      const r = await schedule.ensureAhead();
      if (r.triggered) console.log(`[排班续供] 供给仅剩 ${r.daysLeft} 天，已自动续供（dryRun=${r.dryRun}）`);
    },
  };

  tasks.push(scheduleTask(config.schedule.prevRemind, 'duty_prev_remind', '次日值日提醒', quietTaskRunners.duty_prev_remind));
  // 提前预告（2026-10-07 新口径）：D-7 与 D-3 各一个任务名，同一 runner 挂全部
  // 槽位（默认 10:05/15:05/20:05 一天 3 次）；可重扫任务过静默闸门，积压按任务名合并。
  // v48f 当日去重：runner 内按「发送日|daysAhead」记已发账目，每人每天每域只收到一条，
  // 第二/三槽位自动退化为失败兜底（首枪发送失败者/期间新入排班者才补发）
  for (const daysAhead of config.schedule.aheadRemind.days) {
    const name = `duty_ahead_remind_d${daysAhead}`;
    const runner = () => inquiry.sendAheadRemind({ daysAhead });
    quietTaskRunners[name] = runner;
    for (const expr of config.schedule.aheadRemind.schedules) {
      tasks.push(scheduleTask(expr, name, `提前${daysAhead}天值日预告`, runner));
    }
  }
  tasks.push(scheduleTask(config.schedule.ask, 'duty_ask', '当日值日询问', quietTaskRunners.duty_ask));
  // D 日中午提醒（2026-10-07 v46）：18:30 询问前唯一的私信触点，提前开启监听会话
  tasks.push(scheduleTask(config.schedule.noonRemind, 'duty_noon_remind', '当日中午提醒', quietTaskRunners.duty_noon_remind));
  tasks.push(scheduleTask(config.schedule.lastCall, 'duty_lastcall', '收口前临门提醒', quietTaskRunners.duty_lastcall));
  tasks.push(scheduleTask(config.schedule.reconcile, 'duty_reconcile', '值日对账', quietTaskRunners.duty_reconcile));
  // 代班超时清扫（v97）：每分钟（0 * * * * *），10 分钟 TTL 的代班请求超时后及时通知请假人
  tasks.push(scheduleTask('0 * * * * *', 'duty_substitute_sweep', '代班超时清扫', quietTaskRunners.duty_substitute_sweep));
  tasks.push(scheduleTask(config.schedule.boardBroadcast, 'duty_board_broadcast', '看板自动播报', quietTaskRunners.duty_board_broadcast));
  // 快递未取播报（每小时整点 EXPRESS_BROADCAST_SCHEDULE；无未取跳过不发；过静默闸门，
  // 冲刷补发时以补发时刻最新数据重查——夜间已被取完的不再播；静默窗口内同名积压
  // 合并只留最新槽位，09:00 冲刷只补跑一次）
  tasks.push(scheduleTask(config.express.broadcastSchedule, 'duty_express_broadcast', '快递未取播报', quietTaskRunners.duty_express_broadcast));
  // 排班自动续供检查（v105 事故批）：每日 04:10 查「最后已排日期」余量，≤7 天自动 generate；
  // 生成是纯写表无通知，静默窗内被 gateTask 延至 09:00 冲刷可接受（仍早于 12:00 看板播报）
  tasks.push(scheduleTask(config.schedule.reserveCheck, 'duty_reserve_check', '排班自动续供检查', quietTaskRunners.duty_reserve_check));

  // ZKLink 打卡时长周报（2026-10-07 v48 归并）：周播周一 09:30 上海播上一周 → 值日群
  // webhook 周报卡 + 云文档留档；过静默闸门（可重扫型，积压冲刷重跑 runner 以最新
  // 状态重查）。整点对表 watchdog 是自判补发型（gateTask 积压只管「静默窗口内错过」，
  // 不管「进程死了」——已过发送时刻且水位落后才动作，否则静默返回），runner 自身
  // 幂等（水位门控），静默窗口内被积压合并冲刷也无副作用。
  if (zklinkConfig.enabled) {
    // 不吞错：失败交给 gateTask 重试链+管理员补报（与全仓 runner 口径一致）；
    // guardedRun 内部已有同周一次的告警去重（alertedWeekKey），不会重复轰炸
    const zklinkBroadcast = () => zklinkService.guardedRun({ trigger: 'cron' });
    quietTaskRunners.duty_zklink_broadcast = zklinkBroadcast;
    tasks.push(scheduleTask(zklinkConfig.cron, 'duty_zklink_broadcast', '打卡时长周报', zklinkBroadcast));
    quietTaskRunners.duty_zklink_watchdog = () => zklinkService.watchdogTick();
    tasks.push(scheduleTask('0 5 * * * *', 'duty_zklink_watchdog', '打卡周报补发对表', quietTaskRunners.duty_zklink_watchdog));
  }

  // 收口：写表动作不延迟（不进 gateTask），仅通知载荷过闸门。
  // 值日次日凌晨 04:00 收口（2026-10-22 曼波改，原 24:00）已跨日：closeToday 默认取
  // 「今天」会落空——归属日按上海墙上时钟判定：凌晨 <10:00 触发一律归属前一日 D 日
  // （正常 04:00 触发 + 宿主休眠/积压导致的延迟补触都落在此窗，与原 0 点收口 +6h 容错同宽；
  // 10 点后触发=当天，手动白天触发的语义不变）。此前 <06:00 边界按 0 点收口设计，
  // 收口挪到 04:00 后延迟超 2 小时就会误归属新当天，把新当天整日记录误置「未做完」。
  const deadlineTask = cron.schedule(config.schedule.deadline, () => {
    console.log('[定时任务] 触发值日收口');
    const now = shanghaiParts();
    const dutyDate = now.hh < 10 ? addDays(now.dateStr, -1) : now.dateStr;
    runClose({ dateStr: dutyDate })
      .catch((err) => console.error('[定时任务] 值日收口失败:', err.message));
  }, { timezone: 'Asia/Shanghai' });
  tasks.push(deadlineTask);
  console.log(`[定时任务] 值日收口已启动: ${config.schedule.deadline} (Asia/Shanghai)`);

  for (const [name, fn] of Object.entries(quietTaskRunners)) {
    quietHours.registerTask(name, fn);
  }
  quietHours.registerPayloadHandler('duty_close_notify', (payload) => inquiry.sendCloseNotifications(payload));
  // 失败补报器（2026-10-07 v47）：定时任务自动重试耗尽后，由这里私信管理员——
  // 断网期间补报自身发不出去，账目保留到网络恢复后的首个成功时机
  quietHours.registerFailureNotifier(async (failures) => {
    const lines = ['⚠️ 定时任务失败补报（已自动重试仍未成功，当前网络已恢复）：'];
    for (const f of failures) {
      lines.push(`- ${f.name} ×${f.attempts} 次：${f.lastError}（${f.failedAt}）`);
    }
    lines.push('以上时段的任务可能未触达队员，建议在「值日助手」里核对当天名单，必要时手动补提醒。');
    const text = lines.join('\n');
    const admins = roster.getAdminOpenIds();
    if (admins.length === 0) {
      console.warn('[任务补报] 未配置管理员（DUTY_ADMIN_OPEN_IDS/名册 admin），失败账目仅保留在积压文件与 cron-status');
      return;
    }
    let sent = 0;
    for (const openId of admins) {
      try {
        await bot.sendTextToUser(openId, text);
        sent += 1;
      } catch (err) {
        console.error('[任务补报] 管理员私信发送失败:', err.message);
      }
    }
    if (sent === 0) throw new Error('管理员补报私信全部发送失败');
  });
  quietHours.initQuietHoursFlush();

  return tasks;
}

function stopCronJobs() {
  for (const t of tasks) t.stop();
  tasks = [];
}

/**
 * 收口执行链（cron 与手动接口共用）：业务写表立即执行；
 * 回执通知非静默直接发送、静默窗口内落盘积压（一次性事件通知按序补发）。
 * 手动触发（options.bypassQuiet）不受静默限制——操作者当下明确要求执行。
 */
async function runClose(options = {}) {
  const result = await inquiry.closeToday(options);
  if (!options.dryRun && result.notifications) {
    const deferred = options.bypassQuiet ? false : quietHours.gatePayload('duty_close_notify', result.notifications, '值日收口回执');
    if (!deferred) {
      await inquiry.sendCloseNotifications(result.notifications);
    }
  }
  return result;
}

/**
 * cron 状态（管理接口用）。running 判据=核心任务名齐备：7 个固定名任务 + 提前预告
 * 按配置域展开的真实名（duty_ahead_remind_d7 / _d3 …）全部在册；zklink 周报/watchdog
 * 与 rosterFill 插件按配置启停、收口不走 scheduleTask，均不参与判定（2026-11-05 口径
 * 修正：旧判定 tasks.length >= 6 纯数任务数，zklink 可选任务一启就能把「缺核心任务」
 * 的残废态误判成 running，任务名判定不受可选任务增减影响）。taskCount 仍暴露原始
 * 任务数（默认配置约 15）供运维台观察增减。
 */
function getCronStatus() {
  const registered = new Set(tasks.map((t) => t.taskName).filter(Boolean));
  const expected = new Set(Object.keys(CRON_TASK_LABELS));
  expected.delete('duty_ahead_remind'); // 族名不算，按配置域展开成真实任务名
  for (const d of config.schedule.aheadRemind.days) expected.add(`duty_ahead_remind_d${d}`);
  return {
    running: tasks.length > 0 && [...expected].every((n) => registered.has(n)),
    taskCount: tasks.length,
    registeredTasks: [...registered],
    schedules: config.schedule,
    quietHours: quietHours.getStatus(),
  };
}

module.exports = {
  startCronJobs,
  stopCronJobs,
  runClose,
  getCronStatus,
};

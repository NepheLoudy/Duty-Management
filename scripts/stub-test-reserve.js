/**
 * 排班自动续供 stub（v105 事故批）：ensureAhead 阈值判定 + 接线静态锚
 * 覆盖：余量充足（>7 天）不触发纯 no-op（零 generate 迹象）；余量耗尽（≤7 天）与
 *      无排班（lastDate=null）触发进 generate（以 dutyTableService 桩抛 stub-stop 截断
 *      证明进入生成链）；config falsy-zero 防御（DUTY_RESERVE_DAYS=0 合法不回退）；
 *      cron 注册与 /api/bot/test-reserve-check 端点接线静态锚。
 *      dutyTableService 用 require.cache 注入桩（本仓 stub 惯例，见 stub-test-midnight-accept）
 * 运行：node scripts/stub-test-reserve.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const configPath = path.join(ROOT, 'src', 'config.js');
const schedulePath = path.join(ROOT, 'src', 'services', 'scheduleService.js');
const cronPath = path.join(ROOT, 'src', 'cron', 'index.js');
const indexPath = path.join(ROOT, 'src', 'index.js');

function todayOffset(days) {
  const d = new Date(Date.now() + days * 86400000);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---- 桩：dutyTableService（require.cache 注入，本仓惯例） ----
let lastDateStub = null;
let allRecordsCalls = 0;
const dutyTableStub = {
  getLastScheduledDateStr: async () => lastDateStub,
  getAllDayRecords: async () => { allRecordsCalls++; throw new Error('stub-stop'); },
};
require.cache[require.resolve(path.join(ROOT, 'src', 'services', 'dutyTableService.js'))] = { exports: dutyTableStub };

function loadSchedule() {
  delete require.cache[configPath];
  delete require.cache[schedulePath];
  return require(schedulePath);
}

async function main() {
  // 场景 0：默认阈值=7（env 未设）
  delete process.env.DUTY_RESERVE_DAYS;
  let config = require(configPath);
  assert.strictEqual(config.generate.reserveDays, 7, '默认余量阈值=7');

  let schedule = loadSchedule();
  assert.strictEqual(typeof schedule.ensureAhead, 'function', 'scheduleService 导出 ensureAhead');

  // 场景 1：余量充足（+31 天）→ 不触发，纯读表 no-op（零 generate 迹象）
  lastDateStub = todayOffset(31);
  allRecordsCalls = 0;
  schedule = loadSchedule();
  const r1 = await schedule.ensureAhead({ dryRun: true });
  assert.strictEqual(r1.triggered, false, '余量 31 天 > 7 不触发');
  assert.strictEqual(r1.daysLeft, 31, 'daysLeft 计算正确');
  assert.strictEqual(allRecordsCalls, 0, '不触发时零 generate 迹象');

  // 场景 2：余量耗尽（+3 天 ≤ 7）→ 触发进 generate（stub-stop 截断证明）
  lastDateStub = todayOffset(3);
  allRecordsCalls = 0;
  schedule = loadSchedule();
  let entered = false;
  try { await schedule.ensureAhead({ dryRun: true }); } catch (e) { entered = e.message === 'stub-stop'; }
  assert.ok(entered, '余量 3 天 ≤ 7 触发生成链');
  assert.strictEqual(allRecordsCalls, 1, 'generate 进入且被桩截断');

  // 场景 3：无排班（lastDate=null）→ 立即触发
  lastDateStub = null;
  allRecordsCalls = 0;
  schedule = loadSchedule();
  entered = false;
  try { await schedule.ensureAhead({ dryRun: true }); } catch (e) { entered = e.message === 'stub-stop'; }
  assert.ok(entered, '无排班立即触发生成链');

  // 场景 4：DUTY_RESERVE_DAYS=0 falsy-zero 防御（0 为合法阈值不回退默认）
  process.env.DUTY_RESERVE_DAYS = '0';
  delete require.cache[configPath];
  config = require(configPath);
  assert.strictEqual(config.generate.reserveDays, 0, '显式 0 不回退默认 7');
  lastDateStub = todayOffset(0);
  allRecordsCalls = 0;
  schedule = loadSchedule();
  entered = false;
  try { await schedule.ensureAhead({ dryRun: true }); } catch (e) { entered = e.message === 'stub-stop'; }
  assert.ok(entered, '阈值 0 时当天到期即触发');
  delete process.env.DUTY_RESERVE_DAYS;

  // 场景 5：接线静态锚（cron 注册 + API 端点）
  const cronSrc = fs.readFileSync(cronPath, 'utf8');
  assert.ok(cronSrc.includes("'duty_reserve_check'"), 'cron 注册 duty_reserve_check');
  assert.ok(cronSrc.includes('config.schedule.reserveCheck'), 'cron 读 reserveCheck 调度');
  const idxSrc = fs.readFileSync(indexPath, 'utf8');
  assert.ok(idxSrc.includes('/api/bot/test-reserve-check'), 'API 端点 test-reserve-check 已接线');
  assert.ok(idxSrc.includes('scheduleService.ensureAhead'), '端点走 ensureAhead');

  console.log('stub-test-reserve: 14 断言全过');
}

main().then(() => process.exit(0)).catch((e) => { console.error('FAIL:', e.message); process.exit(1); });

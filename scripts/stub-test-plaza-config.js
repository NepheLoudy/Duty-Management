/**
 * plaza fail-closed 配置桩（2026-11-25 审查批）：config 纯 env 化回归锚 + 建表脚本联动断言
 * 覆盖：未配键=空串（fail-closed 停写）、设键即反映；本仓 .env 无 PLAZA 键守卫（dotenv
 *      回注意味着 .env 若残留 PLAZA 键会让 fail-closed 断言误挂——此守卫让根因自明）；
 *      建表脚本事件类型 options 覆盖钩子事件全集 27 类（roster 见下，新增钩子事件须同步
 *      此处+建表脚本；全量枚举可用 grep -rhoE "event: *'[^']+'" 六仓钩子文件 | sort -u）；
 *      listTables 不做 do-while page_token 翻页（飞书 tables list「幽灵 page_token」回归锚）
 * 运行：node scripts/stub-test-plaza-config.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'src', 'config.js');
const scriptPath = path.join(__dirname, '..', 'scripts', 'create-plaza-tables.js');

delete process.env.PLAZA_BITABLE_APP_TOKEN;
delete process.env.PLAZA_BITABLE_TABLE_ID;
delete require.cache[configPath];
let config = require(configPath);
assert.strictEqual(config.plaza.appToken, '', '未配 PLAZA_BITABLE_APP_TOKEN 应为空串（fail-closed 停写）');
assert.strictEqual(config.plaza.tableId, '', '未配 PLAZA_BITABLE_TABLE_ID 应为空串（fail-closed 停写）');

process.env.PLAZA_BITABLE_APP_TOKEN = 'app_stub_test';
process.env.PLAZA_BITABLE_TABLE_ID = 'tbl_stub_test';
delete require.cache[configPath];
config = require(configPath);
assert.strictEqual(config.plaza.appToken, 'app_stub_test', '设键后 config 反映');
assert.strictEqual(config.plaza.tableId, 'tbl_stub_test', '设键后 config 反映');
delete process.env.PLAZA_BITABLE_APP_TOKEN;
delete process.env.PLAZA_BITABLE_TABLE_ID;

const envSrc = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
assert(!/^PLAZA_/m.test(envSrc), '本仓 .env 不得配置 PLAZA_* 键（dotenv 回注会让 fail-closed 假红，键位见 .env.example 注释）');

const scriptSrc = fs.readFileSync(scriptPath, 'utf8');
const roster = ['工单播报', '工单接单', '工单结单', '审批自动通过', '打印排队', '打印开始', '打印完成', '打印失败', '打印机服务异常', '打印机服务半死', '持闸机直打警告', '机端直打', '机端直打收尾', '机端直打闸放行', '挂态自愈', '存储熔断', '存储恢复', '人工终止', '视觉取件确认', '取件放行', '取件闸自动放行', '过时闸清理', '板上件待取', '值日完成', '值日请假', '值日代班', 'DDL 播报'];
for (const ev of roster) {
  assert(scriptSrc.includes(`'${ev}'`), `建表脚本缺事件类型选项: ${ev}`);
}
assert(!/while\s*\(\s*pageToken\s*\)/.test(scriptSrc), 'listTables 不得 do-while page_token 翻页（幽灵 page_token 回归锚）');

console.log('stub-test-plaza-config: config×4 + .env 守卫×1 + 事件 roster×27 + 无翻页×1 断言全过');

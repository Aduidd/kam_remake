// SPDX-License-Identifier: AGPL-3.0-only
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {create, expected} = require('./fonts.cjs')
const names = Object.entries(require('./titles.json'))
const has = fs.existsSync
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const hash = file => sha(fs.readFileSync(file))
const root = path.resolve(__dirname, '..')
const backup = path.join(root, 'KaM-zh-CN-backup')
const join = path.join

function check(file, directory = false) {
  const item = fs.lstatSync(file)
  assert(!item.isSymbolicLink() && (directory ? item.isDirectory() : item.isFile()), file)
  assert.equal(fs.realpathSync.native(file).toLowerCase(), path.resolve(file).toLowerCase(), file)
}
function mkdir(dir) {
  if (!has(dir)) fs.mkdirSync(dir)
  check(dir, true)
}
function idle() {
  assert(process.platform === 'win32', '本工具适用于 Windows。')
  assert(Number(process.versions.node.split('.')[0]) >= 20, '需要 Node.js 20 或更高版本。')
  check(root, true)
  assert(has(join(root, 'KaM_Remake.exe')), '请将整个 KaM-zh-CN-tools 文件夹放在 KaM_Remake.exe 旁。')
  const out = execFileSync(join(process.env.SystemRoot, 'System32', 'tasklist.exe'),
    ['/fi','imagename eq KaM_Remake.exe','/nh'], {windowsHide:true})
  assert(!/KaM_Remake\.exe/i.test(out.toString()), '请先退出 KaM Remake。')
}
function replace(file, bytes, current) {
  check(file)
  assert.equal(hash(file), current, '文件有变化，停止写入。')
  const temp = file + '.' + crypto.randomUUID() + '.tmp'
  fs.writeFileSync(temp, bytes, {flag:'wx'})
  assert.equal(hash(temp), sha(bytes))
  fs.renameSync(temp, file)
}
function fonts(restore) {
  const folder = join(backup, 'fonts')
  if (!restore) { mkdir(backup); mkdir(folder) }
  const tasks = []
  for (const [rel, original] of Object.entries(expected)) {
    assert(/^data\/gfx\/fonts\/[a-z]+\.fntx$/.test(rel))
    const file = join(root, rel), name = path.basename(rel, '.fntx')
    const saved = join(folder, name + '.fntx')
    check(file)
    const current = fs.readFileSync(file)
    if (restore && sha(current) === original) continue
    if (!restore && sha(current) === original && !has(saved))
      fs.copyFileSync(file, saved, fs.constants.COPYFILE_EXCL)
    assert(has(saved), '找不到原版备份或字体版本不匹配，请检查 '+file)
    check(saved)
    const src = fs.readFileSync(saved)
    assert.equal(sha(src), original, '备份与 r16397 不符 '+name)
    const patched = create(name, src)
    if (!restore && current.equals(patched)) continue
    if (restore) {
      const inflate = b => require('node:zlib').inflateSync(b, {maxOutputLength:96*1024*1024})
      assert(inflate(current).equals(inflate(patched)), '字体已被其他程序修改，已停止还原 '+name)
    } else assert.equal(sha(current), original, '当前字体不是 r16397 原版，已停止安装 '+name)
    tasks.push({file, current, next: restore ? src : patched})
  }
  const done = []
  try {
    for (const task of tasks) {
      replace(task.file, task.next, sha(task.current))
      done.push(task)
      assert.equal(hash(task.file), sha(task.next))
    }
  } catch (err) {
    for (const t of done.reverse()) replace(t.file, t.current, sha(t.next))
    throw err
  }
  console.log('已更新字体文件数', tasks.length)
}
function scan(dir, title) {
  check(dir, true)
  for (const ext of ['dat','map','chn.libx','txt']) {
    assert(has(join(dir,title+'.'+ext)), '缺少配套文件，请先安装简体中文主包。'+dir)
  }
  function visit(d, prefix) {
    const list = []
    for (const item of fs.readdirSync(d,{withFileTypes:true})) {
      const f=join(d,item.name)
      check(f,item.isDirectory())
      if (item.isDirectory()) list.push(...visit(f,prefix+item.name+'/'))
      else {
        const key = !prefix && item.name.startsWith(title+'.') ? '@'+item.name.slice(title.length) : item.name
        list.push([prefix+key,hash(f)])
      }
    }
    return list
  }
  return visit(dir,'').sort((a,b)=>a[0].localeCompare(b[0]))
}
function titles(restore) {
  const maps=join(root,'Maps'), tasks=[], done=[]
  check(maps,true)
  assert.equal(names.length,44)
  assert.equal(new Set(names.flat().map(n=>n.toLowerCase())).size,88)
  for (const [en,zh] of names) {
    assert(/^[a-z0-9 &,'.-]+$/i.test(en) && !en.includes('..') && /^\p{Script=Han}+$/u.test(zh))
    const [a,b]=restore?[zh,en]:[en,zh]
    const src=join(maps,a), dst=join(maps,b)
    assert(has(src) && !has(dst),'地图缺失、已切换或名称冲突，请检查 '+en+' / '+zh)
    const snapshot=scan(src,a),ops=[]
    for (const item of fs.readdirSync(src,{withFileTypes:true})) {
      if (!item.isFile() || !item.name.startsWith(a+'.')) continue
      const from=join(src,item.name), to=join(src,b+item.name.slice(a.length))
      assert(!has(to),'文件重名 '+to)
      ops.push([from,to])
    }
    tasks.push({a,b,src,dst,snapshot,ops})
  }
  mkdir(backup)
  const copy=fs.mkdtempSync(join(backup,'maps-'))
  for (const {src,a,snapshot} of tasks) {
    const dest=join(copy,a)
    fs.cpSync(src,dest,{recursive:true,force:false,errorOnExist:true})
    assert.deepEqual(scan(dest,a),snapshot)
  }
  console.log('已核对备份',copy)
  try {
    for(const {ops,src,dst,snapshot,b} of tasks) {
      for(const [from,to] of [...ops,[src,dst]]) {
        assert(!has(to),to)
        fs.renameSync(from,to)
        done.push([from,to])
      }
      assert.deepEqual(scan(dst,b),snapshot)
    }
  } catch (err) {
    for(const [from,to] of done.reverse()) {
      assert(!has(from),from)
      fs.renameSync(to,from)
    }
    throw err
  }
  console.log('已切换并核对 44 张单人地图名称。')
}
async function main() {
  const rl=require('node:readline/promises').createInterface({input:process.stdin,output:process.stdout})
  try {
    console.log('KaM Remake r16397 · 简体中文可选工具\n游戏目录', root)
    console.log('1  补齐字体符号（各语言共用）\n2  还原原版字体\n3  单人地图改为中文名（各语言共用）\n4  恢复英文地图名\n0  退出')
    const action=(await rl.question('输入编号后回车 > ')).trim()
    if (!['1','2','3','4'].includes(action)) return
    if (action==='3') console.log('请先装主包。其他语言也会显示中文名，按英文路径安装补丁前请先恢复英文名。')
    console.log('操作前请退出游戏。备份目录', backup)
    if ((await rl.question('输入 Y 确认，其他键取消 > ')).trim().toUpperCase()!=='Y')return
    idle()
    if (action==='1'||action==='2') fonts(action==='2')
    else titles(action==='4')
  } finally { rl.close() }
}
if(require.main===module)main().catch(e=>{console.error('操作未完成。',e.message);process.exitCode=1})
module.exports={fonts,titles}

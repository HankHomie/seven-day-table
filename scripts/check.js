const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const root = path.join(__dirname, '..')
const native = path.join(root, 'miniprogram')
const config = JSON.parse(fs.readFileSync(path.join(native, 'app.json'), 'utf8'))
for (const page of config.pages) {
  for (const ext of ['js', 'wxml', 'wxss']) assert.ok(fs.existsSync(path.join(native, `${page}.${ext}`)), `${page}.${ext}`)
  let handlers
  global.Page = definition => { handlers = definition }
  require(path.join(native, `${page}.js`))
  const markup = fs.readFileSync(path.join(native, `${page}.wxml`), 'utf8')
  for (const hit of markup.matchAll(/\b(?:bind|catch)(?:tap|change|input)="([^"]+)"/g)) {
    assert.equal(typeof handlers[hit[1]], 'function', `${page}: ${hit[1]}`)
  }
}
for (const tab of config.tabBar.list) assert.ok(config.pages.includes(tab.pagePath))
function check(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) check(p)
    else if (p.endsWith('.js')) execFileSync(process.execPath, ['--check', p], { stdio: 'inherit' })
    else if (p.endsWith('.json')) JSON.parse(fs.readFileSync(p, 'utf8'))
  }
}
check(native)
console.log('Native page wiring, JavaScript syntax and JSON checked.')

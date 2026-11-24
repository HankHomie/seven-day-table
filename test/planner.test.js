const assert = require('node:assert/strict')
const test = require('node:test')
const { MEALS, bmi, getWeek, money, present } = require('../miniprogram/core/model')
const { eligible, assess, generate, replace } = require('../miniprogram/core/planner')
const seed = require('../miniprogram/core/seed')
const profile = { style: 'balanced', avoid: '', likes: '' }
const dish = (id, attrs = {}) => ({
  id, name: id, ingredients: '糙米、胡萝卜、豆腐', ingredientsConfirmed: true,
  meals: ['lunch'], tags: ['whole', 'legume', 'vegetable'], ...attrs
})
test('每周 21 格只使用适用餐别，并且示例菜库不会反复只出一道早餐', () => {
  const rows = generate(seed, profile, () => 0.5)
  assert.equal(rows.length, 7)
  assert.equal(rows.flatMap(row => Object.values(row)).filter(Boolean).length, 21)
  for (const row of rows) for (const { id } of MEALS) assert.ok(seed.find(d => d.id === row[id]).meals.includes(id))
  assert.ok(new Set(rows.map(row => row.breakfast)).size >= 5)
})
test('两种工作流都拒绝忌口、未核对食材和错餐别；无候选宁可留空', () => {
  const p = { ...profile, avoid: ' 花生；牛奶 ' }
  const dishes = [
    dish('危险', { ingredients: '花生、玉米' }),
    dish('只有菜名', { ingredients: '' }),
    dish('未核对', { ingredientsConfirmed: false }),
    dish('备选'),
    dish('候选早餐', { meals: ['breakfast'], ingredients: '小米、牛奶' })
  ]
  assert.equal(eligible(dishes[0], 'lunch', p), false)
  assert.equal(eligible(dishes[1], 'lunch', p), false)
  const rows = generate(dishes, p, () => 0.99)
  assert.deepEqual(rows[0], { breakfast: '', lunch: '备选', dinner: '' })
  assert.equal(replace(rows, 0, 'lunch', dishes, p), null)
  assert.equal(replace(rows, 0, 'breakfast', dishes, p), null)
})
test('换掉一餐只修改指定位置，当前菜不会再次被抽中', () => {
  const rows = generate(seed, profile, () => 0.5)
  const replaced = replace(rows, 3, 'dinner', seed, profile, () => 0)
  assert.notEqual(replaced[3].dinner, rows[3].dinner)
  assert.deepEqual(replaced.map((r, i) => i === 3 ? { ...r, dinner: rows[3].dinner } : r), rows)
})
test('偏爱菜品、搭配提示和成人自选搭配开关都能影响推荐体验', () => {
  const a = dish('鸡蛋餐', { tags: ['staple', 'egg', 'vegetable'] })
  const b = dish('鸡蛋饭', { tags: ['staple', 'egg'] })
  assert.deepEqual(assess(b, 'lunch'), ['可搭配蔬菜'])
  assert.equal(generate([a, b], { ...profile, likes: '鸡蛋饭' }, () => 0.75)[0].lunch, b.id)
  const p = { ...profile, likes: '鸡蛋饭', adult: true, prioritizeComplete: true, height: '170', weight: '63' }
  assert.equal(generate([a, b], p, () => 0.75)[0].lunch, a.id)
})
test('实付均价按分舍入，不把 0 元当缺失，也不把示例值当真实均价', () => {
  assert.equal(present({ ...seed[0], demo: false, demoDelivery: null, deliverySamples: [12, 12.01], home: 0 }).deliveryText, '¥12.01')
  assert.equal(present({ ...seed[0], home: 0 }).homeText, '¥0')
  assert.equal(present(seed[0]).deliveryLabel, '外卖示例')
  assert.equal(present({ ...seed[0], demoDelivery: null }).deliveryText, '待登记')
  assert.equal(money(''), null)
  assert.ok(Number.isNaN(money('-2')))
})
test('BMI 和周一定位跨年正确', () => {
  assert.equal(bmi('170', '65'), '22.5')
  assert.equal(bmi('0', '65'), null)
  const sunday = new Date(2027, 0, 3, 10)
  assert.equal(getWeek(0, sunday)[0].key, '2026-12-28')
  assert.equal(getWeek(0, sunday)[6].key, '2027-01-03')
  assert.equal(getWeek(1, sunday)[0].key, '2027-01-04')
})

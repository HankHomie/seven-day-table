const MEALS = [
  { id: 'breakfast', label: '早餐', icon: '早' },
  { id: 'lunch', label: '午餐', icon: '午' },
  { id: 'dinner', label: '晚餐', icon: '晚' }
]
const TAGS = [
  ['vegetable', '蔬菜'], ['fruit', '水果'], ['whole', '全谷物'], ['staple', '主食'],
  ['legume', '豆类'], ['fish', '鱼虾'], ['egg', '蛋类'], ['dairy', '奶类'],
  ['poultry', '禽肉'], ['red', '红肉'], ['nuts', '坚果'],
  ['processed', '加工肉'], ['rich', '高盐 / 高糖 / 油炸']
].map(([id, label]) => ({ id, label }))
const STYLE = [
  { id: 'balanced', label: '均衡多样' },
  { id: 'plant', label: '偏爱豆类蔬果' },
  { id: 'light', label: '偏爱清淡' }
]
const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const terms = (value) => [...new Set(String(value || '').normalize('NFKC').toLowerCase()
  .split(/[\n,，、;；]+/).map((v) => v.trim()).filter(Boolean))]
const normalized = (value) => String(value || '').normalize('NFKC').toLowerCase()
const money = (value) => {
  const s = String(value === null || value === undefined ? '' : value).trim()
  if (!s) return null
  if (!/^\d{1,5}(?:\.\d{1,2})?$/.test(s)) return NaN
  return Number(s)
}
const average = (samples) => samples.length ? Math.round(samples.reduce((sum, n) => sum + Math.round(n * 100), 0) / samples.length) / 100 : null
const fmtMoney = (value) => Number.isFinite(value) ? `¥${value.toFixed(2).replace(/\.00$/, '')}` : '待登记'
function bmi(height, weight) {
  const h = Number(height), w = Number(weight)
  if (!Number.isFinite(h) || !Number.isFinite(w) || h < 80 || h > 250 || w < 20 || w > 450) return null
  return (w / (h / 100) ** 2).toFixed(1)
}
function dateAt(offset = 0, now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12)
}
function keyOf(date) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
function getWeek(offset = 0, now = new Date()) {
  const monday = dateAt(-((now.getDay() + 6) % 7) + offset * 7, now)
  return DAY_LABELS.map((label, index) => {
    const date = dateAt(index, monday)
    return { key: keyOf(date), label, short: `${date.getMonth() + 1}/${date.getDate()}` }
  })
}
function present(dish) {
  const sampleCount = dish.deliverySamples.length
  return {
    ...dish,
    tagLabels: TAGS.filter(tag => dish.tags.includes(tag.id)).map(tag => tag.label),
    mealLabels: MEALS.filter(meal => dish.meals.includes(meal.id)).map(meal => meal.label).join(' / '),
    homeText: fmtMoney(dish.home),
    deliveryText: fmtMoney(sampleCount ? average(dish.deliverySamples) : dish.demoDelivery),
    sampleCount,
    homeLabel: dish.demo && Number.isFinite(dish.home) ? '自做示例' : '自做',
    deliveryLabel: sampleCount ? `外卖均价 · ${sampleCount}笔` : Number.isFinite(dish.demoDelivery) ? '外卖示例' : '外卖均价'
  }
}
module.exports = { MEALS, TAGS, STYLE, terms, normalized, money, bmi, keyOf, getWeek, average, present }

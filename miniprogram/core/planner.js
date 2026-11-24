const { MEALS, normalized, terms, bmi } = require('./model')
const protein = ['legume', 'fish', 'egg', 'dairy', 'poultry', 'red', 'nuts']
const main = ['whole', 'staple']
const plants = ['vegetable', 'fruit']
const has = (dish, tags) => tags.some(tag => dish.tags.includes(tag))
const searchText = dish => normalized(`${dish.name}\n${dish.ingredients}`)
function eligible(dish, meal, profile) {
  if (!dish || !dish.meals.includes(meal)) return false
  const avoid = terms(profile.avoid)
  // With exclusions, don't guess what's in a dish with unknown ingredients.
  return !avoid.length || (dish.ingredientsConfirmed && Boolean(dish.ingredients.trim()) &&
    !avoid.some(term => searchText(dish).includes(term)))
}
function assess(dish, meal) {
  const hints = []
  if (!has(dish, main)) hints.push('可搭配主食')
  if (!has(dish, protein)) hints.push('可搭配蛋白质食物')
  if (!has(dish, meal === 'breakfast' ? plants : ['vegetable'])) hints.push(meal === 'breakfast' ? '可搭配蔬果' : '可搭配蔬菜')
  if (has(dish, ['rich', 'processed'])) hints.push('适量安排')
  return hints
}
function choose({ dishes, profile, meal, neighbors = [], week = [], omit = '', recent = '', rng = Math.random }) {
  const pool = dishes.filter(d => d.id !== omit && eligible(d, meal, profile))
  if (!pool.length) return null
  const liked = terms(profile.likes)
  const prioritizeComplete = profile.adult && profile.prioritizeComplete && bmi(profile.height, profile.weight)
  const count = id => week.filter(d => d.id === id).length
  const preferredProteins = ['legume', 'fish', 'egg', 'poultry', 'red', 'dairy', 'nuts']
  const groupCount = tag => neighbors.filter(d => d.tags.includes(tag)).length
  const scored = pool.map(d => {
    let score = 10 - assess(d, meal).length * 2
    if (prioritizeComplete && has(d, main) && has(d, protein) &&
        has(d, meal === 'breakfast' ? plants : ['vegetable'])) score += 3
    const labels = d.tags
    if (labels.includes('vegetable')) score += 1.5
    if (labels.includes('whole')) score += 1.4 + (groupCount('whole') ? 0 : 0.5)
    if (labels.includes('legume')) score += profile.style === 'plant' ? 3 : 1.8
    if (labels.includes('fruit')) score += profile.style === 'plant' ? 1.7 : 0.6
    if (!neighbors.some(n => n.tags.includes('fruit')) && labels.includes('fruit')) score += 0.8
    if (labels.includes('fish')) score += Math.max(0, 1.5 - week.filter(n => n.tags.includes('fish')).length * 0.35)
    if (labels.includes('processed')) score -= 3
    if (labels.includes('rich')) score -= profile.style === 'light' ? 5 : 2
    if (d.demo) score -= 1.1
    if (liked.some(term => searchText(d).includes(term))) score += 2.6
    score -= 4.5 * count(d.id) + (recent === d.id ? 2.2 : 0)
    score -= neighbors.some(n => n.id === d.id) ? 7 : 0
    score -= Math.min(1.8, preferredProteins.reduce((sum, tag) => sum + (labels.includes(tag) ? groupCount(tag) * 0.7 : 0), 0))
    return { d, score }
  })
  const max = Math.max(...scored.map(x => x.score))
  const weights = scored.map(x => Math.exp((x.score - max) / 1.35))
  let ticket = rng() * weights.reduce((sum, w) => sum + w, 0)
  const index = weights.findIndex(w => (ticket -= w) < 0)
  return scored[index < 0 ? scored.length - 1 : index].d
}
function generate(dishes, profile, rng = Math.random) {
  const used = []
  const days = []
  for (let i = 0; i < 7; i++) {
    const row = {}, neighbors = []
    for (const { id: meal } of MEALS) {
      const selected = choose({ dishes, profile, meal, neighbors, week: used, rng,
        recent: i ? days[i - 1][meal] : '' })
      row[meal] = selected ? selected.id : ''
      if (selected) { used.push(selected); neighbors.push(selected) }
    }
    days.push(row)
  }
  return days
}
function replace(days, day, meal, dishes, profile, rng = Math.random) {
  if (!days[day] || !MEALS.some(x => x.id === meal)) return null
  const byId = new Map(dishes.map(d => [d.id, d]))
  const week = [], neighbors = []
  days.forEach((row, i) => MEALS.forEach(({ id }) => {
    if (i === day && id === meal) return
    const d = byId.get(row[id])
    if (eligible(d, id, profile)) {
      week.push(d)
      if (i === day) neighbors.push(d)
    }
  }))
  const selected = choose({ dishes, profile, meal, neighbors, week, omit: days[day][meal], rng,
    recent: day ? days[day - 1][meal] : '' })
  return selected ? days.map((row, i) => i === day ? { ...row, [meal]: selected.id } : row) : null
}
module.exports = { eligible, assess, generate, replace }

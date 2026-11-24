const { MEALS, getWeek, keyOf, present } = require('../../core/model')
const { eligible, assess, generate, replace } = require('../../core/planner')
const { read, available, savePlan } = require('../../core/store')

Page({
  data: { offset: 0, selected: 0, dates: [], cards: [], hasPlan: false, filled: 0 },
  onShow() {
    if (!this.data.dates.length) {
      const today = keyOf(new Date())
      this.setData({ selected: getWeek().findIndex(d => d.key === today) })
    }
    this.refresh()
  },
  refresh() {
    const state = read(), dates = getWeek(this.data.offset), key = dates[0].key
    const rows = state.plans[key], byId = new Map(available(state).map(d => [d.id, d]))
    const match = (row, meal) => {
      const dish = byId.get(row?.[meal])
      return eligible(dish, meal, state.profile) ? dish : null
    }
    const row = rows?.[this.data.selected]
    const cards = MEALS.map(meal => {
      const dish = match(row, meal.id)
      const hints = dish ? assess(dish, meal.id) : []
      return { ...meal, dish: dish ? present(dish) : null, hint: hints.join(' · ') }
    })
    this.setData({
      dates, cards, hasPlan: Boolean(rows), dayLabel: dates[this.data.selected].label,
      filled: (rows || []).reduce((sum, row) => sum + MEALS.filter(m => match(row, m.id)).length, 0),
      range: `${dates[0].key.replace(/-/g, '.')} – ${dates[6].short}`
    })
  },
  changeWeek(e) {
    this.setData({ offset: this.data.offset + Number(e.currentTarget.dataset.step), selected: 0 })
    this.refresh()
  },
  selectDay(e) { this.setData({ selected: Number(e.currentTarget.dataset.index) }); this.refresh() },
  makeWeek() {
    const run = () => {
      const state = read(), key = getWeek(this.data.offset)[0].key
      const rows = generate(available(state), state.profile)
      if (!rows.some(row => MEALS.some(m => row[m.id]))) {
        wx.showToast({ title: '请先添加符合偏好的菜', icon: 'none' })
        return
      }
      if (savePlan(state, key, rows)) this.refresh()
    }
    if (!this.data.hasPlan) return run()
    wx.showModal({ title: '重排这周菜单？', content: '这周原有安排和单餐替换将被覆盖。', confirmText: '重排', success: r => { if (r.confirm) run() } })
  },
  swap(e) {
    const meal = e.currentTarget.dataset.meal
    const state = read(), key = getWeek(this.data.offset)[0].key, rows = state.plans[key]
    if (!rows) return
    const next = replace(rows, this.data.selected, meal, available(state), state.profile)
    if (!next) return wx.showToast({ title: '没有其他符合条件的菜', icon: 'none' })
    if (savePlan(state, key, next)) this.refresh()
  },
  openDish(e) { wx.navigateTo({ url: `/pages/editor/index?id=${encodeURIComponent(e.currentTarget.dataset.id)}` }) },
  library() { wx.switchTab({ url: '/pages/library/index' }) }
})

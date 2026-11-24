const { MEALS, present, normalized } = require('../../core/model')
const { read } = require('../../core/store')
const FILTERS = [{ id: 'mine', label: '我收录的' }, { id: 'all', label: '全部' }, ...MEALS]
Page({
  data: { filters: FILTERS, filter: 'mine', query: '', dishes: [], mine: 0, demos: 0 },
  onShow() { this.refresh() },
  refresh() {
    const { dishes } = read(), { filter, query } = this.data, term = normalized(query.trim())
    this.setData({
      mine: dishes.filter(d => !d.demo).length, demos: dishes.filter(d => d.demo).length,
      dishes: dishes.filter(d => (filter === 'mine' ? !d.demo : filter === 'all' || d.meals.includes(filter)) &&
        (!term || normalized(`${d.name} ${d.ingredients}`).includes(term)))
        .sort((a, b) => Number(a.demo) - Number(b.demo)).map(present)
    })
  },
  search(e) { this.setData({ query: e.detail.value }); this.refresh() },
  filter(e) { this.setData({ filter: e.currentTarget.dataset.id }); this.refresh() },
  add() { wx.navigateTo({ url: '/pages/editor/index' }) },
  photo() { wx.navigateTo({ url: '/pages/editor/index?photo=1' }) },
  edit(e) { wx.navigateTo({ url: `/pages/editor/index?id=${encodeURIComponent(e.currentTarget.dataset.id)}` }) }
})

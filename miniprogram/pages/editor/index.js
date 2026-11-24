const { MEALS, TAGS, money, present } = require('../../core/model')
const { read, save, removePhoto } = require('../../core/store')
const fresh = () => ({
  name: '', meals: [], tags: [], ingredients: '', ingredientsConfirmed: false,
  notes: '', home: null, deliverySamples: [], demo: false, demoDelivery: null, photo: ''
})
const checked = (options, values) => options.map(o => ({ ...o, on: values.includes(o.id) }))
const noncancel = (err, message) => {
  if (!String(err?.errMsg || '').includes('cancel')) wx.showToast({ title: message, icon: 'none' })
}
Page({
  data: { form: {}, mealOptions: [], tagOptions: [], view: {}, busy: false },
  onLoad(query) {
    const id = query.id
    const entry = read().dishes.find(d => d.id === id)
    if (id && !entry) {
      wx.showToast({ title: '找不到这道菜', icon: 'none' })
      wx.navigateBack()
      return
    }
    this.open(entry || fresh())
    if (query.photo === '1') this.choosePhoto()
  },
  open(form) {
    this.setData({
      form, home: form.home ?? '', orders: form.deliverySamples.join('、'),
      view: present(form), newPhoto: '',
      mealOptions: checked(MEALS, form.meals), tagOptions: checked(TAGS, form.tags)
    })
  },
  field(e) {
    const key = e.currentTarget.dataset.field
    if (key === 'home' || key === 'orders') return this.setData({ [key]: e.detail.value })
    const form = { ...this.data.form, [key]: e.detail.value }
    if (key === 'ingredients' || key === 'name') form.ingredientsConfirmed = false
    this.setData({ form })
  },
  toggle(e) { this.setData({ 'form.ingredientsConfirmed': e.detail.value }) },
  pick(e) {
    const { key, id } = e.currentTarget.dataset, current = this.data.form[key]
    const next = current.includes(id) ? current.filter(v => v !== id) : [...current, id]
    this.setData({ [`form.${key}`]: next, [key === 'meals' ? 'mealOptions' : 'tagOptions']: checked(key === 'meals' ? MEALS : TAGS, next) })
  },
  choosePhoto() {
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['camera', 'album'], sizeType: ['compressed'],
      success: ({ tempFiles }) => {
        if (tempFiles?.[0]?.tempFilePath) this.setData({ newPhoto: tempFiles[0].tempFilePath })
      },
      fail: err => noncancel(err, '无法选取照片，请检查微信权限')
    })
  },
  clearPhoto() { this.setData({ newPhoto: '', 'form.photo': '' }) },
  copyDemo() {
    const { name, meals, tags, ingredients } = this.data.form
    this.open({ ...fresh(), name, meals, tags, ingredients })
    wx.showToast({ title: '已复制，请核对后保存', icon: 'none' })
  },
  save() {
    if (this.data.busy || this.data.form.demo) return
    const form = { ...this.data.form, name: this.data.form.name.trim(), ingredients: this.data.form.ingredients.trim() }
    if (!form.name || !form.meals.length) return wx.showToast({ title: '请填写菜名并选择餐别', icon: 'none' })
    if (form.ingredientsConfirmed && !form.ingredients) return wx.showToast({ title: '核对食材前请先填写清单', icon: 'none' })
    const home = money(this.data.home)
    const orders = this.data.orders.split(/[\n,，、;；]+/).map(s => s.trim()).filter(Boolean).map(money)
    if (Number.isNaN(home) || orders.some(n => !Number.isFinite(n)) || orders.length > 50) {
      return wx.showToast({ title: '金额保留两位小数，最多 50 笔', icon: 'none' })
    }
    const persist = (photo, newlySaved = false) => {
      const state = read(), original = state.dishes.find(d => d.id === form.id)
      const dish = { ...form, id: form.id || `dish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, home, deliverySamples: orders, photo }
      const dishes = original ? state.dishes.map(d => d.id === dish.id ? dish : d) : [dish, ...state.dishes]
      this.setData({ busy: false })
      if (!save({ ...state, dishes })) {
        if (newlySaved) {
          removePhoto(photo)
          this.setData({ newPhoto: '' })
        }
        return
      }
      if (original?.photo && original.photo !== photo) removePhoto(original.photo)
      wx.navigateBack()
    }
    this.setData({ busy: true })
    if (!this.data.newPhoto) return persist(form.photo)
    wx.getFileSystemManager().saveFile({
      tempFilePath: this.data.newPhoto,
      success: r => persist(r.savedFilePath, true),
      fail: err => { this.setData({ busy: false }); noncancel(err, '照片保存失败，可移除后再保存') }
    })
  },
  remove() {
    const { id } = this.data.form
    if (!id || this.data.form.demo || this.data.busy) return
    wx.showModal({
      title: '删除这道菜？', content: '使用这道菜的菜单位置会空出来，可以再补排。',
      confirmColor: '#86432d', confirmText: '删除',
      success: r => {
        if (!r.confirm) return
        const state = read(), original = state.dishes.find(d => d.id === id)
        if (save({ ...state, dishes: state.dishes.filter(d => d.id !== id) })) {
          if (original) removePhoto(original.photo)
          wx.navigateBack()
        }
      }
    })
  }
})

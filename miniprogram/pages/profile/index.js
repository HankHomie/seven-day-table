const { bmi, STYLE } = require('../../core/model')
const { read, save, clear } = require('../../core/store')
Page({
  data: { form: {}, styles: STYLE, bmi: null },
  onShow() { this.load() },
  load() {
    const form = read().profile
    this.setData({ form, bmi: form.adult ? bmi(form.height, form.weight) : null })
  },
  field(e) { this.update(e.currentTarget.dataset.field, e.detail.value) },
  toggle(e) { this.update(e.currentTarget.dataset.field, e.detail.value) },
  style(e) { this.update('style', e.currentTarget.dataset.id) },
  update(key, value) {
    const form = { ...this.data.form, [key]: value }
    this.setData({ form, bmi: form.adult ? bmi(form.height, form.weight) : null })
  },
  save() {
    const form = { ...this.data.form }
    form.height = form.height.trim()
    form.weight = form.weight.trim()
    if ((form.height && !/^\d{2,3}(\.\d{1,2})?$/.test(form.height)) ||
        (form.weight && !/^\d{2,3}(\.\d{1,2})?$/.test(form.weight)) ||
        (form.height && (+form.height < 80 || +form.height > 250)) ||
        (form.weight && (+form.weight < 20 || +form.weight > 450))) {
      return wx.showToast({ title: '请检查身高与体重的数字及单位', icon: 'none' })
    }
    if (save({ ...read(), profile: form })) wx.showToast({ title: '偏好已保存' })
  },
  erase() {
    wx.showModal({
      title: '清除此设备的数据？', content: '个人菜谱、照片、周菜单和偏好将被删除，示例菜会恢复。',
      confirmColor: '#86432d', confirmText: '清除',
      success: r => {
        if (r.confirm && clear()) {
          this.load()
          wx.showToast({ title: '已清除' })
        }
      }
    })
  }
})

const seed = require('./seed')
const KEY = 'seven-day-table:v1'
const defaults = () => ({
  version: 1, dishes: seed, plans: {}, profile: { height: '', weight: '', adult: false, prioritizeComplete: false, likes: '', avoid: '', style: 'balanced', includeDemo: true }
})
const read = () => wx.getStorageSync(KEY) || defaults()
function save(state) {
  try { wx.setStorageSync(KEY, state); return true }
  catch (_) {
    wx.showToast({ title: '保存失败，请检查存储空间', icon: 'none' })
    return false
  }
}
function available(state) {
  return state.dishes.filter(d => !d.demo || state.profile.includeDemo)
}
function savePlan(state, key, rows) {
  const plans = { ...state.plans, [key]: rows }
  return save({ ...state, plans })
}
function removePhoto(filePath) {
  if (filePath) wx.getFileSystemManager().removeSavedFile({ filePath, fail: () => {} })
}
function clear() {
  try {
    const old = read()
    wx.removeStorageSync(KEY)
    old.dishes.forEach(d => removePhoto(d.photo))
    return true
  } catch (_) {
    wx.showToast({ title: '清除失败，请重试', icon: 'none' })
    return false
  }
}
module.exports = { read, save, available, savePlan, removePhoto, clear }

// Fictional menu templates. The numbers are clearly labeled UI examples, not market data.
const both = ['lunch', 'dinner']
const morning = ['breakfast']
module.exports = [
  ['莓果酸奶燕麦碗', morning, ['whole','fruit','dairy','nuts'], '燕麦、原味酸奶、蓝莓、核桃', 9, 24],
  ['番茄鸡蛋全麦吐司', morning, ['whole','vegetable','egg'], '全麦面包、小麦、番茄、鸡蛋、菜籽油、盐', 7, 18],
  ['小米南瓜粥配毛豆', morning, ['whole','vegetable','legume'], '小米、南瓜、毛豆、大豆、盐', 5, 15],
  ['香蕉花生燕麦杯', morning, ['whole','fruit','nuts','dairy'], '香蕉、花生、燕麦、牛奶', 6, 20],
  ['菠菜蛋饼配苹果', morning, ['staple','fruit','vegetable','egg'], '菠菜、鸡蛋、小麦面粉、苹果、菜籽油、盐', 6, 17],
  ['全麦馒头配无糖豆浆', morning, ['whole','legume'], '全麦面粉、小麦、酵母、大豆、水', 4, 12],
  ['豆腐青菜糙米粥', morning, ['whole','vegetable','legume'], '糙米、小白菜、豆腐、大豆、盐', 5, 14],
  ['牛奶燕麦配橙子', morning, ['whole','fruit','dairy'], '牛奶、燕麦、橙子', 7, 21],
  ['西兰花鸡胸糙米饭', both, ['vegetable','poultry','whole'], '西兰花、鸡胸肉、糙米、菜籽油、盐', 12, 31],
  ['清蒸鲈鱼配杂粮饭', both, ['fish','vegetable','whole'], '鲈鱼、油麦菜、糙米、小米、生姜、盐、菜籽油', 20, 45],
  ['菌菇嫩豆腐配荞麦饭', both, ['vegetable','legume','whole'], '香菇、嫩豆腐、大豆、荞麦、糙米、上海青、盐、菜籽油', 9, 26],
  ['虾仁芦笋藜麦碗', both, ['fish','vegetable','whole'], '虾、芦笋、藜麦、柠檬、橄榄油、盐', 17, 38],
  ['茄汁白豆炖菜配米饭', both, ['legume','vegetable','staple'], '番茄、白芸豆、洋葱、胡萝卜、大米、盐、菜籽油', 8, 23],
  ['青椒牛柳配糙米饭', both, ['vegetable','red','whole'], '青椒、瘦牛肉、糙米、蒜、盐、菜籽油', 18, 39],
  ['木耳鸡蛋菠菜拌面', both, ['vegetable','egg','whole'], '木耳、鸡蛋、菠菜、全麦面条、小麦、盐、芝麻油', 8, 22],
  ['胡萝卜炖鸡配蒸红薯', both, ['vegetable','poultry','staple'], '鸡腿肉、胡萝卜、洋葱、红薯、菜籽油、盐', 11, 30],
  ['彩椒鹰嘴豆糙米饭', both, ['vegetable','legume','whole'], '彩椒、鹰嘴豆、糙米、孜然、盐、菜籽油', 8, 24],
  ['番茄鳕鱼配玉米', both, ['vegetable','fish','whole'], '番茄、鳕鱼、玉米、菜籽油、盐', 22, 46],
  ['白菜豆腐煲配小米饭', both, ['vegetable','legume','whole'], '白菜、豆腐、大豆、小米、香菇、盐、菜籽油', 9, 25],
  ['南瓜鸡丁杂粮碗', both, ['vegetable','poultry','whole'], '南瓜、青菜、鸡胸肉、糙米、小米、盐、菜籽油', 12, 29],
  ['毛豆香菇全麦面', both, ['vegetable','legume','whole'], '毛豆、大豆、香菇、青菜、全麦面条、小麦、芝麻油、盐', 9, 26],
  ['芹菜香干配紫米饭', both, ['vegetable','legume','whole'], '芹菜、豆腐干、大豆、紫米、大米、菜籽油、盐', 8, 22]
].map(([name, meals, tags, ingredients, home, demoDelivery], index) => ({
  id: `demo-${index + 1}`, name, meals, tags, ingredients, home, demoDelivery,
  demo: true, ingredientsConfirmed: false, deliverySamples: [], photo: '', notes: ''
}))

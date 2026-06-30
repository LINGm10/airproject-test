import { getUsers, setUsers, getRestaurants, setRestaurants, getReviews, setReviews, getFavorites, setFavorites, getHistory, setHistory } from './storage'

const mockUsers = [
  { id: 'u1', username: 'admin', email: 'admin@example.com', password: 'admin123', avatar: '', role: 'admin', isDisabled: false, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'u2', username: '张三', email: 'zhangsan@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-01-15T00:00:00.000Z' },
  { id: 'u3', username: '李四', email: 'lisi@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-02-01T00:00:00.000Z' },
  { id: 'u4', username: '王五', email: 'wangwu@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-02-20T00:00:00.000Z' },
  { id: 'u5', username: '赵六', email: 'zhaoliu@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-03-10T00:00:00.000Z' },
  { id: 'u6', username: '美食家小明', email: 'xiaoming@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-03-15T00:00:00.000Z' },
  { id: 'u7', username: '吃货小红', email: 'xiaohong@example.com', password: '123456', avatar: '', role: 'user', isDisabled: false, createdAt: '2026-04-01T00:00:00.000Z' },
  { id: 'u8', username: '禁测用户', email: 'banned@example.com', password: '123456', avatar: '', role: 'user', isDisabled: true, createdAt: '2026-04-10T00:00:00.000Z' }
]

const mockRestaurants = [
  { id: 'r1', name: '川味轩', coverImage: '', images: [], category: '川菜', area: '朝阳区', address: '朝阳区建国路88号', phone: '010-12345678', businessHours: '10:00-22:00', avgPrice: 80, rating: { taste: 4.5, environment: 4.0, service: 4.2, value: 4.3 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'r2', name: '粤港明珠', coverImage: '', images: [], category: '粤菜', area: '海淀区', address: '海淀区中关村大街1号', phone: '010-23456789', businessHours: '11:00-21:30', avgPrice: 150, rating: { taste: 4.6, environment: 4.5, service: 4.4, value: 4.0 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-02T00:00:00.000Z' },
  { id: 'r3', name: '东北人家', coverImage: '', images: [], category: '东北菜', area: '东城区', address: '东城区王府井大街100号', phone: '010-34567890', businessHours: '09:30-22:30', avgPrice: 65, rating: { taste: 4.3, environment: 3.5, service: 4.0, value: 4.6 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-05T00:00:00.000Z' },
  { id: 'r4', name: '江浙小馆', coverImage: '', images: [], category: '江浙菜', area: '西城区', address: '西城区金融街15号', phone: '010-45678901', businessHours: '11:00-21:00', avgPrice: 120, rating: { taste: 4.4, environment: 4.3, service: 4.1, value: 4.2 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-10T00:00:00.000Z' },
  { id: 'r5', name: '湘辣坊', coverImage: '', images: [], category: '湘菜', area: '朝阳区', address: '朝阳区三里屯路19号', phone: '010-56789012', businessHours: '10:00-23:00', avgPrice: 90, rating: { taste: 4.7, environment: 3.8, service: 4.0, value: 4.4 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-15T00:00:00.000Z' },
  { id: 'r6', name: '鲁味轩', coverImage: '', images: [], category: '鲁菜', area: '海淀区', address: '海淀区五道口路33号', phone: '010-67890123', businessHours: '10:30-21:30', avgPrice: 85, rating: { taste: 4.2, environment: 4.0, service: 4.3, value: 4.1 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-20T00:00:00.000Z' },
  { id: 'r7', name: '日料一番', coverImage: '', images: [], category: '日料', area: '朝阳区', address: '朝阳区亮马桥路50号', phone: '010-78901234', businessHours: '11:30-22:00', avgPrice: 200, rating: { taste: 4.8, environment: 4.6, service: 4.7, value: 3.8 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-01-25T00:00:00.000Z' },
  { id: 'r8', name: '韩式烤肉坊', coverImage: '', images: [], category: '韩餐', area: '海淀区', address: '海淀区学院路15号', phone: '010-89012345', businessHours: '10:00-22:30', avgPrice: 110, rating: { taste: 4.3, environment: 4.1, service: 4.0, value: 4.5 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-01T00:00:00.000Z' },
  { id: 'r9', name: '西域风情', coverImage: '', images: [], category: '西北菜', area: '丰台区', address: '丰台区丰台路99号', phone: '010-90123456', businessHours: '10:00-22:00', avgPrice: 75, rating: { taste: 4.5, environment: 3.6, service: 3.8, value: 4.7 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-05T00:00:00.000Z' },
  { id: 'r10', name: '闽南小吃坊', coverImage: '', images: [], category: '闽菜', area: '东城区', address: '东城区南锣鼓巷88号', phone: '010-01234567', businessHours: '09:00-21:00', avgPrice: 45, rating: { taste: 4.1, environment: 3.4, service: 4.0, value: 4.6 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-10T00:00:00.000Z' },
  { id: 'r11', name: '徽州味道', coverImage: '', images: [], category: '徽菜', area: '西城区', address: '西城区西单北大街66号', phone: '010-11223344', businessHours: '11:00-21:30', avgPrice: 130, rating: { taste: 4.4, environment: 4.2, service: 4.3, value: 4.0 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-15T00:00:00.000Z' },
  { id: 'r12', name: '云南过桥米线', coverImage: '', images: [], category: '云南菜', area: '海淀区', address: '海淀区魏公村路12号', phone: '010-22334455', businessHours: '09:30-21:30', avgPrice: 55, rating: { taste: 4.2, environment: 3.5, service: 3.9, value: 4.5 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-20T00:00:00.000Z' },
  { id: 'r13', name: '泰兰迪', coverImage: '', images: [], category: '泰国菜', area: '朝阳区', address: '朝阳区工体北路4号', phone: '010-33445566', businessHours: '11:00-22:00', avgPrice: 160, rating: { taste: 4.5, environment: 4.4, service: 4.2, value: 3.9 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-02-25T00:00:00.000Z' },
  { id: 'r14', name: '法式小馆', coverImage: '', images: [], category: '西餐', area: '东城区', address: '东城区东交民巷28号', phone: '010-44556677', businessHours: '11:30-22:00', avgPrice: 280, rating: { taste: 4.6, environment: 4.8, service: 4.7, value: 3.5 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-01T00:00:00.000Z' },
  { id: 'r15', name: '意面屋', coverImage: '', images: [], category: '西餐', area: '海淀区', address: '海淀区知春路29号', phone: '010-55667788', businessHours: '10:30-21:30', avgPrice: 95, rating: { taste: 4.1, environment: 4.0, service: 4.1, value: 4.2 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-05T00:00:00.000Z' },
  { id: 'r16', name: '老北京炸酱面', coverImage: '', images: [], category: '小吃', area: '西城区', address: '西城区什刹海胡同8号', phone: '010-66778899', businessHours: '08:00-20:00', avgPrice: 30, rating: { taste: 4.3, environment: 3.2, service: 4.0, value: 4.8 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-10T00:00:00.000Z' },
  { id: 'r17', name: '重庆火锅城', coverImage: '', images: [], category: '火锅', area: '朝阳区', address: '朝阳区望京西路55号', phone: '010-77889900', businessHours: '10:00-02:00', avgPrice: 120, rating: { taste: 4.7, environment: 4.0, service: 4.1, value: 4.3 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-15T00:00:00.000Z' },
  { id: 'r18', name: '潮汕牛肉火锅', coverImage: '', images: [], category: '火锅', area: '海淀区', address: '海淀区苏州街66号', phone: '010-88990011', businessHours: '11:00-22:30', avgPrice: 130, rating: { taste: 4.5, environment: 4.1, service: 4.3, value: 4.2 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-20T00:00:00.000Z' },
  { id: 'r19', name: '素心斋', coverImage: '', images: [], category: '素食', area: '东城区', address: '东城区雍和宫大街20号', phone: '010-99001122', businessHours: '10:30-20:30', avgPrice: 70, rating: { taste: 4.0, environment: 4.3, service: 4.2, value: 4.1 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-03-25T00:00:00.000Z' },
  { id: 'r20', name: '台湾卤肉饭店', coverImage: '', images: [], category: '台湾菜', area: '丰台区', address: '丰台区方庄路18号', phone: '010-10111213', businessHours: '10:00-21:00', avgPrice: 40, rating: { taste: 4.2, environment: 3.5, service: 4.0, value: 4.7 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-04-01T00:00:00.000Z' },
  { id: 'r21', name: '鲜到家海鲜', coverImage: '', images: [], category: '海鲜', area: '朝阳区', address: '朝阳区霄云路36号', phone: '010-14151617', businessHours: '10:30-22:00', avgPrice: 180, rating: { taste: 4.6, environment: 4.2, service: 4.0, value: 3.8 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-04-05T00:00:00.000Z' },
  { id: 'r22', name: '新疆烤串王', coverImage: '', images: [], category: '西北菜', area: '海淀区', address: '海淀区西三旗北路9号', phone: '010-18192021', businessHours: '17:00-02:00', avgPrice: 60, rating: { taste: 4.4, environment: 3.0, service: 3.5, value: 4.6 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-04-10T00:00:00.000Z' },
  { id: 'r23', name: '港式茶餐厅', coverImage: '', images: [], category: '粤菜', area: '西城区', address: '西城区新街口大街45号', phone: '010-22232425', businessHours: '08:00-22:00', avgPrice: 70, rating: { taste: 4.2, environment: 3.8, service: 4.1, value: 4.3 }, overallScore: 0, reviewCount: 0, isOnShelf: false, createdAt: '2026-04-15T00:00:00.000Z' },
  { id: 'r24', name: '小龙虾大排档', coverImage: '', images: [], category: '小吃', area: '朝阳区', address: '朝阳区簋街150号', phone: '010-26272829', businessHours: '16:00-04:00', avgPrice: 100, rating: { taste: 4.3, environment: 3.0, service: 3.5, value: 4.0 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-04-20T00:00:00.000Z' },
  { id: 'r25', name: '清真老字号', coverImage: '', images: [], category: '清真菜', area: '东城区', address: '东城区牛街12号', phone: '010-30313233', businessHours: '09:00-21:00', avgPrice: 65, rating: { taste: 4.4, environment: 3.6, service: 4.0, value: 4.4 }, overallScore: 0, reviewCount: 0, isOnShelf: true, createdAt: '2026-04-25T00:00:00.000Z' }
]

function generateReviews() {
  const reviews = []
  const userIds = ['u2', 'u3', 'u4', 'u5', 'u6', 'u7']
  const usernames = { u2: '张三', u3: '李四', u4: '王五', u5: '赵六', u6: '美食家小明', u7: '吃货小红' }
  const contents = [
    '非常好吃，味道正宗，服务也很周到，下次还会再来！',
    '环境不错，菜品精致，适合朋友聚餐。',
    '性价比很高，分量足，味道也不错。',
    '一般般吧，没有想象中的好，价格偏贵。',
    '强烈推荐！特别是他们家的招牌菜，一定要试。',
    '服务态度很好，上菜速度快，环境干净整洁。',
    '味道还可以，但感觉不如以前好吃了。',
    '位置很好找，装修很有特色，拍照好看。',
    '价格实惠，味道地道，经常来吃。',
    '食材新鲜，烹饪用心，是一家值得推荐的餐厅。',
    '高峰期需要排队，建议提前预约。',
    '份量适中，两个人吃刚好，味道挺好的。'
  ]
  const tagsList = [
    { recommended: ['招牌鱼'], avoid: [] },
    { recommended: ['红烧肉', '糖醋排骨'], avoid: ['凉菜'] },
    { recommended: ['麻辣烫'], avoid: [] },
    { recommended: ['炒饭', '汤'], avoid: ['甜点'] },
    { recommended: ['烤鸭', '春卷'], avoid: [] },
    { recommended: ['鱼香肉丝'], avoid: ['宫保鸡丁'] },
    { recommended: ['水煮鱼'], avoid: [] },
    { recommended: ['烤肉', '拌饭'], avoid: [] },
    { recommended: ['小笼包'], avoid: [] },
    { recommended: ['酸菜鱼', '回锅肉'], avoid: [] }
  ]
  let reviewId = 1
  const restaurantIds = mockRestaurants.filter(r => r.isOnShelf).map(r => r.id).slice(0, 20)

  restaurantIds.forEach(rid => {
    const numReviews = Math.floor(Math.random() * 4) + 2
    const usedUsers = new Set()
    for (let i = 0; i < numReviews; i++) {
      let uid
      do { uid = userIds[Math.floor(Math.random() * userIds.length)] } while (usedUsers.has(uid))
      usedUsers.add(uid)
      const taste = Number((3 + Math.random() * 2).toFixed(1))
      const env = Number((3 + Math.random() * 2).toFixed(1))
      const service = Number((3 + Math.random() * 2).toFixed(1))
      const value = Number((3 + Math.random() * 2).toFixed(1))
      const overall = Number(((taste + env + service + value) / 4).toFixed(1))
      const daysAgo = Math.floor(Math.random() * 60)
      const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString()
      reviews.push({
        id: `rev${reviewId++}`,
        restaurantId: rid,
        userId: uid,
        username: usernames[uid],
        userAvatar: '',
        rating: { taste, environment: env, service, value },
        overallScore: overall,
        content: contents[Math.floor(Math.random() * contents.length)],
        images: [],
        mealDate: new Date(Date.now() - (daysAgo + 1) * 86400000).toISOString().split('T')[0],
        tags: tagsList[Math.floor(Math.random() * tagsList.length)],
        likes: Math.floor(Math.random() * 20),
        likedBy: [],
        status: Math.random() > 0.2 ? 'approved' : 'pending',
        createdAt,
        updatedAt: createdAt
      })
    }
  })
  return reviews
}

function generateFavorites() {
  const favorites = []
  const userIds = ['u2', 'u3', 'u4', 'u5', 'u6']
  const restaurantIds = mockRestaurants.map(r => r.id).slice(0, 20)
  const used = new Set()
  userIds.forEach(uid => {
    const num = Math.floor(Math.random() * 4) + 1
    for (let i = 0; i < num; i++) {
      let rid
      let key
      do {
        rid = restaurantIds[Math.floor(Math.random() * restaurantIds.length)]
        key = `${uid}_${rid}`
      } while (used.has(key))
      used.add(key)
      favorites.push({
        userId: uid,
        restaurantId: rid,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000).toISOString()
      })
    }
  })
  return favorites
}

function generateHistory() {
  const history = []
  const userIds = ['u2', 'u3', 'u4', 'u5', 'u6', 'u7']
  const restaurantIds = mockRestaurants.map(r => r.id)
  const used = new Set()
  userIds.forEach(uid => {
    const num = Math.floor(Math.random() * 5) + 2
    for (let i = 0; i < num; i++) {
      let rid
      let key
      do {
        rid = restaurantIds[Math.floor(Math.random() * restaurantIds.length)]
        key = `${uid}_${rid}`
      } while (used.has(key))
      used.add(key)
      history.push({
        userId: uid,
        restaurantId: rid,
        viewedAt: new Date(Date.now() - Math.floor(Math.random() * 14) * 86400000).toISOString()
      })
    }
  })
  return history
}

const mockReviews = generateReviews()
const mockFavorites = generateFavorites()
const mockHistory = generateHistory()

export function initMockData() {
  if (!localStorage.getItem('app_users')) {
    const restaurants = mockRestaurants.map(r => {
      const reviews = mockReviews.filter(rev => rev.restaurantId === r.id)
      const totalScore = reviews.reduce((sum, rev) => sum + rev.overallScore, 0)
      const overall = reviews.length > 0 ? Number((totalScore / reviews.length).toFixed(1)) : 0
      return { ...r, overallScore: overall, reviewCount: reviews.length }
    })
    setUsers(mockUsers)
    setRestaurants(restaurants)
    setReviews(mockReviews)
    setFavorites(mockFavorites)
    setHistory(mockHistory)
  }
}

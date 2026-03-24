// 云函数：获取活动列表（支持筛选）
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const { timeFilter, levelFilter, page = 1, pageSize = 20 } = event
  
  try {
    // 构建查询条件
    let whereCondition = {
      status: _.in(['active', 'full']) // 只显示活跃和已满的活动
    }
    
    // 时间筛选
    const now = Date.now()
    if (timeFilter === 'today') {
      // 今天：从今天0点到明天0点
      const todayStart = new Date(new Date().setHours(0, 0, 0, 0)).getTime()
      const todayEnd = todayStart + 24 * 60 * 60 * 1000
      whereCondition.activityTime = _.gte(todayStart).and(_.lt(todayEnd))
    } else if (timeFilter === 'weekend') {
      // 本周末：本周六和周日
      const today = new Date()
      const dayOfWeek = today.getDay()
      const daysUntilSaturday = dayOfWeek === 0 ? 6 : 6 - dayOfWeek
      const saturdayStart = new Date(today.setHours(0, 0, 0, 0)).getTime() + daysUntilSaturday * 24 * 60 * 60 * 1000
      const sundayEnd = saturdayStart + 2 * 24 * 60 * 60 * 1000
      whereCondition.activityTime = _.gte(saturdayStart).and(_.lt(sundayEnd))
    } else {
      // 所有：只显示未过期的活动
      whereCondition.activityTime = _.gte(now)
    }
    
    // 水平筛选
    if (levelFilter && levelFilter !== 'all') {
      whereCondition.levelRequirement = levelFilter
    }
    
    // 查询活动列表
    const result = await db.collection('activities')
      .where(whereCondition)
      .orderBy('activityTime', 'asc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()
    
    // 获取总数
    const countResult = await db.collection('activities')
      .where(whereCondition)
      .count()
    
    return {
      success: true,
      data: result.data,
      total: countResult.total,
      page,
      pageSize,
      hasMore: page * pageSize < countResult.total
    }
  } catch (error) {
    console.error('获取活动列表失败：', error)
    return {
      success: false,
      errMsg: error.message
    }
  }
}

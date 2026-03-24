// 云函数：定时检查并更新活动状态
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const now = Date.now()
  
  try {
    // 查找所有需要更新状态的活动
    const activities = await db.collection('activities')
      .where({
        status: 'active',
        activityTime: db.command.lt(now)
      })
      .get()
    
    // 批量更新为已过期
    const updatePromises = activities.data.map(activity => {
      return db.collection('activities')
        .doc(activity._id)
        .update({
          data: {
            status: 'expired',
            updateTime: db.serverDate()
          }
        })
    })
    
    await Promise.all(updatePromises)
    
    return {
      success: true,
      updated: activities.data.length,
      message: `已更新 ${activities.data.length} 个活动状态`
    }
  } catch (error) {
    console.error('检查活动状态失败：', error)
    return {
      success: false,
      errMsg: error.message
    }
  }
}

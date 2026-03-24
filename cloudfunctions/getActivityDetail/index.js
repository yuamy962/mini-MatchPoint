// 云函数：获取活动详情
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const { activityId } = event
  const wxContext = cloud.getWXContext()
  
  try {
    if (!activityId) {
      return {
        success: false,
        errMsg: '活动ID不能为空'
      }
    }
    
    // 查询活动详情
    const result = await db.collection('activities')
      .doc(activityId)
      .get()
    
    if (!result.data) {
      return {
        success: false,
        errMsg: '活动不存在'
      }
    }
    
    // 判断当前用户是否为发布者
    const isCreator = result.data._openid === wxContext.OPENID
    
    // 判断当前用户是否已报名
    const hasJoined = result.data.participants.some(
      p => p.openid === wxContext.OPENID
    )
    
    return {
      success: true,
      data: {
        ...result.data,
        isCreator,
        hasJoined
      }
    }
  } catch (error) {
    console.error('获取活动详情失败：', error)
    return {
      success: false,
      errMsg: error.message
    }
  }
}

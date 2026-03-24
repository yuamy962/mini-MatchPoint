// 云函数：报名活动
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { activityId } = event
  
  try {
    if (!activityId) {
      return {
        success: false,
        errMsg: '活动ID不能为空'
      }
    }
    
    // 获取活动信息
    const activity = await db.collection('activities')
      .doc(activityId)
      .get()
    
    if (!activity.data) {
      return {
        success: false,
        errMsg: '活动不存在'
      }
    }
    
    // 检查活动状态
    if (activity.data.status === 'expired') {
      return {
        success: false,
        errMsg: '活动已过期，无法报名'
      }
    }
    
    if (activity.data.status === 'full') {
      return {
        success: false,
        errMsg: '活动已满员，无法报名'
      }
    }
    
    // 检查是否已报名
    const hasJoined = activity.data.participants.some(
      p => p.openid === wxContext.OPENID
    )
    
    if (hasJoined) {
      return {
        success: false,
        errMsg: '您已报名该活动'
      }
    }
    
    // 检查是否为发布者
    if (activity.data._openid === wxContext.OPENID) {
      return {
        success: false,
        errMsg: '发布者无需报名'
      }
    }
    
    // 检查人数限制
    if (activity.data.participants.length >= activity.data.maxParticipants) {
      // 更新活动状态为已满
      await db.collection('activities')
        .doc(activityId)
        .update({
          data: {
            status: 'full',
            updateTime: db.serverDate()
          }
        })
      
      return {
        success: false,
        errMsg: '活动已满员，无法报名'
      }
    }
    
    // 获取用户信息
    const userInfo = await cloud.openapi.userInfo.get({
      openid: wxContext.OPENID
    })
    
    // 添加参与者
    const participant = {
      openid: wxContext.OPENID,
      nickName: userInfo.nickName || '微信用户',
      avatarUrl: userInfo.avatarUrl || '',
      joinTime: Date.now()
    }
    
    // 更新活动参与者列表
    const updateData = {
      participants: _.push(participant),
      updateTime: db.serverDate()
    }
    
    // 如果报名后达到人数上限，更新状态为已满
    if (activity.data.participants.length + 1 >= activity.data.maxParticipants) {
      updateData.status = 'full'
    }
    
    await db.collection('activities')
      .doc(activityId)
      .update({
        data: updateData
      })
    
    return {
      success: true,
      message: '报名成功'
    }
  } catch (error) {
    console.error('报名活动失败：', error)
    return {
      success: false,
      errMsg: error.message || '报名失败，请重试'
    }
  }
}

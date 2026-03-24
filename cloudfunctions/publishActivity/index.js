// 云函数：发布活动
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const {
    activityTime,
    location,
    feeType,
    feeAmount,
    maxParticipants,
    levelRequirement,
    remark,
    contactInfo
  } = event
  
  try {
    // 参数验证
    if (!activityTime || !location || !feeType || !maxParticipants || !levelRequirement) {
      return {
        success: false,
        errMsg: '请填写完整的活动信息'
      }
    }
    
    // 验证联系方式（至少填写一种）
    if (!contactInfo || (!contactInfo.wechatId && !contactInfo.qrCodeUrl)) {
      return {
        success: false,
        errMsg: '请至少填写一种联系方式（微信号或群二维码）'
      }
    }
    
    // 验证活动时间不能是过去时间
    if (activityTime < Date.now()) {
      return {
        success: false,
        errMsg: '活动时间不能早于当前时间'
      }
    }
    
    // 获取用户信息
    const userInfo = await cloud.openapi.userInfo.get({
      openid: wxContext.OPENID
    })
    
    // 创建活动数据
    const activityData = {
      _openid: wxContext.OPENID,
      creatorInfo: {
        nickName: userInfo.nickName || '微信用户',
        avatarUrl: userInfo.avatarUrl || ''
      },
      activityTime,
      location,
      feeType,
      feeAmount: feeType === 'fixed' ? feeAmount : 0,
      maxParticipants: parseInt(maxParticipants),
      levelRequirement,
      remark: remark || '',
      participants: [], // 初始参与者列表为空
      contactInfo,
      status: 'active',
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    }
    
    // 插入数据库
    const result = await db.collection('activities').add({
      data: activityData
    })
    
    return {
      success: true,
      activityId: result._id,
      message: '活动发布成功'
    }
  } catch (error) {
    console.error('发布活动失败：', error)
    return {
      success: false,
      errMsg: error.message || '发布活动失败，请重试'
    }
  }
}

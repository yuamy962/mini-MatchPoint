// 云函数：更新活动状态（组织者管理功能）
const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { activityId, action } = event
  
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
    
    // 验证是否为发布者
    if (activity.data._openid !== wxContext.OPENID) {
      return {
        success: false,
        errMsg: '只有发布者可以管理活动'
      }
    }
    
    let updateData = {
      updateTime: db.serverDate()
    }
    
    // 根据操作类型更新状态
    switch (action) {
      case 'end':
        // 提前结束活动
        updateData.status = 'expired'
        break
      case 'cancel':
        // 取消活动（删除）
        await db.collection('activities')
          .doc(activityId)
          .remove()
        return {
          success: true,
          message: '活动已取消'
        }
      case 'reopen':
        // 重新开放报名（如果之前是已满状态）
        if (activity.data.status === 'full') {
          updateData.status = 'active'
        } else {
          return {
            success: false,
            errMsg: '只能重新开放已满员的活动'
          }
        }
        break
      default:
        return {
          success: false,
          errMsg: '无效的操作类型'
        }
    }
    
    // 更新活动状态
    await db.collection('activities')
      .doc(activityId)
      .update({
        data: updateData
      })
    
    return {
      success: true,
      message: '操作成功'
    }
  } catch (error) {
    console.error('更新活动状态失败：', error)
    return {
      success: false,
      errMsg: error.message || '操作失败，请重试'
    }
  }
}

// pages/detail/detail.js
const app = getApp();

Page({
  data: {
    activityId: '',
    activity: null,
    loading: true,
    isCreator: false,
    hasJoined: false,
    
    // 枚举映射
    feeTypeMap: {
      'aa': 'AA制',
      'fixed': '固定费用',
      'free': '免费'
    },
    levelMap: {
      'beginner': '新手',
      'intermediate': '中级',
      'advanced': '高手'
    },
    statusMap: {
      'active': '可报名',
      'full': '已满员',
      'expired': '已过期'
    }
  },

  onLoad: function(options) {
    if (options.id) {
      this.setData({
        activityId: options.id
      });
      this.loadActivityDetail();
    }
  },

  onShow: function() {
    // 从其他页面返回时刷新详情
    if (this.data.activityId) {
      this.loadActivityDetail();
    }
  },

  loadActivityDetail: function() {
    this.setData({ loading: true });

    wx.cloud.callFunction({
      name: 'getActivityDetail',
      data: {
        activityId: this.data.activityId
      }
    }).then(res => {
      console.log('获取活动详情成功：', res);
      
      if (res.result.success) {
        const activity = res.result.data;
        this.setData({
          activity: {
            ...activity,
            feeTypeText: this.data.feeTypeMap[activity.feeType],
            levelText: this.data.levelMap[activity.levelRequirement],
            statusText: this.data.statusMap[activity.status],
            timeText: this.formatTime(activity.activityTime),
            participantsText: `${activity.participants.length}/${activity.maxParticipants}`
          },
          isCreator: res.result.data.isCreator,
          hasJoined: res.result.data.hasJoined,
          loading: false
        });
      } else {
        wx.showToast({
          title: res.result.errMsg || '加载失败',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    }).catch(err => {
      console.error('获取活动详情失败：', err);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      this.setData({ loading: false });
    });
  },

  formatTime: function(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');
    
    return `${year}年${month}月${day}日 ${hour}:${minute}`;
  },

  onLocationTap: function() {
    const location = this.data.activity.location;
    wx.openLocation({
      latitude: location.latitude,
      longitude: location.longitude,
      name: location.name,
      address: location.address,
      scale: 15
    });
  },

  onJoinActivity: function() {
    if (this.data.activity.status !== 'active') {
      wx.showToast({
        title: '活动已结束或已满员',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认报名',
      content: '确定要报名参加这个活动吗？',
      success: (res) => {
        if (res.confirm) {
          this.joinActivity();
        }
      }
    });
  },

  joinActivity: function() {
    wx.showLoading({
      title: '报名中...'
    });

    wx.cloud.callFunction({
      name: 'joinActivity',
      data: {
        activityId: this.data.activityId
      }
    }).then(res => {
      wx.hideLoading();
      console.log('报名成功：', res);
      
      if (res.result.success) {
        wx.showToast({
          title: '报名成功',
          icon: 'success'
        });
        // 刷新详情
        this.loadActivityDetail();
      } else {
        wx.showToast({
          title: res.result.errMsg || '报名失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('报名失败：', err);
      wx.showToast({
        title: '报名失败，请重试',
        icon: 'none'
      });
    });
  },

  onCopyWechatId: function() {
    const wechatId = this.data.activity.contactInfo.wechatId;
    if (wechatId) {
      wx.setClipboardData({
        data: wechatId,
        success: () => {
          wx.showToast({
            title: '微信号已复制',
            icon: 'success'
          });
        }
      });
    }
  },

  onPreviewQRCode: function() {
    const qrCodeUrl = this.data.activity.contactInfo.qrCodeUrl;
    if (qrCodeUrl) {
      wx.previewImage({
        urls: [qrCodeUrl],
        current: qrCodeUrl
      });
    }
  },

  onManageActivity: function() {
    const that = this;
    wx.showActionSheet({
      itemList: ['提前结束活动', '取消活动'],
      success: function(res) {
        if (res.tapIndex === 0) {
          that.endActivity();
        } else if (res.tapIndex === 1) {
          that.cancelActivity();
        }
      }
    });
  },

  endActivity: function() {
    wx.showModal({
      title: '提前结束',
      content: '确定要提前结束这个活动吗？',
      success: (res) => {
        if (res.confirm) {
          this.updateActivityStatus('end');
        }
      }
    });
  },

  cancelActivity: function() {
    wx.showModal({
      title: '取消活动',
      content: '确定要取消这个活动吗？取消后将无法恢复。',
      confirmText: '确定取消',
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          this.updateActivityStatus('cancel');
        }
      }
    });
  },

  updateActivityStatus: function(action) {
    wx.showLoading({
      title: '处理中...'
    });

    wx.cloud.callFunction({
      name: 'updateActivityStatus',
      data: {
        activityId: this.data.activityId,
        action: action
      }
    }).then(res => {
      wx.hideLoading();
      
      if (res.result.success) {
        wx.showToast({
          title: '操作成功',
          icon: 'success'
        });
        
        if (action === 'cancel') {
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          this.loadActivityDetail();
        }
      } else {
        wx.showToast({
          title: res.result.errMsg || '操作失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      wx.hideLoading();
      console.error('操作失败：', err);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    });
  }
});

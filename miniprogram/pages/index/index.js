// pages/index/index.js
const app = getApp();

Page({
  data: {
    // 筛选条件
    timeFilter: 'all',
    levelFilter: 'all',
    timeOptions: [
      { value: 'all', label: '所有' },
      { value: 'today', label: '今天' },
      { value: 'weekend', label: '本周末' }
    ],
    levelOptions: [
      { value: 'all', label: '全部' },
      { value: 'beginner', label: '新手' },
      { value: 'intermediate', label: '中级' },
      { value: 'advanced', label: '高手' }
    ],
    
    // 活动列表
    activities: [],
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    
    // 用户信息
    userInfo: null,
    hasUserInfo: false,
    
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

  onLoad: function() {
    this.checkUserInfo();
    this.loadActivities();
  },

  onShow: function() {
    // 从其他页面返回时刷新列表
    if (this.data.activities.length > 0) {
      this.refreshActivities();
    }
  },

  onPullDownRefresh: function() {
    this.refreshActivities();
  },

  onReachBottom: function() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore();
    }
  },

  checkUserInfo: function() {
    if (app.globalData.hasUserInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true
      });
    } else {
      app.getUserInfo((userInfo) => {
        this.setData({
          userInfo: userInfo,
          hasUserInfo: true
        });
      });
    }
  },

  onTimeFilterChange: function(e) {
    const value = e.detail.value;
    const timeFilter = this.data.timeOptions[value].value;
    this.setData({
      timeFilter: timeFilter
    });
    this.refreshActivities();
  },

  onLevelFilterChange: function(e) {
    const value = e.detail.value;
    const levelFilter = this.data.levelOptions[value].value;
    this.setData({
      levelFilter: levelFilter
    });
    this.refreshActivities();
  },

  refreshActivities: function() {
    this.setData({
      page: 1,
      activities: [],
      hasMore: true
    });
    this.loadActivities();
  },

  loadActivities: function() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    wx.cloud.callFunction({
      name: 'getActivities',
      data: {
        timeFilter: this.data.timeFilter,
        levelFilter: this.data.levelFilter,
        page: this.data.page,
        pageSize: this.data.pageSize
      }
    }).then(res => {
      console.log('获取活动列表成功：', res);
      
      if (res.result.success) {
        const activities = res.result.data.map(activity => {
          return {
            ...activity,
            feeTypeText: this.data.feeTypeMap[activity.feeType] || activity.feeType,
            levelText: this.data.levelMap[activity.levelRequirement] || activity.levelRequirement,
            statusText: this.data.statusMap[activity.status] || activity.status,
            timeText: this.formatTime(activity.activityTime),
            participantsText: `${activity.participants.length}/${activity.maxParticipants}`
          };
        });

        this.setData({
          activities: this.data.page === 1 ? activities : this.data.activities.concat(activities),
          hasMore: res.result.hasMore,
          loading: false
        });

        if (this.data.page === 1) {
          wx.stopPullDownRefresh();
        }
      } else {
        wx.showToast({
          title: res.result.errMsg || '加载失败',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    }).catch(err => {
      console.error('获取活动列表失败：', err);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      this.setData({ loading: false });
    });
  },

  loadMore: function() {
    this.setData({
      page: this.data.page + 1
    });
    this.loadActivities();
  },

  formatTime: function(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    
    if (date >= today && date < tomorrow) {
      return `今天 ${timeStr}`;
    } else if (date >= tomorrow && date < new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000)) {
      return `明天 ${timeStr}`;
    } else {
      return `${month}月${day}日 ${timeStr}`;
    }
  },

  onActivityTap: function(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    });
  },

  onPublishTap: function() {
    if (!this.data.hasUserInfo) {
      wx.showModal({
        title: '提示',
        content: '请先授权登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/auth/auth'
            });
          }
        }
      });
      return;
    }

    wx.navigateTo({
      url: '/pages/publish/publish'
    });
  }
});

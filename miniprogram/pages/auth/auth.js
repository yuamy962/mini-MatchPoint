// pages/auth/auth.js
Page({
  data: {
    canIUse: wx.canIUse('button.open-type.getUserInfo')
  },

  onLoad: function() {
    this.checkAuth();
  },

  checkAuth: function() {
    const app = getApp();
    if (app.globalData.hasUserInfo) {
      this.redirectToHome();
    }
  },

  onGetUserInfo: function(e) {
    console.log('用户授权结果：', e);
    
    if (e.detail.userInfo) {
      const app = getApp();
      app.globalData.userInfo = e.detail.userInfo;
      app.globalData.hasUserInfo = true;
      
      wx.showToast({
        title: '授权成功',
        icon: 'success',
        duration: 1500
      });
      
      setTimeout(() => {
        this.redirectToHome();
      }, 1500);
    } else {
      wx.showToast({
        title: '授权失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  redirectToHome: function() {
    wx.redirectTo({
      url: '/pages/index/index',
      fail: () => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }
    });
  }
});

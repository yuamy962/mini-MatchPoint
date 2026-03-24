// app.js
App({
  onLaunch: function () {
    this.globalData = {
      env: "cloud1-7gp38lfcfc15911a",
      userInfo: null,
      hasUserInfo: false
    };
    
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
      console.log('云开发初始化成功');
    }
    
    this.checkUserAuth();
  },

  checkUserAuth: function() {
    const that = this;
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userInfo']) {
          wx.getUserInfo({
            success: (res) => {
              that.globalData.userInfo = res.userInfo;
              that.globalData.hasUserInfo = true;
              console.log('用户已授权，用户信息：', res.userInfo);
              
              if (that.userInfoReadyCallback) {
                that.userInfoReadyCallback(res.userInfo);
              }
            },
            fail: (err) => {
              console.error('获取用户信息失败：', err);
            }
          });
        } else {
          console.log('用户未授权');
        }
      },
      fail: (err) => {
        console.error('获取设置失败：', err);
      }
    });
  },

  getUserInfo: function(callback) {
    if (this.globalData.hasUserInfo) {
      callback(this.globalData.userInfo);
    } else {
      this.userInfoReadyCallback = callback;
    }
  }
});

// pages/publish/publish.js
const app = getApp();

Page({
  data: {
    // 表单数据
    activityTime: '',
    activityDate: '',
    activityTimeStr: '',
    location: null,
    feeType: 'aa',
    feeAmount: '',
    maxParticipants: 4,
    levelRequirement: 'intermediate',
    remark: '',
    wechatId: '',
    qrCodeUrl: '',
    
    // 选项
    feeTypes: [
      { value: 'aa', label: 'AA制' },
      { value: 'fixed', label: '固定费用' },
      { value: 'free', label: '免费' }
    ],
    levels: [
      { value: 'beginner', label: '新手' },
      { value: 'intermediate', label: '中级' },
      { value: 'advanced', label: '高手' }
    ],
    
    // UI状态
    submitting: false
  },

  onLoad: function() {
    // 设置默认日期为今天
    const today = new Date();
    const dateStr = this.formatDate(today);
    this.setData({
      activityDate: dateStr
    });
  },

  formatDate: function(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  onDateChange: function(e) {
    this.setData({
      activityDate: e.detail.value
    });
  },

  onTimeChange: function(e) {
    this.setData({
      activityTimeStr: e.detail.value
    });
  },

  onChooseLocation: function() {
    const that = this;
    wx.chooseLocation({
      success: function(res) {
        console.log('选择地点：', res);
        that.setData({
          location: {
            name: res.name,
            address: res.address,
            latitude: res.latitude,
            longitude: res.longitude
          }
        });
      },
      fail: function(err) {
        console.error('选择地点失败：', err);
        if (err.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '提示',
            content: '需要授权位置信息才能选择地点',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting();
              }
            }
          });
        }
      }
    });
  },

  onFeeTypeChange: function(e) {
    const value = e.detail.value;
    this.setData({
      feeType: this.data.feeTypes[value].value
    });
  },

  onFeeAmountInput: function(e) {
    this.setData({
      feeAmount: e.detail.value
    });
  },

  onParticipantsChange: function(e) {
    this.setData({
      maxParticipants: parseInt(e.detail.value) || 4
    });
  },

  onLevelChange: function(e) {
    const value = e.detail.value;
    this.setData({
      levelRequirement: this.data.levels[value].value
    });
  },

  onRemarkInput: function(e) {
    this.setData({
      remark: e.detail.value
    });
  },

  onWechatIdInput: function(e) {
    this.setData({
      wechatId: e.detail.value
    });
  },

  onChooseQRCode: function() {
    const that = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function(res) {
        const tempFilePath = res.tempFilePaths[0];
        wx.showLoading({
          title: '上传中...'
        });
        
        // 上传到云存储
        const cloudPath = `qrcode/${Date.now()}_${Math.random().toString(36).slice(2)}.png`;
        wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: tempFilePath
        }).then(uploadRes => {
          console.log('上传成功：', uploadRes);
          that.setData({
            qrCodeUrl: uploadRes.fileID
          });
          wx.hideLoading();
          wx.showToast({
            title: '上传成功',
            icon: 'success'
          });
        }).catch(err => {
          console.error('上传失败：', err);
          wx.hideLoading();
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
        });
      }
    });
  },

  onPreviewQRCode: function() {
    if (this.data.qrCodeUrl) {
      wx.previewImage({
        urls: [this.data.qrCodeUrl],
        current: this.data.qrCodeUrl
      });
    }
  },

  validateForm: function() {
    if (!this.data.activityDate || !this.data.activityTimeStr) {
      wx.showToast({
        title: '请选择活动时间',
        icon: 'none'
      });
      return false;
    }

    if (!this.data.location) {
      wx.showToast({
        title: '请选择活动地点',
        icon: 'none'
      });
      return false;
    }

    if (this.data.feeType === 'fixed' && !this.data.feeAmount) {
      wx.showToast({
        title: '请输入费用金额',
        icon: 'none'
      });
      return false;
    }

    if (!this.data.maxParticipants || this.data.maxParticipants < 2) {
      wx.showToast({
        title: '人数至少2人',
        icon: 'none'
      });
      return false;
    }

    if (!this.data.wechatId && !this.data.qrCodeUrl) {
      wx.showToast({
        title: '请至少填写一种联系方式',
        icon: 'none'
      });
      return false;
    }

    return true;
  },

  onSubmit: function() {
    if (this.data.submitting) return;
    
    if (!this.validateForm()) return;

    // 组合日期和时间
    const activityTime = new Date(`${this.data.activityDate} ${this.data.activityTimeStr}`).getTime();
    
    // 验证时间不能是过去
    if (activityTime < Date.now()) {
      wx.showToast({
        title: '活动时间不能早于当前时间',
        icon: 'none'
      });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({
      title: '发布中...'
    });

    wx.cloud.callFunction({
      name: 'publishActivity',
      data: {
        activityTime: activityTime,
        location: this.data.location,
        feeType: this.data.feeType,
        feeAmount: parseFloat(this.data.feeAmount) || 0,
        maxParticipants: this.data.maxParticipants,
        levelRequirement: this.data.levelRequirement,
        remark: this.data.remark,
        contactInfo: {
          wechatId: this.data.wechatId,
          qrCodeUrl: this.data.qrCodeUrl
        }
      }
    }).then(res => {
      console.log('发布成功：', res);
      wx.hideLoading();
      
      if (res.result.success) {
        wx.showToast({
          title: '发布成功',
          icon: 'success',
          duration: 2000
        });
        
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          });
        }, 2000);
      } else {
        wx.showToast({
          title: res.result.errMsg || '发布失败',
          icon: 'none'
        });
        this.setData({ submitting: false });
      }
    }).catch(err => {
      console.error('发布失败：', err);
      wx.hideLoading();
      wx.showToast({
        title: '发布失败，请重试',
        icon: 'none'
      });
      this.setData({ submitting: false });
    });
  }
});

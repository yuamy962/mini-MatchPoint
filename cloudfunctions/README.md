# 云函数说明文档

## 云函数列表

本项目包含以下云函数：

### 1. getActivities
**功能**：获取活动列表（支持筛选）

**调用示例**：
```javascript
wx.cloud.callFunction({
  name: 'getActivities',
  data: {
    timeFilter: 'all', // 'all' | 'today' | 'weekend'
    levelFilter: 'all', // 'all' | 'beginner' | 'intermediate' | 'advanced'
    page: 1,
    pageSize: 20
  }
})
```

**返回数据**：
```javascript
{
  success: true,
  data: [...], // 活动列表
  total: 100, // 总数
  page: 1,
  pageSize: 20,
  hasMore: true // 是否还有更多
}
```

---

### 2. getActivityDetail
**功能**：获取活动详情

**调用示例**：
```javascript
wx.cloud.callFunction({
  name: 'getActivityDetail',
  data: {
    activityId: 'xxx'
  }
})
```

**返回数据**：
```javascript
{
  success: true,
  data: {
    ...activityData,
    isCreator: false, // 是否为发布者
    hasJoined: false  // 是否已报名
  }
}
```

---

### 3. publishActivity
**功能**：发布活动

**调用示例**：
```javascript
wx.cloud.callFunction({
  name: 'publishActivity',
  data: {
    activityTime: 1234567890000, // 时间戳
    location: {
      name: '某某羽毛球馆',
      address: '详细地址',
      latitude: 39.9042,
      longitude: 116.4074
    },
    feeType: 'aa', // 'aa' | 'fixed' | 'free'
    feeAmount: 50, // 固定费用时填写
    maxParticipants: 4,
    levelRequirement: 'intermediate', // 'beginner' | 'intermediate' | 'advanced'
    remark: '备注信息',
    contactInfo: {
      wechatId: 'xxx', // 微信号（选填）
      qrCodeUrl: 'cloud://xxx' // 群二维码（选填）
    }
  }
})
```

**返回数据**：
```javascript
{
  success: true,
  activityId: 'xxx',
  message: '活动发布成功'
}
```

---

### 4. joinActivity
**功能**：报名活动

**调用示例**：
```javascript
wx.cloud.callFunction({
  name: 'joinActivity',
  data: {
    activityId: 'xxx'
  }
})
```

**返回数据**：
```javascript
{
  success: true,
  message: '报名成功'
}
```

---

### 5. updateActivityStatus
**功能**：更新活动状态（组织者管理）

**调用示例**：
```javascript
wx.cloud.callFunction({
  name: 'updateActivityStatus',
  data: {
    activityId: 'xxx',
    action: 'end' // 'end' | 'cancel' | 'reopen'
  }
})
```

**action 说明**：
- `end` - 提前结束活动
- `cancel` - 取消活动（删除）
- `reopen` - 重新开放报名（仅限已满员的活动）

**返回数据**：
```javascript
{
  success: true,
  message: '操作成功'
}
```

---

## 枚举值说明

### feeType（费用类型）
- `aa` - AA制（平摊费用）
- `fixed` - 固定费用
- `free` - 免费

### levelRequirement（水平要求）
- `beginner` - 新手
- `intermediate` - 中级
- `advanced` - 高手

### status（活动状态）
- `active` - 活跃（可报名）
- `full` - 已满员
- `expired` - 已过期

---

## 部署指南

### 方法一：批量部署（推荐）

1. 在微信开发者工具中，右键点击 `cloudfunctions` 目录
2. 选择"上传并部署：云端安装依赖"
3. 等待所有云函数部署完成

### 方法二：单个部署

1. 右键点击具体的云函数目录（如 `getActivities`）
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成

### 方法三：命令行部署

```bash
# 进入云函数目录
cd cloudfunctions/getActivities

# 安装依赖
npm install

# 使用微信开发者工具部署
```

---

## 错误处理

所有云函数统一返回格式：

**成功**：
```javascript
{
  success: true,
  data: {...}, // 或其他字段
  message: '操作成功'
}
```

**失败**：
```javascript
{
  success: false,
  errMsg: '错误信息'
}
```

---

## 注意事项

1. **环境配置**：确保 `miniprogram/app.js` 中已正确配置云环境ID
2. **权限验证**：部分操作需要验证用户身份（如发布、报名）
3. **并发控制**：报名功能已实现并发控制，防止超额报名
4. **错误日志**：云函数错误会记录在云开发控制台的日志中
5. **枚举值**：所有枚举字段使用英文小写，前端需要做中英文映射

---

## 开发建议

1. **本地测试**：使用微信开发者工具的云函数测试功能
2. **日志查看**：在云开发控制台查看云函数调用日志
3. **性能监控**：关注云函数执行时间和调用次数
4. **版本管理**：重要更新前建议备份云函数代码

---

**文档版本**：v1.1
**更新时间**：2026-03-24
**更新内容**：统一枚举值为英文格式

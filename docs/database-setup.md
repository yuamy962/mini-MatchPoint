# 数据库初始化配置文档

## 1. 云开发环境配置

### 1.1 创建云开发环境
1. 打开微信开发者工具
2. 点击顶部工具栏的"云开发"按钮
3. 如果是首次使用，点击"开通云开发"
4. 创建一个新的云环境（建议命名：`matchpoint-dev`）
5. 等待环境创建完成（约1-2分钟）

### 1.2 配置环境ID
创建完成后，将环境ID填入 `miniprogram/app.js` 文件：

```javascript
// miniprogram/app.js
App({
  onLaunch: function () {
    this.globalData = {
      env: "你的环境ID", // 在这里填入云环境ID
    };
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
    }
  },
});
```

---

## 2. 数据库集合创建

### 2.1 创建 activities 集合

1. 在微信开发者工具中，点击"云开发"按钮
2. 进入"数据库"标签
3. 点击"添加集合"
4. 集合名称：`activities`
5. 点击"确定"创建

### 2.2 数据库权限设置

在 `activities` 集合的权限设置中，配置如下：

```json
{
  "read": true,
  "write": "doc._openid == auth.openid"
}
```

**权限说明：**
- `read: true` - 所有用户可以读取活动列表和详情
- `write: "doc._openid == auth.openid"` - 只有创建者可以修改自己的活动

---

## 3. 数据库索引配置

为了提升查询性能，需要为 `activities` 集合创建索引：

### 3.1 创建索引步骤
1. 进入 `activities` 集合
2. 点击"索引管理"标签
3. 点击"添加索引"

### 3.2 推荐索引配置

**索引1：活动时间索引**
- 字段：`activityTime`
- 类型：升序 (1)
- 用途：按时间排序查询

**索引2：状态索引**
- 字段：`status`
- 类型：升序 (1)
- 用途：筛选活动状态

**索引3：水平要求索引**
- 字段：`levelRequirement`
- 类型：升序 (1)
- 用途：按水平筛选

**索引4：复合索引（推荐）**
- 字段：`status`, `activityTime`
- 类型：升序 (1), 升序 (1)
- 用途：同时按状态和时间查询（最常用）

---

## 4. 云函数部署

### 4.1 部署所有云函数

已创建的云函数列表：
- `getActivities` - 获取活动列表
- `getActivityDetail` - 获取活动详情
- `publishActivity` - 发布活动
- `joinActivity` - 报名活动
- `updateActivityStatus` - 更新活动状态

### 4.2 部署步骤

**方法一：通过开发者工具部署**
1. 在微信开发者工具中，右键点击 `cloudfunctions` 目录
2. 选择"上传并部署：云端安装依赖"
3. 等待所有云函数部署完成

**方法二：单个云函数部署**
1. 右键点击具体的云函数目录（如 `getActivities`）
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成

**方法三：使用命令行部署**
```bash
# 进入云函数目录
cd cloudfunctions/getActivities

# 安装依赖
npm install

# 返回项目根目录，使用微信开发者工具部署
```

### 4.3 验证部署

部署完成后，在"云开发 > 云函数"中可以看到所有已部署的函数，状态应为"部署成功"。

---

## 5. 云存储配置

### 5.1 创建存储目录结构

在"云开发 > 云存储"中，建议创建以下目录：
- `qrcode/` - 存储群二维码图片
- `avatar/` - 存储用户头像（如需）

### 5.2 存储权限设置

默认权限配置：
```json
{
  "read": true,
  "write": "auth.openid != null"
}
```

**权限说明：**
- 所有人可读取
- 登录用户可上传

---

## 6. 数据库字段说明

### activities 集合字段详解

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| _id | String | 自动 | 活动唯一标识 |
| _openid | String | 自动 | 发布者OpenID |
| creatorInfo | Object | 是 | 发布者信息 |
| creatorInfo.nickName | String | 是 | 发布者昵称 |
| creatorInfo.avatarUrl | String | 是 | 发布者头像 |
| activityTime | Number | 是 | 活动时间（时间戳） |
| location | Object | 是 | 活动地点 |
| location.name | String | 是 | 场地名称 |
| location.address | String | 是 | 详细地址 |
| location.latitude | Number | 是 | 纬度 |
| location.longitude | Number | 是 | 经度 |
| feeType | String | 是 | 费用类型：aa/fixed/free |
| feeAmount | Number | 否 | 费用金额（固定费用时使用） |
| maxParticipants | Number | 是 | 人数限制 |
| levelRequirement | String | 是 | 水平要求：beginner/intermediate/advanced |
| remark | String | 否 | 活动备注 |
| participants | Array | 是 | 参与者列表 |
| participants[].openid | String | 是 | 参与者OpenID |
| participants[].nickName | String | 是 | 参与者昵称 |
| participants[].avatarUrl | String | 是 | 参与者头像 |
| participants[].joinTime | Number | 是 | 报名时间 |
| contactInfo | Object | 是 | 联系方式 |
| contactInfo.wechatId | String | 否 | 微信号 |
| contactInfo.qrCodeUrl | String | 否 | 群二维码URL |
| status | String | 是 | 活动状态：active/full/expired |
| createTime | Date | 自动 | 创建时间 |
| updateTime | Date | 自动 | 更新时间 |

---

## 7. 测试数据

### 7.1 插入测试数据

可以在云开发控制台手动插入测试数据，或使用以下代码在小程序中插入：

```javascript
// 测试数据示例
const testActivity = {
  creatorInfo: {
    nickName: "测试用户",
    avatarUrl: "https://example.com/avatar.png"
  },
  activityTime: Date.now() + 24 * 60 * 60 * 1000, // 明天
  location: {
    name: "某某羽毛球馆",
    address: "北京市朝阳区xxx路xxx号",
    latitude: 39.9042,
    longitude: 116.4074
  },
  feeType: "aa",
  feeAmount: 0,
  maxParticipants: 4,
  levelRequirement: "intermediate",
  remark: "欢迎中级水平球友参加",
  participants: [],
  contactInfo: {
    wechatId: "test_wechat_id",
    qrCodeUrl: ""
  },
  status: "active"
}

// 在小程序中插入
wx.cloud.database().collection('activities').add({
  data: testActivity
})
```

---

## 8. 常见问题

### 8.1 云函数调用失败
- 检查云函数是否已部署
- 检查环境ID是否正确配置
- 查看云函数日志排查错误

### 8.2 数据库权限错误
- 检查集合权限配置
- 确认用户已登录（有OpenID）

### 8.3 云存储上传失败
- 检查文件大小（单个文件不超过100MB）
- 检查存储空间是否充足
- 检查权限配置

---

## 9. 下一步

完成数据库配置后，可以继续：
1. 开发首页（活动列表）
2. 开发发布活动页
3. 开发活动详情页
4. 测试完整流程

---

**文档版本**：v1.0
**更新时间**：2026-03-24

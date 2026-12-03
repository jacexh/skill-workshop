# 宠物主人

## Main Success Scenario

1. 宠物主人在小程序上给宠物约一个看诊时段。
   - Precondition: 该时段还有空位。
   - State: 预约: 无 → 已预约
   - Event: 预约已创建 → 排班
2. 宠物主人到店后在前台签到。
   - State: 预约: 已预约 → 已到店
   - Event: 宠物已签到 → 兽医
3. When 看诊已完成: 宠物主人按账单付款。
   - State: 账单: 待支付 → 已支付

## Extensions

- 1a. 该时段已满：系统拒绝预约。
- 2a. 宠物主人提前取消预约。
   - State: 预约: 已预约 → 已取消
- 2b. Open question: 迟到多久算爽约？

## Parked

- P1. 会员折扣规则。

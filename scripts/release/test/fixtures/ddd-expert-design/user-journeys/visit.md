# 带宠物看诊

Started by: 宠物主人. Done when: 看诊结束并付清账单，或者预约被取消。

## Main Success Scenario

1. 宠物主人在小程序上给宠物约一个看诊时段。
   - Precondition: 该时段还有空位。
   - State: 预约: — → 已预约
   - Event: 预约已创建
2. 宠物主人到店后在前台签到。
   - State: 预约: 已预约 → 已到店
   - Event: 宠物已签到
3. 兽医开始看诊。
   - State: 预约: 已到店 → 看诊中
4. 兽医写完病历并结束看诊。
   - Precondition: 病历已写完。
   - State: 预约: 看诊中 → 已完成
   - Event: 看诊已完成
5. 系统按看诊项目开出账单。
   - State: 账单: — → 待支付
6. 宠物主人按账单付款。
   - State: 账单: 待支付 → 已支付
   - Effect: 支付服务商扣款。
7. 宠物主人查看病历。

## Extensions

- 1a. 该时段已满：系统拒绝预约。
- 2a. 宠物主人提前取消预约。
   - State: 预约: 已预约 → 已取消
- 2b. 预约时间过后 30 分钟仍未签到：系统把预约标为爽约。
   - State: 预约: 已预约 → 爽约
   - Event: 预约已爽约
- 2d. When 预约已爽约: 宠物主人还是到了，前台恢复预约。
   - State: 预约: 爽约 → 已预约
- 2c. Open question: 迟到多久算爽约？
- 5a. Open question: 看诊项目没有定价时怎么办？

## Rules

- 每个时段的预约数不超过它的容量。

## Parked

- P1. 会员折扣规则。

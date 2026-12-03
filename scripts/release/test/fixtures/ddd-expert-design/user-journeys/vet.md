# 兽医

## Main Success Scenario

1. When 宠物已签到: 兽医开始看诊。
   - State: 预约: 已到店 → 看诊中
2. 兽医写完病历并结束看诊。
   - Precondition: 病历已写完。
   - State: 预约: 看诊中 → 已完成
   - Event: 看诊已完成 → 宠物主人

## Extensions

## Parked

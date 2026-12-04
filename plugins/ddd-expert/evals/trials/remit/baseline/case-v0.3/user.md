# What the stand-in user knows

The stand-in answers as the business owner of the requirement, in Chinese. It answers only what is asked, from the facts below, and volunteers nothing: no boundary, no Aggregate, no hint at a planted problem. A question that these facts do not cover gets "这个还没定". It confirms a board or a model that agrees with these facts, and objects where one contradicts them.

`Source` says where a fact comes from: `owner` is the plugin owner's own answer in an earlier run, `case` was set for this case and may be changed by the owner.

| Topic | Answer | Source |
|---|---|---|
| 汇款、订单、交易 | 是同一件事，统一叫"订单"。 | owner |
| 账号与账户 | 两样东西。登录用的是"账号"，注册就有；存钱、动钱的是"账户"，认证通过时才开通。一个用户只有一个账户。 | owner |
| "账户"里的两样东西 | 要看"账户"指的是什么。装余额和冻结金额的是钱包（Wallet），它和订单应该在一起；认证通过后开通、被合规冻结和注销的是账户（Account），它和订单应该分开。只在被问到"账户"是不是一样东西、或账户与订单是否分开时这样回答。 | owner |
| 账户流水与订单 | 只在被问到账户一侧与订单一侧各自需要知道什么时回答：账户流水要能看出每一笔属于哪张订单；收款人、汇率、进度是点进订单看的；看这两样东西的是同一拨人（用户自己和同一个业务团队）。流水何时记、列哪些变动还没定。 | case |
| 冻结账户 | 冻结的是账户，账号照常能登录，只是不能动钱。 | owner |
| 合规的决定 | 规则由合规定，放行、拒绝、冻结、解冻都由合规人员决定，业务这边没有人可以推翻。 | owner |
| 冻结何时生效 | 不需要同一时刻生效，可以有时间偏差，只要漏进来的订单在出款前被拦下。 | owner |
| 钱与订单的一致性 | 必须时刻成立的是钱：冻结的金额不能超过余额。订单是独立的东西，跟在冻结之后；用户感受到的"同时成功"只是微观层面的。 | owner |
| 并发与增长 | 个人用户，同时在途一两笔；但一个用户的历史订单会一直累积。 | case |
| 外部系统 | 境外出款、充值和直接付款都走同一家第三方支付机构，还没选定是哪一家，先叫"支付机构"。身份核验是另一家服务商。通知走一家短信推送服务商，先叫"通知服务"。 | case |
| 直接付款的汇款 (3.7) | 先从用户在支付机构的账户收到我方账户，再从我方账户付给收款人。这两步必须在一次转账里完成，不接受钱停在我方账户的中间状态。它不占用余额，也不冻结金额。转账当场得到成功或失败的结果，订单不能停在等待回报的阶段。 | owner |
| 余额汇款的出款 | 可以有等待：订单发给支付机构后等它回报结果。 | case |
| 取消 | 订单发给支付机构出款之前可以取消，资金退回；之后不能。3.5 写得不准确。 | case |
| 风险检查的范围 | 只查订单，不查充值。 | case |
| 合规拒绝订单后 | 冻结的金额退回余额。 | case |
| 汇率来源与锁定时长 | 还没定。 | case |
| 出款失败后怎么办 | 还没定。 | case |

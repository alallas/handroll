# handroll

```plain
handroll/
├── package.json / tsconfig.json / .env        # 工程配置
├── handroll.config.ts                          # 模型/密钥/权限模式配置
├── AGENTS.md                                   # 持久化指令文件（领域注入点）
│
├── src/
│   ├── cli.ts            # 入口：参数解析、REPL 交互（D5 起持续完善）
│   │
│   ├── core/             # ① Agent 内核：模型 ↔ 循环 ↔ 工具
│   │   ├── llm.ts        #   裸API客户端+SSE解析+重试+采样（D4）
│   │   ├── loop.ts       #   agent 主循环 while（D5）
│   │   ├── context.ts    #   system prompt/工具说明/消息组装（D7）
│   │   └── tools/
│   │       ├── registry.ts   # 工具注册表 name/schema/execute（D6）
│   │       ├── fs.ts         # read/write/edit/list
│   │       ├── command.ts    # run_command（危险工具，配 guard）
│   │       ├── finish.ts
│   │       └── knowledge/    # RAG 工具（D8-10）
│   │           ├── embed.ts / chunker.ts / rag.ts
│   │
│   ├── harness/          # ② Harness 层：可信可控可恢复
│   │   ├── session.ts    #   append-only JSONL 事件日志（D11）
│   │   ├── derive.ts     #   从日志投影模型可见消息（D12）
│   │   ├── memory.ts     #   三层记忆（D13）
│   │   ├── compaction.ts #   snip→compact 渐进压缩（D14）
│   │   ├── guard.ts      #   权限四关卡：审批/超时/重复提醒（D15）
│   │   ├── hooks.ts      #   PreToolUse/Stop 生命周期钩子（D16）
│   │   ├── cost.ts       #   token/成本追踪（D17）
│   │   └── resilience.ts #   重试/熔断/取消传播（D22）
│   │
│   ├── server.ts         # ③ 服务层：SSE 事件流（D21）
│   ├── ratelimit.ts      # ④ 治理层：限流（D23）
│   └── cache.ts          #    语义缓存（D23）
│
├── evals/                # ⑤ 评测层
│   ├── dataset.jsonl     #   任务评测集（D18）
│   ├── metrics.ts        #   完成率/忠实度/引用准确率/拒答率（D19）
│   └── run.ts            #   npm run eval，失败非零退出（D20）
│
├── sessions/             # 运行期生成：每个会话一个 JSONL（事实源）
├── memory/               # MEMORY.md 索引 + 按需记忆层文件
├── knowledge/            # 领域文档（换业务=换这里+AGENTS.md，零代码）
└── hooks/                # 用户自定义钩子脚本
```



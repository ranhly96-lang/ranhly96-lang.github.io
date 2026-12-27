# BackGraft+ · Cross-task demonstration adaptation

**Zhiye Lin · Chongqing University · Undergraduate thesis in progress**

[项目主页 / Project page](https://ranhly96-lang.github.io/projects/backgraft-plus/) · [Results CSV](results.csv)

## 面向长尾机器人操作的跨任务示范适配

当某个任务只有少量示范时，机械臂可能只见过几种靠近物体的方式。BackGraft+ 从数据更充足的任务中借用接近路径，同时保持目标任务的接触要求和原始指令。

1. 从 93 条头部任务示范中提取接近阶段，以终点为原点表示位移。
2. 将末端锚定在尾部任务的新接触入口，向前序时刻反推接近路径。这样可以把轨迹调整放在较宽松的自由空间中。
3. 在 MuJoCo 中执行完整任务。抓取或推动时跟踪物体，搬运和放置时跟踪目标容器。排除提前碰撞、撞翻和任务失败的示范。

最终为 7 个尾部任务生成 42 条通过仿真验证的示范，训练集由 154 条扩展到 196 条。

## Method

A reach can transfer even when the manipulation after contact differs. BackGraft+ represents each donor approach as displacements relative to its endpoint. For a donor trajectory p and target entry e, the translated reference is:

    reference(u) = e + [p(u) − p(1)]

This simplified expression illustrates endpoint alignment only. It omits start-pose adjustment and closed-loop execution. Anchoring at contact moves trajectory corrections toward free space. Simulation checks the full rollout, including object-relative interaction and destination-relative placement.

## Evaluation

MiniVLA on LIBERO-Core-10. Six training conditions, 3,000 simulation episodes in total. The two conditions below use a single seed.

| Success rate | Long-tailed baseline | BackGraft+ | Change |
| --- | ---: | ---: | ---: |
| Overall | 50.0% | 56.2% | +6.2 pp |
| Tail tasks | 40.0% | 48.3% | +8.3 pp |

The reported gains are absolute percentage points. One seed cannot establish variability across retraining runs. This comparison alone cannot isolate the contribution of the transfer strategy from the effect of adding more demonstrations.

本目录提供中英日项目页和汇总结果。尚未发布训练代码、模型权重或逐回合日志。以上结果仅来自仿真，尚不能推断真实机器人性能。

This directory contains a project page and aggregate metrics. Training code, checkpoints and episode logs are not included.

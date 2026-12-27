# 4.10 源码中值得你注意的三个问题
### ① 步长判断可能存在括号错误
原代码：
```
np.linalg.norm(xy_step_linear[0] < max_vel)
```
它先进行逐元素比较，然后计算布尔向量的范数。
如果作者希望比较步长向量的模，通常应该写成：
```
np.linalg.norm(xy_step_linear[0]) < max_vel
```
而且后续代码还会重新归一化步长，因此 `max_vel` 的实际作用也值得进一步验证。
### ② 使用系统时间控制步态
```
t_now = time.time() - t0
```
这里使用的是计算机真实时间。
MuJoCo 仿真时间则可以通过：
```
self.d.time
```
获取。
如果仿真速度与现实时间不一致，步态频率也会受到影响。做可重复的纯仿真实验时，这一点尤其重要。
### ③ 避障速度反馈值得检查
`moveto_attractor()` 中：
```
dx_local = np.zeros(2)
```

随后传入：
```
self.collision_free_DS(
    attractor,
    dx=dx_local,
    radius=radius
)
```

但在该循环中没有看到 `dx_local` 被更新。
这会影响避障函数根据运动方向调整法向速度的逻辑。
这些都是将来你可以独立改进和开展对比实验的地方。目前我没有修改原项目源码。
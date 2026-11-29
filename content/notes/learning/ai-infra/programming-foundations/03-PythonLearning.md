# Python的名字、对象与引用

以Cpython为底层分析对象，同时区分Python语言本身的语义和CPython特有的实现机制

## 从一个真实的工程问题开始

假设我们正在开发一个AI推理服务，其中GPU Worker和CPU Worker使用不同配置

```python
default_config = {
    "device": "cpu",
    "batch_size": 32
}

gpu_config = default_config
gpu_config["device"] = "cuda"

print(default_config)
```
最后的device是cuda
输出：{'device': 'cuda', 'batch_size': 32}
如果这个问题发生在真实推理服务中，可能导致 CPU Worker 错误地加载 GPU 配置，进而出现设备选择错误、资源分配异常等问题。

## Python的变量究竟是什么

### Python的名字绑定模型

```python
a = 100
b = a
```

这之中，100是一个整数对线，a是绑定到该对象的名字（Name），b被绑定到a当前所引用的对象
Python 中的变量名不是数据对象本身，而是与对象建立绑定关系的名字。

### 赋值的本质：Binding、Mutation 与 Rebinding







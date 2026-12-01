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

## 赋值的本质：Binding、Mutation 与 Rebinding

### Binding（绑定）

```python
a = [1,2,3]
b = a
```
解读一下:
执行第一行时，Python创建了一个列表对象，并将a绑定到他
执行第二行时，Python获取a所引用的对象，再将b绑定到同一个对象。
并没有创建第二个列表，也没有复制列表元素！
这种多个名字引用同一个对象的现象称为 Aliasing（别名共享）。

### Mutation（原地修改）

```python
a = [1,2,3]
b = a

b.append(4)
```

append()修改的是列表对象本身，而不是名字b的绑定关系

因此，不管print哪一个都是输出[1,2,3,4]

### Rebinding(重新绑定）

```python
a = [1,2,3]
b = a

b =[7,8]
```

最后一行创建了一个新的列表对象，并将 b 重新绑定到新对象。
原来的 a 不受影响。

## id()、is与==

### 对象相同不等于对象的值相同

```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a

print(a == b)  # True
print(a is b)  # False
print(a is c)  # True
```

is在工程中比较典型的应用是：判断一个对象是否为None

### AI Infra的一个实例：Pytorch原地计算
 ```python
import torch

x = torch.ones(3)
y = x

x.add_(2)

print(y)
# tensor([3., 3., 3.])
# PyTorch 中许多以 _ 结尾的计算方法表示原地操作
```

## 深入底层：CPython 的内存对象模型

Cpython是一门语言的具体实现，主体由C语言编写

### PyObject：Python对象的底层基础

Python语言是将一切都视为对象的语言。任何一个 Python 对象（无论是整数、字符串，还是复杂的列表、类），它的最底层必定包含这两个字段。这被称为 Object Header（对象头）

```c
typedef struct {
    Py_ssize_t ob_refcnt;       // 引用计数
    PyTypeObject *ob_type;      // 类型指针
} PyObject;
```

1. 内存分配：Stack（栈） Vs Heap（堆）
C/C++ ：声明 int a = 100; 时，栈内存（Stack）上分配了 4 个字节，这 4 个字节里直接存储了二进制的 100。变量名 a 就是这块栈内存的首地址别名。
Python 的引用语义：Python 解释器（基于 C 实现）执行 a = 100 时，会在堆内存（Heap）中分配一个完整的 C 结构体对象，用于存储数值和对象元数据。而变量名 a 则存在于命名空间（Namespace）的字典中，它是一个指向该堆内存对象的指针（Pointer）
2. 指针与符号引用
在 CPython 的底层，变量名 a 并不是直接持有数据，而是作为字典中的一个键值对（Key-Value Pair）
Key是字符串 a
Value 是一个C语言的指针，即内存地址
3. Immutability 与指针重定向
Python的基础对象，例如int，str，tuple是不可变对象（immutable Objects）
```python
a = 100
addr_1 = id(a)
print(f"1. a = 100 -> 内存地址: {addr_1}")

a = 200
addr_2 = id(a)
print(f"2. a = 200 -> 内存地址: {addr_2}")

# 会发现 addr_1 和 addr_2 不一样！
# 说明：a 并没有修改原本 100 的内存，而是变成了指向 200 的新指针

# 也就是说，可以有多个标签指向同一个对象
b = 200
addr_3 = id(b)
print(f"3. b = 200 -> 内存地址: {addr_3}")
# 因为 200 这个值相同，Python 优化机制让 b 和 a 指向了同一个内存地址
```

### sys.getsizeof()获取对象大小

```python
import sys

print(sys.getsizeof(100))
print(sys.getsizeof(3.14))
print(sys.getsizeof([]))
print(sys.getsizeof([1, 2, 3]))
```

Notice:sys.getsizeof() 通常只统计对象自身直接占用的空间，而不会递归统计该对象引用的所有其他对象。

### Python List的内部结构

```python
latencies = [10,20,30]
```

先说一下C++ vector的内部排序
C++ std:: vector<int>
布局为连续排列的4字节int
访问方式：如果你取第0个元素，C++直接拿到底层数据的起始地址，读取前4个字节就可以访问到第一个元素10（二进制）
特点：Cache友好，数据紧凑


CPython
布局为连续排列的指针，访问方式：当你执行latencies[0]时，Python先找到ob_item数组，取出第0个指针，基于指针进行寻址，最终即可找到内存中的PyLongObject
值得注意的是：这些对象在堆内存中是不连续的，散落在各处

Python这样设计的主要原因是因为：
1.异构：存放的是指针，那么列表内可以混装不同类型的数据。[10,"hello",34.12]
2.稳定性：如果你修改 latencies[0] = 100，Python 只是修改了指针数组第 0 个格子的地址，让它指向一个新的 PyLongObject(100)。原来的 PyLongObject(10) 如果没被其他变量引用就会被回收。列表的底层指针数组（ob_item）地址不需要动。

## 引用计数与对象生命周期

### 对象什么时候被销毁

在传统 CPython 引用计数模型中，当普通对象不再拥有任何强引用时，通常就会进入销毁流程。
```python
# 创建一个列表对象 [1, 2, 3]
# 此时该对象的 ob_refcnt（引用计数） = 1（被变量 a 强引用）
a = [1, 2, 3]

# b 指向 a 所指向的同一个列表对象
# 此时该对象的 ob_refcnt = 2（被 a 和 b 强引用）
b = a

# c 同样指向该列表对象
# 此时该对象的 ob_refcnt = 3（被 a、b 和 c 强引用）
c = a

# 删除变量 b
# 引用计数减 1，此时 ob_refcnt = 2（仅剩 a 和 c 引用）
del b

# 删除变量 a
# 引用计数减 1，此时 ob_refcnt = 1（仅剩 c 引用）
del a

# 删除变量 c
# 引用计数减 1，此时 ob_refcnt = 0
# 【关键点】：对象不再拥有任何强引用，触发 CPython 的销毁流程
del c
```

Python可以使用sys.getrefcount() 函数，可以在 CPython 中观察对象的引用计数。

Python对象销毁后，其占用的内存会被Python自身的分配器或底层C分配器截留并标记为可复用（Reusable），以便未来快速分配给新对象，这使得内存池保留了这些资源，因此操作系统层面观察到的驻留内存（RSS）往往不会立即下降

## Python函数究竟如何传递参数

### 函数参数也是名字绑定
Python 的参数传递常被称为 Call by Sharing（共享对象传递），也可以描述为通过赋值建立参数绑定。




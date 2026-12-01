# 如何判断 Tensor 是否共享存储？

```python
a = torch.arange(10)
b = a[2:]  # PyTorch 会创建一个全新的 Python Tensor 对象

print(a is b)
# False

print(a.data_ptr() == b.data_ptr())
# data_ptr() 返回的是当前 Tensor 第一个元素所在的内存地址
# False

print(
    a.untyped_storage().data_ptr()
    == b.untyped_storage().data_ptr()
)
# untyped_storage() 获取的是最底层的、连续的一维内存块（Storage）。这里判断的是底层物理内存块的首地址是否相同。
# True
# 为什么是True：PyTorch 的切片操作不会复制数据，b是a的View，b和a共用同一块底层的物理内存，也就是共享同一块Storage，所以Storage的起始地址肯定是一样的。
```



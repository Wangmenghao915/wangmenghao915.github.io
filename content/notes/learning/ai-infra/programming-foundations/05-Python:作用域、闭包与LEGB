# 作用域、闭包与LEGB

## 命名空间（Namespace）

Python将变量与列表对象之间的绑定关系建立在命名空间中
需要注意：命名空间在概念上是映射，但并不是所有命名空间在 CPython 底层都直接用字典实现。

## 作用域（Scope）

作用域描述的是程序中一个名字能够被直接访问的代码区域，以及这个名字的解析规则。
命名空间和作用域不是同一个概念。

## LEGB 名字查找规则

当你写下一个名字（变量名、函数名），Python 需要在某个时刻知道“它到底指哪个对象”。
查找过程按固定的四层顺序进行：L → E → G → B → NameError

```python
x = "global"                 # 位于 G 层（模块全局命名空间）

def outer():
    x = "enclosing"          # 位于 E 层（对 inner 而言）

    def inner():
        x = "local"          # 位于 L 层（inner 自己的局部命名空间）
        print("inner 看到:", x)

    inner()
    print("outer 看到:", x)

outer()
print("模块 看到:", x)
```

输出为：
inner 看到: local
outer 看到: enclosing
模块 看到: global

## 闭包

闭包可以理解为函数及其捕获的外层词法环境中的绑定。
更准确地说：当一个内部函数引用了外层函数的局部变量（这个变量对内部函数来说叫自由变量），并且这个内部函数在外部函数执行结束后仍然存活，那么外层函数那个局部变量不会随栈帧销毁，而是被"打包"进内部函数对象里，一直活下去。

```python
def make_adder(x):

    def add(y):
        return x + y

    return add


add10 = make_adder(10)
add20 = make_adder(20)

print(add10(5))  # 15
print(add20(5))  # 25
```





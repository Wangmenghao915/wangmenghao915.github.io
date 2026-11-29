# 最小工具箱

## 具体工具与核心职责

### 最小工具箱

| 工具 | 中文名称 | 核心职责 |
| --- | --- | --- |
| VS Code / Vim | 编辑器 | 编写和修改源代码 |
| Terminal | 终端 | 提供命令输入与输出界面 |
| Bash / Zsh | Shell | 解析命令、组织程序执行 |
| Python | 解释器及运行时 | 执行 Python 程序 |
| GCC / Clang | 编译工具链 | 将 C/C++ 代码转换为可执行程序等产物 |
| GDB | 调试器 | 检查程序运行状态、变量、调用栈 |
| CMake | 构建配置工具 | 管理项目构建规则与依赖 |
| Make / Ninja | 构建工具 | 根据构建规则执行具体任务 |
| Git | 版本控制工具 | 管理代码变更与协作 |
| Linux Kernel | 操作系统内核 | 管理进程、内存、设备等资源 |

## Terminal、Shell与Linux Kernel

### 三者的区别与联系

终端用于接受你的键盘键入。
Shell解析命令及其参数，Shell找到Python可执行文件，Shell 创建子进程并启动 Python。
Python读取并执行.py文件
Linux Kernel 为进程提供CPU、内存、文件访问等资源
程序的标准输出显示在Terminal中
Notice：程序（Program）是静态的代码及其相关文件，但是进程（Progress）是程序的一次运行实例

## 基础的Linux命令
| 命令 | 作用 | Infra 使用场景 |
|------|------|--------------|
| `pwd` | 查看当前目录 | 定位项目路径 |
| `ls -lah` | 查看文件详情 | 检查构建产物 |
| `cd` | 切换目录 | 切换项目 |
| `mkdir` | 创建目录 | 初始化工程 |
| `cat` | 读取文件 | 查看配置 |
| `grep` | 搜索文本 | 筛选错误日志 |
| `tail -f` | 持续查看文件末尾 | 实时监控日志 |
| `ps aux` | 查看进程 | 检查服务状态 |
| `top` | 查看资源使用 | 定位 CPU、内存瓶颈 |
| `free -h` | 查看内存 | 排查内存不足 |
| `df -h` | 查看文件系统空间 | 排查磁盘不足 |
| `uname -m` | 查看机器架构 | 区分 x86_64、ARM |
| `file` | 判断文件类型 | 检查二进制文件 |

## PATH 与环境变量

### shell 如何找到程序的

当我们输入
```bash
python3
```
为什么不需要告诉 Shell Python 安装在哪里？
因为 Shell 可以通过环境变量 PATH 查找可执行程序（在考虑别名、函数、内建命令等之后）

```bash
echo "$PATH"
```
可能会输出
/usr/local/bin
/usr/bin
/bin

也就是说：当 Shell 需要通过 PATH 查找外部命令时，会按照目录顺序寻找相应的可执行文件。

总结
PATH 查找机制就是：当你输入一个不带路径的命令（如 python3）时，系统会严格按照 PATH 环境变量中目录的先后顺序依次搜索，并直接执行找到的第一个同名可执行文件，随后立即停止查找（因此把虚拟环境目录插到 PATH 最前面就能实现环境切换

### 环境变量

环境变量是进程运行环境中的一组键值信息

| 环境变量 | 常见用途 |
|---------|---------|
| `PATH` | 查找可执行程序 |
| `HOME` | 用户主目录 |
| `PYTHONPATH` | 扩展 Python 模块搜索路径 |
| `LD_LIBRARY_PATH` | 影响 Linux 动态库搜索路径 |
| `CUDA_HOME` | 部分工具使用的 CUDA Toolkit 安装路径 |
| `CUDA_VISIBLE_DEVICES` | 控制 CUDA 程序可见的 GPU |
| `OMP_NUM_THREADS` | OpenMP 并行区域的默认线程数设置 |

环境变量具有继承机制：子进程通常继承父进程的环境变量，但子进程修改自己的环境变量，不会自动修改父进程的环境变量。

## Python 开发工具链

### Python、pip、venv 的区别

| 工具 | 职责 |
|------|------|
| `python` / `python3` | 执行 Python 程序 |
| `pip` | 安装和管理 Python 软件包 |
| `venv` | 创建隔离的 Python 环境 |


### 创建Python虚拟环境
Build：
```bash
python3 -m venv .venv
```
activate：
```bash
source .venv/bin/activate
```
deactivate:
```bash
deactivate
```

## C++ 开发工具链

### 从源代码到可执行文件

C++ 程序通常需要经过四个构建阶段
根据图片内容，为您整理成如下表格：

| 产物文件 | 阶段 (Stage) | 职责说明 (Description) |
| :--- | :--- | :--- |
| `main.cpp` | **Source Code** | C++ source |
| ↓ | | |
| `main.ii` | **Preprocessing** | Expand headers and macros |
| ↓ | | |
| `main.s` | **Compilation** | Generate assembly |
| ↓ | | |
| `main.o` | **Assembly** | Generate object code |
| ↓ | | |
| `main` | **Linking** | Resolve symbols and libraries |
| ↓ | | |
| **Executable Program** | | *(最终可执行程序)* |

*(注：为了更清晰地展示流程，将向下箭头“↓”也保留了，代表流程走向)* 

如果您需要纯数据且不带箭头的格式，如下所示：

| 产物文件 | 阶段 (Stage) | 职责说明 (Description) |
| :--- | :--- | :--- |
| `main.cpp` | Source Code | C++ source |
| `main.ii` | Preprocessing | Expand headers and macros |
| `main.s` | Compilation | Generate assembly |
| `main.o` | Assembly | Generate object code |
| `main` | Linking | Resolve symbols and libraries |

①创建hello.cpp

```C++
#include <iostream>

int main(){
  std::cout<<'hello,Infra!\n',
  return 0;
}
```
②编译

```bash
g++ -std = c++17 hello.cpp -o hello
```

③中间产物
```bash
# Preprocessing
g++ -E hello.cpp -o hello.ii

# Compilation
g++ -S hello.ii -o hello.s

# Assembly
g++ -c hello.s -o hello.o

# Linking
g++ hello.o -o hello
```

## GCC 与Clang

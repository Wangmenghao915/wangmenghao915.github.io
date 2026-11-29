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

### GCC 与Clang

| 工具 | 说明 |
| :--- | :--- |
| `gcc` | GCC 工具链的编译驱动，常用于 C |
| `g++` | GCC 工具链的 C++ 编译驱动 |
| `clang` | Clang 编译驱动，常用于 C |
| `clang++` | Clang 的 C++ 编译驱动 |

## GDB、CMake 与 Git

### GDB

GDB可以暂停程序的执行，并检查程序内部的运行状态。

```bash
gdb ./main
```

进入 GDB 后，可以使用以下命令：

| GDB 命令 | 作用 |
| :--- | :--- |
| `run` | 启动被调试程序 |
| `break main` | 在 main 函数设置断点 |
| `next` | 单步执行，不进入普通函数调用 |
| `step` | 单步执行，可进入函数 |
| `continue` | 恢复执行 |
| `print x` | 查看变量 x |
| `info locals` | 查看局部变量 |
| `bt` | 查看函数调用栈 |
| `frame` | 切换栈帧 |
| `quit` | 退出 GDB |

## Cmake用于管理大型C++项目
项目中包含多个源文件时需用到Cmake，Cmake本身并不是一个编译器，而是用于配置项目和生成构建系统的工具
CMake 通过分层抽象来管理大型项目的构建。开发者只需在 CMakeLists.txt 中以声明式语法定义各模块的源码、依赖关系与编译选项，CMake 便会在配置阶段探测环境并生成对应平台的原生构建脚本；随后由这些底层构建工具调度编译器执行高效的增量编译与链接，从而实现大型项目的模块化、跨平台与可维护构建。

## Git管理代码变化
在实际的Infra工程下，Git并不只是用于保存代码，也用于定位性能退化、追踪 Bug 来源以及验证代码变更。
相关命令和作用如下所示


| 命令 | 作用 |
| :--- | :--- |
| `git init` | 初始化仓库 |
| `git status` | 查看工作区状态 |
| `git add` | 将变更加入暂存区 |
| `git commit` | 提交变更 |
| `git diff` | 查看未暂存的修改 |
| `git diff --cached` | 查看已暂存的修改 |
| `git log` | 查看提交历史 |
| `git clone` | 克隆远程仓库 |

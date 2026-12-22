---
title: "泰山派 RK3566 嵌入式 Linux 进阶：交叉编译、Makefile 与内核模块"
published: 2026-12-22
publishedAt: 2026-12-22T21:00:00+08:00
description: "记录泰山派 RK3566 嵌入式 Linux 学习的第二天：搭建交叉编译环境、编写 Makefile、梳理内核源码与设备树，并完成内核模块编译、加载、传参与调试的完整流程。"
tags: [嵌入式Linux, RK3566, 泰山派, 交叉编译, 内核模块]
category: 嵌入式Linux
series: taishanpi-linux-notes
seriesOrder: 2
---

第二天的学习从用户态一路推进到了内核态：先搭好交叉编译环境，让第一个 ARM 程序在泰山派上跑起来；再用 Makefile 管理多文件工程；最后进入内核源码目录，完成内核模块的编译、加载和参数传递。整个过程基本跑通了「Windows 上写代码 → Ubuntu 编译 → 泰山派运行」的开发链路。

## 今日完成总览

| 课程 | 内容 | 结果 |
| --- | --- | --- |
| 01 | 交叉编译环境 | `hello-arm` 在板子上输出 `Hello RK3566!` |
| 02 | Makefile 基础 | `main` 在板子上输出 `2 + 3 = 5` |
| 03 | 内核源码获取 | SDK 就位，确认 OV8858 驱动已在内核源码中 |
| 04 | 内核模块 HelloWorld | `hello.ko` 的 `insmod` / `rmmod` 均成功 |
| 05 | 模块参数传递 | `param.ko` 带参数加载并输出 3 行日志 |
| 06 | Day1 总结 | 环境底座补齐，完整内核编译进行中 |

## 课程 01：交叉编译环境搭建

**目标**：在 Ubuntu 上安装 ARM64 交叉编译器，把 C 程序编译后传到泰山派运行。

### 完成内容

1. **Ubuntu 切换清华源**：把 apt 软件源换成国内镜像，明显提升下载速度。
2. **安装交叉编译器**：使用 `aarch64-linux-gnu-gcc 7.5.0`。
3. **编译第一个 ARM 程序**：将 `hello.c` 编译为 `hello-arm`，文件类型为 ELF 64-bit ARM aarch64。
4. **传输到开发板**：通过 `scp` 将程序传到 `192.168.1.78:/root/hello-arm`。
5. **板端运行成功**：输出 `Hello RK3566!`。

### 关键输出

```text
gcc version 7.5.0 (Ubuntu/Linaro 7.5.0-3ubuntu1~18.04)
hello-arm: ELF 64-bit LSB shared object, ARM aarch64
root@RK356X:~# /root/hello-arm
Hello RK3566!
```

确认程序架构为 `ARM aarch64` 很关键：在 x86_64 上直接 `gcc` 生成的 ELF 无法在 RK3566 上运行，而使用 `aarch64-linux-gnu-gcc` 编译出的可执行文件才能在板端正常执行。之后再通过 `scp` 和 SSH 完成部署与验证，这条流程会成为后续开发的日常。

## 课程 02：Makefile 基础

**目标**：用 Makefile 管理多文件 C 工程，理解变量、目标、依赖和清理规则。

### 完成内容

1. 编写多文件 C 项目：`main.c`、`calcu.c`、`input.c` 以及对应头文件。
2. 编写带变量的 Makefile，使用 `CC`、`CFLAGS`、`OBJS` 组织编译参数与目标文件。
3. 实现 `make` 编译和 `make clean` 清理。
4. 交叉编译后传到板子运行，输出 `2 + 3 = 5`。

### 踩坑记录

- **链接行写错**：把输出名写成 `-o main.o`，并且漏链接 `main.o`，导致出现 `对'main'未定义的引用`。修正目标文件顺序和输出名称后编译通过。
- **`scanf` 返回值警告**：开启 `-Wall` 后编译器提示未检查 `scanf` 返回值。该警告不影响程序运行，但在正式项目中应判断输入是否成功。

Makefile 里最容易忽略的细节是：命令行必须以 **Tab** 缩进，不能用空格代替；否则 `make` 会直接报 `missing separator`。另外，把编译器、编译选项和目标文件抽成变量后，修改交叉编译工具链时只需要改一处，工程会更清晰。

## 课程 03：内核源码获取与目录结构

**目标**：找到泰山派对应的内核源码、设备树与摄像头驱动。

### 完成内容

1. 确认内核源码已包含在 `~/tspi/linux_sdk/kernel/`，体积约 1.2GB，版本为 `4.19.232`。
2. 找到泰山派专用设备树：`tspi-rk3566-user-v10-linux.dts`。
3. 发现 `drivers/media/i2c/ov8858.c` 驱动源码已经在内核中。

### 关键结论

此前排查摄像头时，曾判断「内核缺少 OV8858 驱动」，但查看源码后确认这个判断并不准确：**驱动源码本身就在内核源码树里**。问题范围因此缩小到两件事：

- 驱动是否已经编译进当前内核，需要检查 `.config`；
- 设备树是否正确配置了 OV8858 节点，目前使用的节点仍是 OV5695。

这一步也说明，遇到板级硬件问题时，先翻官方 SDK 和设备树，比直接从零移植驱动高效得多。

## 课程 04：内核模块 HelloWorld

**目标**：编译并加载第一个内核模块，熟悉 `insmod` / `dmesg` / `rmmod` 调试流程。

### 完成内容

1. 配置内核：`make ARCH=arm64 rockchip_linux_defconfig`。
2. 准备模块编译环境：`make ARCH=arm64 modules_prepare`。
3. 编写 `hello.c`，使用 `module_init` / `module_exit` 和 `printk`。
4. 通过 Kbuild 交叉编译生成 `hello.ko`。
5. 在板子上 `insmod` 后通过 `dmesg` 看到 `Hello RK3566 kernel module!`。
6. 执行 `rmmod` 后看到 `Goodbye RK3566 kernel module`。

### 踩坑记录

- **`KERNEL_DIR` 路径不对**：旧文档里的内核路径与实际 SDK 目录不一致，需要按本机 SDK 的实际路径修改 Makefile。
- **内核尚未配置**：直接编译模块会失败，必须先执行 `defconfig`。
- **找不到 `asm/types.h`**：缺少模块编译所需的头文件准备步骤，执行 `modules_prepare` 后解决。

内核模块编译可以归纳为三个前提：**正确配置内核 + 执行 `modules_prepare` + 在 Makefile 中指向正确的 `KERNEL_DIR`**。缺任何一步都会报出看似不相关的头文件或路径错误。

## 课程 05：内核模块参数传递

**目标**：通过 `module_param` 给模块传入参数，并观察默认参数与传参加载时的输出差异。

### 完成内容

1. 编写带 `module_param` 的 `param.c`，包含字符串参数 `myname` 和整数参数 `count`。
2. 默认加载：`insmod param.ko`，输出 `Hello world (1/1)`。
3. 带参数加载：`insmod param.ko myname=tspi count=3`，输出 3 行日志。

### dmesg 证据

```text
[2351] Hello world (1/1)      ← 默认参数
[2452] Goodbye world          ← rmmod
[2498] Hello tspi (1/3)       ← 传参生效
[2498] Hello tspi (2/3)
[2498] Hello tspi (3/3)
```

从输出可以清楚看到参数加载的效果：`myname` 默认值为 `world`，而 `count` 默认值为 `1`；通过 `insmod` 传入 `myname=tspi count=3` 后，模块按驱动逻辑循环打印了 3 行。

## 课程 06：Day1 总结与环境底座补齐

除了课程内容，这一天还把后面的开发环境底座补齐了：

- ✅ Ubuntu 固定 IP：`192.168.1.126`，通过 netplan 配置。
- ✅ Ubuntu SSH 免密登录：可以直接使用 `ssh ubuntu-vm`。
- ✅ Samba 共享打通：Windows 侧映射为 `Z:\rk3566-learning`。
- ✅ 板子开机自动连接 WiFi：通过 `/etc/init.d/S45wifi` 实现。
- ✅ 板子 SSH 别名：可以直接使用 `ssh tspi-board`。
- ✅ 交叉编译器软链接：提供 `arm-linux-gcc` 快捷命令。
- ⏳ 待完成：完整内核编译，当时仍在后台运行。

## 今日踩坑汇总

1. **板子 WiFi 丢失 IP**：获取到 `169.254.x.x` 这类链路本地兜底地址，无法正常联网；通过 `S45wifi` 开机自启脚本解决。
2. **Makefile 中 Tab 与空格混用**：命令行必须使用 Tab 缩进。
3. **内核模块编译的三个前提**：`defconfig`、`modules_prepare` 和正确的 `KERNEL_DIR`，缺一不可。
4. **`authorized_keys` 的 Windows 换行符**：CRLF 换行会导致 dropbear 无法识别公钥，需要转换为 LF。
5. **PowerShell 转义问题**：heredoc、括号和管道在 PowerShell 下容易出现解析问题，最终改为先把文件写到 Z 盘再处理，绕开了转义麻烦。

## 今日感悟

- **开发工作流逐渐成熟**：Windows 上用 Trae 编辑并通过 Z 盘共享文件，Ubuntu 负责交叉编译，泰山派负责运行验证，整条链路已经顺畅。
- **内核模块调试形成固定循环**：`insmod` / `lsmod` / `dmesg` / `rmmod` 就是驱动调试的基本功。
- **官方 SDK 是最好的资料库**：立创提供的 SDK 已经包含内核源码、设备树和 OV8858 驱动，不必从零移植。
- **Buildroot 足够轻量**：虽然没有 apt 和 systemd，但具备 SSH、WiFi 和 dropbear，已经满足现阶段的嵌入式学习需求。

接下来要做的，是完成完整内核编译，随后备份设备树、检查 OV8858 的配置，并继续修复 `eth0` 的 DMA 复位问题。

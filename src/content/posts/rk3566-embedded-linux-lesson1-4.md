---
title: "泰山派 RK3566 嵌入式 Linux 入门：环境搭建、文件系统、权限与 Shell 脚本"
published: 2026-12-21
publishedAt: 2026-12-21T10:45:00+08:00
description: "记录在立创泰山派 RK3566 开发板上学习嵌入式 Linux 的课程 1–4：板子上电与 WiFi/SSH 环境搭建、Buildroot 文件系统与常用命令、文件权限与用户管理、Shell 脚本编程入门。"
tags: [嵌入式Linux, RK3566, 泰山派, Buildroot, Shell]
category: 嵌入式Linux
series: taishanpi-linux-notes
seriesOrder: 1
---

最近开始系统学习嵌入式 Linux，手头的板子是**立创泰山派 RK3566 Hub 版**。今天一口气完成了课程 1 到课程 4 的内容：从板子上电、WiFi 联网、SSH 登录，到 Buildroot 文件系统、inode 软硬链接、文件权限模型，再到 Shell 脚本编程入门。这篇文章把四节课的学习笔记、踩过的坑和真实板端输出整理成一份完整记录。

## 板子真实环境

开始前先摸清板子的底细（2026-12-21 确认）：

| 项目                   | 值                                                 |
| -------------------- | ------------------------------------------------- |
| 开发板                  | 立创泰山派 RK3566 Hub 版                                |
| 内核版本                 | 4.19.232 (May 29 2024)                            |
| 板卡型号                 | lckfb tspi V10 Board                              |
| 根文件系统                | Buildroot（非 Debian/Ubuntu）                        |
| Shell                | bash 完整版本 982KB + busybox ash                     |
| 摄像头                  | OV8858 自动对焦版（8MP, 4-lane MIPI）                    |
| VCM 马达               | DW9714（i2c addr 0x0c）                             |
| 摄像头 DT               | ov5695\@i2c4 addr 0x36（2-lanes split mode, dphy1） |
| WiFi                 | wlan0 via wpa\_supplicant + udhcpc                |
| eth0                 | DMA 复位失败（待后续修复）                                   |
| 显示                   | /dev/dri/card0, card1（无 weston/wayland）           |
| Rockit               | ✅ /usr/lib/librockit.so 已装                        |
| rk\_mpi\_vi\_test    | ✅ /root/rk\_mpi\_vi\_test 已编                      |
| GStreamer            | ✅ gst-launch-1.0 + v4l2src                        |
| v4l2-ctl / media-ctl | ✅ 可用                                              |
| opencv / ffmpeg      | ❌ 未加进 Buildroot                                   |

**Buildroot vs Debian 差异速查**（踩坑后整理，非常重要）：

| 需要做什么    | Debian 命令                   | Buildroot 命令                  |
| -------- | --------------------------- | ----------------------------- |
| 看架构      | `dpkg --print-architecture` | `uname -m`                    |
| 包管理      | `apt-get`                   | 无！需重编 rootfs                  |
| DHCP     | `dhclient`                  | `udhcpc`                      |
| WiFi     | `nmcli` / `wpa_supplicant`  | `wpa_supplicant`              |
| 配置持久化    | `/etc/network/interfaces`   | 写 `/etc/init.d/rcS`           |
| 进程管理     | `systemctl`                 | `/etc/init.d/rcS` 脚本          |
| 查找文件     | `find / -name xxx`          | 一样                            |
| 替代 lsblk | —                           | `cat /proc/partitions`        |
| 替代 man   | —                           | `-h` 参数或查 busybox 文档          |
| locale   | `locale-gen`                | ❌ 没有，`export LANG=C.UTF-8` 无效 |

## 课程 1：开发板初识 + 环境搭建

**目标**：板子上电、SSH 连接、WiFi 上网。

### 完成内容

1. **板子上电启动**：串口 UART 观察启动日志
2. **WiFi 配置**：`wpa_supplicant` 连接 SSID `wenhome`
3. **SSH 连接**：`ssh root@192.168.1.78` 成功
4. **修改 root 密码**：`passwd root`
5. **系统资源查看**：CPU 四核 A55、1.9GB RAM、5.9GB rootfs
6. **status.sh 监控脚本**：第一次写 Shell 脚本

### 硬件清单

- 立创泰山派 RK3566 Hub 版
- OV8858 自动对焦摄像头（8MP）
- SD 卡（系统启动盘）
- USB Type-C 电源
- 板载 SDIO WiFi

### 遇到的问题与解决

**1. eth0 DMA 复位失败**

```text
dmesg: dwmac: DMA reset failed
```

- 根因：Hub 扩展板需要更新内核驱动（boot.img）
- 临时方案：弃用 eth0，改用 WiFi
- 后续：编译内核 + 烧录 boot.img 解决

**2. SSH 连接 Permission denied**

- 根因：root 默认密码不确定，或 SSH 配置限制
- 解决：串口连接后先 `passwd root` 设置密码，再 SSH

**3. status.sh 的 interval 变量为空**

- 症状：`sleep $INTERVAL` 变成 `sleep` 报错
- 根因：`INTERVAL=${1:-5}` 没正确取到参数
- 解决：使用 `INTERVAL=${1:-5}` 默认值语法，引用变量时记得加引号

**4. Ctrl+Z 挂起进程 vs Ctrl+C**

```text
Ctrl+Z = 挂起（放后台暂停）→ 用 fg 恢复 / bg 继续 / kill %1 杀掉
Ctrl+C = 终止进程
```

经验：监控脚本误按 Ctrl+Z 后，记得 `kill %1` 清理残留进程。

### 关键命令备忘

```bash
# WiFi 连接
cat /etc/wpa_supplicant/wpa_supplicant.conf
wpa_supplicant -B -i wlan0 -c /etc/wpa.conf
udhcpc -i wlan0

# 系统信息
uname -r                                    # 4.19.232
cat /proc/cpuinfo | grep processor | wc -l  # 4
cat /proc/meminfo | head -2                 # MemTotal
df -h /                                     # 磁盘
cat /proc/device-tree/model | tr '\0' '\n'  # 板卡型号
```

> **感悟**：嵌入式板子不是 PC——没有 apt、没有 man、没有 systemd。USB 串口 + SSH 是日常开发标配，WiFi 先搞通后续操作都方便，串口终端千万别丢，刷砖了全靠它救活。

## 课程 2：文件系统与常用命令

**目标**：理解 FHS 目录结构、掌握 find/grep/sed/awk、理解 inode 与软硬链接。

### 完成内容

1. **根目录探索**：理解 Buildroot 根文件系统布局
2. **inode 软硬链接实验**：亲手做了 hard\_link 和 soft\_link
3. **find / grep / sed / awk**：常用组合拳
4. **备份 dtb**：为后续修改设备树做准备
5. **创建学习目录**：`~/rk3566-learning/` 统一管理

### 板子根目录结构（Buildroot 风格）

```text
/
├── bin/              # busybox 系统命令
├── boot/             # ❌ 没有！内核在 eMMC 独立分区
├── busybox.fragment/ # Buildroot 特征
├── data/             # 数据分区
├── dev/              # 设备文件
├── etc/              # 配置
├── init              # init 程序
├── lib/ lib64/       # 共享库
├── linuxrc → busybox
├── lost+found/
├── media/            # 可移动设备
├── misc/             # Buildroot
├── mnt/              # 临时挂载
├── oem/              # OEM 定制
├── opt/
├── proc/             # 虚拟文件系统
├── root/             # root 主目录
├── rockchip_test/    # Rockchip 测试工具集
├── run/
├── sbin/
├── sdcard/           # TF 卡挂载点
├── sys/              # 虚拟文件系统
├── system/           # Buildroot
├── tmp/
├── udisk/            # USB 磁盘
├── userdata/         # 用户数据分区
├── usr/
├── var/
└── vendor/           # 厂商驱动
```

### 遇到的问题与解决

**1. `dpkg --print-architecture` 不存在**

```text
sh: dpkg: command not found
```

- 根因：dpkg 是 Debian/Ubuntu 专属，Buildroot 没有
- 解决：用 `uname -m` 看架构（`aarch64`）

**2. lsblk / fdisk 等工具不存在**

- 根因：Buildroot 精简了，很多 Linux 工具没编进去
- 解决：

```bash
cat /proc/partitions    # 替代 lsblk
mount                   # 看挂载
```

**3. /boot 目录在哪？**

- 根因：Rockchip 把内核 + dtb 写在 eMMC 独立分区（boot.img），不挂载到 rootfs
- 影响：不能直接 `cp /boot/*.dtb` 备份，需要单独烧录工具
- 后续：编译内核时会进一步理解

**4. locale（中文）显示不出**

```text
setlocale: LC_ALL: cannot change locale (C.UTF-8)
```

echo 里的中文变乱码。

- 根因：Buildroot 精简掉了 locale 数据
- 解决：
  1. 接受现实，板子上只用英文
  2. 文档里 echo 输出全改成英文
  3. SSH 客户端（Xshell / MobaXterm）设 UTF-8

**5. inode 实验收获**

```bash
# 硬链接: 相同 inode，删除原文件后仍然可用
ln file hard_link
rm file
cat hard_link   # ✅ 还能读！

# 软链接: 不同 inode，删除原文件后坏掉
ln -s file soft_link
rm file
cat soft_link   # ❌ No such file
```

理解：硬链接是别名，软链接是快捷方式。

### 关键命令备忘

```bash
# 设备树探索
cat /proc/device-tree/model | tr '\0' '\n'
find /proc/device-tree -name "camera*" -type d 2>/dev/null

# 内核驱动查找
find /lib/modules -name "*ov*" 2>/dev/null

# 备份 dtb（Buildroot 可能没有 /boot）
find / -name "*.dtb" -type f 2>/dev/null
```

### 学习目录结构

```text
~/rk3566-learning/
├── day02_practice/   # 课程 2 练习文件
├── day04_scripts/    # 课程 4 Shell 脚本
├── dtb_backup/       # 设备树备份（重要！）
├── notes/            # 笔记 / 踩坑记录
└── sh/               # Shell 脚本
```

> **感悟**：Buildroot ≠ Debian/Ubuntu，工具链差异很大；`/proc` 和 `/sys` 是内核实时暴露的信息窗口，比 `dmesg` 更稳定；inode 与软硬链接是 Linux 文件系统的灵魂，面试必问；**一切皆文件**——设备、进程、socket 都能 `cat`。

## 课程 3：文件权限与用户管理

**目标**：理解 rwx 权限位、SUID/SGID、owner/group、sudo。

### 完成内容

1. **`ls -l` 权限拆解**：`rwxrwxrwx` 逐位解析
2. **chmod / chown**：修改权限和所有者
3. **SUID / SGID / sticky bit**：特殊权限位
4. **/etc/passwd、/etc/shadow、/etc/group**：用户管理三剑客

### 权限位拆解

```text
rw-rw---- 1 root root 291 /etc/shadow
│││││││││
││││││││└─ other: --- (0)
│││││││└── group:  rw- (6)
││││││└─── owner:  rw- (6)
│││││└──── sticky?
││││└───── SGID?
│││└────── SUID?
││└─────── type: - = file, d = dir, l = link, c = char device, b = block
│└──────── hard link count
└────────── type
```

### 数字权限速记

| 数字 | 二进制 | 权限    |
| -- | --- | ----- |
| 0  | 000 | `---` |
| 1  | 001 | `--x` |
| 2  | 010 | `-w-` |
| 3  | 011 | `-wx` |
| 4  | 100 | `r--` |
| 5  | 101 | `r-x` |
| 6  | 110 | `rw-` |
| 7  | 111 | `rwx` |

### 特殊权限

| 位      | 数字   | 作用                   | 例子                         |
| ------ | ---- | -------------------- | -------------------------- |
| SUID   | 4xxx | 执行时以文件 owner 身份运行    | `passwd` 必须以 root 改 shadow |
| SGID   | 2xxx | 执行时以文件所属组运行，或新建文件继承组 | 共享目录                       |
| sticky | 1xxx | 目录内文件只能被创建者删除        | `/tmp`                     |

### 板子上实际观察

```bash
# /etc/shadow 权限为什么 600？
# 密码哈希在这里，只有 root 能读写
ls -la /etc/shadow   # rw------- root root

# /tmp 为什么有 sticky bit？
ls -ld /tmp          # drwxrwxrwt = 1777
# t = sticky bit，防止普通用户互删临时文件

# passwd 有 SUID？
ls -la /usr/bin/passwd   # rwsr-xr-x = 4755
# rws 的 s = SUID 位，任何用户执行都以 root 身份运行
```

### Buildroot 特性

- **没有普通用户**：只有 root（嵌入式单人板子）
- **没有 sudo**：所有操作都是 root
- `/etc/shadow` 权限 **600**（比 Debian 的 640 更严格）
- 权限管理在 Buildroot 上实际场景有限，但作为基础必须理解

> **感悟**：权限位 = 所有者 + 组 + 其他，三段式；SUID 是面试高频——`passwd` 为什么能改 shadow 的答案；sticky bit 在 `/tmp`，防止用户互删文件。Buildroot 上虽然只有 root，但权限模型是基础。

## 课程 4：Shell 脚本编程入门

**目标**：掌握 Shell 脚本基本结构、变量、函数、条件判断、循环。

### 完成内容

1. **hello.sh**：输出主机信息 ✅ 跑通
2. **check\_device.sh**：带参数检查设备是否存在 ✅ 跑通
3. **sys\_monitor.sh**：`while true` 循环监控（Ctrl+C 退出）✅ 写好
4. **devices\_list.sh**：bash 数组遍历设备类别 ✅ 跑通

### Buildroot Shell 特性（很重要！）

```bash
/bin/sh → bash       # sh 其实就是 bash（POSIX 兼容模式）
/bin/bash = 982KB    # 完整 bash
/bin/ash → busybox   # 精简 ash
```

| 特性            | bash | busybox ash | 备注                |
| ------------- | ---- | ----------- | ----------------- |
| 数组 `arr=()`   | ✅    | ❌           | 脚本用 `#!/bin/bash` |
| 大括号扩展 `{a,b}` | ✅    | ❌           | 直接写多行             |
| `[[ ... ]]`   | ✅    | ❌           | ash 用 `[ ... ]`   |
| `$RANDOM`     | ✅    | ❌           | busybox 没有        |

**结论**：脚本开头统一写 `#!/bin/bash`，别用 `#!/bin/sh`！

### 4 个脚本解析

**脚本 1：hello.sh**

```bash
#!/bin/bash
echo "Hostname: $(hostname)"     # $() 命令替换
echo "Kernel: $(uname -r)"       # 嵌套命令
echo "Time: $(date)"
```

收获：`$(command)` 比反引号 `` `command` `` 更安全，推荐用前者。

**脚本 2：check\_device.sh**

```bash
#!/bin/bash
DEVICE=$1                       # $1 = 第一个参数
if [ -z "$DEVICE" ]; then       # -z = zero length
    echo "Usage: $0 <device>"   # $0 = 脚本名
    exit 1
fi
if [ -e "$DEVICE" ]; then       # -e = exists
    echo "[OK] exists"
fi
```

收获：参数传递、`$1` / `$0`、exit code。

**脚本 3：sys\_monitor.sh**

```bash
#!/bin/bash
INTERVAL=${1:-5}                # 默认值语法
while true; do
    clear
    echo "Load:"; cat /proc/loadavg
    sleep "$INTERVAL"
done
```

收获：`${var:-default}` 默认值、while 循环、Ctrl+C 退出。

**脚本 4：devices\_list.sh**

```bash
#!/bin/bash
CATEGORIES=("video" "tty" "i2c" "spi" "gpio" "usb")
for cat in "${CATEGORIES[@]}"; do    # bash 数组遍历
    echo "--- $cat ---"
    ls /dev/$cat* 2>/dev/null || echo "(none)"
done
```

收获：bash 数组、`"${arr[@]}"` 遍历、`||` 或逻辑、`2>/dev/null` 消错误。

### 遇到的问题与解决

**1. bash 大括号扩展在 ash 下不工作**

```bash
# ash 下会把 {dir1,dir2} 当字面量
mkdir -p ~/rk3566-learning/{a,b,c}
# 解决: 直接写多行
mkdir -p ~/rk3566-learning/a
mkdir -p ~/rk3566-learning/b
```

**2. echo 中文乱码**

- 根因：Buildroot 没有 locale 数据
- 解决：所有脚本的 echo 输出全改成英文

**3. Bash 数组在 ash 里不工作**

```bash
# ash 不支持:
CATEGORIES=("video" "tty" "i2c")
for cat in "${CATEGORIES[@]}"; do ...

# 解决: 要么用 bash，要么用 for + case
for cat in video tty i2c; do ...
```

### 板子输出（真实运行结果）

```bash
# hello.sh
==================================
  Hello, RK3566 World!
  Hostname: RK356X
  Kernel: 4.19.232
  Time: Mon Dec 21 09:03:01 UTC 2026
==================================

# check_device.sh /dev/video0
[OK] /dev/video0 exists
crw-rw---- 1 root video 81, 0 Dec 21 08:45 /dev/video0

# devices_list.sh (关键硬件)
--- video ---  9 个 ✅
--- i2c ---    i2c-0,2,3,4,6 (i2c-4 = OV8858) ✅
--- gpio ---   gpiochip0-5 ✅
--- spi ---    (none)
```

> **感悟**：Shell 脚本是嵌入式自动化的灵魂——后面编内核、烧录、部署全靠它。`#!/bin/bash` 与 `#!/bin/sh` 有本质区别，bash 更强大但 ash 更轻量；`2>/dev/null` 消错误输出是高频操作；`${var:-default}` 默认值语法、`$()` 命令替换、`$1` 参数传递这三个一定要记牢；**踩坑后立刻写笔记**，下次遇到相同问题能秒解。

## 总结与后续计划

一天下来，从点亮板子到能独立写 Shell 脚本，最大的体会是：**嵌入式开发的第一步不是写代码，而是把环境、文件系统和工具链摸透**。Buildroot 精简了太多东西，但也逼着我去理解 `/proc`、`/sys`、inode、权限位这些底层机制。

接下来要处理的事情：

- 编译内核 + 烧录 `boot.img`，修复 eth0 DMA 复位失败
- 备份设备树，准备修改 OV8858 摄像头相关节点
- 继续整理常用命令与脚本，形成自己的嵌入式工具库

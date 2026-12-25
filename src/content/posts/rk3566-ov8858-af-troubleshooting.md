---
title: "泰山派 RK3566 AI 摄像头实战：OV8858 自动对焦「失效」与画面撕裂排查记录"
published: 2026-12-25
publishedAt: 2026-12-25T21:00:00+08:00
description: "在泰山派 RK3566 + OV8858 摄像头的 AI 摄像头项目中，排查自动对焦「没工作」、画面偏色与水平撕裂条纹的完整过程：通过 rkaiq 3A 日志、手动扫焦与 Laplacian 清晰度曲线确认 AF 实际正常，最终定位并修复 VI 缓冲区被硬件复用导致的撕裂问题。"
tags: [嵌入式Linux, RK3566, 泰山派, OV8858, rkaiq, AI摄像头, RTSP]
category: 嵌入式Linux
series: taishanpi-linux-notes
seriesOrder: 3
---

## 一、问题现象

AI 摄像头 RTSP 流（`rtsp://192.168.1.78:8554/live/camera`）能看到画面，但：

1. 画面模糊，怀疑 OV8858 的**自动对焦没工作**
2. 颜色有点偏（发青绿）
3. 画面下半部分偶尔出现**水平撕裂条纹**

之前的直觉是「rkaiq/3A 没跑起来」，于是这轮的目标是：**对照 TSPI-ACTION 项目，把自动对焦和画质修好**。

## 二、先确认：3A 到底有没有在跑

### 1. rkaiq 是怎么启动的

```sh
# /etc/init.d/S40rkaiq_3A
/usr/bin/rkaiq_3A_server 2>&1 | logger -t rkaiq_3A &
```

日志都进了 `/var/log/messages`（tag 为 `rkaiq_3A`）。启动阶段看到的 `stats is null`、`get drc params from 3a result failed` 都是**初始化正常现象**，流启动后出现：

```
wait stream start event success
device manager start
rkisp_init engine succeed
```

才说明 3A 真正开始工作。

### 2. 打开 AF 调试日志

rkaiq 的日志级别由环境变量 `persist_camera_engine_log`（十六进制位图）控制：

| 位         | 含义                      |
| --------- | ----------------------- |
| bit12     | AEC（自动曝光）               |
| bit13     | AWB（自动白平衡）              |
| **bit14** | **AF（自动对焦）**            |
| bits4-11  | 子模块                     |
| 低 4 位     | 日志级别（0=err … 4=verbose） |

所以看 AF 调试日志用 `0x4ff4`（之前误用 `0x2ff4` 开出来的是 AWB）：

```sh
/etc/init.d/S40rkaiq_3A stop
killall rkaiq_3A_server
persist_camera_engine_log=0x4ff4 /usr/bin/rkaiq_3A_server > /userdata/rkaiq_dbg.log 2>&1 &
```

### 3. 从日志里看到的 AF 行为

```
[AF] AfProcessFrame: pAfCtx->afm_cnt(0) < pAfCtx->afm_inval(5), Ignore!
[AF] AfProcessFrame: ae is not stable, wait for stable!
[AF] AfSearchAdaptiveRange: Now maxsharpness: 1634716288, pos: 64
[AF] AfIsiMdiFocusSet: set focus pos(56) success
[AF] AfSearchAdaptiveRange: Now maxsharpness: 2869229312, pos: 56
[AF] AfIsiMdiFocusSet: set focus pos(48) success
[AF] AfSearchAdaptiveRange: Now maxsharpness: 6342278144, pos: 48
[AF] AfIsiMdiFocusSet: set focus pos(40) success
[AF] AfIsiMdiFocusSet: set focus pos(52) success
[AF] AfIsiMdiFocusSet: set focus pos(48) success
[AF] AfSearching: Found focus(pos: 48, sharpness: 6342278144)
```

翻译一下：

- **AfMode = 6（CONTINUOUS_PICTURE）**，连续对焦模式，默认就是开的
- 流启动后要先攒够 `afm_cnt ≥ afm_inval(5)` 帧 AF 统计，并且等 **AE 稳定**（`ae is stable`）才会开始搜索
- 搜索策略 `AfSearchAdaptiveRange`：从当前位置（默认 64）按 8 步进 `64 → 56 → 48 → 40`，再回扫 `52 → 48`，最终 `Found focus(pos: 48)`
- 收敛后进入 **tracking 状态（state 4）**，每帧根据锐度变化/luma 变化决定是否重新触发

> ⚠️ 一个很容易误判的点：**AF 收敛后，手动 `v4l2-ctl --set-ctrl=focus_absolute` 改焦点，AF 不会立刻抢回来**。之前就是因此误判成「AF 不动」。

同时 AE/AWB 也确认正常：曝光会被自动从 200 拉到 2304（暗光房间拉满）、增益 290~570；AWB 的 wbgain 收敛到 `(1.55~1.67, 1, 1, 1.53~1.67)`。

**结论：rkaiq 的 3A（AE/AWB/AF）都在正常工作。**

## 三、对照 TSPI-ACTION：驱动/dtsi/IQ 不需要改

把 TSPI-ACTION 的 BSP 解压出来，逐项和我们板子对比：

| 对比项                                                                         | 结果                                                              |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| OV8858 驱动（`my-ov8858.c` vs SDK `ov8858.c`）                                  | 几乎完全相同（仅 reset 极性/注释差异）                                         |
| dtsi（`ov8858@36`、`dw9714@0c`、`data-lanes <1 2 3 4>`、`lens-focus=<&dw9714>`） | 一致                                                              |
| IQ 文件 `ov8858_HS5885-BNSM1018-V01_default.json`                             | 与 SDK `iqfiles/isp21/` 同名文件仅 `win_h/v_size`（3264/2448 vs 0/0）不同 |
| rkaiq 版本 / `S40rkaiq_3A` 启动脚本                                               | 一致                                                              |
| 应用层对焦控制代码                                                                   | TSPI-ACTION 也没有（对焦全交给 rkaiq AF）                                 |

**结论：驱动、设备树、IQ 都不用动**，问题不在「配置没照抄对」。

## 四、用数据说话：手动扫焦 + Laplacian 清晰度曲线

既然 AF 在跑，那它选的位置对不对？思路：**在 AF 收敛后（tracking 状态不会再抢焦点），手动把 `focus_absolute` 从 0 扫到 64，每个位置抓帧算清晰度**。

```sh
# 先跑一段流让 AF 收敛
v4l2-ctl -d /dev/video0 --set-fmt-video=width=640,height=480,pixelformat=NV12 \
         --stream-mmap=4 --stream-count=60 --stream-to=/dev/null

for f in 0 8 16 24 32 40 48 56 64; do
  v4l2-ctl -d /dev/v4l-subdev4 --set-ctrl=focus_absolute=$f
  sleep 0.4
  v4l2-ctl -d /dev/video0 --set-fmt-video=width=640,height=480,pixelformat=NV12 \
           --stream-mmap=4 --stream-count=12 --stream-to=/userdata/sweep_$f.yuv
  # 取最后一帧（NV12 460800 字节/帧）
  dd if=/userdata/sweep_$f.yuv of=/userdata/sweep_${f}_last.yuv bs=460800 skip=11 count=1
done
```

然后对每帧 Y 平面算 Laplacian 方差：

```python
import numpy as np
W, H = 640, 480
def sharpness(y):
    k = y.astype(np.float32)
    lap = (k[1:-1, 1:-1] * 4 - k[:-2, 1:-1] - k[2:, 1:-1] - k[1:-1, :-2] - k[1:-1, 2:])
    return float(lap.var())
```

结果（当天的场景）：

| focus        | 0     | 8     | 16     | 24     | 32     | 40     | 48        | 56     | 64     |
| ------------ | ----- | ----- | ------ | ------ | ------ | ------ | --------- | ------ | ------ |
| Laplacian 方差 | 28.66 | 29.91 | 31.08  | 37.53  | 35.89  | 49.37  | **66.13** | 55.78  | 61.24  |
| 平均亮度         | 99.63 | 99.53 | 100.28 | 101.63 | 104.37 | 105.14 | 106.21    | 107.18 | 106.97 |

**峰值在 48，和 AF 日志里 `Found focus(pos: 48)` 完全一致**。AF 判断是对的。

另外实测 AF 会随场景变化重新收敛：对着远墙时收敛到 64，人凑近时收敛到 48，换到近处物体时又收敛到 56 —— 自动对焦是活的。

> ⚠️ 踩坑：**杀掉 rkaiq 再跑 `v4l2-ctl` 抓帧会卡死**。因为 ISP 需要 rkaiq 通过 `/dev/video8`（rkisp-input-params）喂 3A 参数才出帧，没有 rkaiq 就没有 params buffer，v4l2-ctl 一直等帧。所以扫焦必须在 rkaiq 运行时做。

## 五、真正的画质 bug：VI 缓冲区被硬件复用导致撕裂

既然 AF 正常、颜色正常，那 RTSP 画面里的**水平条纹**是哪来的？

看 `capture_task()` 原来的逻辑：

```cpp
RK_S32 s32Ret = RK_MPI_VI_GetChnFrame(0, 0, &stViFrame, -1);
if (s32Ret == RK_SUCCESS) {
    // 1. 直接在 VI 缓冲区上原地旋转 180°
    rotate_nv12_180_inplace(vi_addr, w, h);
    // 2. 把 VI 缓冲区地址塞进 image_buffer_t，入队推理线程
    rknnPool.enqueue(rknn_task, src_image);
}
// 3. 立刻释放 VI 帧 → 缓冲区回到 VI 池，硬件马上写下一帧
RK_MPI_VI_ReleaseChnFrame(0, 0, &stViFrame);
```

问题很直接：**`ReleaseChnFrame` 之后 VI 硬件会立刻复用这块 buffer 写下一帧，而推理线程还在读它**（RGA 转换、画框），于是读到的帧一半旧一半新 —— 就是画面里的水平撕裂条纹。

### 修复：拷贝到自有 DMA 缓冲区

申请一块自己的 DMA 内存（`MB_ALLOC_TYPE_DMA`，同时拿虚拟地址和 fd，保证 RGA 的 fd 路径不变），先 `memcpy` 再旋转，然后才释放 VI 帧：

```cpp
static MB_POOL cap_Pool = 0;
static MB_BLK  cap_Blk  = NULL;
static unsigned char *cap_buf = nullptr;
static int cap_fd = -1;
static size_t cap_size = 0;

void capture_task() {
    VIDEO_FRAME_INFO_S stViFrame;
    RK_S32 s32Ret = RK_MPI_VI_GetChnFrame(0, 0, &stViFrame, -1);
    if (s32Ret == RK_SUCCESS) {
        // 推理线程空闲才处理本帧，忙则直接丢弃
        if (!infer_busy.exchange(true)) {
            int w = stViFrame.stVFrame.u32Width;
            int h = stViFrame.stVFrame.u32Height;
            size_t frame_size = (size_t)w * h * 3 / 2;
            unsigned char *vi_addr =
                reinterpret_cast<unsigned char*>(RK_MPI_MB_Handle2VirAddr(stViFrame.stVFrame.pMbBlk));

            // 首次或分辨率变化时创建 DMA 拷贝缓冲区
            if (cap_buf == nullptr || cap_size < frame_size) {
                if (cap_Blk != NULL) {
                    RK_MPI_MB_ReleaseMB(cap_Blk);
                    RK_MPI_MB_DestroyPool(cap_Pool);
                }
                MB_POOL_CONFIG_S capCfg;
                memset(&capCfg, 0, sizeof(MB_POOL_CONFIG_S));
                capCfg.u64MBSize = frame_size;
                capCfg.u32MBCnt = 1;
                capCfg.enAllocType = MB_ALLOC_TYPE_DMA;
                cap_Pool = RK_MPI_MB_CreatePool(&capCfg);
                cap_Blk = RK_MPI_MB_GetMB(cap_Pool, frame_size, RK_TRUE);
                cap_buf = reinterpret_cast<unsigned char*>(RK_MPI_MB_Handle2VirAddr(cap_Blk));
                cap_fd = RK_MPI_MB_Handle2Fd(cap_Blk);
                cap_size = frame_size;
            }

            // 拷贝到自有缓冲区后再旋转（释放 VI 帧后硬件会复用原缓冲区）
            memcpy(cap_buf, vi_addr, frame_size);
            rotate_nv12_180_inplace(cap_buf, w, h);

            image_buffer_t src_image = {0};
            src_image.width = w;
            src_image.height = h;
            src_image.format = IMAGE_FORMAT_YUV420SP_NV12;
            src_image.virt_addr = cap_buf;
            src_image.size = cap_size;
            src_image.fd = cap_fd;      // 仍然是 DMA fd，RGA 路径不变

            rknnPool.enqueue(rknn_task, src_image);
        }
    }
    RK_MPI_VI_ReleaseChnFrame(0, 0, &stViFrame);
}
```

说明：

- `infer_busy`（原子标志）保证同一时刻只有一个推理任务在跑，所以单块拷贝缓冲区就够用
- 下游 `rknn_task` 里的 `cv::cvtColor` 会生成独立的 `cv::Mat`（自己的内存），不会和 `cap_buf` 竞争

## 六、验证结果

重新编译 → 推送到板子 → **重启板子，按正常流程**（init 自动起 rkaiq → 起 `rk_cmake_project`）：

- AF 自动收敛：`focus_absolute` 从 64 → 最终 48（场景变化后又能收敛到 56）
- 曝光/增益自动调节正常（2304 / 329\~569）
- RTSP 帧**无撕裂条纹**，颜色与 v4l2 直采一致
- 新二进制已部署到 `/userdata/ai_camera/rk_cmake_project`

## 七、顺带踩过的坑（合集）

| 坑                                           | 现象                                        | 解决                                                                           |
| ------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| PowerShell → adb shell 引号/管道被破坏             | 复杂命令执行结果不对/卡住                             | 写成 `.sh` 脚本 `adb push` 到 `/userdata/` 再 `adb shell 'sh /userdata/xxx.sh'` 执行 |
| adb shell 退出杀后台进程                           | 程序启动就没了                                   | `setsid ... > log 2>&1 < /dev/null &`，并在同一 shell 里 `sleep 3` 再退出             |
| CPU 1.8GHz 满载                               | 板子静默复位（内核无日志）                             | 程序启动时写 `scaling_max_freq=1200000` 限频                                         |
| 双实例 / 推理中 `kill -9`                         | `RKNPU: job timeout` → rknpu 驱动 Oops → 重启 | 只跑单实例；改代码后重启板子再启动                                                            |
| rkaiq 启动日志里的 `stats is null` / `drc failed` | 以为 3A 坏了                                  | 流启动前属正常初始化；看 `wait stream start event success` / `rkisp_init engine succeed` |
| AF 日志开关                                     | `0x2ff4` 出来的是 AWB                         | AF 是 bit14：`0x4ff4`                                                          |
| 手动改 focus 后 AF 不动                           | 以为 AF 挂了                                  | AF 收敛后在 tracking 状态，不会立刻重新搜索，正常行为                                            |
| 杀 rkaiq 后 `v4l2-ctl` 抓帧卡死                   | 一直等帧                                      | ISP 需要 rkaiq 喂 params 才出帧，扫焦时 rkaiq 必须运行                                     |

## 八、明天计划：复刻 TSPI-ACTION（立创 3.1 寸屏 + 不用防抖）

TSPI-ACTION 是一款基于泰山派的高清防抖运动相机：OV8858 + DW9714 自动对焦、2.3 寸 MIPI 触摸屏、ICM42688P IMU（SPI）；软件分 `media-service`（V4L2/ALSA/Socket/DRM/FFmpeg/D-Bus）和 `camera-ui`（Qt），支持预览/拍照/录像/相册/回放。它的「防抖」是**录像时把 IMU 数据写进 MP4（GPMF 轨迹），后期用 Gyroflow 做防抖**，不是实时 EIS。

我们的差异：

- **屏幕**：改用立创 3.1 寸屏幕扩展板（型号 D310T9362V1）
  - 3.1"，480×800，IPS，450 cd/m²
  - MIPI DSI（Video Mode），2 data lane（D0/D1 + CLK），24pin 排线（含 TE、RESET、背光 LEDA/LEDK）
  - 显示驱动 IC：**ST7701S**
  - 触摸：CST 或 FT 系列，6pin I2C（SDA/SCL/EINT/RESET/VDD）
  - 需要改：BSP dts 里的 panel/touch 节点（对照立创 wiki 的 3.1 寸屏适配）、Qt UI 分辨率适配 480×800
- **不用防抖**：不接 ICM42688P IMU，不启用 GPMF/gyroflow；注意 `media-service` 的 `imu_manager` 打开设备失败时是否影响录像，必要时加容错/开关

调试顺序建议：先不接屏幕，用 adb 跑 `media-service` 确认预览/拍照/录像；再接屏跑 `camera-ui`。

## 九、关键命令速查

```sh
# 看 rkaiq 日志
logcat -s rkaiq_3A            # 或 /var/log/messages

# 重启 rkaiq
killall rkaiq_3A_server; sleep 1; /etc/init.d/S40rkaiq_3A start

# 开 AF 调试日志
persist_camera_engine_log=0x4ff4 /usr/bin/rkaiq_3A_server > /userdata/rkaiq_dbg.log 2>&1 &

# 读焦点 / 曝光
v4l2-ctl -d /dev/v4l-subdev4 --get-ctrl=focus_absolute
v4l2-ctl -d /dev/v4l-subdev3 --get-ctrl=exposure,analogue_gain

# 设焦点（0~64）
v4l2-ctl -d /dev/v4l-subdev4 --set-ctrl=focus_absolute=48

# 抓 12 帧 NV12
v4l2-ctl -d /dev/video0 --set-fmt-video=width=640,height=480,pixelformat=NV12 \
         --stream-mmap=4 --stream-count=12 --stream-to=/userdata/x.yuv

# 启动 AI 摄像头
cd /userdata/ai_camera && setsid ./rk_cmake_project > run.log 2>&1 < /dev/null &

# 拉 RTSP 一帧（Ubuntu）
ffmpeg -y -rtsp_transport tcp -i rtsp://192.168.1.78:8554/live/camera -frames:v 1 out.jpg
```

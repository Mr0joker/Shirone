/**
 * 设备展示页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/devicesConfig.ts 控制。
 */
import type { DeviceItem } from "@/types/devicesConfig";

export const devicesData: DeviceItem[] = [
	{
		id: "pc-12400f-rtx4060",
		name: "12400F + RTX 4060 主机",
		brand: "自组",
		category: "desk",
		status: "active",
		specs: "i5-12400F / RTX 4060 / 16GB / 1TB",
		description:
			"主力开发主机，日常进行 C/C++、嵌入式 Linux 与 STM32 开发，也能流畅运行各类游戏。",
		icon: "material-symbols:desktop-windows-outline-rounded",
		featured: true,
	},
	{
		id: "iphone-13-pro-max",
		name: "iPhone 13 Pro Max",
		brand: "Apple",
		category: "mobile",
		status: "active",
		specs: "6.7 英寸 ProMotion / A15 仿生",
		description:
			"日常主力手机，性能与续航均衡，拍照和日常使用都很顺手。",
		icon: "material-symbols:phone-iphone-outline",
		featured: true,
		year: "2021",
	},
	{
		id: "atk68-air",
		name: "ATK68 Air",
		brand: "ATK",
		category: "peripheral",
		status: "active",
		specs: "68 键 / 磁轴键盘",
		description:
			"桌面主力键盘，紧凑 68 键布局节省空间，磁轴手感顺滑，写代码与游戏都合适。",
		icon: "material-symbols:keyboard-outline-rounded",
	},
	{
		id: "mchose-v9-pro",
		name: "迈从 V9 Pro",
		brand: "MCHOSE 迈从",
		category: "audio",
		status: "active",
		specs: "无线头戴式耳机",
		description:
			"日常听歌、看视频与游戏开黑用的头戴式耳机，佩戴舒适，声音表现令人满意。",
		icon: "material-symbols:headphones-rounded",
	},
	{
		id: "huawei-matepad-11",
		name: "华为 MatePad 11",
		brand: "HUAWEI",
		category: "mobile",
		status: "active",
		specs: "11 英寸 / 120Hz 高刷屏",
		description:
			"随身平板，用来阅读资料、记笔记和看视频，鸿蒙生态多设备协同很方便。",
		icon: "material-symbols:tablet-android-rounded",
	},
];

/** 获取所有设备数据列表 */
export function getDevicesList(): DeviceItem[] {
	return devicesData;
}

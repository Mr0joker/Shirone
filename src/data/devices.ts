/**
 * 设备展示页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/devicesConfig.ts 控制。
 */
import type { DeviceItem } from "@/types/devicesConfig";

export const devicesData: DeviceItem[] = [
	{
		id: "macbook-pro-16",
		name: 'MacBook Pro 16"',
		brand: "Apple",
		category: "desk",
		status: "active",
		specs: "M3 Max / 64GB / 2TB",
		description:
			"主力工作站，用于开发、设计与较重的渲染任务。",
		icon: "material-symbols:laptop-mac-rounded",
		featured: true,
		year: "2024",
		link: "https://www.apple.com/macbook-pro/",
	},
	{
		id: "iphone-16-pro",
		name: "iPhone 16 Pro",
		brand: "Apple",
		category: "mobile",
		status: "active",
		specs: "原色钛金属 / 256GB",
		description:
			"日常主力手机，相机出色，120Hz ProMotion 屏幕顺滑流畅。",
		icon: "material-symbols:phone-iphone",
		featured: true,
		year: "2024",
	},
	{
		id: "sony-wh1000xm5",
		name: "Sony WH-1000XM5",
		brand: "Sony",
		category: "audio",
		status: "active",
		specs: "银色 / 主动降噪 / LDAC",
		description:
			"行业领先的降噪耳机，陪伴我沉浸写代码与出行。",
		icon: "material-symbols:headphones-rounded",
		year: "2023",
	},
	{
		id: "custom-keyboard-75",
		name: "客制化 75% 机械键盘",
		brand: "自组",
		category: "peripheral",
		status: "active",
		specs: "阳极氧化铝 / 线性轴",
		description:
			"客制化 Gasket 结构键盘，调校出低沉安静的敲击声。",
		icon: "material-symbols:keyboard-outline-rounded",
		year: "2025",
	},
	{
		id: "ipad-pro-11",
		name: 'iPad Pro 11"',
		brand: "Apple",
		category: "mobile",
		status: "backup",
		specs: "深空灰 / 128GB",
		description:
			"第二块移动屏幕与数字笔记本，用来涂鸦灵感和读论文。",
		icon: "material-symbols:tablet-mac-rounded",
		year: "2021",
	},
];

/** 获取所有设备数据列表 */
export function getDevicesList(): DeviceItem[] {
	return devicesData;
}

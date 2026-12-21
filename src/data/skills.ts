/**
 * 技能页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/skillsConfig.ts 控制。
 */
import type { SkillItem } from "@/types/skillsConfig";

export const skillsData: SkillItem[] = [
	{
		name: "C",
		description:
			"熟练运用指针、结构体、内存管理与模块化编程，能够编写高效可靠的底层代码和嵌入式 C 程序。",
		icon: "simple-icons:c",
		category: "programming",
		level: "advanced",
	},
	{
		name: "C++",
		description:
			"掌握面向对象、模板、STL 与 RAII 等核心特性，具备 C++ 应用及嵌入式 C++ 项目开发能力。",
		icon: "simple-icons:cplusplus",
		category: "programming",
		level: "advanced",
	},
	{
		name: "Linux",
		description:
			"熟悉 Linux 常用命令、Shell 脚本、交叉编译、设备树与驱动开发，能够进行嵌入式 Linux 系统移植、配置与调试。",
		icon: "simple-icons:linux",
		category: "os",
		level: "advanced",
	},
	{
		name: "RK3566",
		description:
			"熟悉瑞芯微 RK3566 平台，掌握系统镜像构建、设备树配置、GPIO/I2C/SPI/UART 等外设调试及 NPU 基础开发。",
		icon: "material-symbols:developer-board",
		category: "embedded",
		level: "advanced",
	},
	{
		name: "STM32",
		description:
			"熟悉 STM32 系列单片机开发，掌握 GPIO、定时器、USART、I2C、SPI、ADC 等外设驱动及 HAL 库开发调试。",
		icon: "simple-icons:stmicroelectronics",
		category: "embedded",
		level: "advanced",
	},
];

/** 获取所有技能数据列表 */
export function getSkillsList(): SkillItem[] {
	return skillsData;
}

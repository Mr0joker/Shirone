/**
 * 技能页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/skillsConfig.ts 控制。
 */
import type { SkillItem } from "@/types/skillsConfig";

export const skillsData: SkillItem[] = [
	{
		name: "JavaScript",
		description: "ES2020+ 语法、异步流程编排与事件驱动的浏览器代码。",
		icon: "simple-icons:javascript",
		category: "frontend",
		level: "advanced",
	},
	{
		name: "TypeScript",
		description: "类型化的应用代码与可维护的接口契约。",
		icon: "simple-icons:typescript",
		category: "frontend",
		level: "expert",
	},
	{
		name: "Astro",
		description: "以内容为核心、输出快速服务端渲染结果的站点开发。",
		icon: "simple-icons:astro",
		category: "frontend",
		level: "advanced",
	},
	{
		name: "Svelte",
		description: "聚焦交互的岛屿组件与组件体系构建。",
		icon: "simple-icons:svelte",
		category: "frontend",
		level: "advanced",
	},
	{
		name: "React",
		description: "结合 Hooks 与客户端状态的可组合组件树。",
		icon: "simple-icons:react",
		category: "frontend",
		level: "intermediate",
	},
	{
		name: "Vue",
		description: "用于快速构建单页应用的渐进式组件开发。",
		icon: "simple-icons:vuedotjs",
		category: "frontend",
		level: "intermediate",
	},
	{
		name: "Tailwind CSS",
		description: "以工具类优先的风格快速搭建界面。",
		icon: "simple-icons:tailwindcss",
		category: "frontend",
		level: "advanced",
	},
	{
		name: "Sass",
		description: "用嵌套、变量与混入维护可读性更高的样式表。",
		icon: "simple-icons:sass",
		category: "frontend",
		level: "intermediate",
	},
	{
		name: "Node.js",
		description: "构建工具、服务端程序与内容处理流水线。",
		icon: "simple-icons:nodedotjs",
		category: "backend",
		level: "advanced",
	},
	{
		name: "Python",
		description: "脚本编写、数据处理与服务自动化。",
		icon: "simple-icons:python",
		category: "backend",
		level: "intermediate",
	},
	{
		name: "Java",
		description: "面向大型服务与工具层的强类型面向对象开发。",
		icon: "simple-icons:openjdk",
		category: "backend",
		level: "intermediate",
	},
	{
		name: "Go",
		description: "高并发服务与轻量高性能工具开发。",
		icon: "simple-icons:go",
		category: "backend",
		level: "beginner",
	},
	{
		name: "Rust",
		description: "内存安全的系统级代码与性能关键路径优化。",
		icon: "simple-icons:rust",
		category: "backend",
		level: "beginner",
	},
	{
		name: "C++",
		description: "原生模块与对性能敏感的组件开发。",
		icon: "simple-icons:cplusplus",
		category: "backend",
		level: "beginner",
	},
	{
		name: "C",
		description: "贴近运行时底层的系统级编程。",
		icon: "simple-icons:c",
		category: "backend",
		level: "beginner",
	},
	{
		name: "Kotlin",
		description: "简洁的 JVM/安卓开发，具备现代空安全特性。",
		icon: "simple-icons:kotlin",
		category: "backend",
		level: "beginner",
	},
	{
		name: "Swift",
		description: "苹果平台原生开发与小型命令行工具。",
		icon: "simple-icons:swift",
		category: "backend",
		level: "beginner",
	},
	{
		name: "Ruby",
		description: "可读性强的脚本与快速自动化。",
		icon: "simple-icons:ruby",
		category: "backend",
		level: "beginner",
	},
	{
		name: "PHP",
		description: "服务端渲染的 Web 代码与内容平台开发。",
		icon: "simple-icons:php",
		category: "backend",
		level: "beginner",
	},
	{
		name: "PostgreSQL",
		description: "关系型数据建模与应用查询。",
		icon: "simple-icons:postgresql",
		category: "backend",
		level: "intermediate",
	},
	{
		name: "Playwright",
		description: "面向用户视角的回归测试与无障碍测试。",
		icon: "simple-icons:playwright",
		category: "tooling",
		level: "advanced",
	},
];

/** 获取所有技能数据列表 */
export function getSkillsList(): SkillItem[] {
	return skillsData;
}

/**
 * 项目页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/projectsConfig.ts 控制。
 */
import type { ProjectItem } from "@/types/projectsConfig";

export const projectsData: ProjectItem[] = [
	{
		key: "taishanpi-linux",
		title: "泰山派 Linux",
		summary:
			"基于泰山派 RK3566 开发板的嵌入式 Linux 学习与实践项目，记录系统构建、设备树配置、驱动开发与外设调试过程。",
		category: "embedded",
		phase: "building",
		technologies: ["Linux", "RK3566", "C", "嵌入式开发"],
		icon: "material-symbols:developer-board-outline-rounded",
		featured: true,
		year: "2026",
	},
];

/** 获取所有项目数据列表 */
export function getProjectsList(): ProjectItem[] {
	return projectsData;
}

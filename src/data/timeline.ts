/**
 * 时间线页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/timelineConfig.ts 控制。
 */
import type { TimelineItem } from "@/types/timelineConfig";

export const timelineData: TimelineItem[] = [
	{
		title: "使用 AI Agent 开发微信小程序",
		date: "2026.12.23",
		category: "project",
		subtitle: "TRAE + miniapp-builder（Taro 4 / React）",
		description:
			"基于 TRAE 与 miniapp-builder 插件，使用 AI Agent 从零完成一款初中数学智能组卷微信小程序，覆盖需求拆解、项目骨架、题库生成、手动调序状态机、CI 上传体验版等环节，一天内迭代 18 个版本。",
		highlights: [
			"完成选题、排版、导出 Word 三页完整流程",
			"复现并解决游客 AppID、IPv6 白名单、WXSS 通配符等平台特有问题",
			"沉淀出「拆小需求 + 人工验证 + 平台限制先摸底」的 Agent 协作经验",
		],
		tags: ["AI Agent", "Taro", "微信小程序", "React"],
		icon: "material-symbols:smart-toy-rounded",
		featured: true,
	},
	{
		title: "参加 2027 年全国硕士研究生招生考试",
		date: "2026.12",
		category: "education",
		subtitle: "备考进行中",
		description:
			"正式参加 2027 考研初试，方向瞄准嵌入式与机器视觉相关的研究生方向。目前初试已结束，正在等待成绩公布，后续将根据成绩规划复试或调剂。",
		highlights: [
			"初试科目：政治、英语、数学与专业课",
			"目标方向：嵌入式系统、机器视觉",
			"成绩公布后将继续编辑本条目，补充院校与复试结果",
		],
		tags: ["考研", "研究生备考", "嵌入式"],
		icon: "material-symbols:calculate-rounded",
		featured: true,
	},
	{
		title: "Gap Year：考研备考与嵌入式自主实践",
		date: "2025.08 – 2026.11",
		category: "life",
		subtitle: "全职备考 + 技术沉淀",
		description:
			"辞职后在家进入备考与技术沉淀期，一边系统准备研究生入学考试，一边基于网上开源项目和硬件设计做自主实践，完成了 AI 小智智能语音助手、四轴飞行器等项目，并设计了暖手宝等简单硬件产品，同时围绕泰山派 RK3566 持续整理嵌入式 Linux 学习笔记。",
		highlights: [
			"复现并调优开源项目「AI 小智」智能语音助手",
			"完成四轴飞行器的搭建、飞控调试与自主飞行",
			"设计暖手宝等简单硬件，完成原理图与实物打样",
			"系统准备 2027 考研各科初试内容",
			"完成泰山派 RK3566 交叉编译、内核模块、设备树等学习笔记",
			"搭建个人博客，持续记录嵌入式学习过程",
		],
		tags: ["Gap Year", "考研备考", "嵌入式 Linux", "开源项目", "硬件设计"],
		icon: "material-symbols:coffee-rounded",
	},
	{
		title: "电控开发部助理工程师",
		date: "2024.08 – 2025.07",
		category: "career",
		subtitle: "中山东菱洁净科技有限公司（广东东菱威力子公司）",
		location: "广东中山",
		description:
			"就职于广东东菱威力子公司中山东菱洁净科技有限公司电控开发部，担任助理工程师，负责轻智能产品的软件研发、供应商对接、零部件选型、新产品功能验证以及产线问题解决。",
		highlights: [
			"负责轻智能产品软件的研发与调试",
			"对接供应商，完成零部件选型与评估",
			"推进新产品功能验证与测试",
			"跟进并解决产线现场问题",
		],
		tags: ["嵌入式", "电控开发", "轻智能产品", "供应商管理"],
		icon: "material-symbols:work-rounded",
		featured: true,
	},
	{
		title: "智能科学与技术专业（本科）",
		date: "2020.09 – 2024.07",
		category: "education",
		subtitle: "湖南工业大学",
		location: "湖南株洲",
		description:
			"就读于湖南工业大学智能科学与技术专业，主攻嵌入式系统、边缘计算与机器视觉方向，围绕 RK3566 等平台开展嵌入式 Linux 与端侧智能实践。",
		highlights: [
			"主攻方向：嵌入式系统、边缘计算、机器视觉",
			"辅修财务管理专业，获工学与管理学双学位",
			"参与蓝桥杯嵌入式设计与开发赛道",
			"参加全国大学生电子设计竞赛、ACM 程序设计竞赛",
		],
		tags: ["智能科学与技术", "嵌入式系统", "边缘计算", "机器视觉"],
		icon: "material-symbols:school-rounded",
		featured: true,
	},
	{
		title: "财务管理专业（辅修）",
		date: "2020.09 – 2024.07",
		category: "education",
		subtitle: "湖南工业大学",
		location: "湖南株洲",
		description:
			"同期辅修财务管理专业，系统学习会计学、财务管理与经济学基础，毕业时与智能科学与技术专业一同获授工学与管理学双学位。",
		highlights: [
			"辅修核心课程：会计学、财务管理、微观/宏观经济学",
			"与主专业同期毕业，授予工学与管理学双学位",
		],
		tags: ["财务管理", "辅修", "管理学"],
		icon: "material-symbols:account-balance-rounded",
	},
];

/** 获取所有时间线数据列表 */
export function getTimelineList(): TimelineItem[] {
	return timelineData;
}

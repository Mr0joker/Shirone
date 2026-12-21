/**
 * 游戏展示页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/gamesConfig.ts 控制。
 *
 * 封面支持三种写法：
 * - src/assets 相对路径（如本文件所用，走 Astro 图片管线自动优化为 webp/avif）；
 * - /public 绝对路径（如 "/assets/games/xxx.webp"，原样输出）；
 * - 远程 URL（https://…）。
 */
import type { GameItem } from "@/types/gamesConfig";

export const gamesData: GameItem[] = [
	{
		id: "league-of-legends",
		name: "英雄联盟",
		developer: "Riot Games",
		category: "moba",
		status: "playing",
		cover: "assets/games/league-of-legends.webp",
		icon: "material-symbols:sports-esports-outline-rounded",
		rating: 4.5,
		platform: "PC",
		year: "2009",
		tags: ["MOBA", "多人对战", "电子竞技"],
		description:
			"经典 5v5 MOBA 大作，选择个性鲜明的英雄与队友并肩作战，在召唤师峡谷中争夺胜利。",
		link: "https://www.leagueoflegends.com/zh-cn/",
		featured: true,
	},
	{
		id: "delta-force",
		name: "三角洲行动",
		developer: "天美工作室群 J3 工作室",
		category: "fps",
		status: "playing",
		cover: "assets/games/delta-force.webp",
		icon: "material-symbols:my-location",
		rating: 4.5,
		platform: "PC",
		year: "2024",
		tags: ["射击", "战术竞技", "撤离模式"],
		description:
			"现代战术射击游戏，融合大战场作战、撤离模式与剧情战役，体验紧张刺激的团队配合与战术博弈。",
		link: "https://df.qq.com/",
	},
	{
		id: "counter-strike-2",
		name: "CS2",
		developer: "Valve",
		category: "fps",
		status: "playing",
		cover: "assets/games/counter-strike-2.webp",
		icon: "material-symbols:target",
		rating: 4.5,
		platform: "PC",
		year: "2023",
		tags: ["FPS", "战术射击", "竞技"],
		description:
			"Counter-Strike 系列全新续作，基于起源 2 引擎打造，带来更真实的弹道、烟雾效果与经典 5v5 拆弹对决。",
		link: "https://www.counter-strike.net/",
	},
];

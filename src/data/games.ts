/**
 * 游戏展示页数据源（纯内容）。
 * 页面展示与筛选规则由 src/config/gamesConfig.ts 控制。
 *
 * 封面支持三种写法：
 * - src/assets 相对路径（如本文件所用，走 Astro 图片管线自动优化为 webp/avif）；
 * - /public 绝对路径（如 "/assets/games/xxx.webp"，原样输出）；
 * - 远程 URL（https://…）。
 *
 * 注：以下为演示条目——评分 / 时长 / 状态是占位数值，请按自己的实际情况调整；
 * 封面取自各游戏官方商店页或官网主视觉。
 */
import type { GameItem } from "@/types/gamesConfig";

export const gamesData: GameItem[] = [
	{
		id: "nte-neverness-to-everness",
		name: "异环 NTE",
		developer: "Hotta Studio",
		category: "open-world",
		status: "playing",
		cover: "assets/games/yihuan-hero.jpg",
		icon: "material-symbols:explore-outline-rounded",
		rating: 4.5,
		hours: 86,
		platform: "PC",
		year: "2026",
		tags: ["开放世界", "都市", "超自然"],
		description:
			"超自然都市开放世界 RPG。作为能感知人类与异象之间「波」的异象调查员，加入 E.T.D 第六小队，调查城市中的超自然事件。",
		link: "https://yh.wanmei.com/main.html",
		featured: true,
	},
	{
		id: "minecraft",
		name: "我的世界",
		developer: "Mojang Studios",
		category: "sandbox",
		status: "playing",
		cover: "assets/games/minecraft-hero.jpg",
		icon: "material-symbols:widgets-rounded",
		rating: 5,
		hours: 420,
		platform: "PC",
		year: "2011",
		tags: ["沙盒", "生存", "建造"],
		description:
			"方块构成的沙盒世界，在程序生成的天地里挖矿、合成与建造。熬过夜晚，或者只是继续搭建——独自一人或与朋友同行。",
		link: "https://www.minecraft.net/",
	},
];

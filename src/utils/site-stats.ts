/**
 * 站点统计取数（SideBar stats widget 消费）。
 * 模块级备忘化：构建期多个页面渲染共享一次汇总（总字数需要对全部
 * 文章跑 render 提取 remark 字数，不做缓存会逐页重复开销）。
 */
import { momentsConfig } from "../config/momentsConfig.ts";
import { seriesConfig } from "../config/seriesConfig.ts";
import { siteConfig } from "../config/siteConfig.ts";
import {
	getListedPosts,
	getSeriesCatalog,
	getSortedMoments,
} from "./content-utils";

export interface SiteStats {
	posts: number;
	moments: number;
	/** 系列实体数 */
	series: number;
	/** 运行天数：起点为 siteConfig.siteStartDate，未配置时回退到最早一篇文章的发布日 */
	days: number;
	/** 运行天数起点（ISO 字符串；未配置起始日且无文章时为 null） */
	startedAt: string | null;
	/** 最近更新：全站最新一篇的发布/更新日（ISO 字符串；无文章为 null） */
	lastActivity: string | null;
}

const DAY_MS = 86_400_000;

let cache: SiteStats | null = null;

/** 按本地日界取整，保证运行天数每天零点稳定 +1 */
function calendarDaysSince(timestamp: number): number {
	const start = new Date(timestamp);
	const todayStart = new Date();
	const startOfDay = (d: Date) =>
		new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
	return Math.max(
		0,
		Math.round((startOfDay(todayStart) - startOfDay(start)) / DAY_MS),
	);
}

export async function getSiteStats(): Promise<SiteStats> {
	if (cache) return cache;

	const [posts, moments, seriesCatalog] = await Promise.all([
		// 列出版：未列出（hidden）文章不计入篇数、运行天数与最近更新
		getListedPosts(),
		// 功能关闭时不查集合（SiteStats 也不产出动态行）
		momentsConfig.enable ? getSortedMoments() : Promise.resolve([]),
		// 功能关闭时不查集合（SiteStats 也不产出系列行）
		seriesConfig.enable ? getSeriesCatalog() : Promise.resolve(null),
	]);

	// 最早发布日与最近更新日来自同一批文章，一次遍历
	let earliest = Number.POSITIVE_INFINITY;
	let latestActivity = 0;
	for (const post of posts) {
		const published = new Date(post.data.published).getTime();
		if (published < earliest) earliest = published;
		const updated = post.data.updated
			? new Date(post.data.updated).getTime()
			: 0;
		latestActivity = Math.max(latestActivity, published, updated);
	}

	const configuredStart = siteConfig.siteStartDate
		? new Date(siteConfig.siteStartDate).getTime()
		: Number.NaN;
	const startedAt = Number.isFinite(configuredStart)
		? configuredStart
		: earliest;

	cache = {
		posts: posts.length,
		/** 动态条数（功能关闭时为 0，SiteStats 不产出该行） */
		moments: moments.length,
		/** 系列实体数（功能关闭时为 0，SiteStats 不产出该行） */
		series: seriesCatalog?.size ?? 0,
		days: Number.isFinite(startedAt) ? calendarDaysSince(startedAt) : 0,
		startedAt: Number.isFinite(startedAt)
			? new Date(startedAt).toISOString()
			: null,
		lastActivity:
			latestActivity > 0 ? new Date(latestActivity).toISOString() : null,
	};
	return cache;
}

import type { ProfileConfig } from "@/types/config";
import { withUserConfig } from "../utils/config-overlay.ts";

/**
 * 博主资料：头像 / 名称 / 简介 / 社交链接（侧栏 Profile 卡片、页脚、RSS 作者等消费）。
 * 类型见 src/types/config.ts。
 */
export const profileConfig: ProfileConfig = withUserConfig("profile", {
	avatar: "assets/images/avatar.jpg", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
	name: "Briar&joker",
	bio: "那些天空忘记说出口的话，雨都替它记得。",
	links: [
		{
			name: "QQ",
			icon: "fa7-brands:qq",
			url: "https://qm.qq.com/cgi-bin/qm/qr?k=1607817491",
		},
		{
			name: "微信",
			icon: "fa7-brands:weixin",
			url: "https://weixin.qq.com",
		},
		{
			name: "GitHub",
			icon: "fa7-brands:github",
			url: "https://github.com/Mr0joker",
		},
		{
			name: "CSDN",
			icon: "fa7-brands:link",
			url: "https://blog.csdn.net",
		},
	],
});

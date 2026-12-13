const pagesOrigin = new URL(process.env.PAGES_ORIGIN ?? "https://arknet.nickyang.app");
pagesOrigin.protocol = "https:";
export const origin = pagesOrigin.origin;
const projectPath = (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "");
export const homePath = projectPath + "/";
export const docsBase = projectPath + "/docs";

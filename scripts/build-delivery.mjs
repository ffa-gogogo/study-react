/**
 * 按单定制交付：生成一个「文件夹 + index.html」离线包，双击 index.html 即可打开。
 *
 * 用法：
 *   pnpm run build:delivery              -> delivery/
 *   pnpm run build:delivery -- 张三       -> deliveries/张三/
 *
 * 原理：普通 <script src="./assets/app.js"> 在 file:// 下可以加载，
 * 但 <script type="module"> 会被 CORS 拦截。因此这里输出 IIFE 格式，
 * 并把 HTML 里的 module 入口改成普通 defer 脚本；图片/CSS 全部作为独立文件放在 assets/。
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

// Vite 8 / rolldown 依赖 Node 20.19+ 的 node:util styleText，提前给出清晰提示
const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
if (nodeMajor < 20 || (nodeMajor === 20 && nodeMinor < 19)) {
  console.error(`❌ 当前 Node 版本为 v${process.versions.node}，构建需要 Node 20.19+ 或 22.12+。`);
  console.error("   请先切换版本：nvm use 22   （或 nvm alias default 22 设为默认）");
  process.exit(1);
}

const root = process.cwd();
const args = process.argv.slice(2).filter((a) => a !== "--" && a.trim());
const orderName = args[0]?.trim();
const targetDir = orderName
  ? resolve(root, "deliveries", orderName)
  : resolve(root, "delivery");
const tmpDir = resolve(root, ".delivery-tmp");

await build({
  root,
  configFile: resolve(root, "vite.config.ts"),
  base: "./",
  logLevel: "warn",
  build: {
    outDir: tmpDir,
    emptyOutDir: true,
    assetsInlineLimit: 0, // 图片全部作为独立静态文件输出，不放进 JS
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: {
      output: {
        format: "iife",
        inlineDynamicImports: true,
      },
    },
  },
});

let html = readFileSync(resolve(tmpDir, "index.html"), "utf8");

// 把 ESM 入口改成普通脚本，file:// 下不再触发 CORS
const before = html;
html = html.replace(
  /<script\s+type="module"\s+crossorigin\s+src="([^"]+)"><\/script>/g,
  (_match, src) => `<script defer src="${src}"></script>`
);
html = html.replace(/\s+crossorigin(?=\s|>)/g, "");
if (html === before) {
  throw new Error("未找到预期的 module 脚本标签，请检查 Vite 构建产物");
}

// 自检：确认没有残留 module 脚本，且所有相对路径资源都存在
if (/type="module"/.test(html)) {
  throw new Error("产物中仍有 type=\"module\"，file:// 下可能无法运行");
}
for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
  if (!existsSync(resolve(tmpDir, match[1]))) {
    throw new Error(`HTML 引用的资源不存在: ${match[1]}`);
  }
}

writeFileSync(resolve(tmpDir, "index.html"), html, "utf8");

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(resolve(targetDir, ".."), { recursive: true });
renameSync(tmpDir, targetDir);

console.log(`\n✅ 交付文件夹已生成: ${targetDir}`);
console.log("   直接双击该文件夹里的 index.html 即可打开，无需服务器、无需联网。");

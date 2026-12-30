// Auto-assembled project registry. One file per project in this folder.
// Order here = display order & getNextProject() cycle order.
import { sparkup } from './sparkup.js';
import { aiCommunityPlatform } from './ai-community-platform.js';
import { stumbldoor } from './stumbldoor.js';
// excelAiAgent 2026-10-18 从主页撤下,数据文件 excel-ai-agent.js 留着
import { petiboxy } from './petiboxy.js';
// ziplink 2026-10-18 从主页撤下,数据文件 ziplink.js 留着
// 四个游戏项目 2026-12-27 从主页撤下(她觉得过时了),数据文件都留着,想恢复就取消注释,并把 Portfolio.jsx 的 Game Design 筛选加回来
// import { musicEncounter } from './music-encounter.js';
// import { eternalDreams } from './eternal-dreams.js';
// import { primeDirective } from './prime-directive.js';
// import { myLittleFishTank } from './my-little-fish-tank.js';
import { kogna } from './kogna.js';
import { kognaV2 } from './kogna-v2.js';
import { hexaedge } from './hexaedge.js';
import { meos } from './meos.js';
import { sidePocket } from './side-pocket.js';
import { vhay } from './vhay.js';
import { wishflow } from './wishflow.js';
import { gbkparts } from './gbkparts.js';
import { gbkpartsV2 } from './gbkparts-v2.js';
// miaworld 2026-10-18 从主页撤下,数据文件 miaworld.js 留着,想恢复就加回 import 和数组
import { worldexecute } from './worldexecute.js';
import { elaris } from './elaris.js';
import { worldsAndArtifacts } from './worlds-and-artifacts.js';

export const projects = [
  sparkup,
  aiCommunityPlatform,
  stumbldoor,
  petiboxy,
  // musicEncounter,
  // eternalDreams,
  // primeDirective,
  // myLittleFishTank,
  kogna,
  hexaedge,
  meos,
  sidePocket,
  vhay,
  wishflow,
  gbkparts,
  worldexecute,
  elaris,
  worldsAndArtifacts,
];

// V2 草稿仅在本地 dev 预览开放，线上生产构建不暴露未发布草稿
const versionedProjects = import.meta.env.DEV ? [kognaV2, gbkpartsV2] : [];

// ========== helpers ==========
/** 首页 More Projects 那一区,月亮上的小星球也用这份 */
export const moreProjects = projects
  .filter((p) => !p.featured && !p.homeWall)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

export const getProjectById = (id) => {
  return projects.find(project => project.id === id) || versionedProjects.find(project => project.id === id)
}

/** 获取下一个项目（按列表顺序，循环） */
export const getNextProject = (currentId) => {
  const baseId = String(currentId || '').replace(/-v2$/, '')
  const i = projects.findIndex(p => p.id === baseId)
  if (i === -1) return null
  const nextIndex = (i + 1) % projects.length
  return projects[nextIndex] || null
}

export const getProjectsByCategory = (category) => {
  if (category === 'All') return projects
  return projects.filter(project => project.categories?.includes(category))
}

export const getFeaturedProjects = () => {
  const featured = projects.filter(p => p.featured);
  return featured.length > 0 ? featured : projects.slice(0, 3);
}

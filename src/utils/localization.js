/**
 * Localization Utilities
 * 
 * 项目数据本地化工具函数
 * 支持 projects.js 中的双语文本结构
 */

/**
 * 获取本地化文本
 * 支持两种格式：
 * 1. 字符串：直接返回
 * 2. 对象 { en: '...', zh: '...' }：根据语言返回对应文本
 * 
 * @param {string|Object} text - 文本或双语对象
 * @param {string} language - 当前语言 ('en' | 'zh')
 * @returns {string} 本地化后的文本
 */
export const getLocalizedText = (text, language = 'en') => {
  if (!text) return '';
  
  // 如果是字符串，直接返回
  if (typeof text === 'string') return text;
  
  // 如果是双语对象，返回对应语言的文本
  if (typeof text === 'object' && (text.en || text.zh)) {
    return text[language] || text.en || text.zh || '';
  }
  
  return String(text);
};

/**
 * 获取本地化数组
 * 用于 categories, tags, domain 等数组字段
 * 
 * @param {Array} arr - 数组，元素可以是字符串或双语对象
 * @param {string} language - 当前语言
 * @returns {Array<string>} 本地化后的数组
 */
export const getLocalizedArray = (arr, language = 'en') => {
  if (!Array.isArray(arr)) return [];
  return arr.map(item => getLocalizedText(item, language));
};

/**
 * 本地化整个项目对象的关键字段
 * 
 * @param {Object} project - 项目对象
 * @param {string} language - 当前语言
 * @returns {Object} 本地化后的项目对象（浅拷贝）
 */
export const localizeProject = (project, language = 'en') => {
  if (!project) return null;
  
  return {
    ...project,
    title: getLocalizedText(project.title, language),
    subtitle: getLocalizedText(project.subtitle, language),
    brief: getLocalizedText(project.brief, language),
    domain: getLocalizedArray(project.domain, language),
    form: getLocalizedArray(project.form, language),
    // overview 对象的本地化
    overview: project.overview ? {
      ...project.overview,
      mainTitle: getLocalizedText(project.overview.mainTitle, language),
      briefContent: getLocalizedText(project.overview.briefContent, language),
      content: getLocalizedText(project.overview.content, language),
      challenge: getLocalizedText(project.overview.challenge, language),
      challenges: getLocalizedArray(project.overview.challenges, language),
      // Why I'm building this 也支持双语(ProjectDetail 直接读这个字段渲染)
      whyIBuild: getLocalizedText(project.overview.whyIBuild, language),
      mainImage: project.overview.mainImage ? {
        ...project.overview.mainImage,
        alt: getLocalizedText(project.overview.mainImage.alt, language),
        caption: getLocalizedText(project.overview.mainImage.caption, language),
      } : undefined,
      buttons: project.overview.buttons?.map(btn => ({
        ...btn,
        label: getLocalizedText(btn.label, language),
        text: getLocalizedText(btn.text, language),
      })),
    } : {}, // 没写 overview 的项目(如 gbkparts/miaworld)给空对象,读字段时整块跳过而不是崩
    // role 的本地化
    role: project.role ? {
      ...project.role,
      title: getLocalizedText(project.role.title, language),
      responsibilities: getLocalizedArray(project.role.responsibilities, language),
    } : undefined,
    // sections 数组的本地化
    sections: project.sections?.map(section => ({
      ...section,
      title: getLocalizedText(section.title, language),
      sectionTag: getLocalizedText(section.sectionTag, language),
      mainTitle: getLocalizedText(section.mainTitle, language),
      briefContent: getLocalizedText(section.briefContent, language),
      content: section.content ? getLocalizedArray(section.content, language) : undefined,
      problem: section.problem ? getLocalizedText(section.problem, language) : undefined,
      solution: section.solution ? getLocalizedText(section.solution, language) : undefined,
      bullets: section.bullets ? getLocalizedArray(section.bullets, language) : undefined,
      quote: section.quote ? getLocalizedText(section.quote, language) : undefined,
      hmw: section.hmw ? getLocalizedText(section.hmw, language) : undefined,
      tabsTitle: section.tabsTitle ? getLocalizedText(section.tabsTitle, language) : undefined,
      tabs: section.tabs?.map(tab => ({
        ...tab,
        label: getLocalizedText(tab.label, language),
        alt: getLocalizedText(tab.alt, language),
        caption: getLocalizedText(tab.caption, language),
      })),
      screensCaption: section.screensCaption ? getLocalizedText(section.screensCaption, language) : undefined,
      screens: section.screens?.map(sc => ({
        ...sc,
        label: getLocalizedText(sc.label, language),
      })),
      showcases: section.showcases?.map(sc => ({
        ...sc,
        title: getLocalizedText(sc.title, language),
        text: getLocalizedText(sc.text, language),
        problem: sc.problem ? getLocalizedText(sc.problem, language) : undefined,
        solution: sc.solution ? getLocalizedText(sc.solution, language) : undefined,
        tabs: sc.tabs?.map(tab => ({
          ...tab,
          label: getLocalizedText(tab.label, language),
          alt: getLocalizedText(tab.alt, language),
          caption: getLocalizedText(tab.caption, language),
        })),
      })),
      stats: section.stats?.map(st => ({
        ...st,
        value: getLocalizedText(st.value, language),
        label: getLocalizedText(st.label, language),
      })),
      columns: section.columns?.map(col => ({
        ...col,
        label: getLocalizedText(col.label, language),
        text: getLocalizedText(col.text, language),
      })),
      // 章节级 The Challenge(挂在 section 上的那张卡)
      challenge: section.challenge ? getLocalizedText(section.challenge, language) : undefined,
      challenges: section.challenges ? getLocalizedArray(section.challenges, language) : undefined,
      // 章节外链按钮的文字
      link: section.link ? {
        ...section.link,
        label: getLocalizedText(section.link.label, language),
      } : undefined,
      // 内嵌 artifact 的标题、说明与激活提示
      embed: section.embed ? {
        ...section.embed,
        title: getLocalizedText(section.embed.title, language),
        caption: getLocalizedText(section.embed.caption, language),
        activateLabel: getLocalizedText(section.embed.activateLabel, language),
      } : undefined,
      // features 的本地化
      features: section.features?.map(feature => ({
        ...feature,
        label: getLocalizedText(feature.label, language),
        name: getLocalizedText(feature.name, language),
        description: getLocalizedText(feature.description, language),
        detail: getLocalizedText(feature.detail, language),
        imageCaption: getLocalizedText(feature.imageCaption, language),
      })),
      // images 的本地化
      images: section.images?.map(img => ({
        ...img,
        label: getLocalizedText(img.label, language),
        alt: getLocalizedText(img.alt, language),
        caption: getLocalizedText(img.caption, language),
      })),
      // imageGroups 的本地化
      imageGroups: section.imageGroups?.map(group => ({
        ...group,
        title: getLocalizedText(group.title, language),
        description: getLocalizedText(group.description, language),
        images: group.images?.map(img => ({
          ...img,
          alt: getLocalizedText(img.alt, language),
          caption: getLocalizedText(img.caption, language),
        })),
      })),
    })),
  };
};

/**
 * React Hook: 使用本地化项目数据
 * 配合 useLanguage hook 使用
 */
export const useLocalizedProject = (project, language) => {
  return localizeProject(project, language);
};

export default {
  getLocalizedText,
  getLocalizedArray,
  localizeProject,
  useLocalizedProject,
};

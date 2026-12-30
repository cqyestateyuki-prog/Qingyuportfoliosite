import React from 'react';

/**
 * 案例正文的高亮与 V1→V2 Diff 语法:
 * - [[文字]] → 品牌高亮色加粗
 * - {{文字}} → V2 改动黄色高亮字 (.v2-diff-mark)
 *
 * ProjectDetail 和 ImageGallery(交替图文模式)共用同一份实现。
 */
export const preprocessHighlightMarkers = (text, showDiff = true) => {
  if (typeof text !== 'string') return text;
  let out = text.replace(/\[\[([^\]]+)\]\]/g, '**$1**');
  if (showDiff) {
    out = out.replace(/\{\{([\s\S]+?)\}\}/g, '`V2DIFF:$1`');
  } else {
    out = out.replace(/\{\{([\s\S]+?)\}\}/g, '$1');
  }
  return out;
};

// 纯文本场景(塔罗卡简介、首页卡片等):去掉所有标记只留文字
export const stripHighlightMarkers = (text) => {
  if (typeof text !== 'string') return text;
  return text
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\{\{([\s\S]+?)\}\}/g, '$1');
};

// 不走 Markdown 的轻量场景(Showcase 简介行):拆成 {text, highlighted} 段落交给组件上色
export const splitHighlightSegments = (text) => {
  if (typeof text !== 'string') return [{ text: text ?? '', highlighted: false }];
  const cleaned = text.replace(/\{\{([\s\S]+?)\}\}/g, '$1');
  return cleaned
    .split(/\[\[([^\]]+)\]\]/g)
    .map((part, i) => ({ text: part, highlighted: i % 2 === 1 }))
    .filter((seg) => seg.text);
};

// 渲染带 [[品牌色]] 和 {{V2黄色改动字}} 的内联文本 (用于标题、TL;DR、Problem/Solution、列表、引语等所有字段)
export const renderDiffAndHighlight = (text, highlightColor, showDiff = true) => {
  if (text == null || typeof text !== 'string') return text;
  if (!text.includes('[[') && !text.includes('{{')) return text;
  // 下面先按 {{}} 切段,写成 [[{{文字}}]] 时括号会被切散、原样露出来;先换成 {{[[文字]]}}
  const source = text.replace(/\[\[\{\{([\s\S]+?)\}\}\]\]/g, '{{[[$1]]}}');

  const renderBrand = (str, keyPrefix) =>
    String(str)
      .split(/(\[\[[\s\S]+?\]\])/g)
      .map((part, idx) => {
        const m = part.match(/^\[\[([\s\S]+?)\]\]$/);
        return m
          ? React.createElement(
              'span',
              { key: `${keyPrefix}-b-${idx}`, style: { color: highlightColor, fontWeight: 600 } },
              m[1]
            )
          : React.createElement(React.Fragment, { key: `${keyPrefix}-t-${idx}` }, part);
      });

  return source
    .split(/(\{\{[\s\S]+?\}\})/g)
    .map((chunk, i) => {
      const m = chunk.match(/^\{\{([\s\S]+?)\}\}$/);
      if (m) {
        if (!showDiff) {
          return React.createElement(React.Fragment, { key: `d-${i}` }, renderBrand(m[1], `d-${i}`));
        }
        return React.createElement(
          'mark',
          { key: `d-${i}`, className: 'v2-diff-mark' },
          renderBrand(m[1], `d-${i}`)
        );
      }
      return React.createElement(React.Fragment, { key: `n-${i}` }, renderBrand(chunk, `n-${i}`));
    });
};

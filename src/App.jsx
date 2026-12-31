// React Router 核心组件,实现单页应用路由
import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
// 页面组件
import HomePage from './pages/HomePage';
import ProjectDetail from './pages/ProjectDetail';
import AboutStory from './pages/AboutStory'; // 正式 About 页(一页四幕)
// 全局样式(含 cosmos 日/夜主题令牌)
import './App.css';
// 分析工具（SPA 路由浏览、停留时长、滚动深度、隐形来源追踪、Clarity）
import { AnalyticsTracker } from './components/Analytics';
// 宇宙世界:WebGL 画布跨路由持久化
import { CosmosProvider } from './cosmos/CosmosProvider';
// 游戏 HUD 层(角框/章节导航/滚动进度)
import HudLayer from './hud/HudLayer';
// 全站光标(和 Elaris 九域同一套)
import SiteCursor from './components/cursor/SiteCursor';
// 兜底:浏览器翻译等扩展改写 DOM 后,React 的一次渲染错误不该白掉整页
import ErrorBoundary from './components/ErrorBoundary';

// ogl 只进 lazy chunk,首屏先画 CSS 降级背景
const CosmosCanvas = lazy(() => import('./cosmos/CosmosCanvas'));

function App() {
  return (
    <CosmosProvider>
      <AnalyticsTracker />
      <div className="App">
        {/* 持久 WebGL 宇宙背景(挂在 Routes 外,路由切换不重建 GL 上下文) */}
        <Suspense fallback={<div className="cosmos-fallback" aria-hidden="true" />}>
          <CosmosCanvas />
        </Suspense>

        {/* 页面内容浮在宇宙之上 */}
        <div className="relative z-10">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="/about" element={<AboutStory />} />
            </Routes>
          </ErrorBoundary>
        </div>

        {/* 游戏 HUD(z-40,Navbar 之下) */}
        <HudLayer />
        <SiteCursor />
      </div>
    </CosmosProvider>
  );
}

export default App;

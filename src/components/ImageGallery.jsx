import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import { preprocessHighlightMarkers, stripHighlightMarkers } from '../utils/highlight';
import Media from './Media';

const ImageGallery = ({ image, images, currentIndex, onClose, onPrevious, onNext }) => {
  const isOpen = Boolean(image);
  const hasMultipleImages = images && images.length > 1;

  // 键盘:Esc 关,左右翻页
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      else if (e.key === 'ArrowLeft' && hasMultipleImages) onPrevious?.();
      else if (e.key === 'ArrowRight' && hasMultipleImages) onNext?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, hasMultipleImages, onClose, onPrevious, onNext]);

  // 打开时锁住背景滚动,关闭还原
  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || 'Image viewer'}
      onClick={onClose}
    >
      {/* 关闭按钮 - 固定在屏幕右上角 */}
      <Button
        onClick={(e) => { e.stopPropagation(); onClose?.(); }}
        className="fixed top-4 right-4 bg-black/70 hover:bg-black/80 text-white border border-white/30 z-10 shadow-lg"
        size="sm"
      >
        <X className="w-4 h-4 mr-2" />
        Close
      </Button>

      {/* 上一张 / 下一张(循环翻页) */}
      {hasMultipleImages && (
        <>
          <Button
            onClick={(e) => { e.stopPropagation(); onPrevious?.(); }}
            aria-label="Previous image"
            className="fixed left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/80 text-white border border-white/30 z-10 shadow-lg"
            size="sm"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          <Button
            onClick={(e) => { e.stopPropagation(); onNext?.(); }}
            aria-label="Next image"
            className="fixed right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/80 text-white border border-white/30 z-10 shadow-lg"
            size="sm"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </>
      )}

      {/* 图片容器 */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 走 Media:碎片墙上点开的可能是视频格,写死 <img> 会显示成裂图 */}
        <Media
          src={image.src}
          poster={image.poster}
          alt={image.alt}
          className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg"
        />

        {/* 图片说明 */}
        {image.caption && (
          <div className="absolute bottom-4 left-4 right-4 bg-black/50 text-white p-3 rounded-lg">
            <p className="text-sm">{stripHighlightMarkers(image.caption)}</p>
          </div>
        )}

        {/* 图片计数器 */}
        {hasMultipleImages && (
          <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded-lg text-sm">
            {currentIndex + 1} / {images.length}
          </div>
        )}
      </div>
    </div>
  );
};

// 新增：单张大图展示组件
export const SingleImageDisplay = ({ image, onImageClick, overlay = null }) => {
  if (!image) return null;

  // 视频走 Media(自动播放、静音、循环),而且不进灯箱 —— 灯箱是给图片用的
  const isVideo = /\.(mp4|webm|mov)$/i.test(image.src || '');

  return (
    <div className="w-full">
      <div
        className={`relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group ${
          isVideo ? '' : 'cursor-pointer'
        }`}
        onClick={isVideo ? undefined : () => onImageClick(image)}
      >
        <Media
          src={image.src}
          poster={image.poster}
          alt={image.alt}
          className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
        />
        {/* 章节外链(如 UI Kit)浮在图上,点它不该同时打开灯箱 */}
        {overlay && (
          <div className="absolute top-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
            {overlay}
          </div>
        )}
      </div>
      {image.caption && (
        <p className="text-center text-gray-600 mt-4 text-sm italic">{stripHighlightMarkers(image.caption)}</p>
      )}
    </div>
  );
};

// 新增：多图网格展示组件
export const MultiImageGrid = ({ images, onImageClick }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className={`grid gap-8 ${
      images.length === 1 ? 'grid-cols-1' : 
      images.length === 2 ? 'md:grid-cols-2' :
      images.length === 3 ? 'md:grid-cols-3' :
      'md:grid-cols-2'
    }`}>
      {images.map((image, idx) => (
        <div key={idx} className="group">
          <div 
            className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
            onClick={() => onImageClick(image)}
          >
            <img 
              src={image.src} 
              alt={image.alt}
              className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          {image.caption && (
            <p className="text-center text-gray-600 mt-4 text-sm italic">{stripHighlightMarkers(image.caption)}</p>
          )}
        </div>
      ))}
    </div>
  );
};

// 新增：两列网格展示组件 - 强制一行两张图片
export const TwoColumnGrid = ({ images, onImageClick }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {images.map((image, idx) => (
        <div key={idx} className="group">
          <div 
            className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
            onClick={() => onImageClick(image)}
          >
            <img 
              src={image.src} 
              alt={image.alt}
              className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          {image.caption && (
            <p className="text-center text-gray-600 mt-4 text-sm italic">{stripHighlightMarkers(image.caption)}</p>
          )}
        </div>
      ))}
    </div>
  );
};

// 新增：交替展示组件 - 文字和图片交替显示
export const AlternatingDisplay = ({ content, images, onImageClick, highlightColor }) => {
  if (!content || !images) return null;

  const items = [];
  
  // 创建交替的内容项
  for (let i = 0; i < Math.max(content.length, images.length); i++) {
    // 添加文字内容
    if (content[i]) {
      items.push({
        type: 'text',
        content: content[i],
        index: i
      });
    }
    
    // 添加图片内容
    if (images[i]) {
      items.push({
        type: 'image',
        image: images[i],
        index: i
      });
    }
  }

  return (
    <div className="space-y-12">
      {items.map((item, idx) => (
        <div key={idx}>
          {item.type === 'text' ? (
            <div className="text-base md:text-lg text-gray-700 leading-[1.75] tracking-[0.01em]">
              <ReactMarkdown
                components={{
                  p: ({children}) => <p className="mb-6 last:mb-0">{children}</p>,
                  strong: ({children}) => (
                    <strong className="font-bold" style={{ color: highlightColor }}>{children}</strong>
                  )
                }}
              >
                {preprocessHighlightMarkers(item.content)}
              </ReactMarkdown>
            </div>
          ) : (
            <SingleImageDisplay 
              image={item.image} 
              onImageClick={onImageClick}
            />
          )}
        </div>
      ))}
    </div>
  );
};

// 新增：智能图片展示组件 - 根据配置选择展示模式
export const SmartImageDisplay = ({ images, onImageClick, displayMode = 'single', content = null, highlightColor, overlay = null }) => {
  if (!images || images.length === 0) return null;

  // 如果指定为交替模式，使用交替布局
  if (displayMode === 'alternating' && content) {
    return <AlternatingDisplay content={content} images={images} onImageClick={onImageClick} highlightColor={highlightColor} />;
  }

  // 如果指定为两列模式，使用两列布局
  if (displayMode === 'two-column') {
    return <TwoColumnGrid images={images} onImageClick={onImageClick} />;
  }

  // 如果指定为单张模式，每张图片单独显示
  if (displayMode === 'single') {
    return (
      <div className="space-y-8">
        {images.map((image, idx) => (
          <SingleImageDisplay
            key={idx}
            image={image}
            onImageClick={onImageClick}
            overlay={idx === 0 ? overlay : null}
          />
        ))}
      </div>
    );
  }

  // 如果指定为网格模式，使用网格布局
  if (displayMode === 'grid') {
    return <MultiImageGrid images={images} onImageClick={onImageClick} />;
  }

  // 默认使用单张模式
  return (
    <div className="space-y-8">
      {images.map((image, idx) => (
        <SingleImageDisplay
          key={idx}
          image={image}
          onImageClick={onImageClick}
          overlay={idx === 0 ? overlay : null}
        />
      ))}
    </div>
  );
};

export default ImageGallery;

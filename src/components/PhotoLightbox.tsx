import React, { useEffect, useState } from 'react';
import { ArtifactPhoto } from '../types';

type ZoomLevel = 'fit' | '150' | '225' | '300';
const ZOOM_STEPS: ZoomLevel[] = ['fit', '150', '225', '300'];

interface PhotoLightboxProps {
  photo: ArtifactPhoto;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({ photo, onClose }) => {
  const [zoom, setZoom] = useState<ZoomLevel>('fit');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const zoomIndex = ZOOM_STEPS.indexOf(zoom);
  const canZoomOut = zoomIndex > 0;
  const canZoomIn = zoomIndex < ZOOM_STEPS.length - 1;

  const stepZoom = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, zoomIndex + delta));
    setZoom(ZOOM_STEPS[nextIdx]);
  };

  const toggleClickZoom = () => {
    setZoom((prev) => (prev === 'fit' ? '150' : prev === '150' ? '225' : 'fit'));
  };

  const imgClass =
    zoom === 'fit'
      ? 'lightbox-img lightbox-zoom-fit'
      : zoom === '150'
        ? 'lightbox-img lightbox-zoom-150'
        : zoom === '225'
          ? 'lightbox-img lightbox-zoom-225'
          : 'lightbox-img lightbox-zoom-300';

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Zoomable image viewer: ${photo.alt}`}
      onClick={onClose}
    >
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-toolbar">
          <div className="lightbox-zoom-group" role="group" aria-label="Image zoom controls">
            <button
              type="button"
              className="lightbox-tool-btn"
              disabled={!canZoomOut}
              onClick={() => stepZoom(-1)}
              aria-label="Zoom out"
            >
              🔍−
            </button>
            {ZOOM_STEPS.map((level) => (
              <button
                key={level}
                type="button"
                className={
                  zoom === level ? 'lightbox-tool-btn lightbox-tool-active' : 'lightbox-tool-btn'
                }
                onClick={() => setZoom(level)}
              >
                {level === 'fit' ? 'Full View' : `${level}%`}
              </button>
            ))}
            <button
              type="button"
              className="lightbox-tool-btn"
              disabled={!canZoomIn}
              onClick={() => stepZoom(1)}
              aria-label="Zoom in"
            >
              🔍+
            </button>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close enlarged photo"
          >
            ✕
          </button>
        </div>

        <div className={zoom === 'fit' ? 'lightbox-stage' : 'lightbox-stage lightbox-stage-zoomed'}>
          <img
            src={photo.src}
            alt={photo.alt}
            className={imgClass}
            onClick={toggleClickZoom}
            title={zoom === 'fit' ? 'Click image to zoom in' : 'Click image to cycle zoom'}
          />
        </div>

        <p className="lightbox-caption">
          {photo.caption}{' '}
          <span className="lightbox-tip">
            ({zoom === 'fit' ? 'Click photo or use buttons to zoom in' : 'Scroll to inspect details · Press Esc to close'})
          </span>
        </p>
      </div>
    </div>
  );
};

interface ZoomableFigureProps {
  photo: ArtifactPhoto;
  figureClassName?: string;
  imgClassName?: string;
  showCaption?: boolean;
  captionClassName?: string;
  onZoom: (photo: ArtifactPhoto) => void;
}

export const ZoomableFigure: React.FC<ZoomableFigureProps> = ({
  photo,
  figureClassName = 'gallery-figure',
  imgClassName = 'gallery-img',
  showCaption = true,
  captionClassName = 'gallery-caption',
  onZoom,
}) => {
  return (
    <figure className={figureClassName}>
      <button
        type="button"
        className="gallery-img-btn"
        onClick={() => onZoom(photo)}
        aria-label={`View full image and zoom: ${photo.caption}`}
      >
        <img src={photo.src} alt={photo.alt} className={imgClassName} />
        <span className="gallery-zoom-pill">🔍 View Full &amp; Zoom</span>
      </button>
      {showCaption && <figcaption className={captionClassName}>{photo.caption}</figcaption>}
    </figure>
  );
};

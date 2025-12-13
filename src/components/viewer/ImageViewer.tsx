import React from 'react';
import { useXRay } from '@/contexts/XRayContext';

export const ImageViewer: React.FC = () => {
  const { currentImage } = useXRay();

  if (!currentImage) return <div>No image</div>;

  return (
    <div className="w-full h-full flex items-center justify-center">
      <img src={currentImage.src} alt={currentImage.alt || 'X-ray image'} className="max-w-full max-h-full" />
    </div>
  );
};

export default ImageViewer;

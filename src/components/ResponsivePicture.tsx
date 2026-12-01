import React from 'react';

export interface ResponsiveImageAsset {
  avif800: string;
  avif1600: string;
  webp800: string;
  webp1600: string;
  width: number;
  height: number;
}

interface ResponsivePictureProps {
  asset: ResponsiveImageAsset;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export const ResponsivePicture: React.FC<ResponsivePictureProps> = ({
  asset,
  alt,
  sizes,
  className = '',
  priority = false,
}) => {
  return (
    <picture className="block w-full h-full">
      <source
        type="image/avif"
        srcSet={`${asset.avif800} 800w, ${asset.avif1600} 1600w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${asset.webp800} 800w, ${asset.webp1600} 1600w`}
        sizes={sizes}
      />
      <img
        src={asset.webp800}
        alt={alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        className={className}
      />
    </picture>
  );
};

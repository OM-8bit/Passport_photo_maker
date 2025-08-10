import React from 'react';

interface ImageCropperProps {
  imageData: string;
  onCrop: (cropBox: any) => void;
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageData, onCrop }) => {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h3>🔍 Image Cropper</h3>
      <p>Cropping feature coming soon!</p>
      <button onClick={() => onCrop({ x: 0, y: 0, width: 100, height: 100 })}>
        Apply Crop
      </button>
    </div>
  );
};

export default ImageCropper;

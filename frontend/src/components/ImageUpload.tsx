import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Box, Typography, Paper, Button } from '@mui/material';
import { CloudUpload, PhotoCamera } from '@mui/icons-material';
import { motion } from 'framer-motion';

interface ImageUploadProps {
  onUpload: (file: File) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onUpload }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    multiple: false,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Paper
        {...getRootProps()}
        elevation={isDragActive ? 8 : 2}
        sx={{
          p: 6,
          textAlign: 'center',
          cursor: 'pointer',
          border: '3px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.600',
          backgroundColor: isDragActive ? 'primary.dark' : 'background.paper',
          transition: 'all 0.3s ease',
          borderRadius: 3,
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'primary.dark',
            transform: 'scale(1.02)'
          }
        }}
      >
        <input {...getInputProps()} />
        
        <motion.div
          animate={{ y: isDragActive ? -10 : 0, rotate: isDragActive ? 5 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <CloudUpload 
            sx={{ 
              fontSize: 80, 
              color: isDragActive ? 'primary.main' : 'text.secondary',
              mb: 2 
            }} 
          />
        </motion.div>

        <Typography variant="h4" gutterBottom color="primary">
          {isDragActive ? 'Drop your photo here!' : 'Upload Your Photo'}
        </Typography>
        
        <Typography variant="body1" color="text.secondary" mb={3}>
          Drag & drop your photo here, or click to browse
        </Typography>

        <Button
          variant="contained"
          size="large"
          startIcon={<PhotoCamera />}
          sx={{ 
            borderRadius: 3,
            px: 4,
            py: 1.5,
            fontSize: '1.1rem'
          }}
        >
          Choose Photo
        </Button>

        <Typography variant="caption" display="block" mt={2} color="text.secondary">
          Supports: JPG, PNG • Max size: 10MB
        </Typography>
      </Paper>
    </motion.div>
  );
};

export default ImageUpload;

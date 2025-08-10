import React, { useState, useCallback } from 'react';
import {
  Paper,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Box,
  Button,
  CircularProgress,
  Alert,
  Grid
} from '@mui/material';
import { motion } from 'framer-motion';
import ImageUpload from './ImageUpload';
import ImageEnhancer from './ImageEnhancer';
import PhotoDownload from './PhotoDownload';
import { apiService } from '../services/api';

const steps = ['Upload Photo', 'Remove Background', 'Enhance & Crop', 'Download'];

const PhotoEditor: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [originalImage, setOriginalImage] = useState<string>('');
  const [processedImage, setProcessedImage] = useState<string>('');
  const [passportImage, setPassportImage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleImageUpload = useCallback(async (file: File) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await apiService.uploadImage(file);
      if (response.success && response.image_data) {
        setOriginalImage(response.image_data);
        setProcessedImage(response.image_data);
        setActiveStep(1);
        
        // Auto remove background
        const bgResponse = await apiService.removeBackground(response.image_data);
        if (bgResponse.success && bgResponse.image_data) {
          setProcessedImage(bgResponse.image_data);
          setActiveStep(2);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to process image');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleEnhancement = useCallback(async (settings: any) => {
    setLoading(true);
    try {
      const response = await apiService.enhanceImage(processedImage, settings);
      if (response.success && response.image_data) {
        setProcessedImage(response.image_data);
        
        // Create passport size
        const passportResponse = await apiService.createPassport(response.image_data);
        if (passportResponse.success && passportResponse.image_data) {
          setPassportImage(passportResponse.image_data);
          setActiveStep(3);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to enhance image');
    } finally {
      setLoading(false);
    }
  }, [processedImage]);

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return <ImageUpload onUpload={handleImageUpload} />;
      case 1:
        return (
          <Box textAlign="center" py={4}>
            <CircularProgress size={60} />
            <Typography variant="h6" mt={2}>
              Processing your photo...
            </Typography>
          </Box>
        );
      case 2:
        return (
          <ImageEnhancer
            imageData={processedImage}
            onEnhance={handleEnhancement}
          />
        );
      case 3:
        return (
          <PhotoDownload
            passportImage={passportImage}
            onReset={() => {
              setActiveStep(0);
              setOriginalImage('');
              setProcessedImage('');
              setPassportImage('');
              setError('');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3, background: 'rgba(255,255,255,0.05)' }}>
        <Typography variant="h3" component="h1" gutterBottom align="center" color="primary">
          📷 Enterprise Passport Photo Maker
        </Typography>
        
        <Typography variant="subtitle1" align="center" color="text.secondary" mb={4}>
          Professional passport photos with enterprise-grade processing
        </Typography>

        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading && (
          <Box display="flex" justifyContent="center" mb={3}>
            <CircularProgress />
          </Box>
        )}

        {renderStepContent()}
      </Paper>
    </motion.div>
  );
};

export default PhotoEditor;

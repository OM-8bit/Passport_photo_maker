import React, { useState, useCallback } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Slider,
  Button,
  Box
} from '@mui/material';
import { motion } from 'framer-motion';

interface ImageEnhancerProps {
  imageData: string;
  onEnhance: (settings: any) => void;
}

const ImageEnhancer: React.FC<ImageEnhancerProps> = ({ imageData, onEnhance }) => {
  const [settings, setSettings] = useState({
    brightness: 1.0,
    contrast: 1.0,
    saturation: 1.0,
    sharpness: 1.2,
    border_size: 5
  });

  const handleSettingChange = (setting: string) => (
    event: Event,
    newValue: number | number[]
  ) => {
    setSettings(prev => ({
      ...prev,
      [setting]: newValue as number
    }));
  };

  const handleApplyEnhancements = useCallback(() => {
    onEnhance(settings);
  }, [settings, onEnhance]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              🎨 Enhancement Controls
            </Typography>

            <Box mb={3}>
              <Typography gutterBottom>🔪 Sharpness</Typography>
              <Slider
                value={settings.sharpness}
                onChange={handleSettingChange('sharpness')}
                min={0.5}
                max={3.0}
                step={0.1}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box mb={3}>
              <Typography gutterBottom>💡 Brightness</Typography>
              <Slider
                value={settings.brightness}
                onChange={handleSettingChange('brightness')}
                min={0.7}
                max={1.5}
                step={0.05}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box mb={3}>
              <Typography gutterBottom>🌟 Contrast</Typography>
              <Slider
                value={settings.contrast}
                onChange={handleSettingChange('contrast')}
                min={0.7}
                max={1.5}
                step={0.05}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box mb={3}>
              <Typography gutterBottom>🎨 Saturation</Typography>
              <Slider
                value={settings.saturation}
                onChange={handleSettingChange('saturation')}
                min={0.5}
                max={1.5}
                step={0.05}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box mb={3}>
              <Typography gutterBottom>🖼️ Border Size</Typography>
              <Slider
                value={settings.border_size}
                onChange={handleSettingChange('border_size')}
                min={0}
                max={20}
                step={1}
                valueLabelDisplay="auto"
              />
            </Box>

            <Button
              variant="contained"
              onClick={handleApplyEnhancements}
              fullWidth
              size="large"
              sx={{ mt: 2, borderRadius: 2 }}
            >
              ✨ Apply Enhancements
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              📸 Live Preview
            </Typography>
            
            {imageData && (
              <Box
                sx={{
                  border: '3px dashed #00ff00',
                  borderRadius: 2,
                  p: 2,
                  backgroundColor: 'rgba(0,255,0,0.05)'
                }}
              >
                <img
                  src={`data:image/png;base64,${imageData}`}
                  alt="Preview"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '400px',
                    borderRadius: '8px'
                  }}
                />
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default ImageEnhancer;

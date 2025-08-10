import React, { useState, useCallback } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Button,
  Box,
  CircularProgress
} from '@mui/material';
import { Download, Refresh, Print } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { apiService } from '../services/api';

interface PhotoDownloadProps {
  passportImage: string;
  onReset: () => void;
}

const PhotoDownload: React.FC<PhotoDownloadProps> = ({ passportImage, onReset }) => {
  const [sheets, setSheets] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState<string>('');

  const layouts = [
    { id: '6_4x6', name: '6 Photos (4×6)', description: 'Perfect for home printing' },
    { id: '8_4x6', name: '8 Photos (4×6)', description: 'More photos per sheet' },
    { id: '20_a4', name: '20 Photos (A4)', description: 'Great for office printing' },
    { id: '36_a4', name: '36 Photos (A4)', description: 'Maximum photos per sheet' },
  ];

  const generateSheet = useCallback(async (layout: string) => {
    setLoading(layout);
    try {
      const response = await apiService.createSheet(passportImage, layout);
      if (response.success && response.image_data) {
        setSheets(prev => ({
          ...prev,
          [layout]: response.image_data!
        }));
      }
    } catch (err) {
      console.error('Failed to generate sheet:', err);
    } finally {
      setLoading('');
    }
  }, [passportImage]);

  const downloadImage = (imageData: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${imageData}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>
              📸 Single Passport Photo
            </Typography>
            
            <Box
              sx={{
                border: '2px solid #00ff00',
                borderRadius: 2,
                p: 2,
                mb: 3,
                backgroundColor: 'rgba(0,255,0,0.05)'
              }}
            >
              <img
                src={`data:image/png;base64,${passportImage}`}
                alt="Passport"
                style={{
                  width: '200px',
                  borderRadius: '8px'
                }}
              />
            </Box>

            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={() => downloadImage(passportImage, 'passport-photo.png')}
              fullWidth
              sx={{ mb: 2 }}
            >
              Download Single Photo
            </Button>

            <Typography variant="caption" color="text.secondary">
              Perfect for online applications
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              🖨️ Print Sheets
            </Typography>

            <Grid container spacing={2}>
              {layouts.map((layout) => (
                <Grid item xs={12} sm={6} key={layout.id}>
                  <Paper sx={{ p: 2, borderRadius: 2, border: '1px solid #333' }}>
                    <Typography variant="subtitle1" gutterBottom>
                      {layout.name}
                    </Typography>
                    
                    <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                      {layout.description}
                    </Typography>

                    {sheets[layout.id] ? (
                      <>
                        <Box mb={2}>
                          <img
                            src={`data:image/png;base64,${sheets[layout.id]}`}
                            alt={layout.name}
                            style={{
                              width: '100%',
                              maxHeight: '200px',
                              objectFit: 'contain',
                              borderRadius: '4px'
                            }}
                          />
                        </Box>
                        
                        <Button
                          variant="contained"
                          startIcon={<Download />}
                          onClick={() => downloadImage(sheets[layout.id], `sheet-${layout.id}.png`)}
                          fullWidth
                          size="small"
                        >
                          Download Sheet
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outlined"
                        startIcon={loading === layout.id ? <CircularProgress size={20} /> : <Print />}
                        onClick={() => generateSheet(layout.id)}
                        disabled={loading === layout.id}
                        fullWidth
                        size="small"
                      >
                        {loading === layout.id ? 'Generating...' : 'Generate Sheet'}
                      </Button>
                    )}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Box mt={4} textAlign="center">
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={onReset}
          size="large"
          sx={{ borderRadius: 2 }}
        >
          Start New Photo
        </Button>
      </Box>
    </motion.div>
  );
};

export default PhotoDownload;

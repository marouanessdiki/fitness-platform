import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const ProgramGenerator: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Program Generator
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography color="text.secondary">
          Generate a personalized workout program here. Coming soon!
        </Typography>
      </Paper>
    </Box>
  );
};

export default ProgramGenerator;

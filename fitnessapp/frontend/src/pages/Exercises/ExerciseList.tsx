import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const ExerciseList: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Exercise Library
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography color="text.secondary">
          Browse and search exercises here. Coming soon!
        </Typography>
      </Paper>
    </Box>
  );
};

export default ExerciseList;

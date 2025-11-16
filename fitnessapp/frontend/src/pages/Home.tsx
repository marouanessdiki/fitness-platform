import React from 'react';
import { Typography, Box, Button, Container } from '@mui/material';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const Home: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Welcome to Fitness App
        </Typography>
        <Typography variant="h5" component="h2" gutterBottom color="text.secondary">
          Your personal fitness coaching platform
        </Typography>
        <Box sx={{ mt: 4 }}>
          {isAuthenticated ? (
            <Button variant="contained" size="large" component={Link} to="/dashboard">
              Go to Dashboard
            </Button>
          ) : (
            <>
              <Button variant="contained" size="large" component={Link} to="/register" sx={{ mr: 2 }}>
                Get Started
              </Button>
              <Button variant="outlined" size="large" component={Link} to="/login">
                Login
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default Home;

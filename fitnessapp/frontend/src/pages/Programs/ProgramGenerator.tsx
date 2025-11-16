import React, { useState } from 'react';
import {
  Typography,
  Box,
  Paper,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
  Chip,
} from '@mui/material';
import { programApi, ProgramGenerationRequest, WorkoutProgram } from '../../services/programApi';

const ProgramGenerator: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedProgram, setGeneratedProgram] = useState<WorkoutProgram | null>(null);

  const [formData, setFormData] = useState<ProgramGenerationRequest>({
    objective: 'MUSCLE_GAIN',
    experienceLevel: 'BEGINNER',
    daysPerWeek: 4,
    weeksDuration: 8,
    availableEquipment: [],
    focusMuscleGroups: [],
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const program = await programApi.generate(formData);
      setGeneratedProgram(program);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate program');
    } finally {
      setLoading(false);
    }
  };

  const getDayName = (dayOfWeek: number) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayOfWeek - 1] || 'Unknown';
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Program Generator
      </Typography>

      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Generate a Personalized Workout Program
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Fill in your details below to get a customized workout program tailored to your goals and experience level.
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Primary Objective</InputLabel>
                <Select
                  value={formData.objective}
                  label="Primary Objective"
                  onChange={(e) => handleChange('objective', e.target.value)}
                >
                  <MenuItem value="MUSCLE_GAIN">Muscle Gain</MenuItem>
                  <MenuItem value="FAT_LOSS">Fat Loss</MenuItem>
                  <MenuItem value="STRENGTH">Strength</MenuItem>
                  <MenuItem value="ENDURANCE">Endurance</MenuItem>
                  <MenuItem value="GENERAL_FITNESS">General Fitness</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Experience Level</InputLabel>
                <Select
                  value={formData.experienceLevel}
                  label="Experience Level"
                  onChange={(e) => handleChange('experienceLevel', e.target.value)}
                >
                  <MenuItem value="BEGINNER">Beginner</MenuItem>
                  <MenuItem value="INTERMEDIATE">Intermediate</MenuItem>
                  <MenuItem value="ADVANCED">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Days Per Week</InputLabel>
                <Select
                  value={formData.daysPerWeek}
                  label="Days Per Week"
                  onChange={(e) => handleChange('daysPerWeek', e.target.value)}
                >
                  <MenuItem value={3}>3 Days (Full Body)</MenuItem>
                  <MenuItem value={4}>4 Days (Upper/Lower)</MenuItem>
                  <MenuItem value={5}>5 Days (Push/Pull/Legs)</MenuItem>
                  <MenuItem value={6}>6 Days (Push/Pull/Legs x2)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Program Duration (weeks)"
                value={formData.weeksDuration}
                onChange={(e) => handleChange('weeksDuration', parseInt(e.target.value))}
                InputProps={{ inputProps: { min: 4, max: 52 } }}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Generate Program'}
              </Button>
            </Grid>
          </Grid>
        </form>

        {error && (
          <Alert severity="error" sx={{ mt: 3 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {generatedProgram && (
        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="h5" gutterBottom>
            {generatedProgram.name}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {generatedProgram.description}
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item>
              <Chip label={`Objective: ${generatedProgram.objective}`} color="primary" />
            </Grid>
            <Grid item>
              <Chip label={`Level: ${generatedProgram.experienceLevel}`} color="secondary" />
            </Grid>
            <Grid item>
              <Chip label={`${generatedProgram.daysPerWeek} days/week`} />
            </Grid>
            <Grid item>
              <Chip label={`${generatedProgram.weeksDuration} weeks`} />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Workout Sessions
          </Typography>

          <Grid container spacing={2}>
            {generatedProgram.workoutSessions.map((session) => (
              <Grid item xs={12} key={session.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {getDayName(session.dayOfWeek)} - {session.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {session.sessionType}
                    </Typography>

                    <Box sx={{ mt: 2 }}>
                      {session.exercises.map((exercise, index) => (
                        <Box key={exercise.id} sx={{ mb: 2 }}>
                          <Typography variant="body1">
                            <strong>{index + 1}. {exercise.exerciseName}</strong>
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {exercise.sets} sets × {exercise.reps} reps • Rest: {exercise.restSeconds}s
                          </Typography>
                          {exercise.notes && (
                            <Typography variant="caption" color="text.secondary">
                              Note: {exercise.notes}
                            </Typography>
                          )}
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Alert severity="success" sx={{ mt: 3 }}>
            Your program has been generated and saved! You can access it from your dashboard.
          </Alert>
        </Paper>
      )}
    </Box>
  );
};

export default ProgramGenerator;

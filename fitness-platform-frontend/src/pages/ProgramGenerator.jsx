import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import programService from '../services/programService';
import exerciseService from '../services/exerciseService';
import { useProgram } from '../context/ProgramContext';

const ProgramGenerator = () => {
  const navigate = useNavigate();
  const { saveGeneratedProgram } = useProgram();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [equipment, setEquipment] = useState([]);

  const [formData, setFormData] = useState({
    goal: 'MUSCLE_GAIN',
    experienceLevel: 'INTERMEDIATE',
    daysPerWeek: 4,
    availableEquipment: [],
    focusAreas: [],
    sessionDuration: 60
  });

  // Load available equipment
  useEffect(() => {
    const loadEquipment = async () => {
      try {
        const equipmentData = await exerciseService.getEquipment();
        setEquipment(equipmentData);
      } catch (err) {
        console.error('Failed to load equipment:', err);
      }
    };
    loadEquipment();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value
    }));
  };

  const handleEquipmentToggle = (equipmentName) => {
    setFormData(prev => ({
      ...prev,
      availableEquipment: prev.availableEquipment.includes(equipmentName)
        ? prev.availableEquipment.filter(e => e !== equipmentName)
        : [...prev.availableEquipment, equipmentName]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const program = await programService.generateProgram(formData);
      saveGeneratedProgram(program);
      navigate(`/programs/${program.id}`);
    } catch (err) {
      console.error('Failed to generate program:', err);
      setError('Failed to generate program. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Generate Your Workout Program</h1>
          <p className="mt-2 text-gray-600">
            Answer a few questions to get a personalized workout program tailored to your goals
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Goal */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Goal *
            </label>
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="MUSCLE_GAIN">Muscle Gain (Hypertrophy)</option>
              <option value="STRENGTH">Strength</option>
              <option value="WEIGHT_LOSS">Weight Loss</option>
              <option value="ENDURANCE">Endurance</option>
            </select>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Experience Level *
            </label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="BEGINNER">Beginner (0-1 year)</option>
              <option value="INTERMEDIATE">Intermediate (1-3 years)</option>
              <option value="ADVANCED">Advanced (3+ years)</option>
            </select>
          </div>

          {/* Days Per Week */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Training Days Per Week * ({formData.daysPerWeek} days)
            </label>
            <input
              type="range"
              name="daysPerWeek"
              min="3"
              max="6"
              value={formData.daysPerWeek}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>3 days</span>
              <span>4 days</span>
              <span>5 days</span>
              <span>6 days</span>
            </div>
          </div>

          {/* Session Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Duration (minutes) * ({formData.sessionDuration} min)
            </label>
            <input
              type="range"
              name="sessionDuration"
              min="30"
              max="120"
              step="15"
              value={formData.sessionDuration}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>30 min</span>
              <span>60 min</span>
              <span>90 min</span>
              <span>120 min</span>
            </div>
          </div>

          {/* Available Equipment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Available Equipment
            </label>
            <p className="text-xs text-gray-500 mb-3">
              Select all equipment you have access to
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {equipment.map((eq) => (
                <label
                  key={eq.id}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.availableEquipment.includes(eq.name)}
                    onChange={() => handleEquipmentToggle(eq.name)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{eq.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium text-lg"
            >
              {loading ? 'Generating Your Program...' : 'Generate Program'}
            </button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            This will create a 12-week personalized workout program based on your inputs
          </p>
        </form>
      </div>
    </div>
  );
};

export default ProgramGenerator;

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

  const inputClass = "w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition appearance-none cursor-pointer";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">
            Generate Your <span className="text-[#ff6b35]">Program</span>
          </h1>
          <p className="mt-2 text-gray-400">
            Personalized training built for your goals
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[#1c222c] rounded-[20px] p-8 space-y-6">
          {/* Goal */}
          <div>
            <label className={labelClass}>
              Primary Goal <span className="text-[#ff6b35]">*</span>
            </label>
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="MUSCLE_GAIN">Muscle Gain (Hypertrophy)</option>
              <option value="STRENGTH">Strength</option>
              <option value="WEIGHT_LOSS">Weight Loss</option>
              <option value="ENDURANCE">Endurance</option>
            </select>
          </div>

          {/* Experience Level */}
          <div>
            <label className={labelClass}>
              Experience Level <span className="text-[#ff6b35]">*</span>
            </label>
            <select
              name="experienceLevel"
              value={formData.experienceLevel}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="BEGINNER">Beginner (0-1 year)</option>
              <option value="INTERMEDIATE">Intermediate (1-3 years)</option>
              <option value="ADVANCED">Advanced (3+ years)</option>
            </select>
          </div>

          {/* Days Per Week */}
          <div>
            <label className={labelClass}>
              Training Days Per Week <span className="text-[#ff6b35]">*</span> <span className="text-[#ff6b35] font-bold">({formData.daysPerWeek} days)</span>
            </label>
            <input
              type="range"
              name="daysPerWeek"
              min="3"
              max="6"
              value={formData.daysPerWeek}
              onChange={handleChange}
              className="w-full h-2 bg-[#2a303c] rounded-lg appearance-none cursor-pointer accent-[#ff6b35]"
              style={{
                background: `linear-gradient(to right, #ff6b35 0%, #ff6b35 ${((formData.daysPerWeek - 3) / 3) * 100}%, #2a303c ${((formData.daysPerWeek - 3) / 3) * 100}%, #2a303c 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>3 days</span>
              <span>4 days</span>
              <span>5 days</span>
              <span>6 days</span>
            </div>
          </div>

          {/* Session Duration */}
          <div>
            <label className={labelClass}>
              Session Duration (minutes) <span className="text-[#ff6b35]">*</span> <span className="text-[#ff6b35] font-bold">({formData.sessionDuration} min)</span>
            </label>
            <input
              type="range"
              name="sessionDuration"
              min="30"
              max="120"
              step="15"
              value={formData.sessionDuration}
              onChange={handleChange}
              className="w-full h-2 bg-[#2a303c] rounded-lg appearance-none cursor-pointer accent-[#ff6b35]"
              style={{
                background: `linear-gradient(to right, #ff6b35 0%, #ff6b35 ${((formData.sessionDuration - 30) / 90) * 100}%, #2a303c ${((formData.sessionDuration - 30) / 90) * 100}%, #2a303c 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>30 min</span>
              <span>60 min</span>
              <span>90 min</span>
              <span>120 min</span>
            </div>
          </div>

          {/* Available Equipment */}
          <div>
            <label className={labelClass}>
              Available Equipment
            </label>
            <p className="text-xs text-gray-500 mb-4">
              Select all equipment you have access to
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {equipment.map((eq) => (
                <label
                  key={eq.id}
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${formData.availableEquipment.includes(eq.name)
                      ? 'bg-[#ff6b35]/20 border border-[#ff6b35]/50'
                      : 'bg-[#0f1216] border border-[#2a303c] hover:border-[#ff6b35]/30'
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.availableEquipment.includes(eq.name)}
                    onChange={() => handleEquipmentToggle(eq.name)}
                    className="w-4 h-4 rounded border-gray-600 text-[#ff6b35] focus:ring-[#ff6b35] focus:ring-offset-0 bg-[#0f1216]"
                  />
                  <span className={`text-sm ${formData.availableEquipment.includes(eq.name) ? 'text-[#ff6b35]' : 'text-gray-300'}`}>
                    {eq.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ff6b35] hover:bg-[#e55a2d] text-white py-4 px-6 rounded-xl font-semibold text-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating Your Program...
                </span>
              ) : (
                'Generate Program'
              )}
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

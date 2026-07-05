import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import nutritionService from '../services/nutritionService';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const NutritionPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [nutritionTips, setNutritionTips] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dailyLog, setDailyLog] = useState([]);
  const [waterIntake, setWaterIntake] = useState(0);

  // Chatbot state
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Load nutrition data on mount
  useEffect(() => {
    const loadNutritionData = async () => {
      try {
        setLoading(true);
        const nutrition = await nutritionService.calculateNutrition();
        setNutritionPlan(nutrition);

        // Get nutrition tips
        const recommendations = await nutritionService.getNutritionRecommendations();
        if (recommendations.tips) {
          setNutritionTips(recommendations.tips);
        }
      } catch (err) {
        console.error('Failed to load nutrition data:', err);
        setError('Failed to load nutrition plan. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    // Load daily log from localStorage
    const savedLog = localStorage.getItem('nutritionDailyLog');
    if (savedLog) {
      try {
        const parsed = JSON.parse(savedLog);
        const today = new Date().toDateString();
        if (parsed.date === today) {
          setDailyLog(parsed.foods || []);
        }
      } catch (e) {
        console.error('Failed to parse saved log:', e);
      }
    }

    // Load water intake from localStorage
    const savedWater = localStorage.getItem('waterIntake');
    if (savedWater) {
      try {
        const parsed = JSON.parse(savedWater);
        const today = new Date().toDateString();
        if (parsed.date === today) {
          setWaterIntake(parsed.amount || 0);
        }
      } catch (e) {
        console.error('Failed to parse saved water:', e);
      }
    }

    loadNutritionData();
  }, []);

  // Save daily log to localStorage
  useEffect(() => {
    if (dailyLog.length > 0) {
      const today = new Date().toDateString();
      localStorage.setItem('nutritionDailyLog', JSON.stringify({
        date: today,
        foods: dailyLog
      }));
    }
  }, [dailyLog]);

  // Save water intake to localStorage
  useEffect(() => {
    const today = new Date().toDateString();
    localStorage.setItem('waterIntake', JSON.stringify({
      date: today,
      amount: waterIntake
    }));
  }, [waterIntake]);

  // Search foods
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await nutritionService.searchFoods(searchQuery);
      setSearchResults(results.foods || []);
    } catch (err) {
      console.error('Failed to search foods:', err);
      setError('Failed to search foods. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  // Add food to daily log
  const addFoodToLog = (food) => {
    setDailyLog([...dailyLog, {
      ...food,
      id: Date.now(),
      timestamp: new Date().toISOString()
    }]);
    setSearchQuery('');
    setSearchResults([]);
  };

  // Remove food from daily log
  const removeFoodFromLog = (id) => {
    setDailyLog(dailyLog.filter(food => food.id !== id));
  };

  // Calculate daily totals
  const calculateDailyTotals = () => {
    return dailyLog.reduce((totals, food) => ({
      calories: totals.calories + (food.calories || 0),
      protein: totals.protein + (food.protein || 0),
      carbs: totals.carbs + (food.carbs || 0),
      fat: totals.fat + (food.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  // Calculate progress percentage
  const calculateProgress = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const dailyTotals = calculateDailyTotals();
  const goalCalories = nutritionPlan?.targetCalories || 0;
  const goalProtein = nutritionPlan?.protein?.grams || 0;
  const goalCarbs = nutritionPlan?.carbs?.grams || 0;
  const goalFats = nutritionPlan?.fats?.grams || 0;

  // Get goal description
  const getGoalDescription = () => {
    if (!user?.primaryGoal) return 'your fitness goals';
    const goalMap = {
      'MUSCLE_GAIN': 'muscle gain',
      'WEIGHT_LOSS': 'weight loss',
      'STRENGTH': 'strength',
      'ENDURANCE': 'endurance',
      'GENERAL_FITNESS': 'general fitness'
    };
    return goalMap[user.primaryGoal] || 'your fitness goals';
  };

  // Send chat message to AI
  const sendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const response = await nutritionService.chatWithNutritionBot(userMessage);
      setChatMessages(prev => [...prev, { role: 'assistant', content: response.response }]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
        <div className="text-white text-xl">Loading nutrition plan...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-[#ff6b35] hover:text-white mb-4 flex items-center font-semibold text-sm"
          >
            <span className="mr-2">←</span> Back to Dashboard
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Nutrition <span className="text-[#ff6b35]">Plan</span>
          </h1>
          <p className="text-gray-400 text-sm">
            Personalized for your {getGoalDescription()} goal
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Nutrition Plan Card - Matching Dashboard Style */}
        {nutritionPlan && (
          <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6 hover:ring-1 hover:ring-[#22c55e]/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#22c55e]/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold">Nutrition Plan</h3>
            </div>

            <div className="mb-4">
              <p className="text-2xl font-bold text-white">{nutritionPlan.targetCalories}</p>
              <p className="text-gray-400 text-sm">Daily Calories</p>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <p className="text-sm font-semibold text-[#ff6b35]">{nutritionPlan.protein?.grams?.toFixed(0)}g</p>
                <p className="text-xs text-gray-400">Protein</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#3b82f6]">{nutritionPlan.carbs?.grams?.toFixed(0)}g</p>
                <p className="text-xs text-gray-400">Carbs</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#22c55e]">{nutritionPlan.fats?.grams?.toFixed(0)}g</p>
                <p className="text-xs text-gray-400">Fats</p>
              </div>
            </div>

            <div className="h-32">
              <Doughnut
                data={{
                  labels: ['Protein', 'Carbs', 'Fats'],
                  datasets: [{
                    data: [
                      nutritionPlan.protein?.percentage || 0,
                      nutritionPlan.carbs?.percentage || 0,
                      nutritionPlan.fats?.percentage || 0
                    ],
                    backgroundColor: ['#ff6b35', '#3b82f6', '#22c55e'],
                    borderColor: '#1c222c',
                    borderWidth: 3,
                    hoverOffset: 4,
                  }],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '70%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: '#9ca3af',
                        padding: 15,
                        usePointStyle: true,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        )}

        {/* Food Search */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Food Search</h2>
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search foods..."
                className="flex-1 px-4 py-2 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              />
              <button
                type="submit"
                disabled={searching}
                className="px-6 py-2 bg-[#ff6b35] text-white rounded-xl hover:bg-[#e55a2d] transition font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {searching ? 'Searching...' : '🔍 Search'}
              </button>
            </div>
          </form>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="space-y-2">
              {searchResults.map((food, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-[#0f1216] rounded-xl border border-[#2a303c]"
                >
                  <div className="flex-1">
                    <div className="text-white font-semibold">{food.name}</div>
                    <div className="text-sm text-gray-400">
                      {food.calories?.toFixed(0) || 0} cal • {food.protein?.toFixed(1) || 0}g P • {food.carbs?.toFixed(1) || 0}g C • {food.fat?.toFixed(1) || 0}g F
                    </div>
                  </div>
                  <button
                    onClick={() => addFoodToLog(food)}
                    className="ml-4 px-4 py-2 bg-[#ff6b35] text-white rounded-xl hover:bg-[#e55a2d] transition font-semibold text-sm"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          )}

          {searchQuery && searchResults.length === 0 && !searching && (
            <div className="text-gray-500 text-sm text-center py-4">
              No foods found. Try a different search term.
            </div>
          )}
        </div>

        {/* Daily Log */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Today's Log</h2>

          {dailyLog.length === 0 ? (
            <div className="text-gray-500 text-sm text-center py-8">
              No foods logged yet. Search and add foods to track your intake.
            </div>
          ) : (
            <div className="space-y-2 mb-4">
              {dailyLog.map((food) => (
                <div
                  key={food.id}
                  className="flex items-center justify-between p-3 bg-[#0f1216] rounded-xl border border-[#2a303c]"
                >
                  <div className="flex-1">
                    <div className="text-white font-semibold">{food.name}</div>
                    <div className="text-sm text-gray-400">
                      {food.calories?.toFixed(0) || 0} cal • {food.protein?.toFixed(1) || 0}g P • {food.carbs?.toFixed(1) || 0}g C • {food.fat?.toFixed(1) || 0}g F
                    </div>
                  </div>
                  <button
                    onClick={() => removeFoodFromLog(food.id)}
                    className="ml-4 px-3 py-1 bg-red-600 text-white rounded-xl hover:bg-red-700 transition text-sm font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Daily Totals Summary */}
          {dailyLog.length > 0 && nutritionPlan && (
            <div className="mt-4 pt-4 border-t border-[#2a303c]">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-gray-400 uppercase mb-1">Calories</div>
                  <div className="text-lg font-bold text-white">
                    {dailyTotals.calories.toFixed(0)} / {goalCalories}
                  </div>
                  <div className="text-xs text-gray-500">
                    {calculateProgress(dailyTotals.calories, goalCalories).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase mb-1">Protein</div>
                  <div className="text-lg font-bold text-white">
                    {dailyTotals.protein.toFixed(1)}g / {goalProtein.toFixed(0)}g
                  </div>
                  <div className="text-xs text-gray-500">
                    {calculateProgress(dailyTotals.protein, goalProtein).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase mb-1">Carbs</div>
                  <div className="text-lg font-bold text-white">
                    {dailyTotals.carbs.toFixed(1)}g / {goalCarbs.toFixed(0)}g
                  </div>
                  <div className="text-xs text-gray-500">
                    {calculateProgress(dailyTotals.carbs, goalCarbs).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 uppercase mb-1">Fats</div>
                  <div className="text-lg font-bold text-white">
                    {dailyTotals.fat.toFixed(1)}g / {goalFats.toFixed(0)}g
                  </div>
                  <div className="text-xs text-gray-500">
                    {calculateProgress(dailyTotals.fat, goalFats).toFixed(0)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Water Intake */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Water Intake</h3>
            <div className="text-center mb-4">
              <div className="text-4xl font-black text-[#ff6b35] mb-2">
                {waterIntake}
              </div>
              <div className="text-sm text-gray-400">glasses (8oz each)</div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setWaterIntake(Math.max(0, waterIntake - 1))}
                className="flex-1 px-4 py-2 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl hover:bg-[#2a303c] transition font-bold"
              >
                -
              </button>
              <button
                onClick={() => setWaterIntake(waterIntake + 1)}
                className="flex-1 px-4 py-2 bg-[#ff6b35] text-white rounded hover:bg-[#e55a2d] transition font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Weekly Average (Placeholder) */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Weekly Average</h3>
            <div className="text-center">
              <div className="text-4xl font-black text-[#ff6b35] mb-2">
                {dailyTotals.calories > 0 ? dailyTotals.calories.toFixed(0) : '--'}
              </div>
              <div className="text-sm text-gray-400">calories/day</div>
            </div>
          </div>

          {/* TDEE Info */}
          {nutritionPlan && (
            <div className="bg-[#1c222c] rounded-[20px] p-6">
              <h3 className="text-lg font-semibold text-white mb-4">TDEE</h3>
              <div className="text-center">
                <div className="text-4xl font-black text-[#ff6b35] mb-2">
                  {nutritionPlan.tdee?.toLocaleString() || '--'}
                </div>
                <div className="text-sm text-gray-400">Total Daily Energy Expenditure</div>
              </div>
            </div>
          )}
        </div>

        {/* Nutrition Tips */}
        {nutritionTips.length > 0 && (
          <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Nutrition Tips</h2>
            <ul className="space-y-2">
              {nutritionTips.map((tip, index) => (
                <li key={index} className="flex items-start text-gray-300">
                  <span className="text-[#ff6b35] mr-2">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* AI Nutrition Chatbot */}
        <div className="bg-[#1c222c] rounded-[20px] p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#ff6b35]/20 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-semibold">Nutrition Assistant</h3>
              <p className="text-gray-400 text-xs">Powered by Gemini AI</p>
            </div>
          </div>

          {/* Chat messages */}
          <div className="bg-[#0f1216] rounded-xl p-4 mb-4 min-h-[200px] max-h-[300px] overflow-y-auto">
            {chatMessages.length === 0 ? (
              <div className="text-gray-500 text-sm text-center py-8">
                Ask me anything about nutrition!<br />
                <span className="text-xs">e.g., "Is pizza good for muscle gain?"</span>
              </div>
            ) : (
              <div className="space-y-3">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-4 py-2 rounded-xl text-sm ${msg.role === 'user'
                        ? 'bg-[#ff6b35] text-white'
                        : 'bg-[#2a303c] text-gray-200'
                      }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#2a303c] text-gray-400 px-4 py-2 rounded-xl text-sm">
                      Thinking...
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chat input */}
          <form onSubmit={sendChatMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about food, diet, nutrition..."
              className="flex-1 px-4 py-3 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              disabled={chatLoading}
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="px-6 py-3 bg-[#ff6b35] text-white rounded-xl hover:bg-[#e55a2d] transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NutritionPage;


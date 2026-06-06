import { useEffect, useRef, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { gsap } from 'gsap';
import { MessageSquare, X, Send, Lock } from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, token } = useContext(AuthContext);
  const containerRef = useRef(null);
  
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'bot', text: 'Hey there! How can I help you crush your goals today?' }]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/users/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDashboardData(res.data.data);
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  useEffect(() => {
    if (!loading && dashboardData?.membership?.status === 'active') {
      const cards = containerRef.current.querySelectorAll('.dash-card');
      gsap.fromTo(cards, 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out', delay: 0.2 }
      );
    }
  }, [loading, dashboardData]);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const res = await axios.post('http://localhost:5001/api/ai/generate-plan', 
        { goal: 'Muscle Gain', fitnessLevel: 'Intermediate', preferences: 'High Protein' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setDashboardData(prev => ({ ...prev, workoutDiet: res.data.data }));
    } catch (error) {
      console.error(error);
      alert('Failed to generate plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if(!chatInput.trim()) return;

    const newMsgs = [...messages, { sender: 'user', text: chatInput }];
    setMessages(newMsgs);
    setChatInput('');

    try {
      const res = await axios.post('http://localhost:5001/api/ai/chat', { message: chatInput }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages([...newMsgs, { sender: 'bot', text: res.data.reply }]);
    } catch(err) {
      setMessages([...newMsgs, { sender: 'bot', text: 'Error connecting to the AI trainer.' }]);
    }
  };

  if (loading) {
    return <div className="min-h-screen p-8 bg-dark text-white flex justify-center items-center">Loading Data...</div>;
  }

  const hasActiveMembership = dashboardData?.membership?.status === 'active';
  const workoutData = dashboardData?.workoutDiet?.dailySchedule || [];
  
  let daysRemaining = null;
  if (hasActiveMembership && dashboardData.membership.endDate) {
    const endDate = new Date(dashboardData.membership.endDate);
    const today = new Date();
    const diff = endDate.getTime() - today.getTime();
    daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 3600 * 24)));
  }

  return (
    <div className="min-h-screen p-8 bg-dark" ref={containerRef}>
      
      <header className="flex flex-col md:flex-row justify-between items-center mb-12 dash-card">
        <div>
          <h1 className="text-4xl font-black uppercase text-white">Welcome, <span className="text-primary">{user?.name || 'Athlete'}</span></h1>
          <p className="text-gray-400 mt-2">
            {hasActiveMembership ? 'Your personalized protocol is active.' : 'You do not have an active membership.'}
          </p>
        </div>
        
        {hasActiveMembership && (
          <div className="text-right mt-6 md:mt-0">
            <div className="inline-block bg-gray-900 border border-gray-800 px-6 py-3 rounded-xl shadow-lg">
              <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Membership Ends In</p>
              <p className="text-2xl font-black text-primary">{daysRemaining} Days</p>
            </div>
          </div>
        )}
      </header>

      {!hasActiveMembership ? (
        <div className="flex flex-col items-center justify-center py-20 bg-gray-900 border border-gray-800 rounded-2xl dash-card text-center px-4">
          <Lock size={64} className="text-gray-600 mb-6" />
          <h2 className="text-3xl font-black text-white mb-4 uppercase">Unlock Your Potential</h2>
          <p className="text-gray-400 mb-8 max-w-lg">
            You currently do not have access to the AI Dashboard. Upgrade your membership to get customized workout routines, diet plans, and 24/7 AI trainer support.
          </p>
          <Link to="/" className="px-8 py-4 bg-primary text-white font-bold rounded-lg hover:bg-orange-600 transition-colors shadow-lg shadow-primary/20">
            View Membership Plans
          </Link>
        </div>
      ) : (
        <>
          {workoutData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-900 border border-gray-800 rounded-2xl dash-card text-center px-4">
              <h2 className="text-3xl font-black text-white mb-4 uppercase">Initialize Your Protocol</h2>
              <p className="text-gray-400 mb-8 max-w-lg">
                Your membership is active! Let our AI engine analyze your profile and generate your custom 7-day workout and diet plan.
              </p>
              <button 
                onClick={handleGeneratePlan}
                disabled={generating}
                className="px-8 py-4 bg-primary text-white font-bold rounded-lg hover:bg-orange-600 transition-colors shadow-lg disabled:opacity-50"
              >
                {generating ? 'Generating Protocol...' : 'Generate AI Routine'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {workoutData.map((dayPlan, idx) => (
                <div key={idx} className="dash-card bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-600 transition-colors">
                  <h2 className="text-2xl font-black text-white uppercase mb-6 flex items-center justify-between">
                    {dayPlan.day}
                    <span className="text-xs bg-primary text-white px-3 py-1 rounded-full">ACTIVE</span>
                  </h2>
                  
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-300 border-b border-gray-800 pb-2 mb-4">Workout Protocol</h3>
                      <div className="space-y-3">
                        {dayPlan.exercises.map((ex, i) => (
                          <div key={i} className="flex flex-col sm:flex-row justify-between sm:items-center bg-dark p-4 rounded-xl border border-gray-800">
                            <div className="flex items-center space-x-4 mb-2 sm:mb-0">
                              <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-primary font-bold shrink-0">
                                {i+1}
                              </div>
                              <span className="font-semibold">{ex.name}</span>
                            </div>
                            <span className="text-primary font-bold text-right">{ex.sets} x {ex.reps}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {dayPlan.dietMealPlan && (
                      <div>
                        <h3 className="text-lg font-bold text-gray-300 border-b border-gray-800 pb-2 mb-4">Nutrition Fuel</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-dark p-4 rounded-xl border border-gray-800">
                            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Breakfast</p>
                            <p className="text-sm font-semibold">{dayPlan.dietMealPlan.breakfast}</p>
                          </div>
                          <div className="bg-dark p-4 rounded-xl border border-gray-800">
                            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Lunch</p>
                            <p className="text-sm font-semibold">{dayPlan.dietMealPlan.lunch}</p>
                          </div>
                          <div className="bg-dark p-4 rounded-xl border border-gray-800 col-span-2">
                            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Dinner</p>
                            <p className="text-sm font-semibold">{dayPlan.dietMealPlan.dinner}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Floating Chatbot only for active members */}
          <div className="fixed bottom-8 right-8 z-50">
            {isChatOpen ? (
              <div className="bg-gray-900 border border-gray-700 w-80 h-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                <div className="bg-primary p-4 flex justify-between items-center text-white">
                  <h3 className="font-bold">AI Support Trainer</h3>
                  <button onClick={() => setIsChatOpen(false)} className="hover:text-gray-200 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-4 border-t border-gray-800 bg-dark flex items-center space-x-2">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask me anything..."
                    className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors text-white"
                  />
                  <button type="submit" className="bg-primary p-2 rounded-lg text-white hover:bg-orange-600 transition-colors">
                    <Send size={18} />
                  </button>
                </form>
              </div>
            ) : (
              <button 
                onClick={() => setIsChatOpen(true)}
                className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,69,0,0.4)] hover:scale-110 transition-transform"
              >
                <MessageSquare size={24} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

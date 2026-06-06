import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const heroRef = useRef(null);
  const plansRef = useRef(null);

  useEffect(() => {
    // Hero Text Split Animation
    const heroText = heroRef.current.querySelectorAll('.split-text');
    gsap.fromTo(heroText, 
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: 'power4.out', delay: 0.5 }
    );

    // Plans Scroll Animation
    const plans = plansRef.current.querySelectorAll('.plan-card');
    plans.forEach((plan, i) => {
      gsap.fromTo(plan,
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: {
            trigger: plan,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section ref={heroRef} className="h-screen flex flex-col justify-center items-center text-center p-8 bg-gradient-to-b from-dark to-gray-900">
        <h1 className="text-6xl md:text-8xl font-black mb-4 uppercase tracking-tighter overflow-hidden">
          <span className="block split-text">Unleash Your</span>
          <span className="block split-text text-primary">Inner Beast</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mt-4 mb-8 split-text">
          Join the elite. Get AI-powered routines, track progress, and dominate your goals.
        </p>
        <div className="split-text">
          <Link to="/register" className="px-8 py-4 bg-primary text-white font-bold rounded-full hover:scale-105 transition-transform">
            Start Your Journey
          </Link>
        </div>
      </section>

      {/* Plans Section */}
      <section ref={plansRef} className="py-24 bg-dark px-4">
        <h2 className="text-5xl font-black text-center mb-16 uppercase">Membership Plans</h2>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="plan-card bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-primary transition-colors flex flex-col">
            <h3 className="text-3xl font-bold mb-4">Basic</h3>
            <p className="text-4xl font-black text-primary mb-6">$30<span className="text-xl text-gray-500">/mo</span></p>
            <ul className="text-gray-400 space-y-4 mb-8 flex-1">
              <li>Gym Access (Off-peak)</li>
              <li>Standard Equipment</li>
            </ul>
            <button className="w-full py-3 bg-gray-800 rounded-lg hover:bg-gray-700 font-semibold transition-colors">Select Plan</button>
          </div>

          <div className="plan-card bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-2xl border border-primary relative transform md:-translate-y-4 shadow-[0_0_30px_rgba(255,69,0,0.2)] flex flex-col">
            <div className="absolute top-0 right-0 bg-primary text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">POPULAR</div>
            <h3 className="text-3xl font-bold mb-4">Gold</h3>
            <p className="text-4xl font-black text-primary mb-6">$50<span className="text-xl text-gray-500">/mo</span></p>
            <ul className="text-gray-400 space-y-4 mb-8 flex-1">
              <li>24/7 Gym Access</li>
              <li>Group Classes</li>
              <li>Basic AI Routine Generator</li>
            </ul>
            <button className="w-full py-3 bg-primary rounded-lg hover:bg-orange-600 font-bold transition-colors shadow-lg">Select Plan</button>
          </div>

          <div className="plan-card bg-gray-900 p-8 rounded-2xl border border-gray-800 hover:border-primary transition-colors flex flex-col">
            <h3 className="text-3xl font-bold mb-4">Platinum</h3>
            <p className="text-4xl font-black text-primary mb-6">$90<span className="text-xl text-gray-500">/mo</span></p>
            <ul className="text-gray-400 space-y-4 mb-8 flex-1">
              <li>All Gold Features</li>
              <li>Personal Trainer Sessions</li>
              <li>Advanced AI Diet & Workout Engine</li>
            </ul>
            <button className="w-full py-3 bg-gray-800 rounded-lg hover:bg-gray-700 font-semibold transition-colors">Select Plan</button>
          </div>

        </div>
      </section>
    </div>
  );
}

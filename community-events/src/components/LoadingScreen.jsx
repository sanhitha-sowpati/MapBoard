import { useState, useEffect } from 'react';

export default function LoadingScreen({ onLoadingComplete }) {
  const [isVisible, setIsVisible] = useState(true);
  const [animationPhase, setAnimationPhase] = useState('initial');

  useEffect(() => {
    // Phase 1: Show MapBoard with zoom-in animation
    const timer1 = setTimeout(() => {
      setAnimationPhase('zoom-in');
    }, 500);

    // Phase 2: Hold the MapBoard
    const timer2 = setTimeout(() => {
      setAnimationPhase('hold');
    }, 500);

    // Phase 3: Fade out and transition
    const timer3 = setTimeout(() => {
      setAnimationPhase('fade-out');
    }, 3500);

    // Phase 4: Complete loading
    const timer4 = setTimeout(() => {
      setIsVisible(false);
      onLoadingComplete();
    }, 800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onLoadingComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center"
    style={{display:"flex", justifyContent:"center",alignItems:"center",height:"100vh",textAlign:"center"}}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-black"></div>
      
      {/* Animated MapBoard */}
      <div className={`relative transition-all duration-1000 ease-out ${
        animationPhase === 'initial' 
          ? 'scale-0 opacity-0' 
          : animationPhase === 'zoom-in'
          ? 'scale-110 opacity-100'
          : animationPhase === 'hold'
          ? 'scale-100 opacity-100'
          : 'scale-150 opacity-0'
      }`}>
        {/* MapBoard Container */}
        <div className="relative w-80 h-80 bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Map-like background */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="grid grid-cols-8 grid-rows-8 h-full">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className="border border-gray-300"></div>
                ))}
              </div>
            </div>
            
            {/* Map pins */}
            <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 right-1/3 w-3 h-3 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
            
            {/* Map lines/roads */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-400 opacity-60"></div>
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gray-400 opacity-60"></div>
          </div>
          
          {/* MapBoard title */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-80 text-white p-4">
            <h1 className="text-2xl font-bold text-center"
            style={{fontSize:"5rem",fontFamily:"unset",color:"black"}}>MapBoard</h1>
          </div>
        </div>
        
        {/* Glowing effect */}
        <div className={`absolute inset-0 rounded-2xl transition-all duration-1000 ${
          animationPhase === 'zoom-in' || animationPhase === 'hold'
            ? 'shadow-[0_0_50px_rgba(59,130,246,0.5)]'
            : 'shadow-none'
        }`}></div>
      </div>
      
      {/* Loading text */}
      <div className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 transition-all duration-500 ${
        animationPhase === 'fade-out' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
      }`}>
        <div className="flex items-center space-x-2 text-white">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
      
      {/* Netflix-style progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
        <div className={`h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-3000 ease-out ${
          animationPhase === 'initial' ? 'w-0' : 'w-full'
        }`}></div>
      </div>
    </div>
  );
}

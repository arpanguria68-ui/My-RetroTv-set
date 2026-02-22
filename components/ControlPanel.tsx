import React from 'react';

interface ControlPanelProps {
  isOn: boolean;
  onToggle: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ isOn, onToggle }) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={onToggle}
        className={`
            relative w-12 h-12 rounded-full border-4 border-neutral-700 
            flex items-center justify-center shadow-lg transition-all duration-100
            active:scale-95 active:shadow-inner
            ${isOn ? 'bg-neutral-800' : 'bg-neutral-800'}
        `}
        aria-label="Power Button"
      >
        <div className={`
            w-8 h-8 rounded-full flex items-center justify-center
            transition-all duration-300
            ${isOn ? 'shadow-[0_0_10px_rgba(255,0,0,0.5)]' : ''}
        `}>
           {/* Power Icon */}
           <svg className={`w-5 h-5 ${isOn ? 'text-red-500 drop-shadow-[0_0_5px_rgba(255,0,0,0.8)]' : 'text-neutral-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
               <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
           </svg>
        </div>
      </button>
      
      {/* LED Indicator */}
      <div className={`w-2 h-2 rounded-full transition-all duration-500 ${isOn ? 'bg-red-600 shadow-[0_0_8px_rgba(255,0,0,1)]' : 'bg-red-900/30'}`} />
    </div>
  );
};
import React from 'react';
import { Screen } from './Screen';
import { ControlPanel } from './ControlPanel';
import { VCRUnit } from './VCRUnit';
import { AudioEngine } from '../services/audioEngine';

interface TVUnitProps {
  isOn: boolean;
  isWarmingUp: boolean;
  onPowerToggle: () => void;
  channel: number;
  tvOsdText: string;
  onVolumeChange: (delta: number) => void;

  // VCR State
  isVcrOn: boolean;
  onVcrPowerToggle: () => void;
  vcrMode: 'IDLE' | 'PLAY' | 'REW' | 'FF' | 'STOP' | 'LOADING' | 'PAUSE' | 'SLOW';
  vcrOsdText: string;
  isTapeLoaded: boolean;
  counter: number;
  tracking: number;
  sharpness: number;
  isCollapsing: boolean;
  onChannelChange: (dir: 'UP' | 'DOWN') => void;
  
  // VCR Actions
  onInsertTape: () => void;
  onEjectTape: () => void;
  onTransport: (mode: 'PLAY' | 'REW' | 'FF' | 'STOP' | 'PAUSE' | 'SLOW') => void;
  onTrackingChange: (val: number) => void;
  onSharpnessChange: (val: number) => void;
  
  // New VCR Features
  tapeSpeed: 'SP' | 'LP' | 'EP';
  childLock: boolean;
  onTapeSpeedChange: () => void;
  onChildLockToggle: () => void;

  audioEngine: AudioEngine | null;
}

export const TVUnit: React.FC<TVUnitProps> = ({ 
    isOn, isWarmingUp, onPowerToggle, 
    channel, tvOsdText, onVolumeChange,
    isVcrOn, onVcrPowerToggle, vcrMode, vcrOsdText, isTapeLoaded, counter, tracking, sharpness,
    isCollapsing, onChannelChange,
    onInsertTape, onEjectTape, onTransport, onTrackingChange, onSharpnessChange,
    tapeSpeed, childLock, onTapeSpeedChange, onChildLockToggle,
    audioEngine
}) => {
  return (
    <div className="relative mx-auto flex flex-col items-center">
      {/* Main Chassis */}
      <div className="bg-neutral-800 rounded-3xl p-6 shadow-2xl border-t border-neutral-700 relative z-10 w-full aspect-[4/3] max-w-[800px] flex flex-col">
        
        {/* Top Vent */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1/3 h-2 flex justify-center gap-1 opacity-50">
           {[...Array(12)].map((_, i) => (
             <div key={i} className="w-full h-full bg-black rounded-full" />
           ))}
        </div>

        {/* Screen Bezel */}
        <div className="bg-black rounded-[2rem] p-4 md:p-8 flex-grow shadow-[inset_0_0_20px_rgba(0,0,0,1)] border-b-2 border-neutral-700/50">
          <Screen 
             isOn={isOn} 
             isWarmingUp={isWarmingUp} 
             channel={channel}
             vcrState={vcrMode}
             isVcrOn={isVcrOn}
             vcrOsdText={vcrOsdText}
             tvOsdText={tvOsdText}
             tracking={tracking}
             sharpness={sharpness}
             isCollapsing={isCollapsing}
             audioEngine={audioEngine}
          />
        </div>

        {/* Bottom Speaker & Controls Area */}
        <div className="h-24 mt-4 flex items-center justify-between gap-6 px-4">
            
            {/* Speaker Left */}
            <div className="flex-1 h-full flex flex-col justify-center gap-1 opacity-40">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-full h-1 bg-black rounded-full" />
                ))}
            </div>

            {/* Branding & Controls */}
            <div className="flex flex-col items-center justify-center gap-2">
                <div className="text-neutral-500 font-bold tracking-widest text-lg font-serif">SONY</div>
                <div className="flex items-center gap-6">
                    <ControlPanel isOn={isOn} onToggle={onPowerToggle} />
                    
                    {/* Volume Controls */}
                    <div className="flex flex-col gap-1 items-center">
                        <div className="flex gap-1">
                            <button 
                                onClick={() => onVolumeChange(-0.05)}
                                className="w-8 h-6 bg-neutral-700 rounded-l border-b border-black active:bg-neutral-900 active:border-t-2 text-[10px] text-white/50"
                            >-</button>
                            <button 
                                onClick={() => onVolumeChange(0.05)}
                                className="w-8 h-6 bg-neutral-700 rounded-r border-b border-black active:bg-neutral-900 active:border-t-2 text-[10px] text-white/50"
                            >+</button>
                        </div>
                        <span className="text-[9px] text-neutral-600 text-center font-mono">VOL</span>
                    </div>

                    {/* Channel Controls */}
                    <div className="flex flex-col gap-1 items-center">
                        <div className="flex flex-col">
                            <button 
                                onClick={() => onChannelChange('UP')}
                                className="w-8 h-6 bg-neutral-700 rounded-t border-b border-black active:bg-neutral-900 active:border-t-2 text-[10px] text-white/50"
                            >▲</button>
                            <button 
                                onClick={() => onChannelChange('DOWN')}
                                className="w-8 h-6 bg-neutral-700 rounded-b border-t border-white/10 active:bg-neutral-900 active:border-t-0 text-[10px] text-white/50"
                            >▼</button>
                        </div>
                        <span className="text-[9px] text-neutral-600 text-center font-mono">CH</span>
                    </div>
                </div>
            </div>

            {/* Speaker Right */}
            <div className="flex-1 h-full flex flex-col justify-center gap-1 opacity-40">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-full h-1 bg-black rounded-full" />
                ))}
            </div>
        </div>
      </div>

      {/* VCR UNIT */}
      <VCRUnit 
         isOn={isVcrOn} 
         isTapeLoaded={isTapeLoaded}
         vcrMode={vcrMode}
         counter={counter}
         tracking={tracking}
         sharpness={sharpness}
         tapeSpeed={tapeSpeed}
         childLock={childLock}
         onInsertTape={onInsertTape}
         onEjectTape={onEjectTape}
         onTransport={onTransport}
         onTrackingChange={onTrackingChange}
         onSharpnessChange={onSharpnessChange}
         onTogglePower={onVcrPowerToggle}
         onTapeSpeedChange={onTapeSpeedChange}
         onChildLockToggle={onChildLockToggle}
      />

      {/* Shadow/Reflection beneath TV */}
      <div className="absolute bottom-20 left-10 right-10 h-8 bg-black/50 blur-xl rounded-[50%] -z-10" />
    </div>
  );
};
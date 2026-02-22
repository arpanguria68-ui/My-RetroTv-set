import React, { useState, useRef } from 'react';

interface VCRUnitProps {
  isOn: boolean;
  isTapeLoaded: boolean;
  vcrMode: 'IDLE' | 'PLAY' | 'REW' | 'FF' | 'STOP' | 'LOADING' | 'PAUSE' | 'SLOW';
  counter: number;
  tracking: number;
  sharpness: number;
  tapeSpeed: 'SP' | 'LP' | 'EP';
  childLock: boolean;
  onInsertTape: () => void;
  onEjectTape: () => void;
  onTransport: (mode: 'PLAY' | 'REW' | 'FF' | 'STOP' | 'PAUSE' | 'SLOW') => void;
  onTrackingChange: (val: number) => void;
  onSharpnessChange: (val: number) => void;
  onTogglePower: () => void;
  onTapeSpeedChange: () => void;
  onChildLockToggle: () => void;
}

export const VCRUnit: React.FC<VCRUnitProps> = ({
    isOn, isTapeLoaded, vcrMode, counter, tracking, sharpness, tapeSpeed, childLock,
    onInsertTape, onEjectTape, onTransport, onTrackingChange, onSharpnessChange, onTogglePower,
    onTapeSpeedChange, onChildLockToggle
}) => {
  const [tapePos, setTapePos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showEjectConfirm, setShowEjectConfirm] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const slotRef = useRef<HTMLDivElement>(null);
  const tapeRef = useRef<HTMLDivElement>(null);

  // Format Counter to 00 00
  const min = Math.floor(counter / 60).toString().padStart(2, '0');
  const sec = (counter % 60).toString().padStart(2, '0');
  
  // Drag Logic
  const handleDragStart = (e: React.MouseEvent) => {
      if (!isOn || isTapeLoaded || vcrMode === 'LOADING' || childLock) return;
      setIsDragging(true);
      dragStart.current = { x: e.clientX - tapePos.x, y: e.clientY - tapePos.y };
  };

  // Reset tape position when ejected
  React.useEffect(() => {
      if (!isTapeLoaded) {
          setTapePos({ x: 0, y: 0 });
      }
  }, [isTapeLoaded]);

  const handleDragMove = (e: React.MouseEvent) => {
      if (!isDragging) return;
      
      const newX = e.clientX - dragStart.current.x;
      const newY = e.clientY - dragStart.current.y;
      setTapePos({ x: newX, y: newY });

      // Proximity Detection (The Hungry Mouth Grab)
      if (slotRef.current && tapeRef.current && isOn && vcrMode !== 'LOADING' && !childLock) {
          const slotRect = slotRef.current.getBoundingClientRect();
          const tapeRect = tapeRef.current.getBoundingClientRect();
          
          const tapeCenter = { 
              x: tapeRect.left + tapeRect.width/2, 
              y: tapeRect.top + tapeRect.height/2 
          };

          // If tape is halfway into the slot zone
          if (
              tapeCenter.x > slotRect.left && 
              tapeCenter.x < slotRect.right &&
              tapeCenter.y < slotRect.bottom + 20 && // Forgiving trigger zone below slot
              tapeCenter.y > slotRect.top
          ) {
             // Force Grab
             setIsDragging(false);
             onInsertTape();
             // Reset tape pos immediately so animation starts from clean state (implied by mounting new 'loading' tape or resetting this one)
             setTapePos({ x: 0, y: 0 });
          }
      }
  };

  const handleDragEnd = () => {
      setIsDragging(false);
      // Fallback simple collision if drag stops exactly on edge without triggering proximity
      if (slotRef.current && tapeRef.current && isOn && !childLock) {
          const slotRect = slotRef.current.getBoundingClientRect();
          const tapeRect = tapeRef.current.getBoundingClientRect();
          if (
              tapeRect.left < slotRect.right &&
              tapeRect.right > slotRect.left &&
              tapeRect.top < slotRect.bottom &&
              tapeRect.bottom > slotRect.top
          ) {
              onInsertTape();
              setTapePos({ x: 0, y: 0 });
          }
      }
  };

  const handleEjectConfirm = () => {
      setShowEjectConfirm(false);
      onEjectTape();
  };

  const handleEjectCancel = () => {
      setShowEjectConfirm(false);
  };

  // Button Style Helper
  const btnClass = "h-6 px-2 sm:px-3 bg-neutral-300 border-b-2 border-r-2 border-neutral-500 active:border-none active:translate-y-0.5 text-[9px] sm:text-[10px] font-bold text-black shadow-sm uppercase tracking-tighter disabled:opacity-50 disabled:active:border-b-2 disabled:active:translate-y-0";

  return (
    <div 
        className="relative mt-4 w-[95%] max-w-[800px] bg-[#151515] rounded-lg shadow-2xl border-t border-white/10 flex flex-col p-4 gap-4 select-none"
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
    >
        {/* Eject Confirmation Overlay */}
        {showEjectConfirm && (
            <div className="absolute inset-0 z-[100] bg-black/80 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <div className="bg-neutral-800 border border-neutral-600 p-6 rounded shadow-2xl text-center">
                    <p className="text-white font-mono mb-6">Are you sure you want to eject the tape?</p>
                    <div className="flex justify-center gap-4">
                        <button 
                            onClick={handleEjectConfirm}
                            className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded shadow"
                        >
                            YES
                        </button>
                        <button 
                            onClick={handleEjectCancel}
                            className="px-6 py-2 bg-neutral-600 hover:bg-neutral-500 text-white font-bold rounded shadow"
                        >
                            NO
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Branding */}
        <div className="flex justify-between items-center border-b border-neutral-700 pb-2">
            <span className="text-neutral-500 font-bold tracking-widest text-xs">SHARP <span className="text-[9px] font-normal">VC-MH815HM</span></span>
            <div className="flex items-center gap-4">
                 {/* Power Button */}
                 <button 
                    onClick={onTogglePower}
                    className="flex items-center gap-1 group"
                 >
                     <div className={`w-8 h-4 bg-neutral-800 border-2 ${isOn ? 'border-neutral-600' : 'border-neutral-500'} rounded-sm relative`}>
                         <div className={`absolute top-0 bottom-0 w-4 bg-neutral-400 border-r border-black transition-all ${isOn ? 'left-4' : 'left-0'}`} />
                     </div>
                     <span className="text-[9px] text-neutral-500 font-bold">POWER</span>
                 </button>
                 <span className="text-green-900/50 font-mono text-[10px]">6-HEAD / NICAM / HI-FI STEREO</span>
            </div>
        </div>

        <div className="flex flex-col md:flex-row items-end justify-between gap-4 md:gap-8 min-h-24">
            
            {/* 1. The Hungry Mouth (Slot) */}
            <div className="relative w-full md:w-1/3 h-full flex flex-col justify-end">
                <div 
                    ref={slotRef}
                    className="w-full h-8 bg-[#0a0a0a] border-b-2 border-neutral-600 relative overflow-hidden group z-20"
                >
                    {/* Flap */}
                    <div className="absolute top-0 left-0 right-0 h-1/2 bg-neutral-800 border-b border-black origin-top transition-transform duration-300 z-30"
                         style={{ transform: isOn && vcrMode === 'LOADING' ? 'rotateX(-45deg)' : 'rotateX(0)' }}
                    />
                    {isTapeLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-3/4 h-2 bg-neutral-900 rounded-full" />
                        </div>
                    )}
                </div>
                <span className="text-[9px] text-neutral-500 mt-1">INSERT / EJECT</span>

                {/* Animated Tape Being Swallowed */}
                {vcrMode === 'LOADING' && (
                    <div 
                        className="absolute bottom-0 left-0 w-32 h-16 bg-neutral-800 rounded shadow-xl border border-neutral-600 flex items-center justify-center z-10"
                        style={{
                            animation: 'swallowTape 3s ease-in-out forwards',
                            transformOrigin: 'top center'
                        }}
                    >
                         {/* Tape Window */}
                         <div className="w-20 h-6 bg-white flex justify-between px-2 items-center rounded-sm">
                            <div className="w-4 h-4 rounded-full border-2 border-black border-dashed" />
                            <div className="w-4 h-4 rounded-full border-2 border-black border-dashed" />
                        </div>
                    </div>
                )}

                {/* Draggable Tape Visual (Only visible if not loaded and not currently loading) */}
                {!isTapeLoaded && vcrMode !== 'LOADING' && (
                    <div 
                        ref={tapeRef}
                        onMouseDown={handleDragStart}
                        style={{ 
                            transform: `translate(${tapePos.x}px, ${tapePos.y}px)`, 
                            cursor: isOn && !childLock ? (isDragging ? 'grabbing' : 'grab') : 'not-allowed', 
                            zIndex: 50,
                            opacity: isOn ? 1 : 0.5
                        }}
                        className="absolute bottom-[-60px] left-0 w-32 h-16 bg-neutral-800 rounded shadow-xl border border-neutral-600 flex items-center justify-center group hover:scale-105 transition-transform"
                    >
                        {/* Tape Window */}
                        <div className="w-20 h-6 bg-white flex justify-between px-2 items-center rounded-sm">
                            <div className="w-4 h-4 rounded-full border-2 border-black border-dashed animate-spin-slow" />
                            <div className="w-4 h-4 rounded-full border-2 border-black border-dashed animate-spin-slow" />
                        </div>
                        <div className="absolute top-1 left-2 w-full text-[8px] text-white">E-180</div>
                    </div>
                )}
            </div>

            {/* 2. The Green Display (LCD) */}
            <div className="w-full md:w-1/3 h-14 bg-black border-4 border-neutral-700 rounded shadow-[inset_0_0_10px_rgba(0,0,0,1)] flex items-center justify-center relative overflow-hidden transition-colors duration-500 px-2">
                <div className="absolute inset-0 bg-green-900/20 z-10 pointer-events-none" />
                
                <div className={`w-full flex items-center justify-between font-mono text-green-500 z-0 transition-opacity duration-300 ${!isOn ? 'opacity-0' : ''}`}>
                    {/* Left Indicators */}
                    <div className="flex flex-col text-[8px] leading-tight opacity-80">
                        <span className={isTapeLoaded ? 'opacity-100' : 'opacity-20'}>VCR</span>
                        <span className="opacity-100">L R</span>
                    </div>
                    
                    {/* Tape Motion Status */}
                    <div className="flex gap-1 items-center opacity-80 mx-2">
                        <div className={`w-3 h-3 rounded-full border border-green-500 flex items-center justify-center ${(vcrMode === 'PLAY' || vcrMode === 'FF' || vcrMode === 'SLOW') ? 'animate-spin' : ''}`}>
                            <div className="w-1 h-1 bg-green-500 rounded-full" />
                        </div>
                        <div className={`w-3 h-3 rounded-full border border-green-500 flex items-center justify-center ${(vcrMode === 'PLAY' || vcrMode === 'REW' || vcrMode === 'SLOW') ? 'animate-spin' : ''}`}>
                            <div className="w-1 h-1 bg-green-500 rounded-full" />
                        </div>
                    </div>

                    {/* Speed Indicators */}
                    <div className="flex flex-col text-[8px] leading-tight opacity-80">
                        <span className={tapeSpeed === 'SP' ? 'opacity-100' : 'opacity-20'}>SP</span>
                        <span className={tapeSpeed === 'LP' ? 'opacity-100' : 'opacity-20'}>LP</span>
                        <span className={tapeSpeed === 'EP' ? 'opacity-100' : 'opacity-20'}>EP</span>
                    </div>

                    {/* Counter / Clock */}
                    <div className="text-2xl tracking-widest ml-2">
                        {vcrMode === 'IDLE' ? (
                            <span className="animate-pulse">12:00</span>
                        ) : (
                            <span>{min}:{sec}</span>
                        )}
                    </div>

                    {/* Child Lock Indicator */}
                    <div className="flex flex-col text-[8px] leading-tight ml-2">
                        <span className={childLock ? 'text-red-500 opacity-100' : 'opacity-20'}>LOCK</span>
                    </div>
                </div>
            </div>

            {/* 3. Controls */}
            <div className={`flex-1 flex flex-col items-end gap-2 transition-opacity ${isOn ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                 {/* Top Row Controls */}
                 <div className="flex items-center gap-2 w-full justify-end">
                     {/* Sharpness Dial */}
                     <div className="flex items-center gap-2 mr-auto">
                         <span className="text-[9px] text-neutral-500 uppercase">Picture</span>
                         <div className="flex items-center gap-1 bg-neutral-800 p-1 rounded">
                            <span className="text-[8px] text-neutral-400">SOFT</span>
                            <input 
                                type="range" min="0" max="100" value={sharpness}
                                onChange={(e) => onSharpnessChange(Number(e.target.value))}
                                disabled={!isOn || childLock}
                                className="w-12 h-1 bg-neutral-600 appearance-none rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-neutral-400"
                            />
                            <span className="text-[8px] text-neutral-400">SHARP</span>
                         </div>
                     </div>
                     
                     {/* Extra Buttons */}
                     <button className="h-5 px-2 bg-neutral-700 border border-black text-[8px] text-white active:bg-neutral-900 rounded" onClick={onTapeSpeedChange} disabled={!isOn || childLock}>SPEED</button>
                     <button className={`h-5 px-2 border border-black text-[8px] text-white rounded transition-colors ${childLock ? 'bg-red-900 active:bg-red-800' : 'bg-neutral-700 active:bg-neutral-900'}`} onClick={onChildLockToggle} disabled={!isOn}>CHILD LOCK</button>
                 </div>

                 {/* Transport Buttons */}
                 <div className="flex flex-wrap justify-end gap-1 mt-1">
                     <button className={btnClass} onClick={() => setShowEjectConfirm(true)} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>EJECT</button>
                     <button className={btnClass} onClick={() => onTransport('STOP')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>STOP</button>
                     <button className={btnClass} onClick={() => onTransport('REW')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>REW</button>
                     <button className={btnClass} onClick={() => onTransport('PLAY')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>PLAY</button>
                     <button className={btnClass} onClick={() => onTransport('FF')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>FF</button>
                     <button className={btnClass} onClick={() => onTransport('PAUSE')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>PAUSE</button>
                     <button className={btnClass} onClick={() => onTransport('SLOW')} disabled={!isOn || !isTapeLoaded || vcrMode === 'LOADING' || childLock}>SLOW</button>
                 </div>

                 {/* Tracking */}
                 <div className="flex items-center gap-1 mt-1">
                     <span className="text-[8px] text-neutral-500">TRK</span>
                     <button onClick={() => onTrackingChange(tracking - 5)} disabled={!isOn || childLock} className="w-6 h-4 bg-neutral-700 border border-black text-[8px] text-white active:bg-neutral-900">-</button>
                     <button onClick={() => onTrackingChange(tracking + 5)} disabled={!isOn || childLock} className="w-6 h-4 bg-neutral-700 border border-black text-[8px] text-white active:bg-neutral-900">+</button>
                 </div>
            </div>
        </div>
        <style>{`
          @keyframes swallowTape {
            0% { transform: translateY(0) scale(1); opacity: 1; }
            30% { transform: translateY(-30px) scale(0.95); opacity: 1; }
            70% { transform: translateY(-30px) scale(0.95) translateZ(-50px); opacity: 0; }
            100% { transform: translateY(-30px) scale(0.95); opacity: 0; }
          }
        `}</style>
    </div>
  );
};
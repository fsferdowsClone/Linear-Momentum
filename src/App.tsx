import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, Trash2, Maximize2, Layers, Cpu, Menu, X } from 'lucide-react';
import { ParallaxBars } from './components/ParallaxBars';
import { Slider, Accordion, Tooltip, Toggle, ModeSelector, ColorInput } from './components/Controls';
import { defaultConfig, AppConfig, presets } from './types';

export default function App() {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [activePreset, setActivePreset] = useState<string>('isometric');
  const [isAutoPilot, setIsAutoPilot] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isFullFrame, setIsFullFrame] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [openSections, setOpenSections] = useState({
    layout: true,
    defaultWave: false,
    hoverWave: true,
    brightness: false,
    animation: false,
    camera: true,
    interaction: false,
    about: false,
    effects: true,
    colors: true
  });

  // Auto-pilot logic
  useEffect(() => {
    if (!isAutoPilot) return;

    const presetNames = Object.keys(presets);
    let currentIndex = presetNames.indexOf(activePreset);

    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % presetNames.length;
      const nextPreset = presetNames[currentIndex];
      const baseConfig = presets[nextPreset];
      
      // Apply subtle random variations to make it more "alive"
      const tweakedConfig: AppConfig = {
        ...baseConfig,
        peakHeight: baseConfig.peakHeight * (0.9 + Math.random() * 0.2),
        brightness: Math.min(1.2, Math.max(0.7, baseConfig.brightness * (0.9 + Math.random() * 0.2))),
      };

      setActivePreset(nextPreset);
      setConfig(tweakedConfig);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPilot, activePreset]);

  const updateConfig = (key: keyof AppConfig, value: number | boolean | string) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const resetConfig = () => {
    setIsAutoPilot(false);
    setActivePreset('isometric');
    setConfig(defaultConfig);
  };

  const applyPreset = (name: string) => {
    setIsAutoPilot(false);
    setActivePreset(name);
    setConfig(presets[name]);
  };

  const toggleAutoPilot = () => {
    setIsAutoPilot(!isAutoPilot);
  };

  return (
    <div className="flex h-screen w-full bg-bg-dark text-white overflow-hidden font-sans relative">
      {/* Main Viewer Area */}
      <main className={`relative flex-1 overflow-hidden transition-all duration-1000 ${darkMode ? 'bg-[#0f1115]' : 'bg-white'} ${isSidebarOpen && !isFullFrame ? 'max-sm:blur-sm max-sm:brightness-75' : ''}`}>
        <ParallaxBars config={config} darkMode={darkMode} />
        
        {/* Theme Toggle (Floating) - Hidden in Full Frame */}
        <AnimatePresence>
          {!isFullFrame && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-6 left-1/2 -translate-x-1/2 z-30"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setDarkMode(!darkMode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-xl border transition-all duration-500 shadow-2xl ${
                  darkMode 
                    ? 'bg-white/5 border-white/10 text-indigo-200' 
                    : 'bg-black/5 border-black/10 text-indigo-900'
                }`}
              >
                <div className="relative w-4 h-4">
                  <motion.div
                    animate={{ opacity: darkMode ? 1 : 0, rotate: darkMode ? 0 : 90 }}
                    className="absolute inset-0 flex items-center justify-center text-[14px]"
                  >
                    ☾
                  </motion.div>
                  <motion.div
                    animate={{ opacity: darkMode ? 0 : 1, rotate: darkMode ? -90 : 0 }}
                    className="absolute inset-0 flex items-center justify-center text-[14px]"
                  >
                    ☀
                  </motion.div>
                </div>
                <span className="text-[10px] font-mono tracking-widest uppercase opacity-70">
                  {darkMode ? 'Night' : 'Day'}
                </span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Floating Controls Bar (Bottom Center) - Only in Full Frame */}
        <AnimatePresence>
          {isFullFrame && (
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-3xl border border-white/10 shadow-2xl"
            >
              <Tooltip content="Exit Full Frame">
                <button 
                  onClick={() => setIsFullFrame(false)}
                  className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all active:scale-90"
                >
                  <Maximize2 size={16} />
                </button>
              </Tooltip>
              <div className="w-[1px] h-4 bg-white/10" />
              <Tooltip content="Toggle Theme">
                <button 
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all active:scale-90"
                >
                  <span className="text-sm">{darkMode ? '☾' : '☀'}</span>
                </button>
              </Tooltip>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sidebar & Full Frame Toggles (Floating Right) */}
        {!isSidebarOpen && !isFullFrame && (
          <div className="absolute top-6 right-6 z-30 flex flex-col gap-3">
            <Tooltip content="Open settings panel">
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => setIsSidebarOpen(true)}
                className="p-2.5 rounded-full bg-bg-dark border border-white/10 text-white/60 hover:text-white shadow-2xl transition-all active:scale-95"
              >
                <Menu size={18} />
              </motion.button>
            </Tooltip>
            <Tooltip content="Enter Full Frame">
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                onClick={() => setIsFullFrame(true)}
                className="p-2.5 rounded-full bg-bg-dark border border-white/10 text-white/60 hover:text-white shadow-2xl transition-all active:scale-95"
              >
                <Maximize2 size={18} />
              </motion.button>
            </Tooltip>
          </div>
        )}
        
        {/* Subtle overlay header in viewer - Hidden in Full Frame */}
        <AnimatePresence>
          {!isFullFrame && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-8 right-8 flex flex-col items-end space-y-1 pointer-events-none select-none"
            >
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-mono uppercase tracking-[0.2em] font-medium transition-colors ${darkMode ? 'text-indigo-400' : 'text-slate-500'}`}>System Nominal</span>
                <div className="relative flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse relative z-10" />
                  <div className="absolute w-3 h-3 rounded-full bg-brand/30 animate-ping" />
                </div>
              </div>
              <div className="flex items-center space-x-3 mr-3.5">
                <div className="flex flex-col items-end">
                  <span className={`text-[8px] font-mono uppercase ${darkMode ? 'text-indigo-500/50' : 'text-slate-300'}`}>Latency</span>
                  <span className={`text-[9px] font-mono ${darkMode ? 'text-indigo-400/70' : 'text-slate-400'}`}>12.4ms</span>
                </div>
                <div className={`w-[1px] h-4 ${darkMode ? 'bg-indigo-500/20' : 'bg-slate-100'}`} />
                <div className="flex flex-col items-end">
                  <span className={`text-[8px] font-mono uppercase ${darkMode ? 'text-indigo-500/50' : 'text-slate-300'}`}>Load</span>
                  <span className={`text-[9px] font-mono ${darkMode ? 'text-indigo-400/70' : 'text-slate-400'}`}>0.04%</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Control Panel Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && !isFullFrame && (
          <motion.aside 
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-40 w-full sm:w-[300px] sm:relative bg-bg-dark border-l border-white/[0.05] flex flex-col shadow-2xl"
          >
            {/* Panel Header - Focused Element 2 */}
            <div className="h-[56px] flex items-center justify-between px-4 border-b border-white/[0.05] bg-white/[0.02]">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded bg-brand/20 flex items-center justify-center border border-brand/30">
                  <Layers size={12} className="text-brand" />
                </div>
                <h1 className="text-[13px] font-medium tracking-tight text-white/95 uppercase font-mono">Fs Ferdows</h1>
              </div>
              <div className="flex items-center space-x-2">
                <Tooltip content="Full Frame Mode">
                  <button 
                    onClick={() => {
                      setIsSidebarOpen(false);
                      setIsFullFrame(true);
                    }}
                    className="p-1.5 rounded-md hover:bg-white/[0.05] text-white/40 hover:text-white/80 transition-all active:scale-95"
                  >
                    <Maximize2 size={13} />
                  </button>
                </Tooltip>
                <Tooltip content={isAutoPilot ? "Disable Auto-pilot" : "Enable Auto-pilot"}>
                  <div className="flex items-center space-x-2 mr-1">
                    <span className={`text-[9px] font-mono tracking-wider transition-colors ${isAutoPilot ? 'text-brand' : 'text-white/20'}`}>
                      AUTO
                    </span>
                    <button 
                      onClick={toggleAutoPilot}
                      className={`w-7 h-4 rounded-full relative transition-colors ${isAutoPilot ? 'bg-brand/40' : 'bg-white/10'}`}
                    >
                      <motion.div 
                        className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm"
                        animate={{ left: isAutoPilot ? '14px' : '2px' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>
                </Tooltip>
                <Tooltip content="Reset to default settings">
                  <button 
                    onClick={resetConfig}
                    className="p-1.5 rounded-md hover:bg-white/[0.05] text-white/40 hover:text-white/80 transition-all active:scale-95"
                  >
                    <Trash2 size={13} />
                  </button>
                </Tooltip>
                <Tooltip content="Hide settings panel">
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 rounded-md hover:bg-white/[0.05] text-white/40 hover:text-white/80 transition-all active:scale-95"
                  >
                    <X size={13} />
                  </button>
                </Tooltip>
              </div>
            </div>

        {/* Layout Mode Selector (Quiet Luxury) */}
        <div className="px-3 pt-4 pb-2">
          <div className="bg-white/[0.03] p-0.5 rounded-lg flex items-center">
            {Object.keys(presets).map((name) => (
              <Tooltip key={name} content={`Apply ${name} configuration`}>
                <button
                  onClick={() => applyPreset(name)}
                  className={`flex-1 py-1.5 text-[10px] font-medium uppercase tracking-wider rounded-md transition-all duration-300 ${
                    activePreset === name 
                      ? 'bg-white/[0.08] text-white shadow-sm' 
                      : 'text-white/30 hover:text-white/50'
                  }`}
                >
                  {name}
                </button>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Controls Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-1">
          <Accordion 
            title="Colors" 
            isOpen={openSections.colors} 
            onToggle={() => toggleSection('colors')}
            tooltip="Configure bar color variation"
          >
            <ModeSelector
              label="Color Mode"
              options={['monochrome', 'gradient', 'height']}
              currentValue={config.colorMode}
              onChange={(val) => updateConfig('colorMode', val)}
              tooltip="Choose how colors are distributed"
            />
            <ColorInput 
              label="Primary" 
              value={config.colorStart} 
              onChange={(v) => updateConfig('colorStart', v)} 
              tooltip="Primary bar color" 
            />
            {config.colorMode !== 'monochrome' && (
              <ColorInput 
                label="Secondary" 
                value={config.colorEnd} 
                onChange={(v) => updateConfig('colorEnd', v)} 
                tooltip="Secondary color for gradient or height mapping" 
              />
            )}
          </Accordion>

          <Accordion 
            title="Effects" 
            isOpen={openSections.effects} 
            onToggle={() => toggleSection('effects')}
            tooltip="Toggle visual enhancements"
          >
            <ModeSelector
              label="Visual Mode"
              options={['W', 'W/O']}
              currentValue={config.visualMode}
              onChange={(val) => {
                const mode = val as 'W' | 'W/O';
                setConfig(prev => ({
                  ...prev,
                  visualMode: mode,
                  showGlow: mode === 'W',
                  interactiveHover: mode === 'W',
                  peakHeight: mode === 'W/O' ? 50 : defaultConfig.peakHeight,
                  trailDensity: mode === 'W/O' ? 0 : defaultConfig.trailDensity
                }));
              }}
              tooltip="'W' for full experience, 'W/O' for minimal performance mode"
            />
            <div className="h-px bg-white/[0.05] my-2" />
            <Toggle 
              label="Interactive Glow" 
              value={config.showGlow} 
              onChange={(v) => updateConfig('showGlow', v)} 
              tooltip="Enable/Disable emissive lighting effects"
            />
            <Toggle 
              label="Hover Interaction" 
              value={config.interactiveHover} 
              onChange={(v) => updateConfig('interactiveHover', v)} 
              tooltip="Enable/Disable hover-based wave distortion"
            />
            <div className="h-px bg-white/[0.05] my-2" />
            <Slider 
              label="Trail Density" 
              value={config.trailDensity} 
              min={0} 
              max={2} 
              step={0.1} 
              onChange={(v) => updateConfig('trailDensity', v)} 
              tooltip="Number of particles trailing each bar"
            />
            <Slider 
              label="Trail Speed" 
              value={config.trailSpeed} 
              min={0.1} 
              max={3} 
              step={0.1} 
              onChange={(v) => updateConfig('trailSpeed', v)} 
              tooltip="Speed of rising trail particles"
            />
          </Accordion>

          <Accordion 
            title="Camera" 
            isOpen={openSections.camera} 
            onToggle={() => toggleSection('camera')}
            tooltip="Camera angle and perspective settings"
          >
            <Slider 
              label="Pitch" 
              value={config.pitch} 
              min={0} 
              max={90} 
              step={1} 
              onChange={(v) => updateConfig('pitch', v)} 
              tooltip="Vertical tilt (X-axis) - angle at which you look at the bars" 
            />
            <Slider 
              label="Yaw" 
              value={config.yaw} 
              min={-180} 
              max={180} 
              step={1} 
              onChange={(v) => updateConfig('yaw', v)} 
              tooltip="Planar rotation (Z-axis) - spins the entire visualization" 
            />
          </Accordion>

          <Accordion 
            title="Layout" 
            isOpen={openSections.layout} 
            onToggle={() => toggleSection('layout')}
            tooltip="Physical arrangement and grid scaling"
          >
            <Slider label="bars" value={config.bars} min={5} max={40} onChange={(v) => updateConfig('bars', v)} tooltip="Number of bars in the grid" />
            <Slider label="x step" value={config.xStep} min={0} max={20} step={0.01} onChange={(v) => updateConfig('xStep', v)} tooltip="Horizontal gap between columns" />
            <Slider label="y step" value={config.yStep} min={0} max={20} step={0.01} onChange={(v) => updateConfig('yStep', v)} tooltip="Vertical gap between rows" />
            <Slider label="diagonal x" value={config.diagonalX} min={0} max={400} onChange={(v) => updateConfig('diagonalX', v)} tooltip="Skew factor for X axis" />
            <Slider label="diagonal y" value={config.diagonalY} min={0} max={200} onChange={(v) => updateConfig('diagonalY', v)} tooltip="Skew factor for Y axis" />
            <div className="h-px bg-white/[0.05] my-2" />
            <div className="flex items-center justify-between px-2 mb-1">
              <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Global Observation</span>
              <button 
                onClick={() => {
                  updateConfig('offsetX', 0);
                  updateConfig('offsetY', 0);
                }}
                className="text-[9px] font-medium text-brand hover:text-brand/80 transition-colors uppercase tracking-widest"
              >
                Reset
              </button>
            </div>
            <Slider label="Offset X" value={config.offsetX} min={-1000} max={1000} step={1} onChange={(v) => updateConfig('offsetX', v)} tooltip="Global X-axis shift" />
            <Slider label="Offset Y" value={config.offsetY} min={-1000} max={1000} step={1} onChange={(v) => updateConfig('offsetY', v)} tooltip="Global Y-axis shift" />
          </Accordion>

          <Accordion 
            title="Default wave" 
            isOpen={openSections.defaultWave} 
            onToggle={() => toggleSection('defaultWave')}
            tooltip="Configure ambient animation wave"
          >
            <div className="text-[10px] text-white/30 p-2 italic">Wave presets coming soon</div>
          </Accordion>

          <Accordion 
            title="Hover wave" 
            isOpen={openSections.hoverWave} 
            onToggle={() => toggleSection('hoverWave')}
            tooltip="Behavior of waves triggered by mouse hover"
          >
            <Slider label="peak height" value={config.peakHeight} min={20} max={300} onChange={(v) => updateConfig('peakHeight', v)} tooltip="Maximum height of the wave at hover center" />
            <Slider label="plateau" value={config.plateau} min={0} max={10} step={0.1} onChange={(v) => updateConfig('plateau', v)} tooltip="Size of the flat top of the wave" />
            <Slider label="steep drop" value={config.steepDrop} min={5} max={100} onChange={(v) => updateConfig('steepDrop', v)} tooltip="Intensity of the inner falloff" />
            <Slider label="steep range" value={config.steepRange} min={0} max={10} step={0.1} onChange={(v) => updateConfig('steepRange', v)} tooltip="Radius of the inner falloff" />
            <Slider label="gentle drop" value={config.gentleDrop} min={2} max={50} step={0.1} onChange={(v) => updateConfig('gentleDrop', v)} tooltip="Intensity of the outer falloff" />
            <Slider label="floor" value={config.floor} min={0} max={40} step={0.5} onChange={(v) => updateConfig('floor', v)} tooltip="Minimum height of all bars" />
          </Accordion>

          <Accordion 
            title="Interaction" 
            isOpen={openSections.interaction} 
            onToggle={() => toggleSection('interaction')}
            tooltip="Drag physics and container dynamics"
          >
            <Slider label="damping" value={config.dragDamping} min={5} max={100} step={1} onChange={(v) => updateConfig('dragDamping', v)} tooltip="Resistance when dragging the viewer" />
            <Slider label="elastic" value={config.dragElastic} min={0} max={1} step={0.01} onChange={(v) => updateConfig('dragElastic', v)} tooltip="Snap-back intensity when hitting boundaries" />
          </Accordion>

          <Accordion 
            title="Brightness" 
            isOpen={openSections.brightness} 
            onToggle={() => toggleSection('brightness')}
            tooltip="Visual glow and emissive levels"
          >
            <Slider label="gain" value={config.brightness} min={0.1} max={2} step={0.01} onChange={(v) => updateConfig('brightness', v)} tooltip="Emissive intensity multiplier" />
          </Accordion>

          <Accordion 
            title="Animation" 
            isOpen={openSections.animation} 
            onToggle={() => toggleSection('animation')}
            tooltip="System-wide easing and motion configuration"
          >
             <div className="text-[10px] text-white/30 p-2 italic">Standard spring easing active</div>
          </Accordion>
        </div>
        
        {/* Footer info */}
        <div className="p-4 border-t border-white/[0.05]">
          <div className="flex items-center justify-between text-[10px] font-mono text-white/20">
            <span>DIALKIT V0.1.4</span>
            <span className="text-white/10 uppercase">Simulation</span>
          </div>
        </div>
          <Accordion 
            title="About & Credits" 
            isOpen={openSections.about || false} 
            onToggle={() => toggleSection('about')}
            tooltip="Project information and developer credits"
          >
            <div className="p-3 space-y-3">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-white/20 font-semibold">Showcase</p>
                <p className="text-[11px] text-white/50 leading-relaxed">
                  A high-fidelity 3D parallax field showcasing isometric emissive lighting, 
                  complex spring dynamics, and interactive wave interference patterns.
                </p>
              </div>
              
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-white/20 font-semibold">Stack</p>
                <div className="flex flex-wrap gap-1.5">
                  {['React', 'Motion', 'Tailwind', 'Vite', 'TypeScript'].map(tech => (
                    <span key={tech} className="px-1.5 py-0.5 rounded bg-white/[0.03] border border-white/[0.05] text-[9px] text-white/40">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/[0.05]">
                <p className="text-[10px] text-white/20">Developed by</p>
                <p className="text-[12px] font-medium text-brand/80">Fs Ferdows</p>
              </div>
            </div>
          </Accordion>
        </motion.aside>
      )}
      </AnimatePresence>
    </div>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  step?: number;
  tooltip?: string;
}

interface TooltipProps {
  children: React.ReactNode;
  content: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ children, content }) => {
  const [show, setShow] = React.useState(false);

  return (
    <div className="relative inline-block w-full" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute z-[100] bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black/90 text-white/90 text-[10px] font-medium whitespace-nowrap rounded border border-white/10 pointer-events-none backdrop-blur-sm shadow-xl"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Slider({ label, value, min, max, onChange, step = 1, tooltip }: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  const handleMouseDown = (e: React.MouseEvent) => {
    const startX = e.pageX;
    const startValue = value;
    const range = max - min;
    const pixelsPerUnit = 2; // Sensitivity

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.pageX - startX;
      let newValue = startValue + (deltaX / pixelsPerUnit);
      newValue = Math.max(min, Math.min(max, newValue));
      if (step) {
        newValue = Math.round(newValue / step) * step;
      }
      onChange(Number(newValue.toFixed(2)));
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const sliderContent = (
    <div 
      className="relative h-8 flex items-center px-3 group cursor-ew-resize select-none overflow-hidden rounded-[4px] mb-1.5 bg-white/[0.02] hover:bg-white/[0.04] transition-all border border-white/[0.02] hover:border-white/[0.05]"
      onMouseDown={handleMouseDown}
    >
      {/* Percentage Bar Background */}
      <motion.div 
        className="absolute inset-y-0 left-0 border-r"
        style={{ 
          backgroundColor: 'rgba(94, 106, 210, 0.1)',
          borderColor: 'rgba(94, 106, 210, 0.2)' 
        }}
        initial={false}
        animate={{ width: `${percentage}%` }}
        transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
      />
      
      <span className="relative z-10 text-[10px] font-medium text-white/40 uppercase tracking-[0.15em] group-hover:text-white/60 transition-colors">
        {label}
      </span>
      
      <span className="relative z-10 ml-auto text-[10px] font-mono text-white/40 group-hover:text-white/80 transition-colors">
        {value.toFixed(step && step < 1 ? 2 : 0)}
      </span>
    </div>
  );

  return tooltip ? <Tooltip content={tooltip}>{sliderContent}</Tooltip> : sliderContent;
}

interface AccordionProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  tooltip?: string;
}

export function Accordion({ title, children, isOpen, onToggle, tooltip }: AccordionProps) {
  const accordionHeader = (
    <button 
      className="w-full h-10 flex items-center justify-between px-3 hover:bg-white/[0.02] transition-colors group"
      onClick={onToggle}
    >
      <span className="text-[11px] font-medium text-white/40 uppercase tracking-[0.1em] group-hover:text-white/60 transition-colors">
        {title}
      </span>
      <motion.span 
        animate={{ rotate: isOpen ? 0 : -90 }}
        className="text-white/30"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 4L5 7L8 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </motion.span>
    </button>
  );

  return (
    <div className="border-b border-white/[0.05]">
      {tooltip ? <Tooltip content={tooltip}>{accordionHeader}</Tooltip> : accordionHeader}
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        className="overflow-hidden"
      >
        <div className="px-3 pb-3 pt-1">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

interface ToggleProps {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
  tooltip?: string;
}

export function Toggle({ label, value, onChange, tooltip }: ToggleProps) {
  const toggleContent = (
    <button 
      onClick={() => onChange(!value)}
      className="w-full h-8 flex items-center px-3 rounded-[4px] mb-1.5 bg-white/[0.02] hover:bg-white/[0.04] transition-all border border-white/[0.02] hover:border-white/[0.05] group"
    >
      <span className="text-[10px] font-medium text-white/40 uppercase tracking-[0.15em] group-hover:text-white/60 transition-colors">
        {label}
      </span>
      <div className="ml-auto flex items-center space-x-2">
        <span className={`text-[9px] font-mono transition-colors ${value ? 'text-brand' : 'text-white/20'}`}>
          {value ? 'ON' : 'OFF'}
        </span>
        <div 
          className="w-6 h-3 rounded-full relative transition-colors"
          style={{ backgroundColor: value ? 'hsla(233, 56%, 60%, 0.4)' : 'hsla(0, 0%, 100%, 0.1)' }}
        >
          <motion.div 
            className="absolute top-0.5 w-2 h-2 rounded-full bg-white shadow-sm"
            animate={{ left: value ? '14px' : '2px' }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </div>
      </div>
    </button>
  );

  return tooltip ? <Tooltip content={tooltip}>{toggleContent}</Tooltip> : toggleContent;
}

interface ModeSelectorProps {
  label: string;
  options: string[];
  currentValue: string;
  onChange: (val: string) => void;
  tooltip?: string;
}

export function ModeSelector({ label, options, currentValue, onChange, tooltip }: ModeSelectorProps) {
  const content = (
    <div className="w-full h-8 flex items-center px-3 rounded-[4px] mb-1.5 bg-white/[0.02] border border-white/[0.02] group">
      <span className="text-[10px] font-medium text-white/40 uppercase tracking-[0.15em] group-hover:text-white/60 transition-colors">
        {label}
      </span>
      <div className="ml-auto flex bg-white/5 rounded-sm p-0.5">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`px-3 py-0.5 rounded-sm text-[9px] font-bold transition-all min-w-[28px] ${
              currentValue === opt 
                ? 'bg-brand/80 text-white shadow-sm' 
                : 'text-white/30 hover:text-white/60'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );

  return tooltip ? <Tooltip content={tooltip}>{content}</Tooltip> : content;
}

interface ColorInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  tooltip?: string;
}

export function ColorInput({ label, value, onChange, tooltip }: ColorInputProps) {
  const content = (
    <div className="w-full h-8 flex items-center px-3 rounded-[4px] mb-1.5 bg-white/[0.02] border border-white/[0.02] group">
      <span className="text-[10px] font-medium text-white/40 uppercase tracking-[0.15em] group-hover:text-white/60 transition-colors">
        {label}
      </span>
      <div className="ml-auto flex items-center space-x-2">
        <input 
          type="color" 
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          className="w-4 h-4 rounded-full border-none bg-transparent cursor-pointer p-0 overflow-hidden"
          style={{ appearance: 'none', WebkitAppearance: 'none' }}
        />
        <span className="text-[9px] font-mono text-white/40 group-hover:text-white/80 transition-colors">
          {value.toUpperCase()}
        </span>
      </div>
    </div>
  );
  return tooltip ? <Tooltip content={tooltip}>{content}</Tooltip> : content;
}

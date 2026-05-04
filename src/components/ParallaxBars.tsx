import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppConfig } from '../types';

import { Slider, Accordion, Tooltip } from './Controls';

interface ParallaxBarsProps {
  config: AppConfig;
}

function ParticleField({ count = 40, brightness = 1, showGlow = true }: { count?: number; brightness?: number; showGlow?: boolean }) {
  const particles = React.useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * -20,
    moveX: Math.random() * 100 - 50,
    moveY: Math.random() * 100 - 50,
  })), [count]);

  if (!showGlow) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden origin-center">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full blur-[1px]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: `rgba(124, 137, 255, 0.2)`
          }}
          animate={{
            x: [0, p.moveX, 0],
            y: [0, p.moveY, 0],
            opacity: [0, 0.4 * brightness, 0],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

function TrailParticles({ density, speed, opacity }: { density: number; speed: number; opacity: number }) {
  const count = Math.floor(density * 8);
  const particles = React.useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.5 + 0.5,
    duration: (1.5 + Math.random() * 1.5) / speed,
    delay: Math.random() * -4,
  })), [count, speed]);

  if (count <= 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute bg-white/30 rounded-full blur-[0.5px]"
          style={{
            left: `${p.x}%`,
            top: '100%',
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -300],
            opacity: [0, opacity * 3, 0],
            scale: [1, 0.3],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

export function ParallaxBars({ config, darkMode = false }: ParallaxBarsProps & { darkMode?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [scale, setScale] = useState(1);
  const [isHoveringViewer, setIsHoveringViewer] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [damping, setDamping] = useState(config.dragDamping);
  const [elastic, setElastic] = useState(config.dragElastic);
  const [isControlsOpen, setIsControlsOpen] = useState(false);

  useEffect(() => {
    setDamping(config.dragDamping);
    setElastic(config.dragElastic);
  }, [config.dragDamping, config.dragElastic]);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height
    });
  };
  const touchState = useRef({
    initialDistance: 0,
    initialScale: 1
  });

  const {
    bars,
    xStep,
    yStep,
    peakHeight,
    plateau,
    steepDrop,
    steepRange,
    gentleDrop,
    floor,
    brightness,
    pitch,
    yaw,
    dragDamping,
    dragElastic,
    showGlow,
    interactiveHover,
    trailDensity,
    trailSpeed,
    colorStart,
    colorEnd,
    colorMode,
    offsetX: globalOffsetX,
    offsetY: globalOffsetY
  } = config;

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 94, g: 106, b: 210 };
  };

  const getBarColor = (index: number, h: number) => {
    if (colorMode === 'monochrome') return colorStart;
    
    const start = hexToRgb(colorStart);
    const end = hexToRgb(colorEnd);
    
    let t = 0;
    if (colorMode === 'gradient') {
      t = index / (bars - 1);
    } else if (colorMode === 'height') {
      t = (h - floor) / (peakHeight - floor);
    }
    
    const r = Math.round(start.r + (end.r - start.r) * t);
    const g = Math.round(start.g + (end.g - start.g) * t);
    const b = Math.round(start.b + (end.b - start.b) * t);
    
    return `rgb(${r}, ${g}, ${b})`;
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY;
      const zoomSpeed = 0.001;
      setScale(prev => Math.min(Math.max(0.2, prev + delta * zoomSpeed), 3));
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );

        if (touchState.current.initialDistance === 0) {
          touchState.current.initialDistance = dist;
          touchState.current.initialScale = scale;
        } else {
          const delta = dist / touchState.current.initialDistance;
          setScale(Math.min(Math.max(0.2, touchState.current.initialScale * delta), 3));
        }
      }
    };

    const handleTouchEnd = () => {
      touchState.current.initialDistance = 0;
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [scale]);

  const barIndices = Array.from({ length: bars }, (_, i) => i);
  const center = (bars - 1) / 2;

  const calculateHeight = (i: number) => {
    const dist = Math.abs(i - center);
    
    // Simple Gaussian-like curve with plateau and floor
    const adjustedDist = Math.max(0, dist - plateau);
    
    // Asymmetric drop-off simulation
    const dropFactor = adjustedDist < steepRange ? steepDrop : gentleDrop;
    const falloff = Math.exp(-Math.pow(adjustedDist / dropFactor, 2));
    
    return floor + (peakHeight - floor) * falloff;
  };

  // Responsive bar width based on container width
  const responsiveBarWidth = Math.min(160, Math.max(80, dimensions.width * 0.15));
  const responsiveXStep = (xStep / 160) * responsiveBarWidth;
  const responsiveYStep = (yStep / 160) * responsiveBarWidth;

  const bgColor = darkMode ? '#020204' : '#fdfdfd';
  const gridColor = darkMode ? 'rgba(124, 137, 255, 0.1)' : 'rgba(94, 106, 210, 0.08)';

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-full flex items-center justify-center overflow-hidden transition-colors duration-1000"
      style={{ backgroundColor: bgColor }}
      onMouseEnter={() => setIsHoveringViewer(true)}
      onMouseLeave={() => setIsHoveringViewer(false)}
      onMouseMove={handleMouseMove}
    >
      {/* Refined Reactive Background - Quiet Luxury Depth */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        animate={{
          background: darkMode 
            ? [
                `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(88, 101, 242, 0.12), rgba(88, 101, 242, 0) 70%)`,
                `radial-gradient(circle at ${100 - mousePos.x * 100}% ${100 - mousePos.y * 100}%, rgba(139, 92, 246, 0.06), rgba(139, 92, 246, 0) 60%)`,
              ]
            : [
                `radial-gradient(circle at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(94, 106, 210, ${0.08 * brightness}), rgba(94, 106, 210, 0) 70%)`,
                `radial-gradient(circle at ${100 - mousePos.x * 100}% ${100 - mousePos.y * 100}%, rgba(124, 137, 255, ${0.04 * brightness}), rgba(124, 137, 255, 0) 60%)`,
              ]
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
      />

      {/* Ground Reflection Layer */}
      <div className={`absolute bottom-0 left-0 right-0 h-1/2 pointer-events-none z-0 transition-opacity duration-1000 ${darkMode ? 'bg-gradient-to-t from-indigo-500/10 to-transparent opacity-100' : 'bg-gradient-to-t from-black/[0.02] to-transparent opacity-100'}`} />
      
      {/* Noise Overlay - Near Invisible Grain */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${darkMode ? 'opacity-[0.02] mix-blend-soft-light' : 'opacity-[0.005] mix-blend-soft-light'}`}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.4' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Background Grid - Parallax & Responsive */}
      <motion.div 
        className="absolute inset-0 pointer-events-none transition-all duration-1000" 
        style={{ 
          backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`, 
          backgroundSize: `${Math.max(32, dimensions.width / 40)}px ${Math.max(32, dimensions.width / 40)}px`,
          x: (mousePos.x - 0.5) * -30,
          y: (mousePos.y - 0.5) * -30,
        }} 
      />
      
      {/* Primary Atmospheric Glow - Reduced for subtler "paused" state */}
      <motion.div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] rounded-full pointer-events-none select-none blur-[160px] z-0"
        animate={{ 
          background: darkMode 
            ? `radial-gradient(circle at ${50 + (mousePos.x - 0.5) * 15}% ${50 + (mousePos.y - 0.5) * 15}%, rgba(99, 102, 241, 0.08), rgba(99, 102, 241, 0) 70%)`
            : `radial-gradient(circle at ${50 + (mousePos.x - 0.5) * 10}% ${50 + (mousePos.y - 0.5) * 10}%, rgba(124, 137, 255, ${0.06 * brightness}), rgba(124, 137, 255, 0) 70%)`,
          scale: isHoveringViewer ? 1.1 : 0.9,
          opacity: isHoveringViewer ? 0.7 : 0.2,
        }}
        transition={{ duration: 3, ease: "easeOut" }}
      />
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand/[0.03] blur-[160px] rounded-full pointer-events-none" />
      
      {/* Subtle Atmospheric Particles */}
      <ParticleField brightness={brightness} showGlow={showGlow} />

      <motion.div
        drag
        dragConstraints={containerRef}
        dragElastic={elastic * 1.5}
        dragMomentum={true}
        dragTransition={{ 
          power: 0.15, 
          timeConstant: 300, 
          bounceDamping: damping,
          bounceStiffness: 200
        }}
        whileDrag={{ cursor: 'grabbing', scale: scale * 0.98 }}
        animate={{ scale }}
        transition={{ type: 'spring', damping: damping, stiffness: 120 }}
        className="cursor-grab active:cursor-grabbing z-10"
      >
          <motion.div 
            className="relative transform-style-3d select-none"
            style={{
               perspective: `${dimensions.width * 1.5}px`
            }}
            variants={{
              rest: { 
                scale: 1,
                filter: 'drop-shadow(0 0 0px rgba(0, 0, 0, 0))'
              },
              active: { 
                scale: 1.05,
                filter: showGlow ? `drop-shadow(0 0 40px rgba(124, 137, 255, ${0.15 * brightness}))` : 'drop-shadow(0 0 0px rgba(0, 0, 0, 0))'
              }
            }}
            animate={{ 
              rotateX: 0,
              rotateZ: 0
            }}
            transition={{ 
              type: 'spring', 
              damping: damping, 
              stiffness: 100,
              scale: { duration: 0.4 },
              filter: { duration: 0.6 }
            }}
            initial="rest"
            whileHover="active"
            whileTap="active"
          >
            {/* Hover Center Bloom Effect */}
            {showGlow && (
              <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none select-none blur-[100px] z-0"
                style={{
                  background: `radial-gradient(circle, rgba(124, 137, 255, ${0.12 * brightness}), rgba(124, 137, 255, 0) 70%)`,
                }}
                variants={{
                  rest: { scale: 0.8, opacity: 0 },
                  active: { 
                    scale: [1, 1.3, 1.2],
                    opacity: 1,
                    transition: { duration: 1.2, ease: "easeOut" }
                  }
                }}
              />
            )}

            <AnimatePresence>
              {barIndices.map((i) => {
                const h = calculateHeight(i);
                const intensity = h / peakHeight;
                const opacity = (0.04 + intensity * 0.12) * brightness;
                const baseColor = getBarColor(i, h);
                const rgbMatch = baseColor.match(/\d+/g);
                const r = rgbMatch ? rgbMatch[0] : '94';
                const g = rgbMatch ? rgbMatch[1] : '106';
                const b = rgbMatch ? rgbMatch[2] : '210';
                
                // Isometric positioning
                const mouseInfluenceX = (mousePos.x - 0.5) * 40;
                const mouseInfluenceY = (mousePos.y - 0.5) * 40;
                
                const offsetX = (i - center) * responsiveXStep + mouseInfluenceX + (globalOffsetX || 0);
                const offsetY = (i - center) * responsiveYStep + mouseInfluenceY + (globalOffsetY || 0);
                
                // Refined ripple proximity logic
                const normalizedIndex = i / (bars - 1);
                const distToMouse = Math.abs(normalizedIndex - mousePos.x);
                
                // Ripple effect: intensity falls off with distance
                const rippleIntensity = isHoveringViewer && interactiveHover 
                  ? Math.pow(Math.max(0, 1 - distToMouse * 5), 2) 
                  : 0;
                
                // Secondary ripple (subtle wave for neighbors)
                const secondaryRipple = isHoveringViewer && interactiveHover
                  ? Math.max(0, 1 - distToMouse * 10) * 0.3
                  : 0;

                const proximityScale = 1 + rippleIntensity * 0.12 + secondaryRipple * 0.05;
                const proximityGlow = Math.max(0, rippleIntensity + secondaryRipple * 0.5);
                const proximityY = -(rippleIntensity * 25 + secondaryRipple * 10);

                return (
                  <div key={i} className="absolute left-1/2 bottom-1/2 -translate-x-1/2 pointer-events-none group/bar">
                    {/* Shadow/Reflection Layer - Grounded luxury */}
                    <motion.div
                      className="absolute left-1/2 bottom-0 -translate-x-1/2 w-full blur-[24px] rounded-full opacity-0 pointer-events-none"
                      style={{ 
                        height: 24, 
                        width: responsiveBarWidth * 1.2,
                        backgroundColor: darkMode ? `rgba(${r}, ${g}, ${b}, 0.2)` : `rgba(${r}, ${g}, ${b}, 0.12)`,
                      }}
                      animate={{
                        opacity: isHoveringViewer ? [0.1, 0.3, 0.1] : 0,
                        scaleX: [1, 1.4, 1],
                        x: offsetX * 0.5
                      }}
                      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    />

                    {/* Monospace Index Label */}
                    <motion.div 
                      className={`absolute left-1/2 bottom-[-24px] -translate-x-1/2 text-[10px] font-mono uppercase tracking-widest opacity-0 group-hover/bar:opacity-100 transition-opacity duration-300 ${darkMode ? 'text-indigo-300/40' : 'text-indigo-400/40'}`}
                      style={{ x: offsetX }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </motion.div>

                    <motion.div
                      className="absolute left-1/2 bottom-0 pointer-events-auto origin-bottom border border-transparent rounded-[1.5px] transform-3d shadow-2xl"
                      variants={{
                        rest: { 
                          height: h,
                          y: offsetY + proximityY,
                          x: offsetX,
                          opacity: 1,
                          scaleY: proximityScale,
                          scaleX: 1 + rippleIntensity * 0.05,
                          backgroundColor: darkMode 
                            ? `rgba(${r}, ${g}, ${b}, ${0.15 + intensity * 0.3 + proximityGlow * 0.2})`
                            : `rgba(${r}, ${g}, ${b}, ${opacity * 10 + proximityGlow * 0.4})`,
                          boxShadow: showGlow ? `0 0 40px rgba(${r}, ${g}, ${b}, ${intensity * 0.05})` : '0 0 0px rgba(94, 106, 210, 0)',
                          transition: {
                            backgroundColor: { duration: 0.8 },
                            y: { type: 'spring', stiffness: 200, damping: 25 },
                            scaleY: { type: 'spring', stiffness: 200, damping: 25 }
                          }
                        },
                        individualHover: interactiveHover ? {
                          scaleX: [1.05 * proximityScale, 1.08 * proximityScale, 1.05 * proximityScale],
                          scaleY: [1.08 * proximityScale, 1.15 * proximityScale, 1.08 * proximityScale],
                          translateZ: 50 * proximityScale,
                          x: offsetX,
                          y: offsetY + proximityY - 15,
                          backgroundColor: [
                            `rgba(${r}, ${g}, ${b}, ${Math.min(0.85, opacity * 5)})`,
                            `rgba(${r}, ${g}, ${b}, ${Math.min(1.0, opacity * (7 + proximityGlow * 2))})`,
                            `rgba(${r}, ${g}, ${b}, ${Math.min(0.85, opacity * 5)})`
                          ],
                          borderColor: darkMode ? `rgba(255, 255, 255, 0.9)` : `rgba(255, 255, 255, ${0.8 * brightness})`,
                          borderLeftColor: darkMode ? `rgba(255, 255, 255, 0.9)` : `rgba(255, 255, 255, ${0.8 * brightness})`,
                          borderTopColor: darkMode ? `rgba(255, 255, 255, 0.9)` : `rgba(255, 255, 255, ${0.8 * brightness})`,
                          boxShadow: showGlow ? [
                            `0 0 ${40 * proximityScale}px rgba(${r}, ${g}, ${b}, ${0.5 * brightness})`,
                            `0 0 ${100 * proximityScale}px rgba(${r}, ${g}, ${b}, ${0.8 * brightness})`,
                            `0 0 ${40 * proximityScale}px rgba(${r}, ${g}, ${b}, ${0.5 * brightness})`
                          ] : '0 0 0px rgba(124, 137, 255, 0)',
                          transition: { 
                            type: 'spring', 
                            stiffness: 800, 
                            damping: 20,
                            scaleX: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                            scaleY: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                            backgroundColor: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
                            boxShadow: { duration: 2, repeat: Infinity, ease: "linear" }
                          }
                        } : {},
                      }}
                      initial={{ opacity: 0, scaleY: 0, y: offsetY }}
                      animate="rest"
                      whileHover={interactiveHover ? "individualHover" : undefined}
                      exit={{ opacity: 0, scaleY: 0 }}
                      transition={{
                        height: { type: 'spring', stiffness: 120, damping: 25 },
                        x: { type: 'spring', stiffness: 120, damping: 25 },
                        y: { type: 'spring', stiffness: 120, damping: 25 },
                        opacity: { duration: 0.8 },
                        scaleY: { type: 'spring', stiffness: 120, damping: 25 }
                      }}
                      style={{
                        width: responsiveBarWidth,
                        transform: `rotateX(${pitch}deg) rotateZ(${yaw}deg)`,
                        zIndex: 10 + i,
                        borderColor: 'rgba(94, 106, 210, 0.2)',
                        borderLeftColor: 'rgba(255, 255, 255, 0.6)',
                        borderTopColor: 'rgba(255, 255, 255, 0.6)',
                        willChange: 'transform, height, opacity',
                      }}
                    >
                      {/* Inner Glass Prism Layer - Enhanced Refraction */}
                      <div className="absolute inset-[1px] rounded-[1px] bg-gradient-to-br from-white/[0.12] via-white/[0.02] to-transparent backdrop-blur-[6px] pointer-events-none" />
                      
                      {/* Anisotropic Spectral Highlight */}
                      <motion.div
                        className="absolute inset-y-0 left-1/4 w-[3px] bg-gradient-to-b from-transparent via-white/50 to-transparent pointer-events-none blur-[2px] mix-blend-overlay"
                        animate={{
                          x: (mousePos.x - 0.5) * responsiveBarWidth * 0.9,
                          opacity: [0.3, 0.7, 0.3]
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      />

                      {/* Chromatic Aberration Layers (Visible during Hover) */}
                      <motion.div
                        className="absolute inset-0 bg-red-500/10 mix-blend-screen blur-[1px] pointer-events-none opacity-0"
                        variants={{
                          individualHover: {
                            opacity: 0.3,
                            x: -2,
                            scale: 1.02,
                            transition: { duration: 0.2 }
                          }
                        }}
                      />
                      <motion.div
                        className="absolute inset-0 bg-blue-500/10 mix-blend-screen blur-[1px] pointer-events-none opacity-0"
                        variants={{
                          individualHover: {
                            opacity: 0.3,
                            x: 2,
                            scale: 1.02,
                            transition: { duration: 0.2 }
                          }
                        }}
                      />

                  {/* Light Sweep Effect - More subtle and frequent */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent pointer-events-none"
                    variants={{
                      individualHover: {
                        top: ['100%', '-100%'],
                        transition: {
                          duration: 1.2,
                          repeat: Infinity,
                          ease: "linear"
                        }
                      },
                      rest: { top: '100%', transition: { duration: 0 } }
                    }}
                  />

                  {/* Hover Accent Glow Aura */}
                  <motion.div
                    className="absolute inset-x-[-20px] inset-y-[-20px] blur-[40px] rounded-full opacity-0 pointer-events-none"
                    style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, 0.4)` }}
                    variants={{
                      individualHover: { 
                        opacity: 1,
                        scale: 2,
                        transition: { duration: 0.4 }
                      }
                    }}
                  />
                  
                      {/* Prismatic Top Edge Emissive Glow */}
                      <motion.div
                        className="absolute top-0 left-0 right-0 h-[2px] pointer-events-none z-20"
                        style={{ backgroundSize: '200% 100%' }}
                        variants={{
                          rest: { 
                            opacity: 0.4,
                            background: 'linear-gradient(90deg, rgba(124, 137, 255, 0.4), rgba(160, 140, 255, 0.4), rgba(124, 137, 255, 0.4))',
                            boxShadow: `0 -1px 12px rgba(124, 137, 255, ${0.3 * brightness}), 0 0 0px rgba(255, 255, 255, 0)`,
                          },
                          individualHover: { 
                            opacity: 1,
                            background: 'linear-gradient(90deg, rgba(255, 255, 255, 1), rgba(165, 180, 252, 1), rgba(255, 255, 255, 1))',
                            boxShadow: `0 -3px 30px rgba(124, 137, 255, ${0.8 * brightness}), 0 0 10px rgba(255, 255, 255, 0.8)`,
                            height: 3,
                            transition: { duration: 0.2 }
                          }
                        }}
                        initial="rest"
                        animate={{
                            backgroundPosition: ['0% 0%', '200% 0%'],
                            transition: { duration: 3, repeat: Infinity, ease: "linear" }
                        }}
                      />
                  
                  {/* Side structural highlight */}
                  <div className="absolute inset-y-0 left-0 w-[1px] bg-white/[0.15] blur-[0.5px]" />
                  
                  {showGlow && (
                    <>
                      {/* Individual Hover Refinement Layer */}
                      <motion.div
                        className="absolute inset-0 opacity-0 pointer-events-none"
                        style={{
                          background: `linear-gradient(to top right, rgba(${r}, ${g}, ${b}, 0.4), rgba(${r}, ${g}, ${b}, 0.2))`
                        }}
                        variants={{
                          individualHover: { 
                            opacity: 1,
                            transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
                          }
                        }}
                      />

                      {/* Radiating Ripple/Pulse Effect (Layer 1) */}
                      <motion.div
                        className="absolute inset-[1px] border-[1px] border-white/40 rounded-[1.5px] pointer-events-none"
                        style={{ borderColor: `rgba(${r}, ${g}, ${b}, 0.4)` }}
                        variants={{
                          individualHover: {
                            scale: [1, 1.4],
                            opacity: [0, 0.4, 0],
                            transition: {
                              duration: 1.2,
                              repeat: Infinity,
                              ease: "easeOut"
                            }
                          },
                          rest: { scale: 1, opacity: 0 }
                        }}
                      />

                      {/* Radiating Ripple/Pulse Effect (Layer 2) */}
                      <motion.div
                        className="absolute inset-[1px] border-[1px] border-white/50 rounded-[1.5px] pointer-events-none"
                        variants={{
                          individualHover: {
                            scale: [1, 1.25],
                            opacity: [0, 0.3, 0],
                            transition: {
                              duration: 1.2,
                              repeat: Infinity,
                              ease: "easeOut",
                              delay: 0.3
                            }
                          },
                          rest: { scale: 1, opacity: 0 }
                        }}
                      />

                      {/* Radiating Ripple/Pulse Effect (Layer 3 - Extended) */}
                      <motion.div
                        className="absolute inset-x-[-1px] inset-y-[-1px] border-[1.5px] border-white/20 rounded-[1px] pointer-events-none"
                        style={{ borderColor: `rgba(${r}, ${g}, ${b}, 0.2)` }}
                        variants={{
                          individualHover: {
                            scale: [1, 2.2],
                            opacity: [0, 0.2, 0],
                            transition: {
                              duration: 1.8,
                              repeat: Infinity,
                              ease: "easeOut",
                              delay: 0.8
                            }
                          },
                          rest: { scale: 1, opacity: 0 }
                        }}
                      />

                      {/* Center Glow Pulse */}
                      <motion.div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full blur-[15px] pointer-events-none"
                        style={{ backgroundColor: `rgba(${r}, ${g}, ${b}, 0.3)` }}
                        variants={{
                          individualHover: {
                            scale: [1, 4],
                            opacity: [0, 0.7, 0],
                            transition: {
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeOut"
                            }
                          },
                          rest: { scale: 1, opacity: 0 }
                        }}
                      />
                    </>
                  )}


                  
                  {/* Trail Particles Layer */}
                  {showGlow && (rippleIntensity > 0.05) && <TrailParticles density={trailDensity} speed={trailSpeed} opacity={opacity} />}
                  
                  {/* Core Heartbeat Light */}
                  <motion.div
                    className="absolute inset-0 pointer-events-none overflow-hidden"
                    style={{
                      background: `radial-gradient(circle at 50% 50%, rgba(${r}, ${g}, ${b}, ${opacity * 4.5}), rgba(${r}, ${g}, ${b}, 0) 70%)`,
                      filter: 'blur(8px)',
                    }}
                    variants={{
                      rest: {
                        opacity: [0.1, 0.5, 0.2, 0.7, 0.1],
                        scale: [0.85, 1, 0.9, 1.1, 0.85],
                        transition: {
                          opacity: { duration: 7 + (i % 5), repeat: Infinity, ease: "linear" },
                          scale: { duration: 7 + (i % 5), repeat: Infinity, ease: "linear" }
                        }
                      },
                      individualHover: {
                        opacity: [0.4, 1, 0.5, 1, 0.4],
                        scale: [1, 1.2, 1.1, 1.3, 1],
                        transition: {
                          opacity: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
                          scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
                        }
                      }
                    }}
                    initial="rest"
                  />

                  {/* Inner Glow (Breathing) */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12]"
                    animate={{
                      opacity: [0.2, 0.6, 0.35, 0.8, 0.2],
                    }}
                    transition={{
                      duration: 6 + (i % 3),
                      repeat: Infinity,
                      ease: [0.4, 0, 0.2, 1],
                      delay: i * 0.15,
                      times: [0, 0.3, 0.5, 0.8, 1]
                    }}
                  />

                  {/* Vertical Light Sweep Pulse */}
                  <motion.div
                    className="absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-white/[0.12] to-transparent pointer-events-none"
                    animate={{
                      top: ['100%', '-40%'],
                      opacity: [0, 1, 0]
                    }}
                    transition={{
                      duration: 3 + (i % 2),
                      repeat: Infinity,
                      delay: i * 0.3,
                      ease: "easeInOut"
                    }}
                  />
                </motion.div>
              </div>
            );
          })}
        </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Physics controls moved to sidebar */}
    </div>
  );
}

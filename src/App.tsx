/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bird, Fish, Trees, ArrowRight, CheckCircle2, Globe2, Heart, Shield, Sparkles } from 'lucide-react';

// --- Components ---

const WildlifeCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];

    class Particle {
      x: number;
      y: number;
      speedX: number;
      speedY: number;
      type: 'air' | 'sea' | 'land';
      color: string;
      size: number;
      points: { x: number; y: number }[] = [];

      constructor(width: number, height: number) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.type = (['air', 'sea', 'land'] as const)[Math.floor(Math.random() * 3)];
        
        switch (this.type) {
          case 'air':
            this.color = '#00ACC1'; // Teal Ocean
            this.speedX = Math.random() * 1.5 + 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.size = 2;
            break;
          case 'sea':
            this.color = '#4CAF50'; // Leaf Green
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = Math.random() * 1 + 0.5;
            this.size = 3;
            break;
          case 'land':
            this.color = '#FBC02D'; // Sun Amber
            this.speedX = (Math.random() - 0.5) * 1;
            this.speedY = (Math.random() - 0.5) * 1;
            this.size = 4;
            break;
          default:
            this.color = '#fff';
            this.speedX = 1;
            this.speedY = 1;
            this.size = 2;
        }
      }

      update(width: number, height: number) {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > width) this.x = 0;
        if (this.x < 0) this.x = width;
        if (this.y > height) this.y = 0;
        if (this.y < 0) this.y = height;

        this.points.push({ x: this.x, y: this.y });
        if (this.points.length > 50) this.points.shift();
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.2;
        
        if (this.points.length > 1) {
          ctx.moveTo(this.points[0].x, this.points[0].y);
          for (let i = 1; i < this.points.length; i++) {
            ctx.lineTo(this.points[i].x, this.points[i].y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = 0.6;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const init = () => {
      const resize = () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        particles = Array.from({ length: 20 }, () => new Particle(canvas.width, canvas.height));
      };

      window.addEventListener('resize', resize);
      resize();

      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) * 0.42;
        
        // Globe styling from Clean Minimalism theme
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        const gradient = ctx.createRadialGradient(centerX - radius/3, centerY - radius/3, 0, centerX, centerY, radius);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(1, '#f0fdf4');
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = '#00ACC1'; // Teal border
        ctx.lineWidth = 2;
        ctx.stroke();

        particles.forEach(p => {
          p.update(canvas.width, canvas.height);
          p.draw(ctx);
        });

        animationFrameId = requestAnimationFrame(animate);
      };

      animate();
    };

    init();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full aspect-square max-w-[450px] mx-auto flex items-center justify-center overflow-hidden rounded-full">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase font-bold text-teal-ocean opacity-60 tracking-wider">
        Real-time Tracking Active
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-12 h-12 rounded-full border-2 border-sun-amber animate-ping opacity-20" />
      </div>
      <div className="absolute bottom-4 right-4 w-[120px] h-[120px] bg-white rounded-[24px] border border-stone-beige p-4 flex flex-col justify-center shadow-lg shadow-black/5">
        <span className="text-2xl font-extrabold text-leaf-green">847</span>
        <span className="text-[9px] uppercase text-stone-beige-700 font-bold leading-none">Species Monitored</span>
      </div>
    </div>
  );
};

const Header = () => (
  <header className="fixed top-0 left-0 right-0 z-50 h-20 px-12 flex justify-between items-center backdrop-blur-md bg-mint-white/80 border-b border-black/5">
    <div className="flex items-center gap-2 group cursor-pointer font-sans font-extrabold text-2xl tracking-tighter text-[#1a1a1a]">
      <div className="w-6 h-6 bg-leaf-green rounded-md rotate-[15deg] transition-transform group-hover:rotate-0 flex items-center justify-center">
        <div className="w-2 h-2 bg-white rounded-full" />
      </div>
      NestLink
    </div>
    <button 
      onClick={() => document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })}
      className="bg-leaf-green text-white px-6 py-2.5 rounded-full font-sans font-semibold text-sm cursor-pointer transition-transform hover:scale-105 active:scale-95"
    >
      Join Waitlist
    </button>
  </header>
);

const StorySection = () => (
  <section className="py-24 px-12 max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
    <div>
      <div className="bg-stone-beige/20 border-l-4 border-stone-beige p-6 rounded-r-2xl mb-8">
        <h2 className="text-sm font-sans font-bold uppercase tracking-[2px] text-teal-ocean mb-2">
          A World Without Borders
        </h2>
        <p className="font-serif italic text-[#5d5d5d] text-lg leading-relaxed">
          Born from Ian's vision in a Hunan valley, NestLink expands the 'Nest' concept. 
          Protecting all wildlife while building safe futures for local girls.
        </p>
        <span className="block mt-4 text-[11px] font-sans font-bold uppercase opacity-70 tracking-wider">
          Ian H. — Founder, Age 14
        </span>
      </div>
      <div className="space-y-6 text-lg text-stone-beige-700 leading-relaxed font-serif">
        <p>
          NestLink began in a silent valley in Hunan, where 14-year-old Ian watched 
          the seasonal return of birds. Today, we've expanded protecting epic journeys across <span className="text-teal-ocean font-bold italic">Sea</span>, 
          <span className="text-leaf-green font-bold italic">Land</span>, and 
          <span className="text-sun-amber font-bold italic">Air</span>.
        </p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-4">
        <div className="aspect-[4/5] bg-leaf-green/10 rounded-3xl p-6 flex flex-col justify-end border border-stone-beige group hover:bg-leaf-green/20 transition-colors">
          <Trees className="text-leaf-green mb-4" size={32} />
          <h3 className="font-sans font-bold text-xl">Land</h3>
        </div>
        <div className="aspect-square bg-sun-amber/10 rounded-3xl p-6 flex flex-col justify-end border border-stone-beige group hover:bg-sun-amber/20 transition-colors">
          <Shield className="text-sun-amber mb-4" size={32} />
          <h3 className="font-sans font-bold text-xl">Safety</h3>
        </div>
      </div>
      <div className="space-y-4 pt-12">
        <div className="aspect-square bg-teal-ocean/10 rounded-3xl p-6 flex flex-col justify-end border border-stone-beige group hover:bg-teal-ocean/20 transition-colors">
          <Fish className="text-teal-ocean mb-4" size={32} />
          <h3 className="font-sans font-bold text-xl">Sea</h3>
        </div>
        <div className="aspect-[4/5] bg-leaf-green/10 rounded-3xl p-6 flex flex-col justify-end border border-stone-beige group hover:bg-leaf-green/20 transition-colors">
          <Bird className="text-leaf-green mb-4" size={32} />
          <h3 className="font-sans font-bold text-xl">Air</h3>
        </div>
      </div>
    </div>
  </section>
);

const WaitlistForm = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      // In a real app, you'd send this to your backend
    }
  };

  return (
    <section id="waitlist" className="py-24 px-6 md:px-12 bg-white/50 backdrop-blur-xl border-y border-leaf-green/5">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sun-amber/20 text-sun-amber-900 text-xs font-sans font-black uppercase mb-6 tracking-tighter">
          Exclusive Founder Group
        </div>
        <h2 className="text-4xl md:text-5xl font-sans font-extrabold text-stone-beige-900 mb-6">
          Join the First 100
        </h2>
        <p className="text-xl text-stone-beige-700/80 mb-12 font-serif max-w-2xl mx-auto">
          Secure your spot for the <span className="text-leaf-green font-bold italic">Digital Founder Certificate</span> featuring a unique personal ID and the founder Ian's digital signature.
        </p>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-2 max-w-[450px] mx-auto bg-white p-2 rounded-[50px] shadow-sm border border-stone-beige">
            <input 
              type="email" 
              required
              placeholder="Enter your email to join the waitlist" 
              className="flex-1 px-6 py-3 rounded-[50px] outline-none font-sans text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button 
              type="submit"
              className="bg-sun-amber text-black px-7 py-3.5 rounded-[40px] font-sans font-bold text-sm transition-transform hover:scale-105 active:scale-95"
            >
              Join the First 100
            </button>
          </form>
        ) : (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-leaf-green text-white p-6 rounded-2xl inline-flex flex-col items-center gap-2 shadow-xl shadow-leaf-green/20"
          >
            <CheckCircle2 size={32} className="text-sun-amber" />
            <div className="text-sm font-semibold">Secure your founder spot.</div>
          </motion.div>
        )}
        
        <div className="mt-4 flex items-center justify-center gap-2 text-[#666] font-sans text-xs">
          <Shield size={14} className="text-teal-ocean" />
          <span>Founder ID + Unique Certificate for first 100 members.</span>
        </div>
      </div>
      
      <AnimatePresence>
        {isSubmitted && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-white px-8 py-4 rounded-full shadow-2xl border border-leaf-green/20 flex items-center gap-4 whitespace-nowrap"
          >
            <div className="w-10 h-10 rounded-full bg-leaf-green flex items-center justify-center text-white">
              <Sparkles size={20} />
            </div>
            <div>
              <p className="font-sans font-bold text-stone-beige-900 leading-tight">Registration Confirmed!</p>
              <p className="font-serif text-sm text-stone-beige-500 italic">Check your inbox for the founder's letter.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-mint-white selection:bg-leaf-green/10">
      <Header />
      
      <main className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="relative pt-32 pb-16 px-12 md:pt-48 md:pb-24 grid md:grid-cols-[520px_1fr] gap-10 items-center">
          <div className="relative z-10">
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-6xl md:text-[64px] font-sans font-extrabold text-[#1a1a1a] leading-[0.95] tracking-[-2px] mb-6"
            >
              Wear the <span className="text-leaf-green">Pulse</span> of the Wild. Shield a Future.
            </motion.h1>
            
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xl text-[#4a4a4a] font-serif max-w-[460px] leading-[1.5] mb-8"
            >
              Track epic migrations across Sea, Land, and Air. Every purchase funds safe education for girls in rural valleys.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-stone-beige/20 border-l-4 border-stone-beige p-6 rounded-r-2xl mb-8 max-w-[460px]"
            >
              <h2 className="text-sm font-sans font-bold uppercase tracking-[2px] text-teal-ocean mb-2">A World Without Borders</h2>
              <p className="font-serif italic text-[#5d5d5d] text-base">Born from Ian's vision in a Hunan valley, NestLink expands the 'Nest' concept. Protecting all wildlife while building safe futures for local girls.</p>
              <span className="block mt-4 text-[11px] font-sans font-bold uppercase opacity-70 tracking-wider">Ian H. — Founder, Age 14</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="flex justify-center"
          >
            <WildlifeCanvas />
          </motion.div>
        </section>

        <StorySection />
        
        <WaitlistForm />
      </main>

      <footer className="h-20 px-12 border-t border-black/5 flex items-center justify-center font-sans text-[11px] text-[#888] uppercase tracking-[1px]">
        NestLink Project © 2026 • Grounded in Nature, Growing in Hope.
      </footer>
    </div>
  );
}

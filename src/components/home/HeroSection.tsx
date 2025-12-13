import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Activity, Zap, Shield, Monitor } from 'lucide-react';

export const HeroSection = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 grid-overlay opacity-30" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Medical Imaging Simulator</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-slide-up">
            <span className="text-foreground">X-Ray Device</span>
            <br />
            <span className="text-primary">Simulation</span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Experience a realistic digital X-ray imaging system simulation. Learn radiographic 
            workflow, exposure techniques, and image processing in an interactive environment.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/simulation">
              <Button size="lg" className="touch-button bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg">
                <Zap className="w-5 h-5 mr-2" />
                Start Simulation
              </Button>
            </Link>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="medical-panel p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-primary/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Realistic Exposure</h3>
              <p className="text-sm text-muted-foreground">
                Adjust kVp, mA, and exposure time with real-time feedback
              </p>
            </div>
            <div className="medical-panel p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-accent/20 flex items-center justify-center">
                <Monitor className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">Image Processing</h3>
              <p className="text-sm text-muted-foreground">
                Window/level, enhancement tools, and diagnostic quality assessment
              </p>
            </div>
            <div className="medical-panel p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-status-ready/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-status-ready" />
              </div>
              <h3 className="font-semibold mb-2">Safety Training</h3>
              <p className="text-sm text-muted-foreground">
                Learn proper protocols, dose management, and quality control
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import { Layout } from '@/components/layout/Layout';
import { HeroSection } from '@/components/home/HeroSection';
import { FeaturesSection } from '@/components/home/FeaturesSection';
import { WorkflowSection } from '@/components/home/WorkflowSection';

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <FeaturesSection />
      <WorkflowSection />
      
      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>X-Ray Simulation Training System</p>
          <p className="mt-1">For educational purposes only - Not for clinical use</p>
        </div>
      </footer>
    </Layout>
  );
};

export default Index;

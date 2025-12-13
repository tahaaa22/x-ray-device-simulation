import { 
  Gauge, 
  ScanLine, 
  Sliders, 
  UserCheck, 
  FileText, 
  Send,
  Thermometer,
  Activity
} from 'lucide-react';

const features = [
  {
    icon: Gauge,
    title: 'Exposure Controls',
    description: 'Full control over kVp, mA, and exposure time with automatic exposure control (AEC) mode.',
  },
  {
    icon: ScanLine,
    title: 'Collimator Simulation',
    description: 'Adjustable collimator with width, height, and rotation controls for beam limitation.',
  },
  {
    icon: Sliders,
    title: 'Image Processing',
    description: 'Window/level adjustment, edge enhancement, bone suppression, and inversion tools.',
  },
  {
    icon: UserCheck,
    title: 'Patient Worklist',
    description: 'DICOM MWL-style patient selection with exam protocol management.',
  },
  {
    icon: FileText,
    title: 'Protocol Library',
    description: 'Pre-configured protocols for chest, abdomen, extremities, and spine examinations.',
  },
  {
    icon: Send,
    title: 'PACS Integration',
    description: 'Simulated DICOM export and MPPS workflow completion.',
  },
  {
    icon: Thermometer,
    title: 'Safety Monitoring',
    description: 'Tube temperature tracking, interlock status, and exposure safety indicators.',
  },
  {
    icon: Activity,
    title: 'Dose Tracking',
    description: 'Real-time dose index calculation with exposure optimization feedback.',
  },
];

export const FeaturesSection = () => {
  return (
    <section className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Complete <span className="text-primary">Imaging Workflow</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Experience every aspect of digital radiography from patient selection to image export
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="medical-panel p-6 hover:border-primary/50 transition-all group animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

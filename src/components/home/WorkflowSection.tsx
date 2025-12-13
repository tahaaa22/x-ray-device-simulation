import { CheckCircle } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Select Patient',
    description: 'Choose from the simulated worklist with patient demographics and exam requests.',
  },
  {
    number: '02',
    title: 'Configure Protocol',
    description: 'Select examination protocol with auto-loaded default exposure parameters.',
  },
  {
    number: '03',
    title: 'Adjust Settings',
    description: 'Fine-tune kVp, mA, exposure time, and collimator based on patient requirements.',
  },
  {
    number: '04',
    title: 'Perform Exposure',
    description: 'Execute the exposure with safety checks, countdown, and real-time feedback.',
  },
  {
    number: '05',
    title: 'Process Image',
    description: 'Apply window/level, enhancements, and verify diagnostic quality.',
  },
  {
    number: '06',
    title: 'Export & Archive',
    description: 'Accept the image and send to PACS with DICOM metadata.',
  },
];

export const WorkflowSection = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Radiographic <span className="text-accent">Workflow</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Follow the complete imaging workflow from patient selection to final export
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="flex items-start gap-6 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-secondary border border-border flex items-center justify-center">
                  <span className="font-mono text-xl text-primary font-bold">{step.number}</span>
                </div>
                <div className="flex-1 medical-panel p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-status-ready" />
                    <h3 className="font-semibold">{step.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

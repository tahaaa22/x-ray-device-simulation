import { cn } from '@/lib/utils';
import { useXRay } from '@/contexts/XRayContext';
import { WorkflowStep } from '@/types/xray';
import { User, FileText, Zap, Settings, CheckCircle, Send } from 'lucide-react';

const steps: { id: WorkflowStep; label: string; icon: React.ElementType }[] = [
  { id: 'patient', label: 'Patient', icon: User },
  { id: 'protocol', label: 'Protocol', icon: FileText },
  { id: 'exposure', label: 'Exposure', icon: Zap },
  { id: 'processing', label: 'Processing', icon: Settings },
  { id: 'review', label: 'Review', icon: CheckCircle },
  { id: 'export', label: 'Export', icon: Send },
];

const stepOrder: WorkflowStep[] = ['patient', 'protocol', 'exposure', 'processing', 'review', 'export'];

export const WorkflowSteps = () => {
  const { currentStep, setCurrentStep, selectedPatient, selectedProtocol, currentImage } = useXRay();

  const currentIndex = stepOrder.indexOf(currentStep);

  const canNavigateTo = (step: WorkflowStep) => {
    const targetIndex = stepOrder.indexOf(step);
    if (targetIndex === 0) return true;
    if (targetIndex === 1) return !!selectedPatient;
    if (targetIndex === 2) return !!selectedPatient && !!selectedProtocol;
    if (targetIndex >= 3) return !!currentImage;
    return targetIndex <= currentIndex;
  };

  return (
    <div className="bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center gap-0 py-3 overflow-x-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = stepOrder.indexOf(step.id) < currentIndex;
            const isClickable = canNavigateTo(step.id);

            return (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => isClickable && setCurrentStep(step.id)}
                  disabled={!isClickable}
                  className={cn(
                    'workflow-step',
                    isActive && 'active',
                    isCompleted && 'completed',
                    !isClickable && 'opacity-40 cursor-not-allowed'
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all',
                      isActive && 'border-primary bg-primary/20',
                      isCompleted && 'border-status-ready bg-status-ready/20',
                      !isActive && !isCompleted && 'border-border bg-secondary'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="hidden sm:inline text-xs">{step.label}</span>
                </button>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'w-8 h-0.5 mx-1',
                      isCompleted ? 'bg-status-ready' : 'bg-border'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

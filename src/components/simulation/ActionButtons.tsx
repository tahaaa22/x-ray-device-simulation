import { useXRay } from '@/contexts/XRayContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Power, Zap, Settings, Send, RotateCcw, Check, X, AlertTriangle } from 'lucide-react';

export const ActionButtons = () => {
  const {
    currentStep,
    setCurrentStep,
    selectedPatient,
    selectedProtocol,
    performExposure,
    isExposing,
    currentImage,
    acceptImage,
    rejectImage,
    exportImage,
    resetWorkflow,
    deviceStatus,
    deviceState,
    validationErrors,
    rejectionReason,
  } = useXRay();

  const isAutoRejected = !!rejectionReason;
  const hasBlockingErrors = validationErrors.some(e => e.isBlocking);
  const canExpose = deviceState === 'READY' && !hasBlockingErrors;

  return (
    <div className="bg-card border-t border-border p-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {/* Prepare System */}
          <Button
            variant="outline"
            size="lg"
            className={cn(
              'touch-button',
              currentStep === 'patient' && 'border-primary text-primary'
            )}
            onClick={() => setCurrentStep('patient')}
          >
            <Power className="w-5 h-5 mr-2" />
            Prepare System
          </Button>

          {/* Perform Exposure */}
          <Button
            variant="default"
            size="lg"
            className={cn(
              'touch-button bg-primary hover:bg-primary/90',
              isExposing && 'animate-glow-pulse'
            )}
            disabled={!canExpose || isExposing}
            onClick={async () => {
              await performExposure();
              setCurrentStep('processing');
            }}
            title={
              !selectedPatient ? 'Select a patient first' :
              !selectedProtocol ? 'Select a protocol first' :
              hasBlockingErrors ? 'Fix validation errors first' :
              deviceState !== 'READY' ? `Device state: ${deviceState}` :
              !deviceStatus.exposureAllowed ? 'Exposure not allowed' :
              'Perform X-ray exposure'
            }
          >
            <Zap className={cn('w-5 h-5 mr-2', isExposing && 'animate-pulse')} />
            {isExposing ? 'Exposing...' : hasBlockingErrors ? 'Parameters Invalid' : 'Perform Exposure'}
          </Button>

          {/* Process Image */}
          <Button
            variant="outline"
            size="lg"
            className="touch-button"
            disabled={!currentImage}
            onClick={() => setCurrentStep('processing')}
          >
            <Settings className="w-5 h-5 mr-2" />
            Process Image
          </Button>

          {/* Accept/Reject */}
          {currentImage && (currentStep === 'processing' || currentStep === 'review') && (
            <>
              {isAutoRejected && (
                <div className="flex items-center gap-2 px-3 py-2 bg-status-danger/20 border border-status-danger/50 rounded-lg text-status-danger">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="text-sm font-medium">
                    {rejectionReason === 'underexposed' && 'Underexposed'}
                    {rejectionReason === 'overexposed' && 'Overexposed'}
                    {rejectionReason === 'high_noise' && 'High Noise'}
                  </span>
                </div>
              )}
              <Button
                variant="outline"
                size="lg"
                className="touch-button border-status-ready text-status-ready hover:bg-status-ready/10"
                onClick={() => {
                  acceptImage();
                }}
                disabled={isAutoRejected}
                title={isAutoRejected ? 'Image quality does not meet standards' : 'Accept image'}
              >
                <Check className="w-5 h-5 mr-2" />
                Accept
              </Button>
              <Button
                variant="outline"
                size="lg"
                className={cn(
                  "touch-button border-status-danger text-status-danger hover:bg-status-danger/10",
                  isAutoRejected && "animate-pulse"
                )}
                onClick={rejectImage}
              >
                <X className="w-5 h-5 mr-2" />
                Retake
              </Button>
            </>
          )}

          {/* Send to PACS */}
          <Button
            variant="outline"
            size="lg"
            className="touch-button"
            disabled={!currentImage?.accepted && currentStep !== 'export'}
            onClick={() => {
              exportImage();
            }}
          >
            <Send className="w-5 h-5 mr-2" />
            Send to PACS
          </Button>

          {/* Reset */}
          <Button
            variant="ghost"
            size="lg"
            className="touch-button text-muted-foreground"
            onClick={resetWorkflow}
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            New Exam
          </Button>
        </div>
      </div>
    </div>
  );
};

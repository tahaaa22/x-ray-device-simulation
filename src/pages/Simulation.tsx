import { Layout } from '@/components/layout/Layout';
import { WorkflowSteps } from '@/components/simulation/WorkflowSteps';
import { ControlPanel } from '@/components/simulation/ControlPanel';
import { DetectorPreview } from '@/components/simulation/DetectorPreview';
import { PatientPanel } from '@/components/simulation/PatientPanel';
import { StatusLog } from '@/components/simulation/StatusLog';
import { ActionButtons } from '@/components/simulation/ActionButtons';
import { useXRay } from '@/contexts/XRayContext';

const Simulation = () => {
  const { currentStep } = useXRay();

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        <WorkflowSteps />
        
        <div className="flex-1 min-h-0 p-4">
          <div className="h-full grid grid-cols-12 gap-4">
            {/* Left Panel - Controls */}
            <div className="col-span-12 lg:col-span-3 overflow-y-auto space-y-4">
              {(currentStep === 'patient' || currentStep === 'protocol') && <PatientPanel />}
              <ControlPanel />
            </div>

            {/* Center - Detector Preview */}
            <div className="col-span-12 lg:col-span-6 min-h-[400px]">
              <DetectorPreview />
            </div>

            {/* Right Panel - Status Log */}
            <div className="col-span-12 lg:col-span-3 min-h-[300px]">
              <StatusLog />
            </div>
          </div>
        </div>

        <ActionButtons />
      </div>
    </Layout>
  );
};

export default Simulation;

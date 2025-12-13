import { useXRay } from '@/contexts/XRayContext';
import { cn } from '@/lib/utils';
import { User, Calendar, Hash } from 'lucide-react';

export const PatientPanel = () => {
  const { patients, selectedPatient, selectPatient, setCurrentStep } = useXRay();

  const handleSelectPatient = (patient: typeof patients[0]) => {
    selectPatient(patient);
    setCurrentStep('protocol');
  };

  return (
    <div className="medical-panel">
      <div className="medical-panel-header">Patient Worklist</div>
      <div className="space-y-2 max-h-[300px] overflow-y-auto status-log">
        {patients.map((patient) => (
          <button
            key={patient.id}
            onClick={() => handleSelectPatient(patient)}
            className={cn(
              'w-full text-left p-3 rounded-lg border transition-all touch-button',
              selectedPatient?.id === patient.id
                ? 'border-primary bg-primary/10'
                : 'border-border bg-secondary hover:border-primary/50'
            )}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{patient.name}</div>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {patient.dob}
                  </span>
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {patient.mrn}
                  </span>
                </div>
              </div>
              <span className={cn(
                'px-2 py-0.5 rounded text-xs font-medium',
                patient.gender === 'M' ? 'bg-blue-500/20 text-blue-400' : 'bg-pink-500/20 text-pink-400'
              )}>
                {patient.gender}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

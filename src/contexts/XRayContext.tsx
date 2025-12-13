import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Patient,
  ExamProtocol,
  ExposureSettings,
  CollimatorSettings,
  TubePosition,
  DeviceStatus,
  StatusLog,
  XRayImage,
  WorkflowStep,
  ImageProcessingSettings,
  DeviceState,
  ValidationError,
  SystemConstraints,
} from '@/types/xray';
import { mockPatients, examProtocols, calculateImageQuality } from '@/data/mockData';
import { toast as legacyToast } from '@/hooks/use-toast';
import { toast as sonnerToast } from '@/components/ui/sonner';

// IEC System Constraints
const CONSTRAINTS: SystemConstraints = {
  kvpMin: 40,
  kvpMax: 150,
  maMin: 10,
  maMax: 800,
  exposureTimeMin: 1,
  exposureTimeMax: 1000,
  sidMin: 100,
  sidMax: 180,
  fieldSizeMax: 43,
  mAsMin: 0.5,
  mAsMax: 100,
  maxDose: 5,
  totalFiltration: 2.5,
};

// Rejection thresholds
const REJECTION_THRESHOLDS = {
  brightness: { min: 20, max: 95 },
  noise: { max: 70 },
};

// Collimator recommendation thresholds (percent of detector area)
const COLLIMATOR_THRESHOLDS = {
  minPercent: 30, // warn if smaller than this (may crop anatomy)
  maxPercent: 95, // warn if wider than this (may increase dose)
};

export type RejectionReason = 'underexposed' | 'overexposed' | 'high_noise' | null;

interface XRayContextType {
  // State
  patients: Patient[];
  protocols: ExamProtocol[];
  selectedPatient: Patient | null;
  selectedProtocol: ExamProtocol | null;
  exposureSettings: ExposureSettings;
  collimatorSettings: CollimatorSettings;
  tubePosition: TubePosition;
  deviceStatus: DeviceStatus;
  statusLogs: StatusLog[];
  currentStep: WorkflowStep;
  deviceState: DeviceState;
  validationErrors: ValidationError[];
  isExposing: boolean;
  currentImage: XRayImage | null;
  images: XRayImage[];
  processingSettings: ImageProcessingSettings;
  rejectionReason: RejectionReason;
  
  // Actions
  selectPatient: (patient: Patient) => void;
  selectProtocol: (protocol: ExamProtocol) => void;
  updateExposureSettings: (settings: Partial<ExposureSettings>) => void;
  updateCollimatorSettings: (settings: Partial<CollimatorSettings>) => void;
  updateTubePosition: (position: Partial<TubePosition>) => void;
  performExposure: () => Promise<void>;
  addStatusLog: (message: string, type: StatusLog['type']) => void;
  setCurrentStep: (step: WorkflowStep) => void;
  acceptImage: () => void;
  rejectImage: () => void;
  updateProcessingSettings: (settings: Partial<ImageProcessingSettings>) => void;
  resetWorkflow: () => void;
  exportImage: () => void;
  validateParameters: () => ValidationError[];
}

const XRayContext = createContext<XRayContextType | undefined>(undefined);

const initialExposureSettings: ExposureSettings = {
  kvp: 120,
  ma: 200,
  exposureTime: 10,
  aecEnabled: false,
  sid: 180,
  fieldWidth: 35,
  fieldHeight: 43,
};

const initialCollimatorSettings: CollimatorSettings = {
  width: 80,
  height: 80,
  rotation: 0,
};

const initialTubePosition: TubePosition = {
  x: 0,
  y: 0,
};

const initialDeviceStatus: DeviceStatus = {
  tubeReady: true,
  detectorConnected: true,
  interlockClosed: true,
  exposureAllowed: true,
  overheatWarning: false,
  tubeTemperature: 35,
};

const initialProcessingSettings: ImageProcessingSettings = {
  windowLevel: 50,
  windowWidth: 100,
  brightness: 50,
  contrast: 50,
  zoom: 100,
  edgeEnhancement: false,
  boneSuppression: false,
  inverted: false,
};

export const XRayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<ExamProtocol | null>(null);
  const [exposureSettings, setExposureSettings] = useState<ExposureSettings>(initialExposureSettings);
  const [collimatorSettings, setCollimatorSettings] = useState<CollimatorSettings>(initialCollimatorSettings);
  const [tubePosition, setTubePosition] = useState<TubePosition>(initialTubePosition);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(initialDeviceStatus);
  const [statusLogs, setStatusLogs] = useState<StatusLog[]>([]);
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('patient');
  const [deviceState, setDeviceState] = useState<DeviceState>('IDLE');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isExposing, setIsExposing] = useState(false);
  const [currentImage, setCurrentImage] = useState<XRayImage | null>(null);
  const [images, setImages] = useState<XRayImage[]>([]);
  const [processingSettings, setProcessingSettings] = useState<ImageProcessingSettings>(initialProcessingSettings);
  const [rejectionReason, setRejectionReason] = useState<RejectionReason>(null);

  // IEC-compliant parameter validation
  const validateParameters = useCallback((): ValidationError[] => {
    const errors: ValidationError[] = [];
    const { kvp, ma, exposureTime, sid, fieldWidth, fieldHeight } = exposureSettings;
    
    // kVp validation
    if (kvp < CONSTRAINTS.kvpMin || kvp > CONSTRAINTS.kvpMax) {
      errors.push({
        parameter: 'kVp',
        message: `kVp out of IEC-compliant range (${CONSTRAINTS.kvpMin}-${CONSTRAINTS.kvpMax} kVp)`,
        isBlocking: true,
      });
    }
    
    // mA validation
    if (ma < CONSTRAINTS.maMin || ma > CONSTRAINTS.maMax) {
      errors.push({
        parameter: 'mA',
        message: `mA out of IEC-compliant range (${CONSTRAINTS.maMin}-${CONSTRAINTS.maMax} mA)`,
        isBlocking: true,
      });
    }
    
    // Exposure time validation
    if (exposureTime < CONSTRAINTS.exposureTimeMin || exposureTime > CONSTRAINTS.exposureTimeMax) {
      errors.push({
        parameter: 'Exposure Time',
        message: `Exposure time exceeds safety limit (${CONSTRAINTS.exposureTimeMin}-${CONSTRAINTS.exposureTimeMax} ms)`,
        isBlocking: true,
      });
    }
    
    // SID validation
    if (sid < CONSTRAINTS.sidMin || sid > CONSTRAINTS.sidMax) {
      errors.push({
        parameter: 'SID',
        message: `SID out of IEC-compliant range (${CONSTRAINTS.sidMin}-${CONSTRAINTS.sidMax} cm)`,
        isBlocking: true,
      });
    }
    
    // Field size validation
    if (fieldWidth > CONSTRAINTS.fieldSizeMax || fieldHeight > CONSTRAINTS.fieldSizeMax) {
      errors.push({
        parameter: 'Field Size',
        message: `Field size exceeds maximum (≤ ${CONSTRAINTS.fieldSizeMax} cm)`,
        isBlocking: true,
      });
    }
    
    // mAs validation
    const mAs = (ma * exposureTime) / 1000;
    if (mAs < CONSTRAINTS.mAsMin || mAs > CONSTRAINTS.mAsMax) {
      errors.push({
        parameter: 'mAs',
        message: `Calculated mAs (${mAs.toFixed(2)}) out of range (${CONSTRAINTS.mAsMin}-${CONSTRAINTS.mAsMax} mAs)`,
        isBlocking: true,
      });
    }
    
    // Estimated dose validation
    if (selectedProtocol) {
      const sidMeters = sid / 100;
      const estimatedDose = (kvp * mAs) / (sidMeters * sidMeters * 1000);
      if (estimatedDose > CONSTRAINTS.maxDose) {
        errors.push({
          parameter: 'Dose',
          message: `Estimated dose (${estimatedDose.toFixed(2)} mGy) exceeds safety limit (${CONSTRAINTS.maxDose} mGy)`,
          isBlocking: true,
        });
      }
    }
    
    return errors;
  }, [exposureSettings, selectedProtocol]);

  // Update validation errors on settings change
  React.useEffect(() => {
    const errors = validateParameters();
    setValidationErrors(errors);
    
    // Update device state based on validation
    if (errors.some(e => e.isBlocking)) {
      if (deviceState === 'READY') {
        setDeviceState('PARAMETER_SETUP');
      }
    } else if (selectedPatient && selectedProtocol && deviceState === 'PARAMETER_SETUP') {
      setDeviceState('READY');
    }
  }, [exposureSettings, selectedPatient, selectedProtocol, validateParameters, deviceState]);

  // Check if image should be auto-rejected
  const checkImageQuality = useCallback((image: XRayImage): RejectionReason => {
    if (image.brightness < REJECTION_THRESHOLDS.brightness.min) {
      return 'underexposed';
    }
    if (image.brightness > REJECTION_THRESHOLDS.brightness.max) {
      return 'overexposed';
    }
    if (image.noise > REJECTION_THRESHOLDS.noise.max) {
      return 'high_noise';
    }
    return null;
  }, []);

  const addStatusLog = useCallback((message: string, type: StatusLog['type']) => {
    const log: StatusLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      message,
      type,
    };
    setStatusLogs(prev => [log, ...prev].slice(0, 50));
  }, []);

  const selectPatient = useCallback((patient: Patient) => {
    setSelectedPatient(patient);
    setDeviceState('PARAMETER_SETUP');
    addStatusLog(`Patient selected: ${patient.name} (${patient.mrn})`, 'info');
  }, [addStatusLog]);

  const selectProtocol = useCallback((protocol: ExamProtocol) => {
    setSelectedProtocol(protocol);
    setExposureSettings({
      kvp: protocol.defaultKvp,
      ma: protocol.defaultMa,
      exposureTime: protocol.defaultExposureTime,
      aecEnabled: false,
      sid: protocol.defaultSid,
      fieldWidth: protocol.defaultFieldWidth,
      fieldHeight: protocol.defaultFieldHeight,
    });
    addStatusLog(`Exam Protocol Loaded: ${protocol.name}`, 'info');
    addStatusLog(`Total Filtration: ${CONSTRAINTS.totalFiltration} mm Al`, 'info');
  }, [addStatusLog]);

  const updateExposureSettings = useCallback((settings: Partial<ExposureSettings>) => {
    setExposureSettings(prev => ({ ...prev, ...settings }));
  }, []);

  const updateCollimatorSettings = useCallback((settings: Partial<CollimatorSettings>) => {
    setCollimatorSettings(prev => ({ ...prev, ...settings }));
  }, []);

  const updateTubePosition = useCallback((position: Partial<TubePosition>) => {
    setTubePosition(prev => ({ ...prev, ...position }));
  }, []);

  const performExposure = useCallback(async () => {
    if (!selectedPatient || !selectedProtocol) return;
    
    // STATE: Check if device is ready
    if (deviceState !== 'READY') {
      addStatusLog('Device not ready for exposure', 'error');
      return;
    }
    
    // Validate all parameters
    const errors = validateParameters();
    if (errors.length > 0) {
      errors.forEach(err => {
        addStatusLog(`Validation Error: ${err.message}`, 'error');
        legacyToast({
          variant: 'destructive',
          title: 'Parameter Validation Failed',
          description: err.message,
        });
      });
      setDeviceState('PARAMETER_SETUP');
      return;
    }
    
    // Check safety interlocks
    if (!deviceStatus.exposureAllowed || !deviceStatus.interlockClosed) {
      addStatusLog('Exposure blocked: Safety interlock open', 'error');
      return;
    }

    // Calculate mAs and estimated dose for pre-exposure check
    const mAs = (exposureSettings.ma * exposureSettings.exposureTime) / 1000;
    const sidMeters = exposureSettings.sid / 100;
    const estimatedDose = Math.min(5, (exposureSettings.kvp * mAs) / (sidMeters * sidMeters * 1000));

    // Pre-exposure quality prediction and operator confirmation
    try {
      const predicted = calculateImageQuality(
        exposureSettings.kvp,
        exposureSettings.ma,
        exposureSettings.exposureTime,
        exposureSettings.sid,
        selectedProtocol,
      );

      const warnings: string[] = [];
      
      // IEC compliance warnings
      if (predicted.estimatedDose > CONSTRAINTS.maxDose * 0.8) {
        warnings.push(`High dose: ${predicted.estimatedDose.toFixed(2)} mGy (± ${(predicted.doseUncertainty * 100).toFixed(0)}%)`);
      }
      
      if (mAs > CONSTRAINTS.mAsMax * 0.8) {
        warnings.push(`High mAs: ${predicted.mAs} mAs`);
      }
      
      if (predicted.isUnderexposed) warnings.push('Predicted underexposure');
      if (predicted.isOverexposed) warnings.push('Predicted overexposure');
      if (predicted.hasHighNoise) warnings.push('Predicted high noise');

      // Collimator warnings
      if (collimatorSettings.width < COLLIMATOR_THRESHOLDS.minPercent) {
        warnings.push(`Collimator width low (${collimatorSettings.width}%) — risk of cropping anatomy`);
      }
      if (collimatorSettings.height < COLLIMATOR_THRESHOLDS.minPercent) {
        warnings.push(`Collimator height low (${collimatorSettings.height}%) — risk of cropping anatomy`);
      }
      if (collimatorSettings.width > COLLIMATOR_THRESHOLDS.maxPercent) {
        warnings.push(`Collimator width wide (${collimatorSettings.width}%) — may increase patient dose`);
      }
      if (collimatorSettings.height > COLLIMATOR_THRESHOLDS.maxPercent) {
        warnings.push(`Collimator height wide (${collimatorSettings.height}%) — may increase patient dose`);
      }

      if (warnings.length > 0) {
        const warningText = warnings.join('; ');

        // Show an interactive toaster asking user to Continue or Stop
        let toastId: string | number | undefined;
        const proceed = await new Promise<boolean>((resolve) => {
          toastId = sonnerToast(
            <div className="p-2">
              <div className="font-semibold">Pre-Exposure Warning</div>
              <div className="text-sm text-muted-foreground mt-1">{warningText}. Continue with exposure?</div>
              <div className="flex gap-2 mt-3">
                <button
                  className="px-3 py-1 rounded bg-destructive text-destructive-foreground"
                  onClick={() => {
                    sonnerToast.dismiss?.(toastId);
                    resolve(false);
                  }}
                >
                  Stop
                </button>
                <button
                  className="px-3 py-1 rounded bg-primary text-primary-foreground"
                  onClick={() => {
                    sonnerToast.dismiss?.(toastId);
                    resolve(true);
                  }}
                >
                  Continue
                </button>
              </div>
            </div>,
            { duration: 100000 },
          );
        });

        if (!proceed) {
          addStatusLog('Exposure canceled by operator after pre-exposure warning', 'warning');
          return;
        }
      }
    } catch (e) {
      addStatusLog('Pre-exposure prediction error', 'warning');
    }

    // STATE: Begin exposure
    setDeviceState('EXPOSURE');
    setIsExposing(true);
    addStatusLog('STATE: EXPOSURE - Initiating exposure sequence...', 'info');
    addStatusLog(`Parameters: ${exposureSettings.kvp} kVp, ${exposureSettings.ma} mA, ${exposureSettings.exposureTime} ms, ${exposureSettings.sid} cm SID`, 'info');
    addStatusLog(`Calculated mAs: ${mAs.toFixed(2)} mAs`, 'info');
    
    await new Promise(resolve => setTimeout(resolve, 500));
    addStatusLog('Safety check passed', 'success');
    
    await new Promise(resolve => setTimeout(resolve, 300));
    addStatusLog('Detector ready', 'info');
    
    await new Promise(resolve => setTimeout(resolve, 800));
    addStatusLog('X-ray beam ON...', 'warning');
    
    // Automatic exposure termination at max time
    await new Promise(resolve => setTimeout(resolve, exposureSettings.exposureTime * 50));
    
    // STATE: Termination
    setDeviceState('TERMINATION');
    addStatusLog('X-ray beam OFF - Automatic termination', 'success');
    
    // Calculate image quality using IEC-compliant dose formula
    const quality = calculateImageQuality(
      exposureSettings.kvp,
      exposureSettings.ma,
      exposureSettings.exposureTime,
      exposureSettings.sid,
      selectedProtocol,
    );
    
    const newImage: XRayImage = {
      id: Date.now().toString(),
      patientId: selectedPatient.id,
      protocol: selectedProtocol.name,
      timestamp: new Date(),
      settings: { ...exposureSettings },
      estimatedDose: quality.estimatedDose,
      doseUncertainty: quality.doseUncertainty,
      mAs: quality.mAs,
      brightness: quality.brightness,
      contrast: quality.contrast,
      noise: quality.noise,
      accepted: false,
    };
    
    setCurrentImage(newImage);
    
    // STATE: Results
    setDeviceState('RESULTS');
    addStatusLog('STATE: RESULTS - Exposure Successful', 'success');
    addStatusLog(`Estimated / Simulated Dose: ${quality.estimatedDose.toFixed(2)} mGy (± ${(quality.doseUncertainty * 100).toFixed(0)}%)`, 'info');
    addStatusLog(`mAs: ${quality.mAs} mAs`, 'info');
    addStatusLog(`Entrance Air Kerma: ${quality.estimatedDose.toFixed(2)} mGy`, 'info');
    
    // Check for auto-rejection
    const rejection = checkImageQuality(newImage);
    setRejectionReason(rejection);
    
    if (rejection) {
      const rejectionMessages = {
        underexposed: { title: 'Image Rejected: Underexposed', description: 'Brightness below 20%. Increase kVp or mAs and retake.' },
        overexposed: { title: 'Image Rejected: Overexposed', description: 'Brightness above 95%. Decrease kVp or mAs and retake.' },
        high_noise: { title: 'Image Rejected: Excessive Noise', description: 'Noise level above 70%. Increase mAs to reduce noise.' },
      };
      
      const msg = rejectionMessages[rejection];
      legacyToast({
        variant: 'destructive',
        title: msg.title,
        description: msg.description,
      });
      addStatusLog(`Image auto-rejected: ${rejection.replace('_', ' ')}`, 'error');
    }
    
    // Update tube temperature
    setDeviceStatus(prev => ({
      ...prev,
      tubeTemperature: Math.min(90, prev.tubeTemperature + 5),
      overheatWarning: prev.tubeTemperature + 5 > 75,
    }));
    
    if (deviceStatus.tubeTemperature + 5 > 75) {
      addStatusLog('Warning: Tube temperature elevated', 'warning');
    }
    
    setIsExposing(false);
    
    // Note: Exposure cannot restart without explicit user action (state machine requirement)
    addStatusLog('System ready for image review. Explicit user action required for next exposure.', 'info');
  }, [selectedPatient, selectedProtocol, exposureSettings, deviceStatus, deviceState, addStatusLog, collimatorSettings, validateParameters, checkImageQuality]);

  const acceptImage = useCallback(() => {
    if (currentImage) {
      const accepted = { ...currentImage, accepted: true };
      setImages(prev => [...prev, accepted]);
      addStatusLog('Image accepted and saved', 'success');
      setCurrentStep('export');
    }
  }, [currentImage, addStatusLog]);

  const rejectImage = useCallback(() => {
    setCurrentImage(null);
    setRejectionReason(null);
    setDeviceState('RESET');
    addStatusLog('STATE: RESET - Image rejected, ready for retake', 'warning');
    addStatusLog('System returning to PARAMETER_SETUP state', 'info');
    setDeviceState('PARAMETER_SETUP');
    setCurrentStep('exposure');
  }, [addStatusLog]);

  const updateProcessingSettings = useCallback((settings: Partial<ImageProcessingSettings>) => {
    setProcessingSettings(prev => ({ ...prev, ...settings }));
  }, []);

  const resetWorkflow = useCallback(() => {
    setSelectedPatient(null);
    setSelectedProtocol(null);
    setExposureSettings(initialExposureSettings);
    setCurrentImage(null);
    setRejectionReason(null);
    setProcessingSettings(initialProcessingSettings);
    setCurrentStep('patient');
    setDeviceState('IDLE');
    setValidationErrors([]);
    addStatusLog('STATE: IDLE - Workflow reset, ready for new exam', 'info');
  }, [addStatusLog]);

  const exportImage = useCallback(() => {
    addStatusLog('Generating DICOM file...', 'info');
    setTimeout(() => {
      addStatusLog('Image sent to PACS successfully', 'success');
      addStatusLog('MPPS completed', 'success');
    }, 1500);
  }, [addStatusLog]);

  // Initialize with startup logs
  React.useEffect(() => {
    addStatusLog('STATE: IDLE - System initialized', 'success');
    addStatusLog('Detector Connected', 'success');
    addStatusLog('Tube warmed up and ready', 'info');
    addStatusLog(`IEC Compliance: Total Filtration ${CONSTRAINTS.totalFiltration} mm Al`, 'info');
  }, []);

  return (
    <XRayContext.Provider
      value={{
        patients: mockPatients,
        protocols: examProtocols,
        selectedPatient,
        selectedProtocol,
        exposureSettings,
        collimatorSettings,
        tubePosition,
        deviceStatus,
        statusLogs,
        currentStep,
        deviceState,
        validationErrors,
        isExposing,
        currentImage,
        images,
        processingSettings,
        rejectionReason,
        selectPatient,
        selectProtocol,
        updateExposureSettings,
        updateCollimatorSettings,
        updateTubePosition,
        performExposure,
        addStatusLog,
        setCurrentStep,
        acceptImage,
        rejectImage,
        updateProcessingSettings,
        resetWorkflow,
        exportImage,
        validateParameters,
      }}
    >
      {children}
    </XRayContext.Provider>
  );
};

export const useXRay = () => {
  const context = useContext(XRayContext);
  if (!context) {
    throw new Error('useXRay must be used within an XRayProvider');
  }
  return context;
};

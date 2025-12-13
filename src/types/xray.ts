export interface Patient {
  id: string;
  name: string;
  dob: string;
  mrn: string;
  gender: 'M' | 'F';
}

export interface ExamProtocol {
  id: string;
  name: string;
  defaultKvp: number;
  defaultMa: number;
  defaultExposureTime: number;
  defaultSid: number;
  defaultFieldWidth: number;
  defaultFieldHeight: number;
  bodyPart: string;
  view: string;
}

export interface ExposureSettings {
  kvp: number;
  ma: number;
  exposureTime: number;
  aecEnabled: boolean;
  sid: number; // Source-to-Image Distance in cm
  fieldWidth: number; // Field size width in cm
  fieldHeight: number; // Field size height in cm
}

export interface SystemConstraints {
  kvpMin: 40;
  kvpMax: 150;
  maMin: 10;
  maMax: 800;
  exposureTimeMin: 1;
  exposureTimeMax: 1000;
  sidMin: 100;
  sidMax: 180;
  fieldSizeMax: 43;
  mAsMin: 0.5;
  mAsMax: 100;
  maxDose: 5; // mGy
  totalFiltration: 2.5; // mm Al
}

export type DeviceState = 
  | 'IDLE'
  | 'PARAMETER_SETUP'
  | 'READY'
  | 'EXPOSURE'
  | 'TERMINATION'
  | 'RESULTS'
  | 'RESET';

export interface ValidationError {
  parameter: string;
  message: string;
  isBlocking: boolean;
}

export interface CollimatorSettings {
  width: number;
  height: number;
  rotation: number;
}

export interface TubePosition {
  x: number;
  y: number;
}

export interface DeviceStatus {
  tubeReady: boolean;
  detectorConnected: boolean;
  interlockClosed: boolean;
  exposureAllowed: boolean;
  overheatWarning: boolean;
  tubeTemperature: number;
}

export interface StatusLog {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface XRayImage {
  id: string;
  patientId: string;
  protocol: string;
  timestamp: Date;
  settings: ExposureSettings;
  estimatedDose: number; // Entrance Air Kerma in mGy
  doseUncertainty: number; // ±20% uncertainty
  mAs: number;
  brightness: number;
  contrast: number;
  noise: number;
  accepted: boolean;
}

export type WorkflowStep = 'patient' | 'protocol' | 'exposure' | 'processing' | 'review' | 'export';

export interface ImageProcessingSettings {
  windowLevel: number;
  windowWidth: number;
  brightness: number;
  contrast: number;
  zoom: number;
  edgeEnhancement: boolean;
  boneSuppression: boolean;
  inverted: boolean;
}

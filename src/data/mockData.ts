import { Patient } from '@/types/xray';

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

export const mockPatients: Patient[] = [
  { id: '1', name: 'John Smith', dob: '1985-03-15', mrn: 'MRN-001234', gender: 'M' },
  { id: '2', name: 'Sarah Johnson', dob: '1992-07-22', mrn: 'MRN-001235', gender: 'F' },
  { id: '3', name: 'Michael Brown', dob: '1978-11-08', mrn: 'MRN-001236', gender: 'M' },
  { id: '4', name: 'Emily Davis', dob: '1965-01-30', mrn: 'MRN-001237', gender: 'F' },
  { id: '5', name: 'Robert Wilson', dob: '1958-09-12', mrn: 'MRN-001238', gender: 'M' },
];

export const examProtocols: ExamProtocol[] = [
  { id: 'chest-pa', name: 'Chest PA', defaultKvp: 120, defaultMa: 200, defaultExposureTime: 10, defaultSid: 180, defaultFieldWidth: 35, defaultFieldHeight: 43, bodyPart: 'Chest', view: 'PA' },
  { id: 'chest-lat', name: 'Chest LAT', defaultKvp: 125, defaultMa: 250, defaultExposureTime: 15, defaultSid: 180, defaultFieldWidth: 35, defaultFieldHeight: 43, bodyPart: 'Chest', view: 'Lateral' },
  { id: 'abdomen-ap', name: 'Abdomen AP', defaultKvp: 80, defaultMa: 320, defaultExposureTime: 20, defaultSid: 100, defaultFieldWidth: 35, defaultFieldHeight: 43, bodyPart: 'Abdomen', view: 'AP' },
  { id: 'hand-pa', name: 'Hand PA', defaultKvp: 55, defaultMa: 100, defaultExposureTime: 5, defaultSid: 100, defaultFieldWidth: 18, defaultFieldHeight: 24, bodyPart: 'Hand', view: 'PA' },
  { id: 'spine-lat', name: 'Spine Cervical LAT', defaultKvp: 75, defaultMa: 200, defaultExposureTime: 12, defaultSid: 150, defaultFieldWidth: 24, defaultFieldHeight: 30, bodyPart: 'Spine', view: 'Lateral' },
  { id: 'knee-ap', name: 'Knee AP', defaultKvp: 60, defaultMa: 150, defaultExposureTime: 8, defaultSid: 100, defaultFieldWidth: 18, defaultFieldHeight: 24, bodyPart: 'Knee', view: 'AP' },
  { id: 'pelvis-ap', name: 'Pelvis AP', defaultKvp: 85, defaultMa: 350, defaultExposureTime: 25, defaultSid: 100, defaultFieldWidth: 35, defaultFieldHeight: 43, bodyPart: 'Pelvis', view: 'AP' },
];

export const calculateImageQuality = (kvp: number, ma: number, exposureTime: number, sid: number, protocol: ExamProtocol) => {
  // Calculate mAs
  const mAs = (ma * exposureTime) / 1000; // exposureTime in ms
  
  // IEC-compliant dose estimation: EstimatedDose ∝ (kVp × mAs) / (SID²)
  // Using a proportionality constant that yields realistic values
  const sidMeters = sid / 100; // Convert cm to meters
  const rawDose = (kvp * mAs) / (sidMeters * sidMeters * 1000); // Normalize
  const estimatedDose = Math.min(5, Math.max(0, rawDose)); // Clamp to 5 mGy max
  const doseUncertainty = 0.20; // ±20% uncertainty
  
  // Calculate brightness based on kVp (higher kVp = brighter image)
  const kvpRatio = kvp / protocol.defaultKvp;
  const brightness = Math.min(100, Math.max(0, 50 * kvpRatio));
  
  // Calculate noise based on mAs (lower mAs = more noise)
  const mAsRatio = mAs / ((protocol.defaultMa * protocol.defaultExposureTime) / 1000);
  const noise = Math.max(0, 50 - (mAsRatio * 40));
  
  // Calculate contrast
  const contrast = Math.min(100, Math.max(20, 50 + (kvpRatio - 1) * 30));
  
  // Quality assessment
  const isUnderexposed = kvp < protocol.defaultKvp * 0.7;
  const isOverexposed = kvp > protocol.defaultKvp * 1.3;
  const hasHighNoise = mAs < ((protocol.defaultMa * protocol.defaultExposureTime) / 1000) * 0.5;
  
  return {
    brightness,
    noise,
    contrast,
    mAs: Math.round(mAs * 100) / 100,
    estimatedDose: Math.round(estimatedDose * 100) / 100,
    doseUncertainty,
    isUnderexposed,
    isOverexposed,
    hasHighNoise,
  };
};

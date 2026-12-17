# X-Ray Simulation - IEC 60601-2-54 Compliant Medical Imaging Training System

An interactive X-Ray device simulation for radiographic training, built with React, TypeScript, and modern web technologies. This educational platform provides a realistic digital radiography workflow that complies with IEC 60601-2-54 standards for diagnostic X-ray equipment.

## Project Overview

This simulation system provides comprehensive training for radiographic technologists by emulating a complete medical X-ray imaging workflow with IEC-compliant safety protocols, parameter validation, dose estimation, and quality control mechanisms.

### Key Features

- **IEC 60601-2-54 Compliance** - Full implementation of safety standards for diagnostic X-ray equipment
- **Realistic Workflow** - Complete radiographic cycle from patient selection to DICOM export
- **State Machine** - Deterministic 7-state exposure cycle (IDLE → PARAMETER_SETUP → READY → EXPOSURE → TERMINATION → RESULTS → RESET)
- **Real-Time Validation** - IEC-compliant parameter checking with blocking error messages
- **Dose Estimation** - Physics-based dose calculation using inverse square law: `EstimatedDose ∝ (kVp × mAs) / (SID²)`
- **Safety Protocols** - Pre-exposure warnings, automatic termination, interlock monitoring
- **Quality Control** - Auto-rejection for underexposed, overexposed, or high-noise images
- **DICOM Simulation** - Metadata preview and PACS integration workflow

## Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS with custom medical dark theme
- **UI Components**: Radix UI primitives (shadcn/ui)
- **State Management**: React Context API
- **Data Fetching**: TanStack React Query
- **Icons**: Lucide React
- **Date Utilities**: date-fns

## IEC 60601-2-54 Standards Implementation

### System Parameters (Hard Constraints)

| Parameter | Range | Standard |
|-----------|-------|----------|
| **kVp** | 40 – 150 kVp | IEC 60601-2-54 |
| **mA** | 10 – 800 mA | IEC 60601-2-54 |
| **Exposure Time** | 1 – 1000 ms | IEC 60601-2-54 |
| **mAs** | 0.5 – 100 mAs | Derived |
| **SID** | 100 – 180 cm | IEC 60601-2-54 |
| **Field Size** | ≤ 43 × 43 cm | IEC 60601-2-54 |
| **Total Filtration** | ≥ 2.5 mm Al | IEC 60601-2-54 (constant) |
| **Max Dose** | ≤ 5 mGy/exposure | IEC 60601-2-54 |
| **Dose Accuracy** | ± 20% | IEC 60601-2-54 |
| **Leakage Radiation** | ≤ 1 mGy/hr @ 1m | IEC 60601-2-54 (constant) |

### Device State Machine

```
IDLE → PARAMETER_SETUP → READY → EXPOSURE → TERMINATION → RESULTS → RESET → IDLE
```

1. **IDLE** - System powered, no radiation
2. **PARAMETER_SETUP** - User adjusts settings with real-time validation
3. **READY** - All parameters valid, system armed
4. **EXPOSURE** - X-ray beam ON, timer running, dose accumulating
5. **TERMINATION** - Automatic exposure stop
6. **RESULTS** - Display mAs, estimated dose, warnings
7. **RESET** - Return to IDLE or PARAMETER_SETUP

### Validation & Safety

**Blocking Conditions:**
- Any parameter outside IEC-compliant ranges
- Calculated mAs > 100
- Estimated dose > 5 mGy
- Safety interlocks open
- Device state not READY

**Error Messages:**
- "kVp out of IEC-compliant range (40-150 kVp)"
- "mA out of IEC-compliant range (10-800 mA)"
- "Exposure time exceeds safety limit (1-1000 ms)"
- "SID out of IEC-compliant range (100-180 cm)"
- "Field size exceeds maximum (≤ 43 cm)"
- "Calculated mAs out of range (0.5-100 mAs)"
- "Estimated dose exceeds safety limit (5 mGy)"

**Safety Features:**
- Automatic exposure termination at configured time
- Exposure cannot restart without explicit user action
- Pre-exposure warnings with Continue/Stop prompts
- Collimator safety warnings (anatomy cropping, excessive dose)
- Tube temperature monitoring with overheat alerts

### Dose Estimation Model

IEC-compliant simplified dose calculation:

```typescript
EstimatedDose ∝ (kVp × mAs) / (SID²)
```

- Output clamped to maximum 5 mGy
- Displayed with ±20% uncertainty
- Clearly labeled as "Estimated / Simulated Dose"
- Educational disclaimer included


## 📁 Project Structure

```
src/
├── components/
│   ├── home/                 # Landing page sections
│   ├── layout/               # Header, layout components
│   ├── simulation/           # Main simulation UI
│   │   ├── ActionButtons.tsx      # State-aware action controls
│   │   ├── ControlPanel.tsx       # IEC-compliant parameter controls
│   │   ├── DetectorPreview.tsx    # Real-time detector visualization
│   │   ├── PatientPanel.tsx       # Patient worklist
│   │   ├── StatusLog.tsx          # System event logging
│   │   └── WorkflowSteps.tsx      # 6-step workflow indicator
│   ├── ui/                   # Reusable UI primitives (Radix)
│   └── viewer/               # Image viewer component
├── contexts/
│   └── XRayContext.tsx       # Central state management & IEC validation
├── data/
│   └── mockData.ts          # Mock patients, protocols, dose calculations
├── hooks/                    # Custom React hooks
├── lib/                      # Utility functions
├── pages/                    # Route pages (Index, Simulation, Report)
├── types/
│   └── xray.ts              # TypeScript interfaces & types
├── App.tsx                   # Root component
└── main.tsx                  # Application entry point
```

## Theme & Design

**Medical Dark Theme** inspired by radiology workstations:
- Dark backgrounds: `hsl(220 20% 8%)`
- Medical blue primary: `hsl(210 100% 50%)`
- Status colors: Green (ready), Yellow (warning), Red (danger)
- IBM Plex Sans font family
- Custom animations (exposure flash, scan line, glow effects)

## Features in Detail

### 1. Complete Radiographic Workflow

**6-Step Process:**
1. **Patient Selection** - Choose from simulated worklist
2. **Protocol Selection** - Auto-load default exposure parameters
3. **Exposure Setup** - Adjust kVp, mA, time, SID, field size
4. **Perform Exposure** - Execute with pre-exposure validation
5. **Image Processing** - Review quality metrics, accept/reject
6. **Export & Archive** - Generate DICOM and send to PACS

### 2. Exam Protocols

Pre-configured protocols with optimized parameters:
- Chest PA/Lateral
- Abdomen AP
- Hand PA
- Spine Cervical Lateral
- Knee AP
- Pelvis AP

### 3. Real-Time Monitoring

- System status indicators (tube, detector, interlock, exposure)
- Device state machine visualization
- Live validation error display
- Comprehensive event logging
- Tube temperature tracking

### 4. Image Quality Assessment

**Auto-Rejection Thresholds:**
- Brightness: 20-95%
- Noise: ≤70%

**Quality Metrics:**
- Brightness, contrast, noise calculations
- mAs display
- Estimated dose with uncertainty
- Acceptance/rejection workflow

### 5. DICOM Simulation

- Metadata preview (SOP Instance UID, Study Date/Time, Patient Info)
- Exposure parameters (kVp, mA, time, mAs, SID)
- Entrance Air Kerma with uncertainty
- Educational disclaimer

## Reference

### IEC 60601-2-54

The particular standard governing the basic safety and essential performance of diagnostic X-ray equipment used for radiography and fluoroscopy. It complements IEC 60601-1 by addressing X-ray-specific risks, including radiation dose control, beam limitation, filtration, image quality optimization, and protection of patients, operators, and the environment. The standard enforces the ALARA principle and ensures that diagnostic image quality is achieved with the lowest reasonably achievable radiation exposure.

### Research Paper

Suggested Ranges from research paper:
https://pmc.ncbi.nlm.nih.gov/articles/PMC9797157/

**Parameter Ranges:**
- kVp: 40 – 150
- mA: 10 – 800
- Exposure time: 1 – 1000 ms
- mAs: 0.5 – 100
- Filtration: ≥ 2.5 mm Al
- SID: 100 – 180 cm
- Field size: ≤ 43 × 43 cm
- Air Kerma: ≤ 5 mGy / exposure
- Leakage: ≤ 1 mGy/hr @ 1 m
- Dose accuracy: ± 20%

## Quick Start

```bash
git clone https://github.com/tahaaa22/x-ray-device-simulation.git
cd x-ray-device-simulation
npm install
npm run dev
```

To type-check and build for production:

```bash
npx tsc --noEmit
npm run build
```

## Disclaimer

**For Educational Purposes Only** - This is a simulation system for radiographic training. Not for clinical use. All dose values are estimated/simulated for educational purposes.

## License

Released under the [MIT License](LICENSE).


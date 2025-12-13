import { useXRay } from '@/contexts/XRayContext';
import { StatusIndicator } from './StatusIndicator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Thermometer, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';

export const ControlPanel = () => {
  const {
    exposureSettings,
    updateExposureSettings,
    collimatorSettings,
    updateCollimatorSettings,
    tubePosition,
    updateTubePosition,
    deviceStatus,
    deviceState,
    validationErrors,
    selectedProtocol,
    protocols,
    selectProtocol,
  } = useXRay();

  return (
    <div className="space-y-4">
      {/* Device State Indicator */}
      <div className="medical-panel">
        <div className="medical-panel-header">Device State</div>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${
            deviceState === 'IDLE' ? 'bg-muted' :
            deviceState === 'READY' ? 'bg-status-ready animate-pulse' :
            deviceState === 'EXPOSURE' ? 'bg-status-warning animate-pulse' :
            deviceState === 'RESULTS' ? 'bg-status-info' :
            'bg-primary'
          }`} />
          <span className="text-sm font-medium font-mono">{deviceState}</span>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="medical-panel border-status-danger">
          <div className="medical-panel-header text-status-danger">IEC Validation Errors</div>
          <div className="space-y-2">
            {validationErrors.map((error, idx) => (
              <div key={idx} className="text-xs text-status-danger bg-status-danger/10 p-2 rounded">
                <span className="font-semibold">{error.parameter}:</span> {error.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Safety Indicators */}
      <div className="medical-panel">
        <div className="medical-panel-header">System Status</div>
        <div className="grid grid-cols-2 gap-3">
          <StatusIndicator
            label="Tube Ready"
            status={deviceStatus.tubeReady ? 'ready' : 'inactive'}
          />
          <StatusIndicator
            label="Detector"
            status={deviceStatus.detectorConnected ? 'ready' : 'danger'}
          />
          <StatusIndicator
            label="Interlock"
            status={deviceStatus.interlockClosed ? 'ready' : 'danger'}
          />
          <StatusIndicator
            label="Exposure"
            status={deviceStatus.exposureAllowed ? 'ready' : 'warning'}
          />
        </div>
        {deviceStatus.overheatWarning && (
          <div className="mt-3 flex items-center gap-2 text-status-warning text-xs">
            <Thermometer className="w-4 h-4" />
            <span>Tube Temperature: {deviceStatus.tubeTemperature}°C</span>
          </div>
        )}
      </div>

      {/* Protocol Selection */}
      <div className="medical-panel">
        <div className="medical-panel-header">Exam Protocol</div>
        <Select
          value={selectedProtocol?.id || ''}
          onValueChange={(value) => {
            const protocol = protocols.find((p) => p.id === value);
            if (protocol) selectProtocol(protocol);
          }}
        >
          <SelectTrigger className="bg-secondary border-border">
            <SelectValue placeholder="Select Protocol" />
          </SelectTrigger>
          <SelectContent>
            {protocols.map((protocol) => (
              <SelectItem key={protocol.id} value={protocol.id}>
                {protocol.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Exposure Settings */}
      <div className="medical-panel">
        <div className="medical-panel-header">Exposure Settings (IEC Compliant)</div>
        <div className="space-y-4">
          {/* kVp */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">kVp (40-150)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.kvp < 40 || exposureSettings.kvp > 150 ? 'text-status-danger' : 'text-primary'
              }`}>{exposureSettings.kvp}</span>
            </div>
            <Slider
              value={[exposureSettings.kvp]}
              min={40}
              max={150}
              step={1}
              onValueChange={([value]) => updateExposureSettings({ kvp: value })}
              className="slider-glow"
            />
          </div>

          {/* mA */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">mA (10-800)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.ma < 10 || exposureSettings.ma > 800 ? 'text-status-danger' : 'text-primary'
              }`}>{exposureSettings.ma}</span>
            </div>
            <Slider
              value={[exposureSettings.ma]}
              min={10}
              max={800}
              step={10}
              onValueChange={([value]) => updateExposureSettings({ ma: value })}
            />
          </div>

          {/* Exposure Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Time (1-1000 ms)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.exposureTime < 1 || exposureSettings.exposureTime > 1000 ? 'text-status-danger' : 'text-primary'
              }`}>{exposureSettings.exposureTime}</span>
            </div>
            <Slider
              value={[exposureSettings.exposureTime]}
              min={1}
              max={1000}
              step={1}
              onValueChange={([value]) => updateExposureSettings({ exposureTime: value })}
            />
          </div>

          {/* mAs Display */}
          <div className="p-2 bg-secondary rounded border border-border">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Calculated mAs</Label>
              <span className={`font-mono text-sm font-semibold ${
                (exposureSettings.ma * exposureSettings.exposureTime) / 1000 > 100 ? 'text-status-danger' : 'text-accent'
              }`}>
                {((exposureSettings.ma * exposureSettings.exposureTime) / 1000).toFixed(2)} mAs
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Range: 0.5 - 100 mAs
            </div>
          </div>

          {/* AEC Toggle */}
          <div className="flex items-center justify-between pt-2">
            <Label className="text-xs text-muted-foreground">AEC Mode</Label>
            <Switch
              checked={exposureSettings.aecEnabled}
              onCheckedChange={(checked) => updateExposureSettings({ aecEnabled: checked })}
            />
          </div>
        </div>
      </div>

      {/* Geometry Settings */}
      <div className="medical-panel">
        <div className="medical-panel-header">Geometry Settings</div>
        <div className="space-y-4">
          {/* SID */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">SID (100-180 cm)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.sid < 100 || exposureSettings.sid > 180 ? 'text-status-danger' : 'text-accent'
              }`}>{exposureSettings.sid} cm</span>
            </div>
            <Slider
              value={[exposureSettings.sid]}
              min={100}
              max={180}
              step={5}
              onValueChange={([value]) => updateExposureSettings({ sid: value })}
            />
          </div>

          {/* Field Width */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Field Width (≤ 43 cm)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.fieldWidth > 43 ? 'text-status-danger' : 'text-accent'
              }`}>{exposureSettings.fieldWidth} cm</span>
            </div>
            <Slider
              value={[exposureSettings.fieldWidth]}
              min={10}
              max={43}
              step={1}
              onValueChange={([value]) => updateExposureSettings({ fieldWidth: value })}
            />
          </div>

          {/* Field Height */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Field Height (≤ 43 cm)</Label>
              <span className={`font-mono text-sm ${
                exposureSettings.fieldHeight > 43 ? 'text-status-danger' : 'text-accent'
              }`}>{exposureSettings.fieldHeight} cm</span>
            </div>
            <Slider
              value={[exposureSettings.fieldHeight]}
              min={10}
              max={43}
              step={1}
              onValueChange={([value]) => updateExposureSettings({ fieldHeight: value })}
            />
          </div>

          {/* Total Filtration Display */}
          <div className="p-2 bg-secondary rounded border border-border">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Total Filtration</Label>
              <span className="font-mono text-sm text-accent">2.5 mm Al</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              IEC Required: ≥ 2.5 mm Al
            </div>
          </div>
        </div>
      </div>

      {/* Collimator Controls */}
      <div className="medical-panel">
        <div className="medical-panel-header">Collimator</div>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Width</Label>
              <span className="font-mono text-sm text-accent">{collimatorSettings.width}%</span>
            </div>
            <Slider
              value={[collimatorSettings.width]}
              min={10}
              max={100}
              step={5}
              onValueChange={([value]) => updateCollimatorSettings({ width: value })}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Height</Label>
              <span className="font-mono text-sm text-accent">{collimatorSettings.height}%</span>
            </div>
            <Slider
              value={[collimatorSettings.height]}
              min={10}
              max={100}
              step={5}
              onValueChange={([value]) => updateCollimatorSettings({ height: value })}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() =>
              updateCollimatorSettings({
                rotation: (collimatorSettings.rotation + 90) % 360,
              })
            }
          >
            <RotateCw className="w-4 h-4 mr-2" />
            Rotate ({collimatorSettings.rotation}°)
          </Button>
        </div>
      </div>

      {/* Tube Position */}
      <div className="medical-panel">
        <div className="medical-panel-header">Tube Position</div>
        <div className="grid grid-cols-3 gap-2">
          <div />
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateTubePosition({ y: Math.max(-100, tubePosition.y - 10) })}
          >
            <ArrowUp className="w-4 h-4" />
          </Button>
          <div />
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateTubePosition({ x: Math.max(-100, tubePosition.x - 10) })}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center justify-center font-mono text-xs text-muted-foreground">
            {tubePosition.x},{tubePosition.y}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateTubePosition({ x: Math.min(100, tubePosition.x + 10) })}
          >
            <ArrowRight className="w-4 h-4" />
          </Button>
          <div />
          <Button
            variant="outline"
            size="icon"
            onClick={() => updateTubePosition({ y: Math.min(100, tubePosition.y + 10) })}
          >
            <ArrowDown className="w-4 h-4" />
          </Button>
          <div />
        </div>
      </div>
    </div>
  );
};

import { useXRay } from '@/contexts/XRayContext';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

export const DetectorPreview = () => {
  const { collimatorSettings, isExposing, currentImage, exposureSettings, selectedProtocol } = useXRay();
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    if (isExposing) {
      const timer = setTimeout(() => setShowFlash(true), 500);
      return () => clearTimeout(timer);
    } else {
      setShowFlash(false);
    }
  }, [isExposing]);

  // Calculate simulated image properties
  const getImageStyle = () => {
    if (!currentImage || !selectedProtocol) return {};
    
    const kvpRatio = currentImage.settings.kvp / selectedProtocol.defaultKvp;
    const brightness = Math.min(150, Math.max(30, 100 * kvpRatio));
    const contrast = Math.min(150, Math.max(50, 100 + (kvpRatio - 1) * 50));
    
    return {
      filter: `brightness(${brightness}%) contrast(${contrast}%)`,
    };
  };

  return (
    <div className="medical-panel h-full flex flex-col">
      <div className="medical-panel-header">Detector Preview</div>
      <div className="flex-1 relative detector-screen rounded-lg border border-border overflow-hidden">
        {/* Grid overlay */}
        <div className="absolute inset-0 grid-overlay opacity-50" />

        {/* Collimator frame */}
        <div
          className="absolute border-2 border-primary/50 transition-all duration-300"
          style={{
            left: `${(100 - collimatorSettings.width) / 2}%`,
            top: `${(100 - collimatorSettings.height) / 2}%`,
            width: `${collimatorSettings.width}%`,
            height: `${collimatorSettings.height}%`,
            transform: `rotate(${collimatorSettings.rotation}deg)`,
          }}
        >
          {/* Corner markers */}
          <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-primary" />
          <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-primary" />
          <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-primary" />
          <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-primary" />
        </div>

        {/* Waiting state */}
        {!isExposing && !currentImage && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 border-2 border-primary/30 rounded-lg flex items-center justify-center animate-glow-pulse">
                <span className="font-mono text-primary/60 text-xs">READY</span>
              </div>
              <p className="text-muted-foreground text-sm">Waiting for exposure</p>
            </div>
          </div>
        )}

        {/* Exposure flash */}
        {showFlash && (
          <div className="absolute inset-0 bg-white exposure-flash" />
        )}

        {/* Scan line animation */}
        {isExposing && (
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute left-0 right-0 h-1 bg-gradient-to-b from-transparent via-primary to-transparent scan-line opacity-50" />
          </div>
        )}

        {/* Image preview */}
        {currentImage && !isExposing && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div
              className={cn(
                'w-full h-full rounded border border-primary/20 bg-gradient-to-br from-muted to-background flex items-center justify-center transition-all',
                currentImage.brightness < 30 && 'opacity-50',
                currentImage.brightness > 80 && 'brightness-125'
              )}
              style={getImageStyle()}
            >
              <div className="text-center space-y-2">
                <div className="font-mono text-xs text-primary/60">
                  {selectedProtocol?.bodyPart} - {selectedProtocol?.view}
                </div>
                <div className="w-32 h-40 mx-auto border border-primary/30 rounded bg-gradient-to-b from-muted/50 to-background/80">
                  {/* Simulated body part silhouette */}
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-20 h-28 rounded-lg bg-gradient-to-b from-foreground/5 to-foreground/15" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-muted-foreground">kVp:</span>
                    <span className="text-primary ml-1">{currentImage.settings.kvp}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">mAs:</span>
                    <span className="text-primary ml-1">{currentImage.mAs}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">SID:</span>
                    <span className="text-primary ml-1">{currentImage.settings.sid}</span>
                  </div>
                </div>
                <div className="text-xs font-mono text-center mt-2 text-status-warning">
                  Dose: {currentImage.estimatedDose} mGy (±{(currentImage.doseUncertainty * 100).toFixed(0)}%)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quality warnings */}
        {currentImage && (
          <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-2">
            {currentImage.brightness < 35 && (
              <span className="px-2 py-1 bg-status-warning/20 text-status-warning text-xs rounded">
                Underexposed
              </span>
            )}
            {currentImage.brightness > 75 && (
              <span className="px-2 py-1 bg-status-warning/20 text-status-warning text-xs rounded">
                Overexposed
              </span>
            )}
            {currentImage.noise > 30 && (
              <span className="px-2 py-1 bg-status-info/20 text-status-info text-xs rounded">
                High Noise
              </span>
            )}
          </div>
        )}

        {/* Histogram */}
        {currentImage && (
          <div className="absolute top-2 right-2 w-24 h-16 bg-background/80 rounded border border-border p-1">
            <div className="text-xs text-muted-foreground mb-1 font-mono">Histogram</div>
            <div className="flex items-end h-8 gap-px">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 bg-primary/60"
                  style={{
                    height: `${Math.random() * 80 + 20}%`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import { Layout } from '@/components/layout/Layout';
import { useXRay } from '@/contexts/XRayContext';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Download, Send, FileText, CheckCircle, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Report = () => {
  const { images, currentImage, selectedPatient, selectedProtocol, exportImage } = useXRay();

  const allImages = currentImage ? [...images, currentImage] : images;

  if (allImages.length === 0) {
    return (
      <Layout>
        <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
              <FileText className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Images to Export</h2>
            <p className="text-muted-foreground mb-6">
              Complete an examination to generate reports and export images.
            </p>
            <Link to="/simulation">
              <Button className="bg-primary hover:bg-primary/90">
                <Zap className="w-4 h-4 mr-2" />
                Start Examination
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto p-6 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Report & Export</h1>

        {/* Patient Summary */}
        {selectedPatient && (
          <div className="medical-panel p-6 mb-6">
            <div className="medical-panel-header">Patient Information</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-muted-foreground">Name</div>
                <div className="font-medium">{selectedPatient.name}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">MRN</div>
                <div className="font-mono">{selectedPatient.mrn}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">DOB</div>
                <div>{selectedPatient.dob}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Gender</div>
                <div>{selectedPatient.gender === 'M' ? 'Male' : 'Female'}</div>
              </div>
            </div>
          </div>
        )}

        {/* Images */}
        <div className="medical-panel p-6 mb-6">
          <div className="medical-panel-header">Examination Images</div>
          <div className="space-y-4">
            {allImages.map((image, index) => (
              <div
                key={image.id}
                className="flex items-center gap-4 p-4 bg-secondary rounded-lg border border-border"
              >
                <div className="w-20 h-24 bg-muted rounded flex items-center justify-center">
                  <div className="text-xs text-muted-foreground text-center">
                    {image.protocol}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">Image {index + 1}</span>
                    {image.accepted && (
                      <span className="flex items-center gap-1 text-xs text-status-ready">
                        <CheckCircle className="w-3 h-3" />
                        Accepted
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(image.timestamp, 'MMM dd, yyyy HH:mm:ss')}
                  </div>
                  <div className="flex gap-4 mt-2 text-xs font-mono">
                    <span>kVp: {image.settings.kvp}</span>
                    <span>mA: {image.settings.ma}</span>
                    <span>mAs: {image.mAs}</span>
                  </div>
                  <div className="flex gap-4 mt-1 text-xs font-mono">
                    <span>SID: {image.settings.sid} cm</span>
                    <span className="text-status-warning">
                      Dose: {image.estimatedDose} mGy (±{(image.doseUncertainty * 100).toFixed(0)}%)
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DICOM Preview */}
        <div className="medical-panel p-6 mb-6">
          <div className="medical-panel-header">DICOM Metadata Preview</div>
          <div className="font-mono text-xs space-y-1 text-muted-foreground">
            <div>(0008,0018) SOP Instance UID: 1.2.840.{Date.now()}</div>
            <div>(0008,0020) Study Date: {format(new Date(), 'yyyyMMdd')}</div>
            <div>(0008,0030) Study Time: {format(new Date(), 'HHmmss')}</div>
            <div>(0008,0060) Modality: DX</div>
            <div>(0010,0010) Patient Name: {selectedPatient?.name || 'N/A'}</div>
            <div>(0010,0020) Patient ID: {selectedPatient?.mrn || 'N/A'}</div>
            <div>(0018,0060) kVp: {currentImage?.settings.kvp || 'N/A'}</div>
            <div>(0018,1151) mA: {currentImage?.settings.ma || 'N/A'}</div>
            <div>(0018,1150) Exposure Time: {currentImage?.settings.exposureTime || 'N/A'} ms</div>
            <div>(0018,1152) Exposure: {currentImage?.mAs || 'N/A'} mAs</div>
            <div>(0018,1110) Source-to-Image Distance: {currentImage?.settings.sid || 'N/A'} cm</div>
            <div>(0018,1166) Grid: None</div>
            <div className="text-status-warning font-semibold mt-2">
              Entrance Air Kerma (Estimated): {currentImage?.estimatedDose || 'N/A'} mGy ±{currentImage ? (currentImage.doseUncertainty * 100).toFixed(0) : 'N/A'}%
            </div>
            <div className="text-xs text-muted-foreground italic mt-1">
              Note: Simulated dose values for educational purposes only
            </div>
          </div>
        </div>

        {/* Export Actions */}
        <div className="flex gap-4 justify-end">
          <Button variant="outline" size="lg">
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>
          <Button size="lg" className="bg-primary hover:bg-primary/90" onClick={exportImage}>
            <Send className="w-4 h-4 mr-2" />
            Send to PACS
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default Report;

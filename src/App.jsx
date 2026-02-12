import { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from 'jspdf';
import Toolbar from './components/Toolbar';
import Canvas from './components/Canvas';
import './App.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

function App() {
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [pageDimensions, setPageDimensions] = useState({ width: 800, height: 600 });
  const [lines, setLines] = useState([]);
  const [tool, setTool] = useState('pen');
  const [strokeColor, setStrokeColor] = useState('#ff0000');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [texts, setTexts] = useState([]);
  const [editingTextId, setEditingTextId] = useState(null);
  const stageRef = useRef(null);

  const handlePdfUpload = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);

      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');

      await page.render({ canvasContext: ctx, viewport }).promise;

      const img = new window.Image();
      img.src = canvas.toDataURL();
      img.onload = () => {
        setBackgroundImage(img);
        setPageDimensions({ width: viewport.width, height: viewport.height });
        setLines([]);
        setTexts([]);
        setEditingTextId(null);
      };
    } catch (err) {
      console.error('Failed to load PDF:', err);
      alert('Failed to load PDF. Please try another file.');
    }
  };

  const handleExportPNG = () => {
    setEditingTextId(null);
    setTimeout(() => {
      const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = 'annotated.png';
      link.href = dataURL;
      link.click();
    }, 50);
  };

  const handleExportPDF = () => {
    setEditingTextId(null);
    setTimeout(() => {
      const dataURL = stageRef.current.toDataURL({ pixelRatio: 2 });
      const { width, height } = pageDimensions;

      const pxToMm = 0.264583;
      const pdfWidth = width * pxToMm;
      const pdfHeight = height * pxToMm;

      const pdf = new jsPDF({
        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight],
      });

      pdf.addImage(dataURL, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('annotated.pdf');
    }, 50);
  };

  const handleClear = () => {
    setLines([]);
    setTexts([]);
    setEditingTextId(null);
  };

  return (
    <div className="app">
      <Toolbar
        strokeColor={strokeColor}
        setStrokeColor={setStrokeColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
        onPdfUpload={handlePdfUpload}
        onExportPNG={handleExportPNG}
        onExportPDF={handleExportPDF}
        onClear={handleClear}
        hasBackground={!!backgroundImage}
      />
      <Canvas
        backgroundImage={backgroundImage}
        pageDimensions={pageDimensions}
        tool={tool}
        setTool={setTool}
        strokeColor={strokeColor}
        strokeWidth={strokeWidth}
        lines={lines}
        setLines={setLines}
        texts={texts}
        setTexts={setTexts}
        editingTextId={editingTextId}
        setEditingTextId={setEditingTextId}
        stageRef={stageRef}
      />
    </div>
  );
}

export default App;

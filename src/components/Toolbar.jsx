import { useRef } from 'react';

export default function Toolbar({
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  onPdfUpload,
  onExportPNG,
  onExportPDF,
  onClear,
  hasBackground,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onPdfUpload(file);
      e.target.value = '';
    }
  };

  return (
    <div className="toolbar">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <button className="upload-btn" onClick={() => fileInputRef.current.click()}>
        Upload PDF
      </button>

      <div className="separator" />

      <label>
        Color
        <input
          type="color"
          value={strokeColor}
          onChange={(e) => setStrokeColor(e.target.value)}
        />
      </label>

      <label>
        Size: {strokeWidth}
        <input
          type="range"
          min={1}
          max={20}
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
        />
      </label>

      <div className="separator" />

      <button onClick={onClear} disabled={!hasBackground}>
        Clear
      </button>
      <button className="export-btn" onClick={onExportPNG} disabled={!hasBackground}>
        Save PNG
      </button>
      <button className="export-btn" onClick={onExportPDF} disabled={!hasBackground}>
        Save PDF
      </button>
    </div>
  );
}

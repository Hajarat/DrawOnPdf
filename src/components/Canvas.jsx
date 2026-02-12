import { useRef, useState, useEffect, useCallback } from 'react';
import { Stage, Layer, Line, Text, Image } from 'react-konva';

export default function Canvas({
  backgroundImage,
  pageDimensions,
  tool,
  setTool,
  strokeColor,
  strokeWidth,
  lines,
  setLines,
  texts,
  setTexts,
  editingTextId,
  setEditingTextId,
  stageRef,
}) {
  const isDrawing = useRef(false);
  const wrapperRef = useRef(null);
  const [textareaPos, setTextareaPos] = useState(null);

  const getCursor = () => {
    if (tool === 'pen' || tool === 'eraser') return 'crosshair';
    if (tool === 'text') return 'text';
    return 'default';
  };

  // Drawing handlers
  const handleMouseDown = (e) => {
    if (tool !== 'pen' && tool !== 'eraser') return;
    // Don't draw if clicking on a text node
    if (e.target.getClassName && e.target.getClassName() === 'Text') return;

    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { points: [pos.x, pos.y], color: strokeColor, strokeWidth, tool }]);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing.current) return;
    const pos = e.target.getStage().getPointerPosition();
    const updated = [...lines];
    const lastLine = { ...updated[updated.length - 1] };
    lastLine.points = [...lastLine.points, pos.x, pos.y];
    updated[updated.length - 1] = lastLine;
    setLines(updated);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  // Text placement
  const handleStageClick = (e) => {
    const clickedOnText = e.target.getClassName && e.target.getClassName() === 'Text';

    // If clicking on empty area while editing text, commit the edit
    if (editingTextId && !clickedOnText) {
      setEditingTextId(null);
      setTextareaPos(null);
      return;
    }

    if (tool !== 'text') return;
    // Don't place new text if clicking on an existing text node
    if (clickedOnText) return;

    const pos = e.target.getStage().getPointerPosition();
    const newText = {
      id: `text-${Date.now()}`,
      x: pos.x,
      y: pos.y,
      text: 'Type here',
      fontSize: Math.max(16, strokeWidth * 3 + 10),
      fill: strokeColor,
    };
    setTexts([...texts, newText]);
    openTextEditor(newText);
  };

  // Open textarea overlay for a text node
  const openTextEditor = useCallback((textObj) => {
    setEditingTextId(textObj.id);
    const stageContainer = stageRef.current?.container();
    if (!stageContainer) return;
    const stageBox = stageContainer.getBoundingClientRect();
    setTextareaPos({
      top: textObj.y + stageBox.top + window.scrollY,
      left: textObj.x + stageBox.left + window.scrollX,
    });
  }, [setEditingTextId, stageRef]);

  const handleTextDblClick = (e, textObj) => {
    openTextEditor(textObj);
  };

  const handleTextDragEnd = (id, e) => {
    setTexts(texts.map((t) =>
      t.id === id ? { ...t, x: e.target.x(), y: e.target.y() } : t
    ));
  };

  // Textarea change handler
  const handleTextareaChange = (e) => {
    const value = e.target.value;
    setTexts(texts.map((t) =>
      t.id === editingTextId ? { ...t, text: value } : t
    ));
  };

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitTextEdit();
    }
    if (e.key === 'Escape') {
      commitTextEdit();
    }
  };

  const commitTextEdit = () => {
    // Remove empty text nodes
    setTexts((prev) => prev.filter((t) => t.text.trim() !== ''));
    setEditingTextId(null);
    setTextareaPos(null);
  };

  const editingText = texts.find((t) => t.id === editingTextId);

  const toolPanel = (
    <div className="floating-tools">
      <button
        className={`tool-btn ${tool === 'pen' ? 'active' : ''}`}
        onClick={() => setTool('pen')}
        title="Pen"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          <path d="m15 5 4 4" />
        </svg>
      </button>
      <button
        className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
        onClick={() => setTool('eraser')}
        title="Eraser"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
          <path d="M22 21H7" />
          <path d="m5 11 9 9" />
        </svg>
      </button>
      <button
        className={`tool-btn ${tool === 'text' ? 'active' : ''}`}
        onClick={() => setTool('text')}
        title="Text"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="4 7 4 4 20 4 20 7" />
          <line x1="9" y1="20" x2="15" y2="20" />
          <line x1="12" y1="4" x2="12" y2="20" />
        </svg>
      </button>
    </div>
  );

  if (!backgroundImage) {
    return (
      <div className="canvas-container">
        {toolPanel}
        <div className="empty-state">
          <span>PDF</span>
          Upload a PDF to get started
        </div>
      </div>
    );
  }

  return (
    <div className="canvas-container">
      {toolPanel}
      <div className="canvas-wrapper" ref={wrapperRef}>
        <Stage
          ref={stageRef}
          width={pageDimensions.width}
          height={pageDimensions.height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={handleStageClick}
          onTap={handleStageClick}
          style={{ cursor: getCursor() }}
        >
          <Layer listening={false}>
            <Image image={backgroundImage} />
          </Layer>
          <Layer>
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line.points}
                stroke={line.color}
                strokeWidth={line.strokeWidth}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
                globalCompositeOperation={
                  line.tool === 'eraser' ? 'destination-out' : 'source-over'
                }
              />
            ))}

            {texts.map((t) => (
              <Text
                key={t.id}
                id={t.id}
                x={t.x}
                y={t.y}
                text={editingTextId === t.id ? '' : t.text}
                fontSize={t.fontSize}
                fill={t.fill}
                draggable={tool === 'text'}
                onDblClick={(e) => handleTextDblClick(e, t)}
                onDblTap={(e) => handleTextDblClick(e, t)}
                onDragEnd={(e) => handleTextDragEnd(t.id, e)}
              />
            ))}
          </Layer>
        </Stage>

        {editingTextId && editingText && textareaPos && (
          <textarea
            className="text-editor"
            autoFocus
            value={editingText.text}
            onChange={handleTextareaChange}
            onKeyDown={handleTextareaKeyDown}
            onBlur={commitTextEdit}
            style={{
              top: textareaPos.top - (wrapperRef.current?.getBoundingClientRect().top ?? 0) - window.scrollY,
              left: textareaPos.left - (wrapperRef.current?.getBoundingClientRect().left ?? 0) - window.scrollX,
              fontSize: editingText.fontSize + 'px',
              color: editingText.fill,
            }}
          />
        )}
      </div>
    </div>
  );
}

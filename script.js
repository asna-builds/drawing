// Get canvas and context
const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');

// Get UI elements
const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const brushValue = document.getElementById('brushValue');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');

// Tool buttons
const brushBtn = document.getElementById('brushBtn');
const bucketBtn = document.getElementById('bucketBtn');
const textBtn = document.getElementById('textBtn');
const lineBtn = document.getElementById('lineBtn');
const rectangleBtn = document.getElementById('rectangleBtn');
const circleBtn = document.getElementById('circleBtn');
const triangleBtn = document.getElementById('triangleBtn');
const starBtn = document.getElementById('starBtn');
const arrowBtn = document.getElementById('arrowBtn');

// Drawing state
let isDrawing = false;
let currentColor = '#000000';
let currentBrushSize = 5;
let currentTool = 'brush';
let startX = 0;
let startY = 0;
let snapshot = null;

// Shape storage and movement
let shapes = [];
let isDragging = false;
let draggedShape = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

// Set canvas size
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = container.clientWidth - 40;
    const maxHeight = window.innerHeight - 300;
    
    canvas.width = Math.min(800, maxWidth);
    canvas.height = Math.min(600, maxHeight);
    
    // Set default canvas background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Initialize canvas
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Update brush size display
brushSize.addEventListener('input', (e) => {
    currentBrushSize = e.target.value;
    brushValue.textContent = currentBrushSize;
});

// Update color
colorPicker.addEventListener('input', (e) => {
    currentColor = e.target.value;
});

// Tool selection
function setActiveTool(tool) {
    currentTool = tool;
    
    // Update active button
    document.querySelectorAll('.btn-tool').forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (tool === 'brush') brushBtn.classList.add('active');
    else if (tool === 'bucket') bucketBtn.classList.add('active');
    else if (tool === 'text') textBtn.classList.add('active');
    else if (tool === 'line') lineBtn.classList.add('active');
    else if (tool === 'rectangle') rectangleBtn.classList.add('active');
    else if (tool === 'circle') circleBtn.classList.add('active');
    else if (tool === 'triangle') triangleBtn.classList.add('active');
    else if (tool === 'star') starBtn.classList.add('active');
    else if (tool === 'arrow') arrowBtn.classList.add('active');
    
    // Update cursor
    if (tool === 'bucket') canvas.style.cursor = 'pointer';
    else if (tool === 'text') canvas.style.cursor = 'text';
    else canvas.style.cursor = 'crosshair';
}

brushBtn.addEventListener('click', () => setActiveTool('brush'));
bucketBtn.addEventListener('click', () => setActiveTool('bucket'));
textBtn.addEventListener('click', () => setActiveTool('text'));
lineBtn.addEventListener('click', () => setActiveTool('line'));
rectangleBtn.addEventListener('click', () => setActiveTool('rectangle'));
circleBtn.addEventListener('click', () => setActiveTool('circle'));
triangleBtn.addEventListener('click', () => setActiveTool('triangle'));
starBtn.addEventListener('click', () => setActiveTool('star'));
arrowBtn.addEventListener('click', () => setActiveTool('arrow'));

// Get mouse/touch position
function getPosition(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
}

// Paint bucket fill
function floodFill(x, y, fillColor) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const targetColor = getPixelColor(imageData, x, y);
    
    // Don't fill if same color
    if (colorsMatch(targetColor, fillColor)) return;
    
    const pixelsToCheck = [[x, y]];
    const filledPixels = new Set();
    
    while (pixelsToCheck.length > 0) {
        const [currentX, currentY] = pixelsToCheck.pop();
        const key = `${currentX},${currentY}`;
        
        if (filledPixels.has(key)) continue;
        if (currentX < 0 || currentX >= canvas.width || currentY < 0 || currentY >= canvas.height) continue;
        
        const currentColor = getPixelColor(imageData, currentX, currentY);
        if (!colorsMatch(currentColor, targetColor)) continue;
        
        setPixelColor(imageData, currentX, currentY, fillColor);
        filledPixels.add(key);
        
        pixelsToCheck.push([currentX + 1, currentY]);
        pixelsToCheck.push([currentX - 1, currentY]);
        pixelsToCheck.push([currentX, currentY + 1]);
        pixelsToCheck.push([currentX, currentY - 1]);
    }
    
    ctx.putImageData(imageData, 0, 0);
}

function getPixelColor(imageData, x, y) {
    const index = (Math.floor(y) * imageData.width + Math.floor(x)) * 4;
    return [
        imageData.data[index],
        imageData.data[index + 1],
        imageData.data[index + 2],
        imageData.data[index + 3]
    ];
}

function setPixelColor(imageData, x, y, color) {
    const index = (Math.floor(y) * imageData.width + Math.floor(x)) * 4;
    imageData.data[index] = color[0];
    imageData.data[index + 1] = color[1];
    imageData.data[index + 2] = color[2];
    imageData.data[index + 3] = color[3];
}

function colorsMatch(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
}

function hexToRgba(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b, 255];
}

// Draw star shape
function drawStar(cx, cy, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;
    
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    
    for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;
        
        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
    }
    
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.stroke();
}

// Draw arrow shape
function drawArrow(fromX, fromY, toX, toY) {
    const headLength = currentBrushSize * 3;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    
    // Draw line
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    
    // Draw arrowhead
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
}

// Get shape at position for selection
function getShapeAtPosition(x, y) {
    for (let i = shapes.length - 1; i >= 0; i--) {
        const shape = shapes[i];
        const tolerance = 20;
        
        if (shape.type === 'text') {
            if (x >= shape.x - tolerance && x <= shape.x + 100 &&
                y >= shape.y - shape.size && y <= shape.y + tolerance) {
                return shape;
            }
        } else if (x >= shape.x - tolerance && x <= shape.x + shape.width + tolerance &&
                   y >= shape.y - tolerance && y <= shape.y + shape.height + tolerance) {
            return shape;
        }
    }
    return null;
}

// Redraw all shapes
function redrawShapes() {
    shapes.forEach(shape => {
        renderShape(shape);
    });
}

// Render a single shape
function renderShape(shape) {
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.size;
    ctx.fillStyle = shape.color;
    
    if (shape.type === 'text') {
        ctx.font = `${shape.size}px Arial`;
        ctx.fillText(shape.text, shape.x, shape.y);
    } else if (shape.type === 'line') {
        ctx.beginPath();
        ctx.moveTo(shape.x, shape.y);
        ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
        ctx.stroke();
    } else if (shape.type === 'rectangle') {
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === 'circle') {
        ctx.beginPath();
        const radius = Math.sqrt(shape.width * shape.width + shape.height * shape.height);
        ctx.arc(shape.x, shape.y, radius, 0, Math.PI * 2);
        ctx.stroke();
    } else if (shape.type === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(shape.x, shape.y);
        ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
        ctx.lineTo(shape.x - shape.width, shape.y + shape.height);
        ctx.closePath();
        ctx.stroke();
    } else if (shape.type === 'star') {
        const savedSize = currentBrushSize;
        currentBrushSize = shape.size;
        drawStar(shape.x, shape.y, 5, Math.abs(shape.width) / 2, Math.abs(shape.width) / 4);
        currentBrushSize = savedSize;
    } else if (shape.type === 'arrow') {
        const savedSize = currentBrushSize;
        currentBrushSize = shape.size;
        drawArrow(shape.x, shape.y, shape.x + shape.width, shape.y + shape.height);
        currentBrushSize = savedSize;
    }
}

// Redraw entire canvas
function redrawCanvas() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    redrawShapes();
}

// Start drawing
function startDrawing(e) {
    const pos = getPosition(e);
    
    // Check if clicking on existing shape for movement
    const clickedShape = getShapeAtPosition(pos.x, pos.y);
    if (clickedShape && currentTool !== 'brush' && currentTool !== 'bucket' && currentTool !== 'text') {
        isDragging = true;
        draggedShape = clickedShape;
        dragOffsetX = pos.x - clickedShape.x;
        dragOffsetY = pos.y - clickedShape.y;
        return;
    }
    
    // Handle paint bucket
    if (currentTool === 'bucket') {
        floodFill(Math.floor(pos.x), Math.floor(pos.y), hexToRgba(currentColor));
        return;
    }
    
    // Handle text tool
    if (currentTool === 'text') {
        const text = prompt('Enter text:');
        if (text) {
            shapes.push({
                type: 'text',
                x: pos.x,
                y: pos.y,
                text: text,
                color: currentColor,
                size: currentBrushSize * 4
            });
            redrawCanvas();
        }
        return;
    }
    
    isDrawing = true;
    startX = pos.x;
    startY = pos.y;
    
    // Save canvas state for shapes
    if (currentTool !== 'brush') {
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
}

// Draw
function draw(e) {
    e.preventDefault(); // Prevent scrolling on touch devices
    
    const pos = getPosition(e);
    
    // Handle dragging shapes
    if (isDragging && draggedShape) {
        draggedShape.x = pos.x - dragOffsetX;
        draggedShape.y = pos.y - dragOffsetY;
        redrawCanvas();
        return;
    }
    
    if (!isDrawing) return;
    
    if (currentTool === 'brush') {
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentBrushSize;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    } else {
        // Restore snapshot for shapes
        ctx.putImageData(snapshot, 0, 0);
        redrawShapes();
        
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = currentBrushSize;
        ctx.fillStyle = currentColor;
        
        const width = pos.x - startX;
        const height = pos.y - startY;
        
        if (currentTool === 'line') {
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (currentTool === 'rectangle') {
            ctx.strokeRect(startX, startY, width, height);
        } else if (currentTool === 'circle') {
            ctx.beginPath();
            const radius = Math.sqrt(width * width + height * height);
            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
            ctx.stroke();
        } else if (currentTool === 'triangle') {
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);
            ctx.lineTo(startX - (pos.x - startX), pos.y);
            ctx.closePath();
            ctx.stroke();
        } else if (currentTool === 'star') {
            drawStar(startX, startY, 5, Math.abs(width) / 2, Math.abs(width) / 4);
        } else if (currentTool === 'arrow') {
            drawArrow(startX, startY, pos.x, pos.y);
        }
    }
}

// Stop drawing
function stopDrawing(e) {
    if (isDragging) {
        isDragging = false;
        draggedShape = null;
        return;
    }
    
    if (isDrawing && currentTool !== 'brush') {
        const pos = getPosition(e);
        const width = pos.x - startX;
        const height = pos.y - startY;
        
        // Save the shape
        const shape = {
            type: currentTool,
            x: startX,
            y: startY,
            width: width,
            height: height,
            color: currentColor,
            size: currentBrushSize
        };
        shapes.push(shape);
    }
    
    if (isDrawing) {
        ctx.closePath();
        isDrawing = false;
    }
}

// Mouse events
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Touch events
canvas.addEventListener('touchstart', startDrawing);
canvas.addEventListener('touchmove', draw);
canvas.addEventListener('touchend', stopDrawing);
canvas.addEventListener('touchcancel', stopDrawing);

// Clear canvas
clearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear the canvas?')) {
        shapes = [];
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
});

// Save canvas as PNG
saveBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    link.download = `drawing-${timestamp}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Keyboard shortcut: Ctrl+Z to clear canvas
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        shapes = [];
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
});

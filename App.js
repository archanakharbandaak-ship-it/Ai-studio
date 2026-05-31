import express from 'express';
import multer from 'multer';

const app = express();
const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Middleware for parsing JSON and Form Data
app.use(express.json());
const upload = multer({ dest: 'uploads/' });

// ==========================================================
// 1. BACKEND API ENDPOINTS
// ==========================================================

// Vibe Coding Engine: Compiles natural language into an executable web app
app.post('/api/vibe-code', async (req, res) => {
    const { prompt } = req.body;

    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_actual_gemini_api_key_here') {
        return res.status(500).json({ error: 'Missing GEMINI_API_KEY environment variable on the server.' });
    }
    if (!prompt) return res.status(400).json({ error: 'No instructions provided.' });

    try {
        const systemInstruction = `
            You are an advanced "vibe coding" game compiler engine.
            The user wants to build or modify a simple web game based purely on their "vibe".
            Generate a completely self-contained HTML page containing ALL embedded CSS styles and JavaScript canvas game logic.
            CRITICAL: Do NOT wrap your response in markdown block tags (like \`\`\`html). 
            Start directly with <!DOCTYPE html> and end with </html>. 
            Make it modern, beautifully colored, responsive, interactive, and completely bug-free.
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: `${systemInstruction}\n\nUser Game Request: ${prompt}` }] }]
            })
        });

        const data = await response.json();
        let generatedCode = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

        // Fallback cleanup regex filter just in case the LLM breaks syntax constraints
        generatedCode = generatedCode.replace(/```html/gi, '').replace(/```/g, '').trim();

        res.json({ success: true, code: generatedCode });
    } catch (error) {
        console.error('Vibe Engine Error:', error);
        res.status(500).json({ error: 'Vibe compile breakdown. Check backend logs.' });
    }
});

// Image Generator Pipeline (Simulated Production Environment)
app.post('/api/generate-image', (req, res) => {
    // Simulated delivery payload. Swap with an active Stable Diffusion/DALL-E endpoint array if desired.
    setTimeout(() => {
        res.json({ 
            success: true, 
            imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80' 
        });
    }, 1200);
});

// 2D Image to 3D OBJ/GLTF Mesh Pipeline (Simulated Production Environment)
app.post('/api/convert-3d', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No reference file uploaded.' });
    
    // Simulates an object engine returning a 3D GLB file vector matrix space.
    setTimeout(() => {
        res.json({ 
            success: true, 
            modelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb' 
        });
    }, 2000);
});


// ==========================================================
// 2. EMBEDDED FRONTEND UI APPLICATION LAYER
// ==========================================================
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>AI Multi-Studio Workspace</title>
            <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js"></script>
            <style>
                :root {
                    --bg: #0b0f19;
                    --sidebar: #131b2e;
                    --accent: #7c3aed;
                    --accent-bright: #a78bfa;
                    --card: #1e293b;
                    --text: #f8fafc;
                }
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body {
                    font-family: system-ui, -apple-system, sans-serif;
                    background-color: var(--bg);
                    color: var(--text);
                    display: flex;
                    height: 100vh;
                    overflow: hidden;
                }
                aside {
                    width: 280px;
                    background-color: var(--sidebar);
                    border-right: 1px solid #233554;
                    display: flex;
                    flex-direction: column;
                    padding: 25px 15px;
                }
                aside h1 {
                    font-size: 1.1rem;
                    text-transform: uppercase;
                    letter-spacing: 2px;
                    margin-bottom: 35px;
                    color: var(--accent-bright);
                    text-align: center;
                }
                .tab-btn {
                    background: transparent;
                    border: none;
                    color: #94a3b8;
                    padding: 14px 18px;
                    text-align: left;
                    font-size: 0.95rem;
                    font-weight: 500;
                    cursor: pointer;
                    border-radius: 8px;
                    margin-bottom: 10px;
                    transition: all 0.2s ease;
                }
                .tab-btn:hover, .tab-btn.active {
                    background-color: var(--accent);
                    color: white;
                }
                main {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                }
                .studio-pane {
                    flex: 1;
                    padding: 40px;
                    display: none;
                    overflow-y: auto;
                }
                .studio-pane.active { display: block; }
                h2 { font-size: 1.7rem; margin-bottom: 8px; font-weight: 600; }
                p.subtitle { color: #64748b; margin-bottom: 30px; font-size: 0.95rem; }
                
                .input-row {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 30px;
                    max-width: 700px;
                }
                input[type="text"] {
                    flex: 1;
                    padding: 14px 16px;
                    background: #020617;
                    border: 1px solid #334155;
                    border-radius: 8px;
                    color: white;
                    font-size: 0.95rem;
                }
                input[type="text"]:focus { outline: 1px solid var(--accent-bright); }
                input[type="file"] {
                    background: #020617;
                    border: 1px solid #334155;
                    padding: 10px;
                    border-radius: 8px;
                    color: #94a3b8;
                }
                button.action-btn {
                    background-color: var(--accent);
                    color: white;
                    border: none;
                    padding: 14px 28px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                    font-size: 0.95rem;
                    white-space: nowrap;
                    transition: background 0.2s;
                }
                button.action-btn:hover { background-color: #6d28d9; }
                
                .viewport {
                    width: 100%;
                    height: 500px;
                    background: #020617;
                    border-radius: 12px;
                    border: 1px dashed #334155;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    overflow: hidden;
                }
                iframe { width: 100%; height: 100%; border: none; background: #fff; }
                model-viewer { width: 100%; height: 100%; }
                .viewport img { max-width: 100%; max-height: 100%; object-fit: contain; }
                
                .loader {
                    display: none;
                    flex-direction: column;
                    align-items: center;
                    gap: 15px;
                    color: var(--accent-bright);
                    font-weight: 500;
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 4px solid #1e293b;
                    border-top: 4px solid var(--accent-bright);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            </style>
        </head>
        <body>

            <aside>
                <h1>AI Studio Engine</h1>
                <button class="tab-btn active" onclick="switchTab('tab-images', this)">🖼️ Image Generator</button>
                <button class="tab-btn" onclick="switchTab('tab-vibe', this)">🎮 Vibe Game Studio</button>
                <button class="tab-btn" onclick="switchTab('tab-3d', this)">📦 Image to 3D Mesh</button>
            </aside>

            <main>
                <section id="tab-images" class="studio-pane active">
                    <h2>AI Image Generation Lab</h2>
                    <p class="subtitle">Convert descriptive language arrays into graphical asset outputs.</p>
                    <div class="input-row">
                        <input type="text" id="imgPrompt" placeholder="Cinematic concept art of an ancient deep sea biome, bioluminescent glowing plants...">
                        <button class="action-btn" onclick="runImageGen()">Generate Asset</button>
                    </div>
                    <div class="viewport" id="view-img">
                        <div class="loader" id="load-img"><div class="spinner"></div>Running diffusion models...</div>
                        <img id="output-img" src="" style="display:none;">
                    </div>
                </section>

                <section id="tab-vibe" class="studio-pane">
                    <h2>Vibe Coding Game Studio</h2>
                    <p class="subtitle">Describe game rules, features, or behaviors in plain english. The engine injects active runtime dynamically.</p>
                    <div class="input-row">
                        <input type="text" id="vibePrompt" placeholder="A retro space invaders game where the player controls a triangle and shoots glowing falling spheres...">
                        <button class="action-btn" onclick="runVibeCompiler()">Compile Code & Play</button>
                    </div>
                    <div class="viewport" id="view-vibe">
                        <div class="loader" id="load-vibe"><div class="spinner"></div>Synthesizing neural logic structures...</div>
                        <iframe id="output-game" style="display:none;"></iframe>
                    </div>
                </section>

                <section id="tab-3d" class="studio-pane">
                    <h2>Image to 3D Model Converter</h2>
                    <p class="subtitle">Pass standard 2D vector layouts into spatial model estimations.</p>
                    <div class="input-row">
                        <input type="file" id="meshFile" accept="image/*">
                        <button class="action-btn" onclick="run3DConverter()">Convert to Mesh</button>
                    </div>
                    <div class="viewport" id="view-3d">
                        <div class="loader" id="load-3d"><div class="spinner"></div>Calculating geometric spatial points...</div>
                        <model-viewer id="output-3d" camera-controls auto-rotate shadow-intensity="1" style="display:none;"></model-viewer>
                    </div>
                </section>
            </main>

            <script>
                function switchTab(targetId, btnEl) {
                    document.querySelectorAll('.studio-pane').forEach(el => el.classList.remove('active'));
                    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
                    document.getElementById(targetId).classList.add('active');
                    btnEl.classList.add('active');
                }

                async function runImageGen() {
                    const prompt = document.getElementById('imgPrompt').value;
                    const loader = document.getElementById('load-img');
                    const output = document.getElementById('output-img');

                    if(!prompt) return alert('Enter an asset prompt first.');
                    loader.style.display = 'flex'; output.style.display = 'none';

                    try {
                        const res = await fetch('/api/generate-image', {
                            method: 'POST',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({ prompt })
                        });
                        const data = await res.json();
                        output.src = data.imageUrl;
                        output.style.display = 'block';
                    } catch(e) { alert('Error generating image asset.'); }
                    loader.style.display = 'none';
                }

                async function runVibeCompiler() {
                    const prompt = document.getElementById('vibePrompt').value;
                    const loader = document.getElementById('load-vibe');
                    const iframe = document.getElementById('output-game');

                    if(!prompt) return alert('Describe the game vibe you want built.');
                    loader.style.display = 'flex'; iframe.style.display = 'none';

                    try {
                        const res = await fetch('/api/vibe-code', {
                            method: 'POST',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({ prompt })
                        });
                        const data = await res.json();
                        
                        if(data.error) { alert(data.error); loader.style.display = 'none'; return; }

                        iframe.style.display = 'block';
                        const doc = iframe.contentWindow.document;
                        doc.open();
                        doc.write(data.code);
                        doc.close();
                    } catch(e) { alert('Failed compilation route pipeline.'); }
                    loader.style.display = 'none';
                }

                async function run3DConverter() {
                    const fileInput = document.getElementById('meshFile');
                    const loader = document.getElementById('load-3d');
                    const viewer = document.getElementById('output-3d');

                    if(fileInput.files.length === 0) return alert('Please upload a source image map.');
                    loader.style.display = 'flex'; viewer.style.display = 'none';

                    const formData = new FormData();
                    formData.append('image', fileInput.files[0]);

                    try {
                        const res = await fetch('/api/convert-3d', { method: 'POST', body: formData });
                        const data = await res.json();
                        viewer.setAttribute('src', data.modelUrl);
                        viewer.style.display = 'block';
                    } catch(e) { alert('Error running point clouds conversion.'); }
                    loader.style.display = 'none';
                }
            </script>
        </body>
        </html>
    `);
});

app.listen(PORT, () => {
    console.log(`\n🚀 AI All-In-One Hub Live! Open your web browser to: http://localhost:${PORT}\n`);
});

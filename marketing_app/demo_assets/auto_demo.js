
// Auto Demo Feature for Marketing Intelligence App
// Version 2.1 - Dynamic element detection without modifying app.py

class AutoDemo {
    constructor() {
        this.scenes = [];
        this.currentScene = 0;
        this.isRecording = false;
        this.isPaused = false;
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.audioContext = null;
        this.mediaStreamDestination = null;
        this.speechSynthesis = window.speechSynthesis;
        this.mode = 'bot';
        this.startTime = null;
        this.pausedDuration = 0;
        this.lastPauseTime = null;
        this.captionsEnabled = true;
        this.stream = null;
        this.micStream = null;
    }

    async init() {
        console.log('Auto Demo initializing...');

        // Load demo script from embedded YAML
        if (window.DEMO_SCRIPT_YAML) {
            this.scenes = this.parseYAML(window.DEMO_SCRIPT_YAML);
            console.log('Loaded', this.scenes.length, 'scenes');
        } else {
            console.error('Demo script not found');
            return;
        }

        // Create UI
        this.createUI();

        // Wait for Streamlit to render, then add dynamic IDs
        setTimeout(() => this.addDynamicDemoIds(), 2000);
    }

    parseYAML(yamlText) {
        const scenes = [];
        const lines = yamlText.split('\n');
        let currentScene = null;
        let inText = false;
        let textBuffer = '';

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i];
            const trimmed = line.trim();

            if (trimmed.startsWith('- id:')) {
                if (currentScene) {
                    if (textBuffer) currentScene.text = textBuffer.trim();
                    scenes.push(currentScene);
                    textBuffer = '';
                    inText = false;
                }
                currentScene = { id: parseInt(trimmed.split(':')[1].trim()) };
            } else if (currentScene) {
                if (trimmed.startsWith('page:')) {
                    currentScene.page = trimmed.split('page:')[1].trim().replace(/['"]/g, '');
                } else if (trimmed.startsWith('text:')) {
                    inText = true;
                    textBuffer = trimmed.substring(trimmed.indexOf(':') + 1).trim().replace(/^['"]|['"]$/g, '');
                } else if (inText && !trimmed.startsWith('element:') && !trimmed.startsWith('action:') && !trimmed.startsWith('duration_estimate:')) {
                    textBuffer += ' ' + trimmed.replace(/^['"]|['"]$/g, '');
                } else if (trimmed.startsWith('element:')) {
                    if (textBuffer) {
                        currentScene.text = textBuffer.trim();
                        textBuffer = '';
                        inText = false;
                    }
                    const elem = trimmed.split('element:')[1].trim();
                    currentScene.element = (elem === 'None' || elem === 'null') ? null : elem.replace(/['"\[\]]/g, '');
                } else if (trimmed.startsWith('action:')) {
                    const action = trimmed.split('action:')[1].trim();
                    currentScene.action = (action === 'None' || action === 'null') ? null : action;
                } else if (trimmed.startsWith('duration_estimate:')) {
                    currentScene.duration = trimmed.split(':')[1].trim().replace(/['"]/g, '');
                }
            }
        }

        if (currentScene) {
            if (textBuffer) currentScene.text = textBuffer.trim();
            scenes.push(currentScene);
        }

        return scenes;
    }

    addDynamicDemoIds() {
        console.log('Adding dynamic demo IDs to elements...');

        // Map Streamlit elements to demo IDs
        const mappings = [
            // Executive Dashboard
            { 
                selector: '[data-testid="stMetricValue"]', 
                id: 'kpi-metrics',
                condition: () => this.isOnPage('Executive Dashboard'),
                wrapper: 3  // Wrap parent container
            },
            { 
                selector: '.js-plotly-plot', 
                id: 'campaign-funnel',
                condition: () => this.isOnPage('Executive Dashboard'),
                index: 0
            },
            { 
                selector: '[data-testid="stSelectbox"]', 
                id: 'segment-selector',
                condition: () => this.isOnPage('Executive Dashboard'),
                index: 0
            },

            // Campaign Intelligence
            { 
                selector: '[data-testid="stSelectbox"]', 
                id: 'campaign-selector',
                condition: () => this.isOnPage('Campaign Intelligence'),
                index: 0
            },
            { 
                selector: '[data-testid="stMetricValue"]', 
                id: 'campaign-metrics',
                condition: () => this.isOnPage('Campaign Intelligence'),
                wrapper: 2
            },
            { 
                selector: '.js-plotly-plot', 
                id: 'performance-trend',
                condition: () => this.isOnPage('Campaign Intelligence'),
                index: 0
            },

            // Customer Insights
            { 
                selector: '.js-plotly-plot', 
                id: 'customer-distribution',
                condition: () => this.isOnPage('Customer Insights'),
                index: 0
            },

            // GenAI Copy Studio
            { 
                selector: '.mi-pipeline', 
                id: 'copy-pipeline',
                condition: () => this.isOnPage('GenAI Copy Studio')
            },
            { 
                selector: '[data-testid="stMetricValue"]', 
                id: 'campaign-context',
                condition: () => this.isOnPage('GenAI Copy Studio'),
                wrapper: 2
            },
            { 
                selector: '[data-testid="stSelectbox"]', 
                id: 'generation-config',
                condition: () => this.isOnPage('GenAI Copy Studio'),
                wrapper: 3
            },
            { 
                selector: 'button', 
                id: 'generate-button',
                condition: () => this.isOnPage('GenAI Copy Studio'),
                textContains: 'Generate Email'
            },
            { 
                selector: 'button', 
                id: 'compliance-button',
                condition: () => this.isOnPage('GenAI Copy Studio'),
                textContains: 'Run Compliance Check'
            },

            // Compliance Review
            { 
                selector: '[data-testid="stSelectbox"]', 
                id: 'review-filters',
                condition: () => this.isOnPage('Compliance Review'),
                wrapper: 2
            },

            // Streaming Monitor
            { 
                selector: '[data-testid="stMetricValue"]', 
                id: 'streaming-stats',
                condition: () => this.isOnPage('Streaming Monitor'),
                wrapper: 2
            }
        ];

        let added = 0;
        mappings.forEach(mapping => {
            try {
                const elements = document.querySelectorAll(mapping.selector);
                if (elements.length === 0) return;

                let targetIndex = mapping.index || 0;
                if (targetIndex >= elements.length) return;

                let target = elements[targetIndex];

                // Filter by text content if specified
                if (mapping.textContains) {
                    const matching = Array.from(elements).find(el => 
                        el.textContent.includes(mapping.textContains)
                    );
                    if (!matching) return;
                    target = matching;
                }

                // Wrap in parent container if specified
                if (mapping.wrapper) {
                    for (let i = 0; i < mapping.wrapper; i++) {
                        if (target.parentElement) {
                            target = target.parentElement;
                        }
                    }
                }

                if (target && !target.hasAttribute('data-demo-id')) {
                    target.setAttribute('data-demo-id', mapping.id);
                    added++;
                }
            } catch (e) {
                console.warn('Error adding demo ID:', mapping.id, e);
            }
        });

        console.log('Added', added, 'demo IDs');
    }

    isOnPage(pageName) {
        // Check if we're on the specified page by looking at active radio button
        const sidebar = document.querySelector('[data-testid="stSidebar"]');
        if (!sidebar) return false;

        const activeRadio = sidebar.querySelector('input[type="radio"]:checked');
        if (!activeRadio) return false;

        const label = activeRadio.closest('label');
        return label && label.textContent.includes(pageName);
    }

    createUI() {
        const button = document.createElement('button');
        button.id = 'auto-demo-button';
        button.innerHTML = '🎬 Auto Demo';
        button.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 999999;
            padding: 10px 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            transition: all 0.3s ease;
        `;

        button.onmouseover = () => {
            button.style.transform = 'translateY(-2px)';
            button.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
        };
        button.onmouseout = () => {
            button.style.transform = 'translateY(0)';
            button.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
        };

        button.onclick = () => this.showPanel();

        document.body.appendChild(button);
        console.log('Auto Demo button created');
    }

    showPanel() {
        const overlay = document.createElement('div');
        overlay.id = 'demo-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            z-index: 1000000;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(4px);
        `;

        const panel = document.createElement('div');
        panel.style.cssText = `
            background: white;
            border-radius: 16px;
            padding: 32px;
            max-width: 520px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        `;

        panel.innerHTML = `
            <h2 style="margin: 0 0 24px 0; font-size: 24px; color: #1a202c;">🎬 Auto Demo</h2>

            <div style="margin-bottom: 24px;">
                <label style="display: block; margin-bottom: 16px; cursor: pointer;">
                    <input type="radio" name="demo-mode" value="bot" checked style="margin-right: 8px;">
                    <strong>Bot narrates</strong> — Automated tour with synthesized voice
                </label>
                <p style="margin: 8px 0 0 28px; font-size: 13px; color: #666; line-height: 1.5;">
                    The bot runs the whole tour automatically. Microphone off. Bot voice will be audible during recording.
                </p>

                <label style="display: block; margin: 20px 0 0 0; cursor: pointer;">
                    <input type="radio" name="demo-mode" value="manual" style="margin-right: 8px;">
                    <strong>I present</strong> — Manual tour with your voice
                </label>
                <p style="margin: 8px 0 0 28px; font-size: 13px; color: #666; line-height: 1.5;">
                    You click through and narrate. Your microphone will be recorded with noise suppression.
                </p>
            </div>

            <div style="margin-bottom: 24px; padding: 12px; background: #fef3c7; border-radius: 8px; border-left: 4px solid #f59e0b;">
                <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
                    <strong>⚠️ Audio Note:</strong> For best results in Bot mode, select "Browser tab" and check "Share tab audio" in the screen picker.
                </p>
            </div>

            <div style="margin-bottom: 24px;">
                <label style="display: flex; align-items: center; cursor: pointer;">
                    <input type="checkbox" id="captions-toggle" checked style="margin-right: 8px;">
                    <span>Show captions during recording</span>
                </label>
            </div>

            <div style="display: flex; gap: 12px;">
                <button id="start-demo-btn" style="
                    flex: 1;
                    padding: 12px 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                ">Start Recording</button>
                <button id="cancel-demo-btn" style="
                    padding: 12px 24px;
                    background: #e2e8f0;
                    color: #4a5568;
                    border: none;
                    border-radius: 8px;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                ">Cancel</button>
            </div>
        `;

        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        document.getElementById('start-demo-btn').onclick = () => {
            const mode = document.querySelector('input[name="demo-mode"]:checked').value;
            this.captionsEnabled = document.getElementById('captions-toggle').checked;
            overlay.remove();
            this.startRecording(mode);
        };

        document.getElementById('cancel-demo-btn').onclick = () => {
            overlay.remove();
        };

        overlay.onclick = (e) => {
            if (e.target === overlay) overlay.remove();
        };
    }

    async startRecording(mode) {
        this.mode = mode;
        this.currentScene = 0;
        this.recordedChunks = [];

        try {
            this.stream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    width: { ideal: 1366 },
                    height: { ideal: 768 },
                    frameRate: { ideal: 30 }
                },
                audio: true,
                selfBrowserSurface: 'include',
                surfaceSwitching: 'include',
                systemAudio: 'exclude'
            });

            const videoTrack = this.stream.getVideoTracks()[0];
            const settings = videoTrack.getSettings();
            console.log('Recording:', settings.width, 'x', settings.height);

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.mediaStreamDestination = this.audioContext.createMediaStreamDestination();

            const audioTracks = this.stream.getAudioTracks();
            if (audioTracks.length > 0) {
                const screenAudioSource = this.audioContext.createMediaStreamSource(
                    new MediaStream(audioTracks)
                );
                screenAudioSource.connect(this.mediaStreamDestination);
            }

            if (mode === 'manual') {
                try {
                    this.micStream = await navigator.mediaDevices.getUserMedia({
                        audio: {
                            echoCancellation: true,
                            noiseSuppression: true,
                            autoGainControl: true
                        }
                    });

                    const micSource = this.audioContext.createMediaStreamSource(this.micStream);
                    micSource.connect(this.mediaStreamDestination);
                } catch (micError) {
                    console.warn('Microphone access denied:', micError);
                }
            }

            const combinedStream = new MediaStream([
                ...this.stream.getVideoTracks(),
                ...this.mediaStreamDestination.stream.getAudioTracks()
            ]);

            let mimeType = 'video/webm;codecs=vp9';
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'video/webm;codecs=vp8';
            }
            if (!MediaRecorder.isTypeSupported(mimeType)) {
                mimeType = 'video/webm';
            }

            this.mediaRecorder = new MediaRecorder(combinedStream, {
                mimeType: mimeType,
                videoBitsPerSecond: 2500000
            });

            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                this.saveRecording();
            };

            this.stream.getVideoTracks()[0].onended = () => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            };

            this.mediaRecorder.start(100);
            this.isRecording = true;
            this.startTime = Date.now();

            this.showRecordingUI();

            if (mode === 'bot') {
                await this.wait(500);
                await this.runBotTour();
            }

        } catch (err) {
            console.error('Error starting recording:', err);
            alert('Failed to start recording. Please ensure you granted screen sharing permission.');
        }
    }

    showRecordingUI() {
        const ui = document.createElement('div');
        ui.id = 'recording-ui';
        ui.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 999999;
            background: rgba(220, 38, 38, 0.95);
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
            min-width: 200px;
        `;

        const timerHtml = `
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                <div style="width: 12px; height: 12px; background: white; border-radius: 50%; animation: pulse 1.5s ease-in-out infinite;"></div>
                <span style="font-weight: 600; font-size: 16px;" id="recording-timer">0:00</span>
            </div>
        `;

        const buttonsHtml = this.mode === 'manual' ? `
            <div style="display: flex; gap: 8px; margin-top: 12px;">
                <button id="pause-btn" style="
                    flex: 1;
                    padding: 8px 12px;
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    border-radius: 6px;
                    font-size: 13px;
                    cursor: pointer;
                ">⏸ Pause</button>
                <button id="stop-btn" style="
                    flex: 1;
                    padding: 8px 12px;
                    background: rgba(255, 255, 255, 0.9);
                    color: #dc2626;
                    border: none;
                    border-radius: 6px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                ">⏹ Stop & Save</button>
            </div>
        ` : '<div style="font-size: 13px; opacity: 0.9; margin-top: 8px;">Bot is narrating...</div>';

        ui.innerHTML = timerHtml + buttonsHtml;
        document.body.appendChild(ui);

        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.3; }
            }
        `;
        document.head.appendChild(style);

        this.timerInterval = setInterval(() => {
            if (!this.isPaused) {
                const elapsed = Math.floor((Date.now() - this.startTime - this.pausedDuration) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                const timerEl = document.getElementById('recording-timer');
                if (timerEl) {
                    timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                }
            }
        }, 1000);

        if (this.mode === 'manual') {
            const pauseBtn = document.getElementById('pause-btn');
            const stopBtn = document.getElementById('stop-btn');
            if (pauseBtn) pauseBtn.onclick = () => this.togglePause();
            if (stopBtn) stopBtn.onclick = () => this.stopRecording();
        }
    }

    async runBotTour() {
        console.log('Starting bot tour...');

        for (let i = 0; i < this.scenes.length; i++) {
            if (!this.isRecording) break;

            this.currentScene = i;
            const scene = this.scenes[i];
            console.log(`Scene ${i + 1}/${this.scenes.length}:`, scene.page);

            if (i === 0 || scene.page !== this.scenes[i - 1].page) {
                await this.navigateToPage(scene.page);
                await this.wait(1500);
                // Re-add demo IDs after page change
                this.addDynamicDemoIds();
                await this.wait(500);
            }

            if (scene.element) {
                this.highlightElement(scene.element);
            }

            if (scene.text) {
                await this.speakText(scene.text);
            }

            if (scene.action) {
                await this.performAction(scene.action);
                await this.wait(600);
            }

            this.removeHighlight();
            await this.wait(400);
        }

        console.log('Tour complete');
        await this.wait(1000);
        this.stopRecording();
    }

    async navigateToPage(pageName) {
        const sidebar = document.querySelector('[data-testid="stSidebar"]');
        if (!sidebar) return;

        const labels = Array.from(sidebar.querySelectorAll('label'));
        const targetLabel = labels.find(label => label.textContent.includes(pageName));

        if (targetLabel) {
            const radio = targetLabel.querySelector('input[type="radio"]');
            if (radio && !radio.checked) {
                radio.click();
                await this.wait(1000);
            }
        }
    }

    highlightElement(selector) {
        this.removeHighlight();

        // Clean selector - remove data-demo-id= prefix if present
        const cleanSelector = selector.replace('data-demo-id=', '[data-demo-id="') + (selector.includes('[') ? '' : '"]');

        const element = document.querySelector(cleanSelector);
        if (!element) {
            console.warn('Element not found:', cleanSelector);
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = 'demo-highlight';
        overlay.style.cssText = `
            position: absolute;
            pointer-events: none;
            border: 3px solid #fbbf24;
            border-radius: 8px;
            box-shadow: 0 0 0 4px rgba(251, 191, 36, 0.3), 0 0 20px rgba(251, 191, 36, 0.5);
            z-index: 999998;
            transition: all 0.3s ease;
        `;

        const rect = element.getBoundingClientRect();
        overlay.style.left = (rect.left + window.scrollX - 8) + 'px';
        overlay.style.top = (rect.top + window.scrollY - 8) + 'px';
        overlay.style.width = (rect.width + 16) + 'px';
        overlay.style.height = (rect.height + 16) + 'px';

        document.body.appendChild(overlay);
    }

    removeHighlight() {
        const existing = document.getElementById('demo-highlight');
        if (existing) existing.remove();
    }

    async speakText(text) {
        return new Promise((resolve) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.95;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            const voices = this.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => 
                v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Samantha'))
            ) || voices.find(v => v.lang.startsWith('en'));

            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            if (this.captionsEnabled) {
                this.showCaption(text);
            }

            utterance.onend = () => {
                this.hideCaption();
                resolve();
            };

            utterance.onerror = (event) => {
                console.error('Speech error:', event);
                this.hideCaption();
                resolve();
            };

            this.speechSynthesis.speak(utterance);
        });
    }

    showCaption(text) {
        this.hideCaption();

        const caption = document.createElement('div');
        caption.id = 'demo-caption';
        caption.style.cssText = `
            position: fixed;
            bottom: 60px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.85);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            max-width: 80%;
            text-align: center;
            z-index: 999997;
            line-height: 1.5;
        `;
        caption.textContent = text;
        document.body.appendChild(caption);
    }

    hideCaption() {
        const existing = document.getElementById('demo-caption');
        if (existing) existing.remove();
    }

    async performAction(action) {
        if (typeof action === 'string' && action !== 'None' && action !== 'null') {
            try {
                action = JSON.parse(action.replace(/'/g, '"'));
            } catch (e) {
                return;
            }
        }

        if (!action || typeof action !== 'object' || !action.type) return;

        switch (action.type) {
            case 'navigate':
                if (action.page) {
                    await this.navigateToPage(action.page);
                }
                break;
            case 'click':
            case 'select':
                await this.wait(500);
                break;
        }
    }

    togglePause() {
        if (this.isPaused) {
            this.isPaused = false;
            this.pausedDuration += Date.now() - this.lastPauseTime;
            this.mediaRecorder.resume();
            const btn = document.getElementById('pause-btn');
            if (btn) btn.textContent = '⏸ Pause';
        } else {
            this.isPaused = true;
            this.lastPauseTime = Date.now();
            this.mediaRecorder.pause();
            const btn = document.getElementById('pause-btn');
            if (btn) btn.textContent = '▶ Resume';
        }
    }

    stopRecording() {
        if (!this.isRecording) return;

        console.log('Stopping recording...');
        this.isRecording = false;

        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.cancel();
        }

        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }

        if (this.micStream) {
            this.micStream.getTracks().forEach(track => track.stop());
        }

        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
        }

        clearInterval(this.timerInterval);
        const ui = document.getElementById('recording-ui');
        if (ui) ui.remove();
        this.removeHighlight();
        this.hideCaption();
    }

    saveRecording() {
        console.log('Saving recording...', this.recordedChunks.length, 'chunks');

        const blob = new Blob(this.recordedChunks, {
            type: this.mediaRecorder.mimeType
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;

        const extension = this.mediaRecorder.mimeType.includes('mp4') ? 'mp4' : 'webm';
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        a.download = `marketing-intelligence-demo-${timestamp}.${extension}`;

        document.body.appendChild(a);
        a.click();

        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);

        alert(`✓ Demo recording saved!\n\nFile: ${a.download}\nSize: ${(blob.size / 1024 / 1024).toFixed(1)} MB\n\nCheck your downloads folder.`);
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize
(function() {
    function initDemo() {
        if (window.autoDemo) return;
        window.autoDemo = new AutoDemo();
        window.autoDemo.init();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDemo);
    } else {
        initDemo();
    }
})();

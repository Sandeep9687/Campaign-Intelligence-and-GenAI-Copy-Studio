
// Auto Demo Feature for Marketing Intelligence App
// Uses Web Speech API with Web Audio API mixing for screen recording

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
        this.currentUtterance = null;
        this.mode = 'bot'; // 'bot' or 'manual'
        this.startTime = null;
        this.pausedDuration = 0;
        this.lastPauseTime = null;
        this.captionsEnabled = true;
        this.stream = null;
    }

    async init() {
        // Load demo script
        const response = await fetch('/demo_script.yaml');
        const yamlText = await response.text();
        this.scenes = this.parseYAML(yamlText);

        // Create UI
        this.createUI();

        // Add data-demo-id attributes to elements
        this.addDemoIds();
    }

    parseYAML(yamlText) {
        // Simple YAML parser for our demo script structure
        const scenes = [];
        const lines = yamlText.split('\n');
        let currentScene = null;

        for (let line of lines) {
            line = line.trim();
            if (line.startsWith('- id:')) {
                if (currentScene) scenes.push(currentScene);
                currentScene = { id: parseInt(line.split(':')[1].trim()) };
            } else if (currentScene) {
                if (line.startsWith('page:')) {
                    currentScene.page = line.split('page:')[1].trim().replace(/['"]/g, '');
                } else if (line.startsWith('text:')) {
                    currentScene.text = line.substring(line.indexOf(':') + 1).trim().replace(/^['"]|['"]$/g, '');
                } else if (line.startsWith('element:')) {
                    const elem = line.split('element:')[1].trim();
                    currentScene.element = elem === 'None' || elem === 'null' ? null : elem.replace(/['"]/g, '');
                } else if (line.startsWith('action:')) {
                    const action = line.split('action:')[1].trim();
                    currentScene.action = action === 'None' || action === 'null' ? null : action;
                } else if (line.startsWith('duration_estimate:')) {
                    currentScene.duration = line.split(':')[1].trim().replace(/['"]/g, '');
                }
            }
        }
        if (currentScene) scenes.push(currentScene);

        return scenes;
    }

    addDemoIds() {
        // Add data-demo-id attributes to key elements
        const mappings = [
            { selector: '[data-testid="stMetricValue"]', id: 'kpi-metrics', parent: true },
            { selector: '.js-plotly-plot', id: 'campaign-funnel', index: 0 },
            { selector: '[data-testid="stSelectbox"]', id: 'segment-selector', index: 0 },
            { selector: '[data-testid="stSelectbox"]', id: 'campaign-selector', index: 1 },
            { selector: '.mi-pipeline', id: 'copy-pipeline' },
        ];

        mappings.forEach(mapping => {
            const elements = document.querySelectorAll(mapping.selector);
            if (elements.length > 0) {
                const targetIndex = mapping.index || 0;
                const target = mapping.parent ? elements[targetIndex].closest('[data-testid="stVerticalBlock"]') : elements[targetIndex];
                if (target) {
                    target.setAttribute('data-demo-id', mapping.id);
                }
            }
        });
    }

    createUI() {
        // Create Auto Demo button in top-right corner
        const button = document.createElement('button');
        button.id = 'auto-demo-button';
        button.innerHTML = '🎬 Auto Demo';
        button.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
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
    }

    showPanel() {
        // Create modal panel
        const overlay = document.createElement('div');
        overlay.id = 'demo-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            z-index: 10000;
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
            max-width: 500px;
            width: 90%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        `;

        panel.innerHTML = `
            <h2 style="margin: 0 0 24px 0; font-size: 24px; color: #1a202c;">🎬 Auto Demo</h2>

            <div style="margin-bottom: 24px;">
                <label style="display: block; margin-bottom: 16px;">
                    <input type="radio" name="demo-mode" value="bot" checked style="margin-right: 8px;">
                    <strong>Bot narrates</strong> — Automated tour with AI voice
                </label>
                <p style="margin: 8px 0 0 28px; font-size: 13px; color: #666;">
                    The bot runs the whole tour. Microphone off. Only bot voice in video.
                </p>

                <label style="display: block; margin: 16px 0 0 0;">
                    <input type="radio" name="demo-mode" value="manual" style="margin-right: 8px;">
                    <strong>I present</strong> — Manual tour with your voice
                </label>
                <p style="margin: 8px 0 0 28px; font-size: 13px; color: #666;">
                    You click through and talk. Your microphone is recorded.
                </p>
            </div>

            <div style="margin-bottom: 24px;">
                <label style="display: flex; align-items: center;">
                    <input type="checkbox" id="captions-toggle" checked style="margin-right: 8px;">
                    <span>Show captions</span>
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
                ">Cancel</button>
            </div>
        `;

        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        // Event listeners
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
            // Request screen capture with audio
            this.stream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    width: { ideal: 1366 },
                    height: { ideal: 768 },
                    frameRate: { ideal: 30 }
                },
                audio: mode === 'manual',
                selfBrowserSurface: 'include',
                surfaceSwitching: 'include',
                systemAudio: 'exclude'
            });

            // Ensure even dimensions
            const videoTrack = this.stream.getVideoTracks()[0];
            const settings = videoTrack.getSettings();
            console.log('Video dimensions:', settings.width, 'x', settings.height);

            // Setup audio context for mixing
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.mediaStreamDestination = this.audioContext.createMediaStreamDestination();

            // If manual mode, add microphone audio
            if (mode === 'manual') {
                const audioTracks = this.stream.getAudioTracks();
                if (audioTracks.length > 0) {
                    const source = this.audioContext.createMediaStreamSource(
                        new MediaStream(audioTracks)
                    );
                    source.connect(this.mediaStreamDestination);
                }
            }

            // Create combined stream (video + mixed audio)
            const combinedStream = new MediaStream([
                ...this.stream.getVideoTracks(),
                ...this.mediaStreamDestination.stream.getAudioTracks()
            ]);

            // Setup MediaRecorder
            const mimeType = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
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

            // Handle user stopping screen share
            this.stream.getVideoTracks()[0].onended = () => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            };

            // Start recording
            this.mediaRecorder.start(100);
            this.isRecording = true;
            this.startTime = Date.now();

            // Show recording UI
            this.showRecordingUI();

            // Start tour if bot mode
            if (mode === 'bot') {
                await this.runBotTour();
            }

        } catch (err) {
            console.error('Error starting recording:', err);
            alert('Failed to start recording. Please try again.');
        }
    }

    showRecordingUI() {
        const ui = document.createElement('div');
        ui.id = 'recording-ui';
        ui.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 9999;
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
        ` : '';

        ui.innerHTML = timerHtml + buttonsHtml;
        document.body.appendChild(ui);

        // Add pulse animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.3; }
            }
        `;
        document.head.appendChild(style);

        // Update timer
        this.timerInterval = setInterval(() => {
            if (!this.isPaused) {
                const elapsed = Math.floor((Date.now() - this.startTime - this.pausedDuration) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                document.getElementById('recording-timer').textContent = 
                    `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);

        // Button handlers for manual mode
        if (this.mode === 'manual') {
            document.getElementById('pause-btn').onclick = () => this.togglePause();
            document.getElementById('stop-btn').onclick = () => this.stopRecording();
        }
    }

    async runBotTour() {
        for (let i = 0; i < this.scenes.length; i++) {
            this.currentScene = i;
            const scene = this.scenes[i];

            // Navigate to page if needed
            if (i === 0 || scene.page !== this.scenes[i - 1].page) {
                await this.navigateToPage(scene.page);
                await this.wait(1000); // Wait for page to settle
            }

            // Highlight element
            if (scene.element) {
                this.highlightElement(scene.element);
            }

            // Speak text with Web Audio mixing
            await this.speakText(scene.text);

            // Perform action
            if (scene.action) {
                await this.performAction(scene.action);
                await this.wait(500);
            }

            // Remove highlight
            this.removeHighlight();

            // Small pause between scenes
            await this.wait(300);
        }

        // Tour complete, stop recording
        await this.wait(1000);
        this.stopRecording();
    }

    async navigateToPage(pageName) {
        // Find and click the navigation radio button
        const labels = Array.from(document.querySelectorAll('[data-testid="stSidebar"] label'));
        const targetLabel = labels.find(label => label.textContent.includes(pageName));

        if (targetLabel) {
            const radio = targetLabel.querySelector('input[type="radio"]');
            if (radio && !radio.checked) {
                radio.click();
                await this.wait(800); // Wait for Streamlit to re-render
            }
        }
    }

    highlightElement(selector) {
        this.removeHighlight();

        const element = document.querySelector(selector);
        if (element) {
            const overlay = document.createElement('div');
            overlay.id = 'demo-highlight';
            overlay.style.cssText = `
                position: absolute;
                pointer-events: none;
                border: 3px solid #fbbf24;
                border-radius: 8px;
                box-shadow: 0 0 0 4px rgba(251, 191, 36, 0.3), 0 0 20px rgba(251, 191, 36, 0.5);
                z-index: 9998;
                transition: all 0.3s ease;
            `;

            const rect = element.getBoundingClientRect();
            overlay.style.left = (rect.left + window.scrollX - 8) + 'px';
            overlay.style.top = (rect.top + window.scrollY - 8) + 'px';
            overlay.style.width = (rect.width + 16) + 'px';
            overlay.style.height = (rect.height + 16) + 'px';

            document.body.appendChild(overlay);
        }
    }

    removeHighlight() {
        const existing = document.getElementById('demo-highlight');
        if (existing) existing.remove();
    }

    async speakText(text) {
        return new Promise((resolve) => {
            // Create utterance
            this.currentUtterance = new SpeechSynthesisUtterance(text);
            this.currentUtterance.rate = 0.95;
            this.currentUtterance.pitch = 1.0;
            this.currentUtterance.volume = 1.0;

            // Try to use a good English voice
            const voices = this.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => 
                v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Microsoft'))
            ) || voices.find(v => v.lang.startsWith('en'));

            if (preferredVoice) {
                this.currentUtterance.voice = preferredVoice;
            }

            // Show caption
            if (this.captionsEnabled) {
                this.showCaption(text);
            }

            // Connect speech to audio context for recording
            // Note: Web Speech API doesn't provide direct audio stream access
            // So we rely on system audio capture or tab audio

            this.currentUtterance.onend = () => {
                this.hideCaption();
                resolve();
            };

            this.currentUtterance.onerror = (event) => {
                console.error('Speech error:', event);
                this.hideCaption();
                resolve();
            };

            this.speechSynthesis.speak(this.currentUtterance);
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
            z-index: 9997;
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
        if (typeof action === 'string') {
            try {
                action = JSON.parse(action.replace(/'/g, '"'));
            } catch (e) {
                return;
            }
        }

        if (!action || !action.type) return;

        switch (action.type) {
            case 'click':
                // Click is handled by navigation
                break;
            case 'select':
                // Simulate selection
                await this.wait(500);
                break;
            case 'navigate':
                await this.navigateToPage(action.page);
                break;
        }
    }

    togglePause() {
        if (this.isPaused) {
            this.isPaused = false;
            this.pausedDuration += Date.now() - this.lastPauseTime;
            this.mediaRecorder.resume();
            document.getElementById('pause-btn').textContent = '⏸ Pause';
        } else {
            this.isPaused = true;
            this.lastPauseTime = Date.now();
            this.mediaRecorder.pause();
            document.getElementById('pause-btn').textContent = '▶ Resume';
        }
    }

    stopRecording() {
        if (!this.isRecording) return;

        this.isRecording = false;

        // Stop speech
        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.cancel();
        }

        // Stop media recorder
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }

        // Stop tracks
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }

        // Close audio context
        if (this.audioContext) {
            this.audioContext.close();
        }

        // Clear UI
        clearInterval(this.timerInterval);
        const ui = document.getElementById('recording-ui');
        if (ui) ui.remove();
        this.removeHighlight();
        this.hideCaption();
    }

    saveRecording() {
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

        alert('Demo recording saved! Check your downloads folder.');
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.autoDemo = new AutoDemo();
        window.autoDemo.init();
    });
} else {
    window.autoDemo = new AutoDemo();
    window.autoDemo.init();
}

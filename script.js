class VirtualPiano {
    constructor() {
        this.audioContext = null;
        this.volume = 0.5;
        this.oscillators = new Map();
        this.keyMap = {
            'a': 'C4', 's': 'D4', 'd': 'E4', 'f': 'F4', 'g': 'G4', 'h': 'A4', 'j': 'B4', 'k': 'C5',
            'w': 'C#4', 'e': 'D#4', 't': 'F#4', 'y': 'G#4', 'u': 'A#4'
        };
        
        this.init();
    }

    init() {
        this.setupAudioContext();
        this.bindEvents();
        this.setupVolumeControl();
    }

    setupAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.error('Web Audio API is not supported in this browser');
        }
    }

    bindEvents() {
        // Mouse/touch events
        document.querySelectorAll('.key').forEach(key => {
            key.addEventListener('mousedown', (e) => this.playNote(e.target.dataset.note));
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.playNote(e.target.dataset.note);
            });
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (this.keyMap[e.key] && !e.repeat) {
                this.playNote(this.keyMap[e.key]);
                this.highlightKey(this.keyMap[e.key]);
            }
        });

        document.addEventListener('keyup', (e) => {
            if (this.keyMap[e.key]) {
                this.stopNote(this.keyMap[e.key]);
                this.unhighlightKey(this.keyMap[e.key]);
            }
        });
    }

    setupVolumeControl() {
        const volumeSlider = document.getElementById('volume');
        volumeSlider.addEventListener('input', (e) => {
            this.volume = parseFloat(e.target.value);
        });
    }

    getFrequency(note) {
        const frequencies = {
            'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
            'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
            'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
            'C5': 523.25
        };
        return frequencies[note] || 440;
    }

    playNote(note) {
        if (!this.audioContext) return;

        // Stop existing oscillator for this note
        this.stopNote(note);

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = this.getFrequency(note);
        
        gainNode.gain.value = this.volume;

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // Add attack and release
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume, now + 0.1);

        oscillator.start();

        this.oscillators.set(note, { oscillator, gainNode });
        this.highlightKey(note);
    }

    stopNote(note) {
        const noteData = this.oscillators.get(note);
        if (noteData) {
            const now = this.audioContext.currentTime;
            noteData.gainNode.gain.linearRampToValueAtTime(0, now + 0.1);
            
            setTimeout(() => {
                noteData.oscillator.stop();
                this.oscillators.delete(note);
            }, 100);
        }
        this.unhighlightKey(note);
    }

    highlightKey(note) {
        const key = document.querySelector(`.key[data-note="${note}"]`);
        if (key) {
            key.classList.add('active');
        }
    }

    unhighlightKey(note) {
        const key = document.querySelector(`.key[data-note="${note}"]`);
        if (key) {
            key.classList.remove('active');
        }
    }
}

// Initialize piano when page loads
document.addEventListener('DOMContentLoaded', () => {
    new VirtualPiano();
});
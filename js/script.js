class GrandPianoPro {
    constructor() {
        this.keys = [];
        this.currentNotes = new Set();
        this.isRecording = false;
        this.recordedNotes = [];
        this.isSustainOn = false;
        this.currentOctave = 4;
        this.songs = [];
        this.currentSong = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.currentNoteIndex = 0;
        this.playbackInterval = null;
        this.loopMode = false;
        this.useFallbackAudio = true;

        // Translation system
        this.currentLang = localStorage.getItem('language') || 'en';
        this.translations = translations;

        this.initializePiano();
        this.loadSongs();
        this.setupEventListeners();
        this.loadUserPreferences();
        this.applyTranslations();
    }

    initializePiano() {
        this.createKeyboard();
        this.setupKeyMapping();
    }

    t(key) {
        return this.translations[this.currentLang][key] || this.translations['en'][key] || key;
    }

    applyTranslations() {
        // Navigation
        const brandElement = document.querySelector('.brand span');
        const backButton = document.querySelector('.back-button');
        const themeButton = document.querySelector('#theme-toggle span');

        if (brandElement) brandElement.textContent = this.t('app.title');
        if (backButton) backButton.innerHTML = `<i class="fas fa-arrow-left"></i> ${this.t('back.to.studio')}`;
        if (themeButton) themeButton.textContent = this.t('theme');

        // Note Display
        const noteName = document.querySelector('.note-name');
        if (noteName) noteName.textContent = this.t('play.note.start');

        // Practice Panel
        const practiceMode = document.querySelector('.panel-header h3');
        const songLibrary = document.querySelector('.library-header h4');
        if (practiceMode) practiceMode.innerHTML = `<i class="fas fa-graduation-cap"></i> ${this.t('practice.mode')}`;
        if (songLibrary) songLibrary.textContent = this.t('song.library');

        // AutoPlayer
        const autoplayerHeader = document.querySelector('.autoplayer-header h4');
        const currentSongInfo = document.querySelector('#current-song-info');
        const playBtn = document.querySelector('#play-btn');
        const pauseBtn = document.querySelector('#pause-btn');
        const stopBtn = document.querySelector('#stop-btn');
        const loopBtn = document.querySelector('#loop-btn');

        if (autoplayerHeader) autoplayerHeader.innerHTML = `<i class="fas fa-robot"></i> ${this.t('autoplayer')}`;
        if (currentSongInfo) currentSongInfo.textContent = this.t('no.song.selected');
        if (playBtn) playBtn.innerHTML = `<i class="fas fa-play"></i> ${this.t('play')}`;
        if (pauseBtn) pauseBtn.innerHTML = `<i class="fas fa-pause"></i> ${this.t('pause')}`;
        if (stopBtn) stopBtn.innerHTML = `<i class="fas fa-stop"></i> ${this.t('stop')}`;
        if (loopBtn) loopBtn.innerHTML = `<i class="fas fa-redo"></i> ${this.t('loop')}`;

        // Keyboard Help
        const keyboardHelp = document.querySelector('.keyboard-help');
        if (keyboardHelp) keyboardHelp.innerHTML = `<i class="fas fa-keyboard"></i> ${this.t('keyboard.help')}`;

        // Update filter options
        const filter = document.getElementById('difficulty-filter');
        if (filter) {
            filter.innerHTML = `
                <option value="all">${this.t('all.difficulties')}</option>
                <option value="beginner">${this.t('beginner')}</option>
                <option value="easy">${this.t('easy')}</option>
                <option value="intermediate">${this.t('intermediate')}</option>
                <option value="advanced">${this.t('advanced')}</option>
            `;
        }

        // Update language button
        const langBtn = document.getElementById('language-toggle');
        if (langBtn) {
            const langText = this.currentLang === 'en' ? 'EN' :
                this.currentLang === 'ru' ? 'RU' : 'KZ';
            langBtn.innerHTML = `<i class="fas fa-globe"></i> ${langText}`;
        }

        // Re-render songs list with translations
        this.renderSongsList();
    }

    changeLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('language', lang);
        this.applyTranslations();
    }

    toggleLanguage() {
        const languages = ['en', 'ru', 'kz'];
        const currentIndex = languages.indexOf(this.currentLang);
        const nextIndex = (currentIndex + 1) % languages.length;
        this.changeLanguage(languages[nextIndex]);
    }

    createKeyboard() {
        const keyboard = document.getElementById('keyboard');
        if (!keyboard) return;

        keyboard.innerHTML = '';

        const octaves = [3, 4, 5, 6, 7];

        octaves.forEach(octave => {
            const whiteNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
            const blackNotes = ['Cs', 'Ds', null, 'Fs', 'Gs', 'As', null];

            whiteNotes.forEach((note, index) => {
                const whiteWrapper = document.createElement('div');
                whiteWrapper.className = 'white-wrapper';

                const whiteKey = document.createElement('div');
                whiteKey.className = 'white-key';
                whiteKey.dataset.note = `${note}${octave}`;
                whiteKey.dataset.type = 'white';

                // Добавляем подсказку для белой клавиши
                this.addKeyLabel(whiteKey, `${note}${octave}`);

                if (blackNotes[index]) {
                    const blackKey = document.createElement('div');
                    blackKey.className = 'black-key';
                    blackKey.dataset.note = `${blackNotes[index]}${octave}`;
                    blackKey.dataset.type = 'black';

                    // Добавляем подсказку для черной клавиши
                    this.addKeyLabel(blackKey, `${blackNotes[index]}${octave}`);

                    whiteWrapper.appendChild(blackKey);
                }

                whiteWrapper.appendChild(whiteKey);
                keyboard.appendChild(whiteWrapper);
            });
        });

        this.keys = document.querySelectorAll('.white-key, .black-key');
        this.setupPianoKeyEvents();
    }

    addKeyLabel(keyElement, note) {
        const keyMap = this.getKeyLabel(note);
        if (keyMap) {
            const label = document.createElement('span');
            label.className = 'key-label';
            label.textContent = keyMap;
            label.title = `Keyboard key: ${keyMap}`;
            keyElement.appendChild(label);
        }
    }

    getKeyLabel(note) {
        const keyLabels = {
            'C3': '1',
            'Cs3': '2',
            'D3': '3',
            'Ds3': '4',
            'E3': '5',
            'F3': '6',
            'Fs3': '7',
            'G3': '8',
            'Gs3': '9',
            'A3': '0',
            'As3': 'Q',
            'B3': 'W',
            'C4': 'E',
            'Cs4': 'R',
            'D4': 'T',
            'Ds4': 'Y',
            'E4': 'U',
            'F4': 'I',
            'Fs4': 'O',
            'G4': 'P',
            'Gs4': 'A',
            'A4': 'S',
            'As4': 'D',
            'B4': 'F',
            'C5': 'G',
            'Cs5': 'H',
            'D5': 'J',
            'Ds5': 'K',
            'E5': 'L',
            'F5': 'Z',
            'Fs5': 'X',
            'G5': 'C',
            'Gs5': 'V',
            'A5': 'B',
            'As5': 'N',
            'B5': 'M',
            'C6': 'F1',
            'Cs6': 'F2',
            'D6': 'F3',
            'Ds6': 'F4',
            'E6': 'F5',
            'F6': 'F6',
            'Fs6': 'F7',
            'G6': 'F8',
            'Gs6': 'F9',
            'A6': 'F10',
            'As6': 'F11',
            'B6': 'F12'
        };
        return keyLabels[note];
    }

    setupKeyMapping() {
        this.keyMap = {
            // Первый ряд (цифры)
            '1': 'C3',
            '2': 'Cs3',
            '3': 'D3',
            '4': 'Ds3',
            '5': 'E3',
            '6': 'F3',
            '7': 'Fs3',
            '8': 'G3',
            '9': 'Gs3',
            '0': 'A3',

            // Второй ряд (QWERTY)
            'q': 'As3',
            'w': 'B3',
            'e': 'C4',
            'r': 'Cs4',
            't': 'D4',
            'y': 'Ds4',
            'u': 'E4',
            'i': 'F4',
            'o': 'Fs4',
            'p': 'G4',

            // Третий ряд (ASDF)
            'a': 'Gs4',
            's': 'A4',
            'd': 'As4',
            'f': 'B4',
            'g': 'C5',
            'h': 'Cs5',
            'j': 'D5',
            'k': 'Ds5',
            'l': 'E5',

            // Четвертый ряд (ZXCV)
            'z': 'F5',
            'x': 'Fs5',
            'c': 'G5',
            'v': 'Gs5',
            'b': 'A5',
            'n': 'As5',
            'm': 'B5',

            // Function keys для высших октав
            'f1': 'C6',
            'f2': 'Cs6',
            'f3': 'D6',
            'f4': 'Ds6',
            'f5': 'E6',
            'f6': 'F6',
            'f7': 'Fs6',
            'f8': 'G6',
            'f9': 'Gs6',
            'f10': 'A6',
            'f11': 'As6',
            'f12': 'B6'
        };
    }

    setupPianoKeyEvents() {
        this.keys.forEach(key => {
            key.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleKeyPress(key);
            });

            key.addEventListener('mouseup', (e) => {
                e.preventDefault();
                this.handleKeyRelease(key);
            });

            key.addEventListener('mouseleave', (e) => {
                e.preventDefault();
                this.handleKeyRelease(key);
            });

            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleKeyPress(key);
            });

            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleKeyRelease(key);
            });
        });
    }

    playNote(note, velocity = 0.8) {
        const noteForFile = note.replace('s', '#');

        try {
            const audio = new Audio(`sounds/${noteForFile}.mp3`);
            audio.volume = velocity;
            audio.play().catch(error => {
                console.warn(`Could not play note ${note}:`, error);
                this.playFallbackTone(note);
            });
        } catch (error) {
            console.warn(`Error playing note ${note}:`, error);
            this.playFallbackTone(note);
        }

        this.visualizeNote(note);
        this.updateNoteDisplay(note);

        if (this.isRecording) {
            this.recordedNotes.push({
                note,
                time: Date.now(),
                duration: 2000,
                velocity
            });
        }
    }

    playFallbackTone(note) {
        try {
            const audioContext = new(window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            const frequency = this.getFrequency(note);
            oscillator.type = 'sine';
            oscillator.frequency.value = frequency;

            gainNode.gain.value = 0.3;

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            const now = audioContext.currentTime;
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

            oscillator.start(now);
            oscillator.stop(now + 1.5);
        } catch (error) {
            console.warn('Web Audio API not available for fallback tone');
        }
    }

    getFrequency(note) {
        const baseNote = note.slice(0, -1).replace('s', '#');
        const octave = parseInt(note.slice(-1));

        const A4 = 440;
        const notes = {
            'C': -9,
            'C#': -8,
            'D': -7,
            'D#': -6,
            'E': -5,
            'F': -4,
            'F#': -3,
            'G': -2,
            'G#': -1,
            'A': 0,
            'A#': 1,
            'B': 2
        };

        const semitones = notes[baseNote] + (octave - 4) * 12;
        return A4 * Math.pow(2, semitones / 12);
    }

    visualizeNote(note) {
        const visualizer = document.getElementById('visualizer');
        if (visualizer) {
            visualizer.style.width = '100%';

            setTimeout(() => {
                visualizer.style.width = '0%';
            }, 200);
        }
    }

    updateNoteDisplay(note) {
        const noteDisplay = document.querySelector('.current-note');
        const noteName = document.querySelector('.note-name');

        if (noteDisplay && noteName) {
            noteDisplay.textContent = note;
            noteName.textContent = this.getNoteName(note);
        }
    }

    getNoteName(note) {
        const noteNames = {
            'C': 'Do',
            'Cs': 'Do#',
            'D': 'Re',
            'Ds': 'Re#',
            'E': 'Mi',
            'F': 'Fa',
            'Fs': 'Fa#',
            'G': 'Sol',
            'Gs': 'Sol#',
            'A': 'La',
            'As': 'La#',
            'B': 'Si'
        };

        const baseNote = note.slice(0, -1);
        const octave = note.slice(-1);
        return `${noteNames[baseNote]} (Octave ${octave})`;
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Language toggle
        const langToggle = document.getElementById('language-toggle');
        if (langToggle) {
            langToggle.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }

        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('play-btn').addEventListener('click', () => this.playSong());
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseSong());
        document.getElementById('stop-btn').addEventListener('click', () => this.stopSong());
        document.getElementById('loop-btn').addEventListener('click', () => this.toggleLoop());

        // Обработчики для выбора песен
        document.addEventListener('click', (e) => {
            if (e.target.closest('.song-item')) {
                const songItem = e.target.closest('.song-item');
                const songTitle = songItem.dataset.song;
                this.selectSong(songTitle);
            }

            if (e.target.closest('.select-song-btn')) {
                const songItem = e.target.closest('.song-item');
                const songTitle = songItem.dataset.song;
                this.selectSong(songTitle);
            }
        });

        // Фильтр по сложности
        const difficultyFilter = document.getElementById('difficulty-filter');
        if (difficultyFilter) {
            difficultyFilter.addEventListener('change', (e) => {
                this.filterSongs(e.target.value);
            });
        }
    }

    handleKeyDown(event) {
        if (event.repeat) return;

        let key = event.key.toLowerCase();

        // Обработка function keys
        if (key.startsWith('f')) {
            key = key.toLowerCase();
        }

        const note = this.keyMap[key];

        if (note && !this.currentNotes.has(note)) {
            this.currentNotes.add(note);
            this.playNote(note);
            this.highlightKey(note, true);
        }
    }

    handleKeyUp(event) {
        let key = event.key.toLowerCase();

        if (key.startsWith('f')) {
            key = key.toLowerCase();
        }

        const note = this.keyMap[key];

        if (note) {
            this.currentNotes.delete(note);
            if (!this.isSustainOn) {
                this.highlightKey(note, false);
            }
        }
    }

    handleKeyPress(key) {
        const note = key.dataset.note;
        this.playNote(note);
        this.highlightKey(note, true);
    }

    handleKeyRelease(key) {
        const note = key.dataset.note;
        if (!this.isSustainOn) {
            this.highlightKey(note, false);
        }
    }

    highlightKey(note, isActive) {
        const key = document.querySelector(`[data-note="${note}"]`);
        if (key) {
            key.classList.toggle('active', isActive);
        }
    }

    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }

    toggleLoop() {
        this.loopMode = !this.loopMode;
        const loopBtn = document.getElementById('loop-btn');
        if (loopBtn) {
            loopBtn.classList.toggle('active', this.loopMode);
            loopBtn.innerHTML = this.loopMode ?
                `<i class="fas fa-redo"></i> ${this.t('looping')}` :
                `<i class="fas fa-redo"></i> ${this.t('loop')}`;
        }
    }

    async loadSongs() {
        try {
            const response = await fetch('songs.json');
            const data = await response.json();
            this.songs = data.songs || [];
            this.renderSongsList();
        } catch (error) {
            console.error('Failed to load songs:', error);
            this.songs = this.getDefaultSongs();
            this.renderSongsList();
        }
    }

    getDefaultSongs() {
        return [{
                "title": "Twinkle Twinkle Little Star",
                "composer": "Traditional",
                "difficulty": "beginner",
                "notes": ["C4", "C4", "G4", "G4", "A4", "A4", "G4", "F4", "F4", "E4", "E4", "D4", "D4", "C4"]
            },
            {
                "title": "Happy Birthday",
                "composer": "Mildred J. Hill",
                "difficulty": "beginner",
                "notes": ["C4", "C4", "D4", "C4", "F4", "E4", "C4", "C4", "D4", "C4", "G4", "F4"]
            },
            {
                "title": "Ode to Joy",
                "composer": "Ludwig van Beethoven",
                "difficulty": "easy",
                "notes": ["E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4", "C4", "C4", "D4", "E4", "E4", "D4", "D4"]
            },
            {
                "title": "Mary Had a Little Lamb",
                "composer": "Traditional",
                "difficulty": "beginner",
                "notes": ["E4", "D4", "C4", "D4", "E4", "E4", "E4", "D4", "D4", "D4", "E4", "G4", "G4", "E4", "D4", "C4", "D4", "E4", "E4", "E4", "E4", "D4", "D4", "E4", "D4", "C4"]
            },
            {
                "title": "Jingle Bells",
                "composer": "James Lord Pierpont",
                "difficulty": "easy",
                "notes": ["E4", "E4", "E4", "E4", "E4", "E4", "E4", "G4", "C4", "D4", "E4", "F4", "F4", "F4", "F4", "F4", "E4", "E4", "E4", "E4", "D4", "D4", "E4", "D4", "G4"]
            },
            {
                "title": "Für Elise",
                "composer": "Ludwig van Beethoven",
                "difficulty": "intermediate",
                "notes": ["E5", "Ds5", "E5", "Ds5", "E5", "B4", "D5", "C5", "A4", "C4", "E4", "A4", "B4", "E4", "Gs4", "B4", "C5"]
            },
            {
                "title": "Canon in D",
                "composer": "Johann Pachelbel",
                "difficulty": "intermediate",
                "notes": ["D4", "A4", "B4", "Fs4", "G4", "D4", "G4", "A4", "D4", "D4", "A4", "B4", "Fs4", "G4", "D4", "G4", "A4"]
            },
            {
                "title": "Greensleeves",
                "composer": "Traditional",
                "difficulty": "intermediate",
                "notes": ["E4", "F4", "G4", "E4", "G4", "A4", "B4", "A4", "G4", "E4", "D4", "E4", "F4", "D4", "E4", "C4", "D4", "E4", "F4", "G4", "A4", "B4"]
            }
        ];
    }

    renderSongsList() {
        const songsList = document.getElementById('songs-list');
        if (!songsList) return;

        songsList.innerHTML = this.songs.map(song => `
            <div class="song-item" data-song="${song.title}" data-difficulty="${song.difficulty}">
                <div class="song-info">
                    <h5>${song.title}</h5>
                    <p>${song.composer} ${this.t('by')} · <span class="difficulty-badge ${song.difficulty}">${this.t(song.difficulty)}</span></p>
                </div>
                <div class="song-meta">
                    <span class="song-duration">${Math.ceil(song.notes.length / 4)}s</span>
                    <button class="select-song-btn" title="${this.t('select')} ${song.title}">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterSongs(difficulty) {
        const songItems = document.querySelectorAll('.song-item');

        songItems.forEach(item => {
            if (difficulty === 'all' || item.dataset.difficulty === difficulty) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    selectSong(songTitle) {
        this.currentSong = this.songs.find(song => song.title === songTitle);
        if (!this.currentSong) return;

        const songInfo = document.getElementById('current-song-info');
        if (songInfo) {
            songInfo.innerHTML = `
                <strong>${this.currentSong.title}</strong> 
                <span class="song-composer">${this.t('by')} ${this.currentSong.composer}</span>
                <span class="difficulty-badge ${this.currentSong.difficulty}">${this.t(this.currentSong.difficulty)}</span>
            `;
        }

        // Подсветка выбранной песни
        document.querySelectorAll('.song-item').forEach(item => {
            item.classList.toggle('active', item.dataset.song === songTitle);
        });

        const playBtn = document.getElementById('play-btn');
        if (playBtn) {
            playBtn.disabled = false;
        }
    }

    playSong() {
        if (!this.currentSong || this.isPlaying) return;

        this.isPlaying = true;
        this.isPaused = false;
        this.currentNoteIndex = 0;

        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const stopBtn = document.getElementById('stop-btn');

        if (playBtn) playBtn.disabled = true;
        if (pauseBtn) pauseBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = false;

        const tempo = 120;
        const noteDuration = 60000 / tempo;

        this.playbackInterval = setInterval(() => {
            if (this.currentNoteIndex >= this.currentSong.notes.length) {
                if (this.loopMode) {
                    this.currentNoteIndex = 0;
                } else {
                    this.stopSong();
                    return;
                }
            }

            const note = this.currentSong.notes[this.currentNoteIndex];
            this.playNote(note);
            this.highlightKey(note, true);

            setTimeout(() => {
                this.highlightKey(note, false);
            }, noteDuration * 0.8);

            this.updateProgress();
            this.currentNoteIndex++;
        }, noteDuration);
    }

    pauseSong() {
        if (!this.isPlaying) return;

        this.isPlaying = false;
        this.isPaused = true;
        clearInterval(this.playbackInterval);

        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');

        if (playBtn) playBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;
    }

    stopSong() {
        this.isPlaying = false;
        this.isPaused = false;
        clearInterval(this.playbackInterval);
        this.currentNoteIndex = 0;

        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const stopBtn = document.getElementById('stop-btn');

        if (playBtn) playBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = true;

        this.updateProgress();
        this.keys.forEach(key => this.highlightKey(key.dataset.note, false));
    }

    updateProgress() {
        if (!this.currentSong) return;

        const progress = (this.currentNoteIndex / this.currentSong.notes.length) * 100;
        const progressFill = document.getElementById('song-progress');
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        const currentTime = Math.floor(this.currentNoteIndex * 0.5);
        const totalTime = Math.floor(this.currentSong.notes.length * 0.5);

        const currentTimeEl = document.getElementById('current-time');
        const totalTimeEl = document.getElementById('total-time');

        if (currentTimeEl) {
            currentTimeEl.textContent = `0:${currentTime.toString().padStart(2, '0')}`;
        }
        if (totalTimeEl) {
            totalTimeEl.textContent = `0:${totalTime.toString().padStart(2, '0')}`;
        }
    }

    loadUserPreferences() {
        const theme = localStorage.getItem('theme') || 'dark';
        document.body.setAttribute('data-theme', theme);

        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        }

        // Load language preference
        const lang = localStorage.getItem('language') || 'en';
        this.currentLang = lang;
    }
}

// Initialize the piano when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.piano = new GrandPianoPro();
    console.log('🎹 Grand Piano Pro initialized!');
});
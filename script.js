class F1Simulator {
    constructor() {
        this.trafficLights = document.querySelectorAll('.traffic-light');
        this.lights = document.querySelectorAll('.light');
        this.timer = document.getElementById('timer');
        this.startButton = document.getElementById('startButton');
        this.resetButton = document.getElementById('resetButton');
        this.status = document.getElementById('status');
        this.participantName = document.getElementById('participantName');
        this.addParticipantBtn = document.getElementById('addParticipant');
        this.currentParticipant = document.getElementById('currentParticipant');
        this.historyList = document.getElementById('historyList');
        
        this.currentParticipantName = 'Anónimo';
        this.isRunning = false;
        this.isSequenceActive = false;
        this.startTime = 0;
        this.timerInterval = null;
        this.sequenceTimeout = null;
        this.history = JSON.parse(localStorage.getItem('f1History')) || [];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateHistoryDisplay();
        this.updateStatus('Presiona ESPACIO o el botón para arrancar');
    }
    
    setupEventListeners() {
        // Tecla espacio para iniciar
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.isRunning && !this.isSequenceActive) {
                e.preventDefault();
                this.startSequence();
            }
        });
        
        // Botón de inicio
        this.startButton.addEventListener('click', () => {
            if (!this.isRunning && !this.isSequenceActive) {
                this.startSequence();
            }
        });
        
        // Botón de reinicio
        this.resetButton.addEventListener('click', () => {
            this.reset();
        });
        
        // Agregar participante
        this.addParticipantBtn.addEventListener('click', () => {
            this.addParticipant();
        });
        
        // Enter para agregar participante
        this.participantName.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addParticipant();
            }
        });
    }
    
    addParticipant() {
        const name = this.participantName.value.trim();
        if (name) {
            this.currentParticipantName = name;
            this.currentParticipant.textContent = `Piloto: ${name}`;
            this.participantName.value = '';
            this.updateStatus(`Piloto registrado: ${name}. Presiona ESPACIO o el botón para arrancar`);
        }
    }
    
    startSequence() {
        if (this.isSequenceActive) return;
        
        this.isSequenceActive = true;
        this.startButton.disabled = true;
        this.updateStatus('¡Preparándose para la arrancada!');
        
        // Secuencia de semáforos
        this.activateTrafficLight(0);
    }
    
    activateTrafficLight(index) {
        if (index >= this.trafficLights.length) {
            // Todos los semáforos están activos, esperar un momento y luego apagar todos
            this.sequenceTimeout = setTimeout(() => {
                this.turnOffAllLights();
            }, 1000);
            return;
        }
        
        const trafficLight = this.trafficLights[index];
        const lights = trafficLight.querySelectorAll('.light');
        
        // Activar el semáforo actual
        trafficLight.classList.add('active');
        lights.forEach(light => {
            light.classList.add('on');
        });
        
        // Activar el siguiente semáforo después de un delay
        this.sequenceTimeout = setTimeout(() => {
            this.activateTrafficLight(index + 1);
        }, 800);
    }
    
    turnOffAllLights() {
        // Apagar todos los semáforos
        this.trafficLights.forEach(trafficLight => {
            trafficLight.classList.remove('active');
            const lights = trafficLight.querySelectorAll('.light');
            lights.forEach(light => {
                light.classList.remove('on');
            });
        });
        
        // Iniciar cronómetro
        this.startTimer();
    }
    
    startTimer() {
        this.isRunning = true;
        this.startTime = Date.now();
        this.updateStatus('¡ARRANCA! ¡ARRANCA! ¡ARRANCA!');
        
        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 10);
    }
    
    updateTimer() {
        const elapsed = Date.now() - this.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const milliseconds = elapsed % 1000;
        
        this.timer.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${milliseconds.toString().padStart(3, '0')}`;
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.isRunning = false;
        this.isSequenceActive = false;
        this.startButton.disabled = false;
        
        // Guardar tiempo en historial
        this.saveTime();
    }
    
    saveTime() {
        const elapsed = Date.now() - this.startTime;
        const timeString = this.timer.textContent;
        
        const timeRecord = {
            participant: this.currentParticipantName,
            time: timeString,
            milliseconds: elapsed,
            date: new Date().toLocaleString()
        };
        
        this.history.unshift(timeRecord);
        
        // Mantener solo los últimos 50 registros
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        // Guardar en localStorage
        localStorage.setItem('f1History', JSON.stringify(this.history));
        
        // Actualizar display
        this.updateHistoryDisplay();
        
        // Mostrar mensaje de felicitación
        this.updateStatus(`¡Excelente tiempo, ${this.currentParticipantName}! Tiempo: ${timeString}`);
        
        // Preparar para siguiente carrera
        setTimeout(() => {
            this.updateStatus('Presiona ESPACIO o el botón para la siguiente carrera');
        }, 3000);
    }
    
    updateHistoryDisplay() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<p class="no-times">No hay tiempos registrados aún</p>';
            return;
        }
        
        this.historyList.innerHTML = this.history.map((record, index) => `
            <div class="history-item">
                <div>
                    <span class="participant">${record.participant}</span>
                    <span style="color: #ccc; font-size: 0.9rem; margin-left: 10px;">${record.date}</span>
                </div>
                <div class="time">${record.time}</div>
            </div>
        `).join('');
    }
    
    reset() {
        // Limpiar timeouts e intervalos
        if (this.sequenceTimeout) {
            clearTimeout(this.sequenceTimeout);
            this.sequenceTimeout = null;
        }
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Resetear estado
        this.isRunning = false;
        this.isSequenceActive = false;
        this.startButton.disabled = false;
        
        // Apagar todos los semáforos
        this.trafficLights.forEach(trafficLight => {
            trafficLight.classList.remove('active');
            const lights = trafficLight.querySelectorAll('.light');
            lights.forEach(light => {
                light.classList.remove('on');
            });
        });
        
        // Resetear cronómetro
        this.timer.textContent = '00:00:000';
        this.updateStatus('Presiona ESPACIO o el botón para arrancar');
    }
    
    updateStatus(message) {
        this.status.textContent = message;
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new F1Simulator();
});

// Función para limpiar historial (opcional, para desarrollo)
function clearHistory() {
    localStorage.removeItem('f1History');
    location.reload();
}

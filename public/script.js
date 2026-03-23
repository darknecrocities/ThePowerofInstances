let isRunning = false;
let isLoading = false;

const btn = document.getElementById('main-control-btn');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const iconPlay = document.getElementById('icon-play');
const iconStop = document.getElementById('icon-stop');
const toastContainer = document.getElementById('toast-container');
const particleContainer = document.getElementById('particle-container');

// Particle System
function createParticles() {
    const particleCount = 50;
    for (let i = 0; i < particleCount; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        resetParticle(p);
        particleContainer.appendChild(p);
    }
}

function resetParticle(p) {
    const size = Math.random() * 3 + 1;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = `${Math.random() * 100}%`;
    
    const duration = Math.random() * 20 + 10;
    const delay = Math.random() * -20;
    p.style.animation = `move-particle ${duration}s ${delay}s linear infinite`;
}

// State Management
async function toggleState() {
    if (isLoading) return;

    isLoading = true;
    btn.classList.add('loading');
    
    const action = isRunning ? 'stop' : 'start';
    
    try {
        // Using the proxy endpoint we created in server.js
        const response = await fetch(`/api/control?action=${action}`);
        const data = await response.json();

        if (response.ok) {
            isRunning = !isRunning;
            updateUI();
            showToast(`SYSTEM ${isRunning ? 'INITIALIZED' : 'DEACTIVATED'}`, 'success');
        } else {
            throw new Error(data.message || 'Operation Failed');
        }
    } catch (error) {
        console.error('Toggle Error:', error);
        showToast(`CRITICAL ERROR: ${error.message}`, 'error');
        // Add a temporary glitch effect on error
        btn.classList.add('glitch-effect');
        setTimeout(() => btn.classList.remove('glitch-effect'), 500);
    } finally {
        isLoading = false;
        btn.classList.remove('loading');
    }
}

function updateUI() {
    if (isRunning) {
        btn.classList.replace('stopped', 'running');
        statusIndicator.classList.replace('stopped', 'running');
        statusText.textContent = 'SYSTEM ONLINE';
        iconPlay.classList.remove('active');
        iconStop.classList.add('active');
    } else {
        btn.classList.replace('running', 'stopped');
        statusIndicator.classList.replace('running', 'stopped');
        statusText.textContent = 'SYSTEM OFFLINE';
        iconStop.classList.remove('active');
        iconPlay.classList.add('active');
    }

    // Ripple effect on change
    const ripple = btn.querySelector('.btn-ripple');
    ripple.classList.remove('ripple-active');
    void ripple.offsetWidth; // Trigger reflow
    ripple.classList.add('ripple-active');
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✓' : '⚠'}</span>
        <span class="toast-message">${message}</span>
    `;
    
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

// Event Listeners
btn.addEventListener('click', toggleState);

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        toggleState();
    }
});

// Animation Keyframes Injection
const style = document.createElement('style');
style.textContent = `
    @keyframes move-particle {
        0% { transform: translateY(0) translateX(0); opacity: 0; }
        10% { opacity: 0.3; }
        90% { opacity: 0.3; }
        100% { transform: translateY(-100vh) translateX(50px); opacity: 0; }
    }
    .glitch-effect {
        animation: shake 0.2s infinite;
        filter: hue-rotate(90deg);
    }
    @keyframes shake {
        0% { transform: translate(1px, 1px) rotate(0deg); }
        10% { transform: translate(-1px, -2px) rotate(-1deg); }
        20% { transform: translate(-3px, 0px) rotate(1deg); }
        30% { transform: translate(3px, 2px) rotate(0deg); }
    }
`;
document.head.appendChild(style);

// Init
createParticles();
updateUI();
console.log('⚡ Cyber-Link Established');

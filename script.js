// Get the canvas and its context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = 800;
canvas.height = 600;

// Player properties
const player = {
    x: 50,
    y: 50,
    width: 20,
    height: 20,
    color: '#00ccff',
    vx: 0,
    vy: 0,
    speed: 3,
    gravity: 0.2,
    jumpStrength: -6,
    isJumping: false,
    grappling: false,
    grapplePoint: null,
};

// Grappling hook properties
const grapplePoint = {
    x: 700,
    y: 100,
    radius: 10,
    color: '#ff6600',
};

// Ground properties
const ground = {
    x: 0,
    y: canvas.height - 20,
    width: canvas.width,
    height: 20,
    color: '#2d334a',
};

// Keyboard input state
const keys = {
    left: false,
    right: false,
    up: false,
};

// Mouse click position
let mouse = {
    x: 0,
    y: 0,
    down: false,
};

// Event listeners for keyboard input
document.addEventListener('keydown', (e) => {
    if (e.key === 'a') keys.left = true;
    if (e.key === 'd') keys.right = true;
    if (e.key === 'w' && !player.isJumping) {
        keys.up = true;
        player.vy = player.jumpStrength;
        player.isJumping = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'a') keys.left = false;
    if (e.key === 'd') keys.right = false;
});

// Event listeners for mouse input (for grappling hook)
canvas.addEventListener('mousedown', (e) => {
    mouse.x = e.offsetX;
    mouse.y = e.offsetY;
    mouse.down = true;

    // Check if the mouse click is near the grapple point
    const dist = Math.sqrt(Math.pow(mouse.x - grapplePoint.x, 2) + Math.pow(mouse.y - grapplePoint.y, 2));
    if (dist < grapplePoint.radius * 2) {
        player.grappling = true;
        player.grapplePoint = grapplePoint;
        player.isJumping = true; // Prevents jumping while grappling
    }
});

canvas.addEventListener('mouseup', () => {
    mouse.down = false;
    player.grappling = false;
    player.grapplePoint = null;
});

// Game update loop
function update() {
    // Player movement
    if (keys.left) player.vx = -player.speed;
    else if (keys.right) player.vx = player.speed;
    else player.vx = 0;

    // Apply gravity
    player.vy += player.gravity;

    // Handle grappling hook logic
    if (player.grappling && player.grapplePoint) {
        // Calculate direction to the grapple point
        const dx = player.grapplePoint.x - player.x;
        const dy = player.grapplePoint.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Normalize vector and apply pull force
        const force = 0.05; // Adjust this value for pull strength
        player.vx = player.vx + (dx / distance) * force * 10;
        player.vy = player.vy + (dy / distance) * force * 10;

        // Automatically detach if too close
        if (distance < 30) {
            player.grappling = false;
            player.grapplePoint = null;
        }
    }

    // Update player position
    player.x += player.vx;
    player.y += player.vy;

    // Collision with ground
    if (player.y + player.height > ground.y) {
        player.y = ground.y - player.height;
        player.vy = 0;
        player.isJumping = false;
    }

    draw();
    requestAnimationFrame(update);
}

// Drawing function
function draw() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw ground
    ctx.fillStyle = ground.color;
    ctx.fillRect(ground.x, ground.y, ground.width, ground.height);

    // Draw grapple point
    ctx.fillStyle = grapplePoint.color;
    ctx.beginPath();
    ctx.arc(grapplePoint.x, grapplePoint.y, grapplePoint.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw the player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw the grappling hook line if active
    if (player.grappling && player.grapplePoint) {
        ctx.beginPath();
        ctx.moveTo(player.x + player.width / 2, player.y + player.height / 2);
        ctx.lineTo(player.grapplePoint.x, player.grapplePoint.y);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

// Start the game loop
update();
/* ============================================================
   script.js — Wedding Invitation  A & M
   ============================================================ */

// ===== ELEMENTS =====
const openBtn      = document.getElementById("openBtn");
const intro        = document.getElementById("intro");
const invitation   = document.getElementById("invitation");
const music        = document.getElementById("music");
const musicToggle  = document.getElementById("musicToggle");

let opened = false;

// ===== OPEN INVITATION =====
function openInvitation() {
    if (opened) return;
    opened = true;

    // اخفِ شاشة البداية
    intro.style.opacity = "0";
    intro.style.transition = "opacity 0.6s ease";
    setTimeout(() => { intro.style.display = "none"; }, 600);

    // اظهر الدعوة مع حركة الكشف المتتابعة
    invitation.classList.remove("hidden");
    requestAnimationFrame(() => invitation.classList.add("show"));

    // شغّل الموسيقى
    music.volume = 0.5;
    music.play()
        .then(() => musicToggle.classList.remove("muted"))
        .catch(() => musicToggle.classList.add("muted")); // بعض المتصفحات تمنع التشغيل التلقائي
    musicToggle.classList.add("visible");

    // قلوب متطايرة (بيضاء وحمراء)
    launchHearts(38);
}

openBtn.addEventListener("click", openInvitation);
openBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInvitation();
    }
});

// ===== MUSIC TOGGLE =====
musicToggle.addEventListener("click", () => {
    if (music.paused) {
        music.play().catch(() => {});
        musicToggle.classList.remove("muted");
    } else {
        music.pause();
        musicToggle.classList.add("muted");
    }
});

// ===== FLYING HEARTS =====
// مزيج: غالبية بيضاء + لمسات حمراء
const HEART_COLORS = ["#ffffff", "#ffffff", "#fdeef0", "#e63950", "#ff5470"];
const HEART_PATH = "M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z";

function heartSVG(color) {
    return `<svg viewBox="0 0 32 29.6" xmlns="http://www.w3.org/2000/svg"><path fill="${color}" d="${HEART_PATH}"/></svg>`;
}

function launchHearts(count) {
    for (let i = 0; i < count; i++) {
        setTimeout(createHeart, i * 75);
    }
}

function createHeart() {
    const color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    const isRed = color === "#e63950" || color === "#ff5470";

    const el = document.createElement("div");
    el.className = "flower";
    el.innerHTML = heartSVG(color);

    const size = 16 + Math.random() * 16;        // 16–32px
    el.style.width  = size + "px";
    el.style.height = size + "px";
    el.style.left   = Math.random() * 100 + "vw";
    el.style.setProperty("--drift", (Math.random() * 140 - 70) + "px");
    el.style.animationDuration = (4.5 + Math.random() * 2.5) + "s";
    el.style.animationDelay    = (Math.random() * 0.5) + "s";
    el.style.opacity = (0.75 + Math.random() * 0.25).toString();
    el.style.filter = isRed
        ? "drop-shadow(0 0 7px rgba(230,57,80,0.5))"
        : "drop-shadow(0 0 7px rgba(255,255,255,0.55))";

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 7500);
}

// ===== COUNTDOWN =====
// التاريخ المستهدف: الخميس ٩ يوليو ٢٠٢٦ — الساعة ٩:٠٠ مساءً بتوقيت الأردن (UTC+3)
const targetDate = new Date("2026-07-09T21:00:00+03:00").getTime();

function pad(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function updateCountdown() {
    const diff = targetDate - Date.now();

    if (diff <= 0) {
        ["days", "hours", "minutes", "seconds"].forEach(id => {
            document.getElementById(id).innerText = "00";
        });
        return;
    }

    document.getElementById("days").innerText    = pad(diff / 86400000);
    document.getElementById("hours").innerText   = pad((diff / 3600000) % 24);
    document.getElementById("minutes").innerText = pad((diff / 60000) % 60);
    document.getElementById("seconds").innerText = pad((diff / 1000) % 60);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===== AMBIENT PARTICLES (gold + silver dust) =====
(function initParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let W, H, particles;

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function Particle() {
        this.reset(true);
    }
    Particle.prototype.reset = function (initial) {
        this.x = Math.random() * W;
        this.y = initial ? Math.random() * H : H + 4;
        this.r = 0.8 + Math.random() * 1.8;
        this.dx = (Math.random() - 0.5) * 0.3;
        this.dy = -0.15 - Math.random() * 0.4;
        this.alpha = 0.12 + Math.random() * 0.25;
        // ~ نصف ذهبي ونصف فضي
        this.gold = Math.random() > 0.5;
    };

    Particle.prototype.update = function () {
        this.x += this.dx;
        this.y += this.dy;
        if (this.y < -4) { this.x = Math.random() * W; this.y = H + 4; }
        if (this.x < -4) this.x = W + 4;
        if (this.x > W + 4) this.x = -4;
    };

    function init() {
        resize();
        particles = Array.from({ length: 65 }, () => new Particle());
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.gold
                ? `rgba(212,175,106,${p.alpha})`
                : `rgba(198,202,212,${p.alpha})`;
            ctx.fill();
            p.update();
        });
        requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    init();
    draw();
})();

/*
   1. PENGATURAN
   Ubah angka di sini untuk menyesuaikan perilaku web.
*/
const CORRECT_PASSWORD = "1812";   // kode yang benar
const PASSWORD_LENGTH = 4;         // jumlah digit
const SCROLL_DURATION = 1000;      // kecepatan scroll tombol Next (ms): kecil = cepat
const JUMP_DURATION = 1500;        // kecepatan lompat ke bulan 1 (ms)


/*
   2. ELEMEN
   Mengambil elemen HTML yang akan dikendalikan.
*/
const bgm = document.getElementById("bgm");

const passcodeScreen = document.getElementById("passcode-screen");
const passcodeBox = document.querySelector(".passcode-box");
const dots = document.querySelectorAll(".dot");
const numberButtons = document.querySelectorAll("[data-number]");
const deleteButton = document.getElementById("delete");
const continueButton = document.getElementById("continue-btn");
const errorMessage = document.getElementById("error-message");

const greetingScreen = document.getElementById("greeting-screen");
const nextBtn = document.getElementById("next-btn");
const page2 = document.getElementById("page-2");

const heartsContainer = document.getElementById("hearts");

let enteredPassword = "";


/*
   3. MUSIK
   Browser memblokir autoplay, jadi musik diputar saat klik
   pertama di mana saja pada halaman.
*/
document.addEventListener("click", () => {
    bgm.play().catch(() => {});
}, { once: true });


/*
   4. HATI MELAYANG
   Membuat 18 hati dengan posisi, ukuran, dan kecepatan acak.
*/
function createHearts() {
    for (let i = 0; i < 18; i++) {
        const heart = document.createElement("span");
        heart.classList.add("heart");
        heart.innerHTML = "♡";
        heart.style.left = Math.random() * 100 + "%";
        heart.style.fontSize = (12 + Math.random() * 22) + "px";
        heart.style.animationDuration = (10 + Math.random() * 12) + "s";
        heart.style.animationDelay = (Math.random() * 15) + "s";
        heartsContainer.appendChild(heart);
    }
}

createHearts();


/*
   5. PASSCODE
*/

/*
   Update tampilan
   Mengisi bulatan sesuai jumlah digit, dan mengaktifkan tombol
   Continue saat digit sudah lengkap.
*/
function updateDisplay() {
    dots.forEach((dot, index) => {
        dot.classList.toggle("filled", index < enteredPassword.length);
    });

    continueButton.disabled = enteredPassword.length !== PASSWORD_LENGTH;
}

/*
   Tombol angka
   Menambah satu digit setiap kali ditekan.
*/
numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (enteredPassword.length >= PASSWORD_LENGTH) return;

        enteredPassword += button.dataset.number;
        errorMessage.textContent = "";
        updateDisplay();
    });
});

/*
   Tombol hapus
   Menghapus digit terakhir.
*/
deleteButton.addEventListener("click", () => {
    enteredPassword = enteredPassword.slice(0, -1);
    errorMessage.textContent = "";
    updateDisplay();
});

/*
   Tombol Continue
   Salah: kotak bergetar dan kode dikosongkan.
   Benar: layar passcode memudar, lalu layar sapaan muncul.
*/
continueButton.addEventListener("click", () => {
    if (enteredPassword !== CORRECT_PASSWORD) {
        errorMessage.textContent = "Incorrect password. Try again.";

        // mengulang animasi getar
        passcodeBox.classList.remove("shake");
        void passcodeBox.offsetWidth;
        passcodeBox.classList.add("shake");

        enteredPassword = "";
        updateDisplay();
        return;
    }

    passcodeScreen.classList.add("fade-out");

    setTimeout(() => {
        passcodeScreen.classList.add("hidden");
        greetingScreen.classList.remove("hidden");
    }, 700);
});


/*
   6. SCROLL HALUS
   Scroll buatan sendiri supaya kecepatannya bisa diatur lewat
   angka durasi saat fungsi dipanggil.
*/
function smoothScrollTo(target, duration) {
    const startY = window.scrollY;
    const endY = target.getBoundingClientRect().top + startY;
    const distance = endY - startY;
    const startTime = performance.now();

    // pelan di awal, cepat di tengah, pelan di akhir
    const ease = t => t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        window.scrollTo(0, startY + distance * ease(progress));

        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
}


/*
   7. TOMBOL NEXT
   Menampilkan halaman 2, lalu men-scroll ke sana.
*/
nextBtn.addEventListener("click", () => {
    page2.classList.remove("hidden");
    smoothScrollTo(page2, SCROLL_DURATION);
});


/*
   8. HALAMAN RECAP
   Foto bulan 1 (yang punya data-goto) men-scroll otomatis ke
   halaman bulan 1. Durasinya terpisah dari tombol Next.
*/
document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-goto]");
    if (!link) return;

    event.preventDefault();

    const target = document.getElementById(link.dataset.goto);
    if (!target) return;

    smoothScrollTo(target, JUMP_DURATION);
});


/*
   9. EFEK MUNCUL SAAT DI-SCROLL
   Elemen ber-class .reveal diberi class .show saat sudah
   terlihat di layar, lalu animasinya jalan sekali.
*/
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/*
   10. SURAT DAN BALASAN WHATSAPP
   Amplop dibuka dengan ditekan. Balasan dikirim dengan membuka
   WhatsApp ke nomor di WA_NUMBER, dengan isi pesan sudah terisi.
*/
const WA_NUMBER = "6282177347881";   // nomormu: kode negara tanpa +, tanpa 0 di depan

const finale = document.getElementById("finale");
const envelope = document.getElementById("envelope");
const replyText = document.getElementById("reply-text");
const replySend = document.getElementById("reply-send");
const replyNote = document.getElementById("reply-note");

function openEnvelope() {
    finale.classList.add("open");
}

envelope.addEventListener("click", openEnvelope);

envelope.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEnvelope();
    }
});

replySend.addEventListener("click", () => {
    const text = replyText.value.trim();

    if (!text) {
        replyNote.textContent = "Tulis balasanmu dulu ya..";
        return;
    }

    const url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");

    replyNote.textContent = "WhatsApp terbuka, tinggal tekan kirim ya ♡";
});

/*
   11. VIDEO DAN VOLUME MUSIK
   Saat video diputar, musik latar tidak dijeda tapi dikecilkan
   perlahan. Saat video dijeda atau selesai, volume kembali normal.
*/
const MUSIC_NORMAL = 1;      // volume musik biasa (0 sampai 1)
const MUSIC_DUCKED = 0.04;   // volume musik saat video diputar
const FADE_TIME = 600;       // lama perubahan volume (ms)

const memoryVideo = document.getElementById("memory-video");
let volumeTimer;

function fadeMusicTo(target) {
    clearInterval(volumeTimer);

    const startVolume = bgm.volume;
    const startTime = performance.now();

    volumeTimer = setInterval(() => {
        const progress = Math.min((performance.now() - startTime) / FADE_TIME, 1);
        bgm.volume = startVolume + (target - startVolume) * progress;

        if (progress === 1) clearInterval(volumeTimer);
    }, 30);
}

bgm.volume = MUSIC_NORMAL;

memoryVideo.addEventListener("play", () => fadeMusicTo(MUSIC_DUCKED));
memoryVideo.addEventListener("pause", () => fadeMusicTo(MUSIC_NORMAL));
memoryVideo.addEventListener("ended", () => fadeMusicTo(MUSIC_NORMAL));
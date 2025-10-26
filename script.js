// ====================================================================
// A. ตัวแปรตั้งต้นและค่าคงที่
// ====================================================================
const canvas = document.getElementById('gif-canvas');
const ctx = canvas.getContext('2d');
const generateBtn = document.getElementById('generate-btn');
const resultImg = document.getElementById('result-gif');
const profileFileInput = document.getElementById('profile-pic-file'); 
const profileImg = new Image(); 

// *** รูปพื้นหลังช่องพิมพ์ (ต้องมีไฟล์ 'discord_bg.jpg' ในโฟลเดอร์) ***
const discordBgImg = new Image();
discordBgImg.src = 'discord_bg.jpg'; 

// ค่าคงที่ของแอนิเมชัน
const DURATION = 3015;
const FPS = 15;
const FRAME_COUNT = Math.ceil((DURATION / 1000) * FPS);
const FRAME_DELAY = 1000 / FPS; 
const BG_COLOR = '#1c1d22'; 
const TEXT_COLOR = '#bebebe'; 

// ตำแหน่งองค์ประกอบหลัก
const PROFILE_X = 97.5; 
const PROFILE_Y = 815.78; 
const PROFILE_SIZE = 120; 
const TEXT_Y = 866.41;
const NAME_Y = 805.97; 
const TIME_Y = 813.05; 
const FONT_NAME_SIZE = 18 * 0.944373 * 3; 
const FONT_TIME_SIZE = 18 * 0.620957 * 3; 
const FONT_MSG_SIZE = 18 * 0.840880 * 3; 
const NAME_START_X = PROFILE_X + PROFILE_SIZE / 2 + 20;

// ตัวแปร Typing Indicator (แก้ไขพิกัดตาม XML และ Feedback ล่าสุด)
const DOT_Y = 914.06; 
const DOT_RADIUS = 7; 
const DOT_COLOR_BASE = '#5f6066'; 
const DOT_COLOR_ACTIVE = '#ffffff'; 
const TYPING_TEXT = ' กำลังพิมพ์...';
const TYPING_TEXT_COLOR = '#b9bbbe'; 
const DOT_X_POS_XML = [38.82, 61.82, 84.68]; 


// ====================================================================
// B. ฟังก์ชันวาดฉากหลังคงที่ (STATIC SCENE)
// ====================================================================
function drawBaseScene() {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (discordBgImg.complete && discordBgImg.width > 0) {
        ctx.drawImage(discordBgImg, 0, 0, canvas.width, canvas.height); 
    }
    
    // ใช้ FONT stereofidelic สำหรับ Overlay
    ctx.font = 'bold 75px stereofidelic, Arial, sans-serif'; 
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'; 
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('@winzyedz', canvas.width / 2, canvas.height / 2);
}


// ====================================================================
// C. ฟังก์ชันวาดองค์ประกอบ Dynamic
// ====================================================================

// 1. วาด Typing Indicator (ใช้ Discord ID)
function drawTypingIndicator(timeMs) {
    drawBaseScene(); 

    // 1.1 วาดจุด 3 จุด
    DOT_X_POS_XML.forEach((xPos, index) => { 
        let dotColor = DOT_COLOR_BASE;
        let dotScale = 1.0; 

        // Timing ตาม XML
        if (index === 0) { 
            if ((timeMs >= 133 && timeMs <= 265) || (timeMs >= 875 && timeMs <= 999)) {
                dotColor = DOT_COLOR_ACTIVE;
            } else {
                dotColor = DOT_COLOR_BASE;
            }
        } else if (index === 1) { 
            if (timeMs >= 383 && timeMs <= 515) {
                dotColor = DOT_COLOR_ACTIVE;
            } else {
                dotColor = DOT_COLOR_BASE;
            }
        } else if (index === 2) { 
            if (timeMs >= 633 && timeMs <= 765) {
                dotColor = DOT_COLOR_ACTIVE;
            } else {
                dotColor = DOT_COLOR_BASE;
            }
        }
        
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(xPos, DOT_Y, DOT_RADIUS * dotScale, 0, Math.PI * 2, true);
        ctx.fill();
    });

    // 1.2 วาดข้อความ "ID กำลังพิมพ์..." ต่อจากวงกลมวงสุดท้าย
    const discordId = document.getElementById('discord-id').value;
    
    // Font MiSansLatin สำหรับข้อความหลัก
    ctx.font = `400 ${FONT_MSG_SIZE}px MiSansLatin, Arial, sans-serif`; 
    ctx.fillStyle = TYPING_TEXT_COLOR; 
    ctx.textAlign = 'left';

    const textStartX = DOT_X_POS_XML[2] + DOT_RADIUS + 10; 
    
    // วาด Discord ID
    ctx.fillText(discordId, textStartX, DOT_Y); 

    const idWidth = ctx.measureText(discordId).width;
    const typingTextX = textStartX + idWidth;

    // วาดข้อความ 'กำลังพิมพ์...'
    ctx.fillText(TYPING_TEXT, typingTextX, DOT_Y);
}

// 2. วาดเฟรมหลัก (ใช้สำหรับพิมพ์เสร็จแล้ว)
function drawFrame(userName, message, timestamp, profileAlpha = 1.0) {
    drawBaseScene(); 
    
    // 2.1 วาดชื่อผู้ใช้
    ctx.font = `700 ${FONT_NAME_SIZE}px MiSansLatin, Arial, sans-serif`; 
    ctx.fillStyle = '#ffffff'; 
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(userName, NAME_START_X, NAME_Y);

    // 2.2 คำนวณตำแหน่ง Timestamp 
    const nameWidth = ctx.measureText(userName).width; 
    const timeX = NAME_START_X + nameWidth + 30; 
    
    // วาด Timestamp
    ctx.font = `400 ${FONT_TIME_SIZE}px MiSansLatin, Arial, sans-serif`; 
    ctx.fillStyle = TEXT_COLOR; 
    ctx.fillText(timestamp, timeX, TIME_Y);

    // 2.3 วาดข้อความที่พิมพ์เสร็จแล้ว
    ctx.font = `400 ${FONT_MSG_SIZE}px MiSansLatin, Arial, sans-serif`; 
    ctx.fillStyle = TEXT_COLOR; 
    ctx.fillText(message, NAME_START_X, TEXT_Y);
    
    // 2.4 วาดรูปโปรไฟล์ (พร้อม Opacity)
    ctx.save();
    ctx.globalAlpha = profileAlpha; 
    ctx.beginPath();
    ctx.arc(PROFILE_X, PROFILE_Y, PROFILE_SIZE / 2, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip(); 
    if (profileImg.width > 0 && profileImg.height > 0) {
        ctx.drawImage(profileImg, PROFILE_X - PROFILE_SIZE / 2, PROFILE_Y - PROFILE_SIZE / 2, PROFILE_SIZE, PROFILE_SIZE);
    }
    ctx.restore(); 
}


// ====================================================================
// D. ฟังก์ชันสร้าง GIF (แกนหลัก)
// ====================================================================
function createGif() {
    const userName = document.getElementById('username').value;
    const message = document.getElementById('message').value;
    const timestamp = document.getElementById('timestamp').value;

    const gif = new GIF({
        workers: 2, 
        quality: 50,
        width: canvas.width,
        height: canvas.height,
        workerScript: 'gif.worker.js' 
    });

    resultImg.src = '';
    resultImg.alt = 'กำลังสร้าง GIF... รอไปก่อนไอ้สัส!';
    generateBtn.disabled = true;
    generateBtn.textContent = 'หาอะไรทำรอไปก่อน... ⌛';

    for (let i = 0; i < FRAME_COUNT; i++) {
        const timeMs = i * FRAME_DELAY;

        ctx.clearRect(0, 0, canvas.width, canvas.height); 

        let profileAlpha = 0.0;
        const FADE_START_TIME = 1000;
        const FADE_DURATION = 500; 
        
        if (timeMs >= FADE_START_TIME) {
            const fadeInTime = timeMs - FADE_START_TIME;
            profileAlpha = Math.min(1.0, fadeInTime / FADE_DURATION);
        }

        if (timeMs < 1000) { 
            drawTypingIndicator(timeMs); 
            
        } else { 
             drawFrame(userName, message, timestamp, profileAlpha);
        }

        gif.addFrame(ctx, { delay: FRAME_DELAY, copy: true });
    }

    gif.on('finished', function(blob) {
        resultImg.src = URL.createObjectURL(blob);
        resultImg.alt = 'WNZY X GIF Discord';
        generateBtn.disabled = false;
        generateBtn.textContent = 'กดปุ่มนี้เพื่อสร้าง GIF';
    });

    gif.render();
}

// ====================================================================
// E. Logic การโหลดรูปและ Event Listener (แก้ไขให้รอ Font)
// ====================================================================

function loadProfilePic(file) {
    if (!file || file.size === 0) {
        profileImg.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='; 
        generateBtn.disabled = true;
        generateBtn.textContent = 'โปรดอัปโหลดรูปโปรไฟล์ก่อน!';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        profileImg.src = e.target.result;
    };
    reader.onerror = function() {
        alert("ไอ้เหี้ย! โหลดไฟล์รูปไม่ได้ว่ะ! ลองใหม่!");
        generateBtn.disabled = true;
    };
    reader.readAsDataURL(file);
}

// Event Listener สำหรับการอัปโหลดไฟล์
profileFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    loadProfilePic(file);
});

profileImg.onerror = () => {
    console.error("โหลดรูปโปรไฟล์ไม่ได้");
    alert("รูปที่อัปโหลดมีปัญหา! ลองรูปอื่นดิ๊!");
    generateBtn.disabled = true;
};

discordBgImg.onerror = () => {
    console.error("โหลดรูป discord_bg.jpg ไม่ได้");
    alert("ไอ้เหี้ย! มึงลืมใส่ไฟล์ 'discord_bg.jpg' ลงในโฟลเดอร์รึเปล่า?! ถ้าไม่มีมันจะดูเหี้ยๆ นะ!");
};


// ** NEW: ฟังก์ชันหลักที่รอ Font ก่อน (สำคัญโคตรๆ!) **
function initializeApp() {
    // 1. รอให้ Font ทั้งหมดที่กำหนดใน CSS โหลดเสร็จก่อน
    document.fonts.ready.then(() => {
        console.log("Fonts โหลดเสร็จแล้วไอ้สัส! พร้อมวาดภาพ!");

        // 2. Logic การวาดเฟรมแรกเมื่อรูปโปรไฟล์พร้อม (ย้ายมาอยู่ในนี้)
        profileImg.onload = () => {
            // วาดเฟรมแรกให้ดูตัวอย่าง (แบบ Typing Indicator)
            ctx.clearRect(0, 0, canvas.width, canvas.height); 
            drawTypingIndicator(0);
            
            if(profileFileInput.files[0] && profileFileInput.files[0].size > 0) {
                generateBtn.disabled = false;
                generateBtn.textContent = 'กดปุ่มนี้เพื่อสร้าง GIF';
            }
        };

        // 3. เริ่มโหลดรูปครั้งแรก
        loadProfilePic(profileFileInput.files[0]);
        generateBtn.addEventListener('click', createGif);

    // 4. ดักจับข้อผิดพลาดถ้า Font โหลดไม่ได้
    }).catch(err => {
        console.error("ไอ้เหี้ย! โหลด Font ไม่ได้! เช็ค style.css ด่วน!", err);
        alert("Font มีปัญหา! เช็ค style.css และชื่อไฟล์ Font (.ttf) ให้ถูกต้อง! 🤬");
    });
}

// 5. เรียกใช้ฟังก์ชันหลักเมื่อ DOM พร้อม

window.addEventListener('DOMContentLoaded', initializeApp);


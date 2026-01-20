// 1. Faqat Basic va Pro tariflari
const plans = [
    { name: "Basic", price: "$4.99/oy", features: ["5 GB SSD", "1 ta Domen", "LiteSpeed Cache"] },
    { name: "Pro", price: "$9.99/oy", features: ["20 GB SSD", "3 ta Domen", "SSL Sertifikat"] }
];

let checkedDomainsHistory = [];

// 2. Sahifalarni boshqarish (Navigatsiya tugmalari uchun)
function showSection(name) {
    const sections = ['home', 'domains', 'contact'];
    
    sections.forEach(s => {
        const el = document.getElementById(`${s}-section`);
        if (el) {
            el.style.display = (s === name) ? 'block' : 'none';
        }
    });

    // Tariflar har doim Home (Asosiy) sahifada chiqishi uchun
    const plansSection = document.getElementById('plans-section');
    if (plansSection) {
        plansSection.style.display = (name === 'home') ? 'block' : 'none';
    }
}

// 3. Tariflarni ekranga chiqarish
function loadPlans() {
    const container = document.getElementById('plansContainer');
    if (!container) return;
    
    container.innerHTML = plans.map(p => `
        <div class="glass-card" style="text-align: center; padding: 30px; border-radius: 20px; margin-bottom: 20px;">
            <h3 style="color: #2575fc; font-size: 1.5rem;">${p.name}</h3>
            <div style="font-size: 2rem; margin: 15px 0; font-weight: bold;">${p.price}</div>
            <ul style="list-style: none; margin-bottom: 20px; opacity: 0.8; text-align: left;">
                ${p.features.map(f => `<li style="margin-bottom: 8px;">• ${f}</li>`).join('')}
            </ul>
            <button id="btn-${p.name}" onclick="selectPlan('${p.name}')" style="width: 100%;">Tanlash</button>
        </div>
    `).join('');
}

// 4. Domen tekshirish (RDAP API - Yandex uchun xatoliksiz)
async function checkDomain() {
    const input = document.getElementById('domainInput');
    const domain = input.value.trim().toLowerCase();
    
    if (!domain || !domain.includes('.')) {
        showModal("Iltimos, to'g'ri domen kiriting!");
        return;
    }

    showModal("Tekshirilmoqda...");

    try {
        const response = await fetch(`https://rdap.org/domain/${domain}`);
        const isAvailable = (response.status === 404);

        checkedDomainsHistory.unshift({
            name: domain,
            status: isAvailable ? 'Mavjud' : 'Band',
            time: new Date().toLocaleTimeString()
        });

        updateUI();
        showModal(isAvailable ? `✓ ${domain} - Bo'sh! Ro'yxatdan o'tkazishingiz mumkin.` : `✗ ${domain} - Band!`);

    } catch (error) {
        console.error("Xatolik:", error);
        showModal("Ulanishda xatolik! Brauzer sozlamalarida 'Insecure content'ga ruxsat bering.");
    }
}

// 5. Tarixni yangilash
function updateUI() {
    const list = document.getElementById('checkedDomainsList');
    if (!list) return;
    
    list.innerHTML = checkedDomainsHistory.map(d => `
        <div class="glass-card" style="margin-bottom:10px; display:flex; justify-content:space-between; padding:15px; border-radius:12px;">
            <span style="color:#2575fc; font-weight:bold;">${d.name}</span>
            <span style="color:${d.status === 'Mavjud' ? '#00ff00' : '#ff4b2b'}; font-weight:bold;">${d.status}</span>
        </div>
    `).join('');
}

// 6. Plan tanlash va avtomatik o'zgarish (Supabase bilan)
async function selectPlan(planName) {
    // Avval barcha tugmalarni eski holatiga qaytarish (Reset)
    plans.forEach(p => {
        const otherBtn = document.getElementById(`btn-${p.name}`);
        if (otherBtn) {
            otherBtn.innerText = "Tanlash";
            otherBtn.style.background = ""; 
            otherBtn.style.cursor = "pointer";
            otherBtn.disabled = false;
        }
    });

    const currentBtn = document.getElementById(`btn-${planName}`);
    
    if (window.supabaseClient) {
        const { error } = await window.supabaseClient
            .from('orders')
            .insert([{ plan_name: planName }]);

        if (error) {
            showModal("Xatolik: " + error.message);
        } else {
            // Tanlangan tugmani o'zgartirish
            if (currentBtn) {
                currentBtn.innerText = "Tanlandi";
                currentBtn.style.background = "#444"; 
                currentBtn.style.cursor = "default";
                currentBtn.disabled = true;
            }
            showModal(`Tabriklaymiz! ${planName} tarifi tanlandi.`);
        }
    }
}

// 7. Modal oynasi
function showModal(msg) {
    const modal = document.getElementById('modal');
    const msgEl = document.getElementById('modalMessage');
    if (modal && msgEl) {
        msgEl.innerText = msg;
        modal.style.display = 'grid';
    }
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

// Sahifa yuklanganda ishlash
window.onload = () => {
    loadPlans();
    showSection('home');
};
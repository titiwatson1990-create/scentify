
let perfumesData = [];
let favorites = JSON.parse(localStorage.getItem('scentify_favs') || '[]');
let compareList = JSON.parse(localStorage.getItem('scentify_compare') || '[]');

document.addEventListener('DOMContentLoaded', () => {
    fetchPerfumes();
    setupEventListeners();
});

async function fetchPerfumes() {
    try {
        const response = await fetch('data/fragrances.json');
        perfumesData = await response.json();
        initUI();
    } catch (err) {
        console.error('Error loading data:', err);
        document.getElementById('results-count').innerText = 'خطا در نوارگیری داده‌ها';
    }
}

function initUI() {
    document.getElementById('total-perfumes-count').innerText = perfumesData.length;
    
    const brands = [...new Set(perfumesData.map(p => p.brand))];
    document.getElementById('total-brands-count').innerText = brands.length;

    populateFilters(brands);
    renderPyramidChips();
    renderGrid(perfumesData);
    renderRetailers();
    updateCounts();
}

function populateFilters(brands) {
    const brandSelect = document.getElementById('filter-brand');
    brands.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b;
        opt.innerText = b;
        brandSelect.appendChild(opt);
    });

    const families = [...new Set(perfumesData.map(p => p.family))];
    const familySelect = document.getElementById('filter-family');
    families.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f;
        opt.innerText = f;
        familySelect.appendChild(opt);
    });
}

function renderPyramidChips() {
    const topNotes = new Set(), heartNotes = new Set(), baseNotes = new Set();
    perfumesData.forEach(p => {
        p.pyramid.top.forEach(n => topNotes.add(n));
        p.pyramid.heart.forEach(n => heartNotes.add(n));
        p.pyramid.base.forEach(n => baseNotes.add(n));
    });

    createChips('top-notes-chips', Array.from(topNotes));
    createChips('heart-notes-chips', Array.from(heartNotes));
    createChips('base-notes-chips', Array.from(baseNotes));
}

function createChips(containerId, notesList) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    notesList.slice(0, 10).forEach(note => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.innerText = note;
        chip.onclick = () => filterByNote(note);
        container.appendChild(chip);
    });
}

function filterByNote(note) {
    document.getElementById('search-input').value = note;
    applyFilters();
    document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' });
}

function renderGrid(list) {
    const grid = document.getElementById('fragrance-grid');
    grid.innerHTML = '';
    
    document.getElementById('results-count').innerText = `${list.length} عطر یافت شد`;

    if (list.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">هیچ عطری با این مشخصات یافت نشد.</div>';
        return;
    }

    list.forEach(p => {
        const card = document.createElement('div');
        card.className = 'card';
        const isFav = favorites.includes(p.id);
        const isComp = compareList.includes(p.id);

        card.innerHTML = `
            <div class="card-header">
                <span class="card-brand">${p.brand}</span>
                <h3 class="card-title">${p.titleFa} <small>(${p.titleEn})</small></h3>
                <span class="card-subtitle">${p.family} | ${p.gender}</span>
            </div>
            <div class="card-body">
                <div>
                    <small style="color:var(--text-muted)">آکوردهای اصلی:</small>
                    <div class="accords-list">
                        ${p.accords.map(a => `<span class="accord-tag">${a}</span>`).join('')}
                    </div>
                </div>
                <div>
                    <small style="color:var(--text-muted)">نت ابتدایی:</small> ${p.pyramid.top.join('، ')}
                </div>
            </div>
            <div class="card-footer">
                <button class="btn btn-outline btn-sm" onclick="showDetail('${p.id}')">
                    <i class="fa-solid fa-circle-info"></i> شناسنامه
                </button>
                <div style="display:flex; gap: 5px;">
                    <button class="btn btn-outline btn-sm" onclick="toggleFav('${p.id}')" style="color: ${isFav ? '#f43f5e' : 'inherit'}">
                        <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="toggleCompare('${p.id}')" style="color: ${isComp ? '#38bdf8' : 'inherit'}">
                        <i class="fa-solid fa-scale-balanced"></i>
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function applyFilters() {
    const query = document.getElementById('search-input').value.toLowerCase().trim();
    const brand = document.getElementById('filter-brand').value;
    const family = document.getElementById('filter-family').value;
    const season = document.getElementById('filter-season').value;
    const gender = document.getElementById('filter-gender').value;

    const filtered = perfumesData.filter(p => {
        const matchesQuery = !query || 
            p.titleFa.toLowerCase().includes(query) ||
            p.titleEn.toLowerCase().includes(query) ||
            p.brand.toLowerCase().includes(query) ||
            p.pyramid.top.some(n => n.toLowerCase().includes(query)) ||
            p.pyramid.heart.some(n => n.toLowerCase().includes(query)) ||
            p.pyramid.base.some(n => n.toLowerCase().includes(query));

        const matchesBrand = !brand || p.brand === brand;
        const matchesFamily = !family || p.family === family;
        const matchesSeason = !season || p.seasons.includes(season);
        const matchesGender = !gender || p.gender === gender;

        return matchesQuery && matchesBrand && matchesFamily && matchesSeason && matchesGender;
    });

    renderGrid(filtered);
}

function setupEventListeners() {
    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.getElementById('filter-brand').addEventListener('change', applyFilters);
    document.getElementById('filter-family').addEventListener('change', applyFilters);
    document.getElementById('filter-season').addEventListener('change', applyFilters);
    document.getElementById('filter-gender').addEventListener('change', applyFilters);

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
        document.getElementById('search-input').value = '';
        document.getElementById('filter-brand').value = '';
        document.getElementById('filter-family').value = '';
        document.getElementById('filter-season').value = '';
        document.getElementById('filter-gender').value = '';
        applyFilters();
    });

    document.getElementById('btn-random-perfume').addEventListener('click', () => {
        if(perfumesData.length === 0) return;
        const randomItem = perfumesData[Math.floor(Math.random() * perfumesData.length)];
        showDetail(randomItem.id);
    });

    document.getElementById('close-detail').onclick = () => closeModal('modal-detail');
    document.getElementById('close-compare').onclick = () => closeModal('modal-compare');
    document.getElementById('close-favs').onclick = () => closeModal('modal-favs');

    document.getElementById('btn-favorites').onclick = showFavoritesModal;
    document.getElementById('btn-compare').onclick = showCompareModal;
}

function showDetail(id) {
    const p = perfumesData.find(item => item.id === id);
    if (!p) return;

    const body = document.getElementById('detail-body');
    body.innerHTML = `
        <h2 style="color:var(--primary); margin-bottom:5px;">${p.titleFa} <small>(${p.titleEn})</small></h2>
        <p style="color:var(--text-muted); margin-bottom:20px;">برند: ${p.brand} | گروه بویایی: ${p.family} | جنسیت: ${p.gender}</p>
        
        <div style="background:var(--bg-card); padding:15px; border-radius:8px; margin-bottom:15px;">
            <h4><i class="fa-solid fa-layer-group"></i> هرم بویایی</h4>
            <p><strong>نت ابتدایی:</strong> ${p.pyramid.top.join('، ')}</p>
            <p><strong>نت میانی:</strong> ${p.pyramid.heart.join('، ')}</p>
            <p><strong>نت پایانی:</strong> ${p.pyramid.base.join('، ')}</p>
        </div>

        <div style="margin-bottom:15px;">
            <h4><i class="fa-solid fa-cloud-sun"></i> فصل‌های مناسب</h4>
            <p>${p.seasons.join('، ')}</p>
        </div>

        <div style="margin-bottom:15px;">
            <h4><i class="fa-solid fa-stopwatch"></i> ماندگاری و پخش بو</h4>
            <p>ماندگاری: ${p.longevity} | پخش بو: ${p.projection}</p>
        </div>

        <p style="font-size:0.85rem; color:var(--text-muted);">سند منبع: Scento API & Fragrance Index Indexing</p>
    `;

    document.getElementById('modal-detail').style.display = 'flex';
}

function toggleFav(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }
    localStorage.setItem('scentify_favs', JSON.stringify(favorites));
    updateCounts();
    applyFilters();
}

function toggleCompare(id) {
    if (compareList.includes(id)) {
        compareList = compareList.filter(item => item !== id);
    } else {
        if (compareList.length >= 3) {
            alert('حداکثر ۳ عطر را می‌توانید همزمان مقایسه کنید.');
            return;
        }
        compareList.push(id);
    }
    localStorage.setItem('scentify_compare', JSON.stringify(compareList));
    updateCounts();
    applyFilters();
}

function updateCounts() {
    document.getElementById('fav-count').innerText = favorites.length;
    document.getElementById('compare-count').innerText = compareList.length;
}

function showFavoritesModal() {
    const body = document.getElementById('favs-body');
    const favItems = perfumesData.filter(p => favorites.includes(p.id));
    
    if(favItems.length === 0) {
        body.innerHTML = '<p style="color:var(--text-muted)">هنوز عطری به لیست علاقه‌مندی‌ها اضافه نکرده‌اید.</p>';
    } else {
        body.innerHTML = favItems.map(p => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-color);">
                <div>
                    <strong>${p.titleFa}</strong> (${p.brand})
                </div>
                <button class="btn btn-outline btn-sm" onclick="toggleFav('${p.id}'); showFavoritesModal();">حذف</button>
            </div>
        `).join('');
    }
    document.getElementById('modal-favs').style.display = 'flex';
}

function showCompareModal() {
    const body = document.getElementById('compare-body');
    const items = perfumesData.filter(p => compareList.includes(p.id));

    if (items.length === 0) {
        body.innerHTML = '<p style="color:var(--text-muted)">هیچ عطری برای مقایسه انتخاب نشده است.</p>';
    } else {
        body.innerHTML = `
            <table style="width:100%; border-collapse:collapse; text-align:right;">
                <thead>
                    <tr style="border-bottom:2px solid var(--border-color);">
                        <th style="padding:10px;">مشخصه</th>
                        ${items.map(p => `<th style="padding:10px; color:var(--primary);">${p.titleFa}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    <tr><td style="padding:10px;"><strong>برند</strong></td>${items.map(p => `<td>${p.brand}</td>`).join('')}</tr>
                    <tr><td style="padding:10px;"><strong>گروه بویایی</strong></td>${items.map(p => `<td>${p.family}</td>`).join('')}</tr>
                    <tr><td style="padding:10px;"><strong>نت ابتدایی</strong></td>${items.map(p => `<td>${p.pyramid.top.join('، ')}</td>`).join('')}</tr>
                    <tr><td style="padding:10px;"><strong>نت میانی</strong></td>${items.map(p => `<td>${p.pyramid.heart.join('، ')}</td>`).join('')}</tr>
                    <tr><td style="padding:10px;"><strong>نت پایانی</strong></td>${items.map(p => `<td>${p.pyramid.base.join('، ')}</td>`).join('')}</tr>
                    <tr><td style="padding:10px;"><strong>ماندگاری</strong></td>${items.map(p => `<td>${p.longevity}</td>`).join('')}</tr>
                </tbody>
            </table>
        `;
    }
    document.getElementById('modal-compare').style.display = 'flex';
}

function renderRetailers() {
    const list = [
        { name: "سفیر (Safirstores)", desc: "عرضه‌کننده عطرهای اورجینال نیچ و دیزاینری", link: "#" },
        { name: "میثم عطر (Meisam Perfume)", desc: "شبکه فروشگاهی عطر و لوازم آرایشی", link: "#" },
        { name: "عطر افشان (Atrafshan)", desc: "مرجع و فروشگاه تخصصی عطر در ایران", link: "#" }
    ];
    const container = document.getElementById('retailer-list');
    container.innerHTML = list.map(r => `
        <div class="retailer-card">
            <h3>${r.name}</h3>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:15px;">${r.desc}</p>
            <a href="${r.link}" target="_blank" class="btn btn-outline btn-sm">مشاهده در سایت فروشنده</a>
        </div>
    `).join('');
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

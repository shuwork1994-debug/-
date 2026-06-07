// app.js - 救護車檢查及評估系統邏輯

// ==================== 1. 初始化資料集與狀態 ====================
const DEFAULT_EQUIPMENT = [
    { id: 'eq-1', name: '電動擔架床', type: 'boolean', value: '是', desc: '檢查擔架功能、升降正常、固定帶完好' },
    { id: 'eq-2', name: '自動給氧器', type: 'options', value: 'MicroVENT-綠', options: ['MicroVENT-綠', 'MicroVENT-紅', 'O_TWO', '無'], desc: '自動給氧器品牌與功能' },
    { id: 'eq-3', name: 'ETCO2 監測儀', type: 'options', value: 'Zoll-X', options: ['Zoll-X', 'EMMA', '康定', '無'], desc: '二氧化碳監測儀' },
    { id: 'eq-4', name: 'MCPR (自動心肺復甦機)', type: 'options', value: 'LUCAS 3', options: ['LUCAS 3', 'sun life', 'lifeline arm', 'LUCAS 2', 'Easy Pulse', '無'], desc: '自動心肺復甦機機型' },
    { id: 'eq-5', name: 'AED (自動體外心臟去顫器)', type: 'options', value: 'ZOLLX', options: ['ZOLLX', 'zoll 3', 'Philips FR3', '無'], desc: 'AED去顫器機型' },
    { id: 'eq-6', name: 'EKG (心電圖機)', type: 'options', value: 'ZOLL X', options: ['創心', '宇心', 'ZOLL X', '無', '其他'], desc: '12導程心電圖機' },
    { id: 'eq-7', name: '超音波', type: 'options', value: '1', options: ['0', '1', '2'], desc: '車載超音波探頭數量' },
    { id: 'eq-8', name: '救護平板已更新', type: 'boolean', value: '是', desc: '系統與救護平板軟體已更新至最新版' },
    { id: 'eq-9', name: '血壓計', type: 'options', value: '二合一血壓血氧機（VIA-tech）', options: ['Zoll-X', '二合一血壓血氧機（VIA-tech）', '無'], desc: '血壓計機型' },
    { id: 'eq-10', name: '骨針', type: 'options', value: '1組', options: ['0', '1組', '2組'], desc: '骨內針組數量' },
    { id: 'eq-11', name: '血糖機有無更換', type: 'options', value: '無', options: ['有', '無'], desc: '定期校正與試紙更換' },
    { id: 'eq-12', name: '訓練用半身安妮數量', type: 'options', value: '1', options: ['1', '2', '3', '4', '無'], desc: '半身安妮數量' },
    { id: 'eq-13', name: '訓練用小兒安妮', type: 'options', value: '1', options: ['1', '2', '3', '4', '無'], desc: '小兒安妮數量' },
    { id: 'eq-14', name: '訓練用全身插管安妮', type: 'options', value: '1', options: ['1', '2', '3', '無'], desc: '全身插管安妮數量' },
    { id: 'eq-15', name: '訓練用AED數量', type: 'options', value: '1', options: ['1', '2', '3', '4', '無'], desc: '訓練用AED數量' },
    { id: 'eq-16', name: '小兒擔架固定帶', type: 'options', value: '1', options: ['0', '1', '2'], desc: '小兒擔架固定帶數量' },
    { id: 'eq-17', name: '大莽蛇 (長背板固定帶)', type: 'options', value: '1', options: ['0', '1', '2'], desc: '長背板綁帶數量' },
    { id: 'eq-18', name: '車輛和行照的照片', type: 'boolean', value: '是', desc: '確認照片已上傳/齊全' }
];

const DEFAULT_POWER = [
    { id: 'pw-1', name: '心電圖機', score: 5 },
    { id: 'pw-2', name: 'AED (去顫器)', score: 5 },
    { id: 'pw-3', name: '車裝氧氣 (壓力閥/電力)', score: 5 },
    { id: 'pw-4', name: '三合一氧氣', score: 5 },
    { id: 'pw-5', name: 'MCPR (自動心肺復甦機電池)', score: 5 },
    { id: 'pw-6', name: '自動給氧器各部零件是否完整及功能', score: 5 }
];

// 預設耗材與預設效期 (設定為未來一年後到期，避免一打開就報警)
const getFutureDate = (monthsOffset) => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthsOffset);
    return d.toISOString().split('T')[0];
};

const DEFAULT_EXPIRY = [
    { id: 'ex-1', name: '喉罩呼吸道 Laryngeal Mask (LMA)', date: getFutureDate(12) },
    { id: 'ex-2', name: '氣管內管 Endotracheal Tube', date: getFutureDate(9) },
    { id: 'ex-3', name: '靜脈留置針 IV Catheter', date: getFutureDate(1) }, // 刻意設一個即將到期 (1個月)
    { id: 'ex-4', name: '生理食鹽水 Normal Saline (500ml)', date: getFutureDate(6) },
    { id: 'ex-5', name: '滅菌紗布 Sterile Gauze', date: getFutureDate(-2) }, // 刻意設一個已過期 (-2個月)
    { id: 'ex-6', name: '甦醒球隨機耗材 1', date: getFutureDate(8) },
    { id: 'ex-7', name: '點滴管隨機耗材 2', date: getFutureDate(10) }
];

const DEFAULT_APPEARANCE = [
    { id: 'ap-1', name: '車體外觀：無損傷、無明顯刮痕、標誌清晰完整', score: 5 },
    { id: 'ap-2', name: '車內清潔：車艙整潔、無異味、無血跡、地板乾淨', score: 5 },
    { id: 'ap-3', name: '器材收納：器材擺放依規定位置、固定良好、不鬆動', score: 5 },
    { id: 'ap-4', name: '安全頭盔擺放及完整性', score: 5 },
    { id: 'ap-5', name: '車輛保養與維護狀況', score: 5 },
    { id: 'ap-6', name: '人員對相關救護裝備熟悉度', score: 5 }
];

// 核心應用程式狀態
let appState = {
    basicInfo: {
        squad: '',
        code: '',
        plate: '',
        commander: '',
        inspector: '',
        time: '',
        codeCorrect: '是',
        runsCount: '1車'
    },
    equipment: [],
    power: [],
    expiry: [],
    appearance: [],
    notes: ''
};

// ==================== 2. DOM 元素選取 ====================
const elements = {
    tabs: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    nextBtns: document.querySelectorAll('.next-tab-btn'),
    prevBtns: document.querySelectorAll('.prev-tab-btn'),
    
    // 基本資料輸入
    squad: document.getElementById('input-squad'),
    code: document.getElementById('input-code'),
    plate: document.getElementById('input-plate'),
    commander: document.getElementById('input-commander'),
    inspector: document.getElementById('input-inspector'),
    time: document.getElementById('input-time'),
    codeCorrect: document.getElementById('input-code-correct'),
    runsCount: document.getElementById('input-runs-count'),
    
    // 列表容器
    eqContainer: document.getElementById('equipment-list-container'),
    powerContainer: document.getElementById('power-list-container'),
    expiryContainer: document.getElementById('expiry-list-container'),
    appearanceContainer: document.getElementById('appearance-list-container'),
    historyContainer: document.getElementById('history-list-container'),
    
    // 徽章
    badgeEq: document.getElementById('badge-eq'),
    badgePower: document.getElementById('badge-power'),
    badgeExpiry: document.getElementById('badge-expiry'),
    badgeAppearance: document.getElementById('badge-appearance'),
    
    // 儀表板
    totalScore: document.getElementById('dashboard-total-score'),
    scoreRing: document.getElementById('score-ring'),
    grade: document.getElementById('dashboard-grade'),
    alertBox: document.getElementById('dashboard-alert-box'),
    alertItems: document.getElementById('dashboard-alert-items'),
    notes: document.getElementById('input-notes'),
    
    // 細部進度條
    scoreValEq: document.getElementById('score-val-eq'),
    scoreValPower: document.getElementById('score-val-power'),
    scoreValExpiry: document.getElementById('score-val-expiry'),
    scoreValAppearance: document.getElementById('score-val-appearance'),
    barEq: document.getElementById('bar-eq'),
    barPower: document.getElementById('bar-power'),
    barExpiry: document.getElementById('bar-expiry'),
    barAppearance: document.getElementById('bar-appearance'),
    
    // 按鈕
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    themeIcon: document.getElementById('theme-icon'),
    resetBtn: document.getElementById('btn-reset-form'),
    saveBtn: document.getElementById('btn-save-record'),
    exportBtn: document.getElementById('btn-export-pdf'),
    
    // Modal 對話框
    modal: document.getElementById('add-item-modal'),
    modalTitle: document.getElementById('modal-title-text'),
    modalCategory: document.getElementById('modal-category'),
    modalItemName: document.getElementById('modal-item-name'),
    modalLabelName: document.getElementById('modal-label-name'),
    modalEqTypeGroup: document.getElementById('modal-eq-type-group'),
    modalEqType: document.getElementById('modal-eq-type'),
    modalEqOptionsGroup: document.getElementById('modal-eq-options-group'),
    modalEqOptions: document.getElementById('modal-eq-options'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    btnModalSubmit: document.getElementById('btn-modal-submit')
};

// ==================== 3. 核心功能邏輯 ====================

// 顯示通知浮動條 (Toast)
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'danger') icon = '❌';
    if (type === 'warning') icon = '⚠️';
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        toast.style.transition = 'all 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// 切換頁籤
function switchTab(tabId) {
    elements.tabs.forEach(tab => {
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    elements.tabContents.forEach(content => {
        if (content.id === `${tabId}-tab`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
    
    // 當切換到儀表板時，重新計算分數並啟動進度條動畫
    if (tabId === 'dashboard') {
        calculateAndRenderScore();
    }
}

// 初始化表單預設值
function initForm() {
    appState.basicInfo = {
        squad: '',
        code: '',
        plate: '',
        commander: '',
        inspector: '',
        time: (() => {
            const now = new Date();
            const tzOffset = now.getTimezoneOffset() * 60000;
            return (new Date(now - tzOffset)).toISOString().slice(0, 16);
        })(), // 預設當前時間 (本地時間)
        codeCorrect: '是',
        runsCount: '1車'
    };
    
    appState.equipment = JSON.parse(JSON.stringify(DEFAULT_EQUIPMENT));
    appState.power = JSON.parse(JSON.stringify(DEFAULT_POWER));
    appState.expiry = JSON.parse(JSON.stringify(DEFAULT_EXPIRY));
    appState.appearance = JSON.parse(JSON.stringify(DEFAULT_APPEARANCE));
    appState.notes = '';
    
    // 同步到 HTML 表單
    syncStateToInputs();
    
    // 渲染所有列表
    renderAll();
    
    // 更新頁籤徽章數量
    updateBadges();
    
    // 計算分數
    calculateAndRenderScore();
}

// 將 State 資料填入 HTML inputs
function syncStateToInputs() {
    elements.squad.value = appState.basicInfo.squad;
    elements.code.value = appState.basicInfo.code;
    elements.plate.value = appState.basicInfo.plate;
    elements.commander.value = appState.basicInfo.commander;
    elements.inspector.value = appState.basicInfo.inspector;
    elements.time.value = appState.basicInfo.time;
    elements.codeCorrect.value = appState.basicInfo.codeCorrect;
    elements.runsCount.value = appState.basicInfo.runsCount;
    elements.notes.value = appState.notes;
}

// 從 HTML inputs 收集資料存入 State
function syncInputsToState() {
    appState.basicInfo.squad = elements.squad.value;
    appState.basicInfo.code = elements.code.value;
    appState.basicInfo.plate = elements.plate.value;
    appState.basicInfo.commander = elements.commander.value;
    appState.basicInfo.inspector = elements.inspector.value;
    appState.basicInfo.time = elements.time.value;
    appState.basicInfo.codeCorrect = elements.codeCorrect.value;
    appState.basicInfo.runsCount = elements.runsCount.value;
    appState.notes = elements.notes.value;
}

// 更新頁籤旁的小紅點/數量徽章
function updateBadges() {
    elements.badgeEq.textContent = appState.equipment.length;
    elements.badgePower.textContent = appState.power.length;
    elements.badgeExpiry.textContent = appState.expiry.length;
    elements.badgeAppearance.textContent = appState.appearance.length;
}

// ==================== 4. 列表渲染 (Render Functions) ====================

// 渲染「裝備器材」
function renderEquipment() {
    elements.eqContainer.innerHTML = '';
    
    appState.equipment.forEach(item => {
        const card = document.createElement('div');
        card.className = 'check-item-card';
        card.id = `card-${item.id}`;
        
        // 左側：資訊
        const info = document.createElement('div');
        info.className = 'item-info';
        
        const title = document.createElement('div');
        title.className = 'item-title';
        title.textContent = item.name;
        if (item.isCustom) {
            const tag = document.createElement('span');
            tag.style.fontSize = '10px';
            tag.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
            tag.style.color = 'var(--secondary)';
            tag.style.padding = '2px 6px';
            tag.style.borderRadius = '10px';
            tag.textContent = '自訂';
            title.appendChild(tag);
        }
        info.appendChild(title);
        
        if (item.desc) {
            const desc = document.createElement('div');
            desc.className = 'item-desc';
            desc.textContent = item.desc;
            info.appendChild(desc);
        }
        card.appendChild(info);
        
        // 右側：控制器
        const actions = document.createElement('div');
        actions.className = 'item-actions';
        
        if (item.type === 'boolean') {
            const toggle = document.createElement('div');
            toggle.className = 'compliance-toggle';
            
            const btnYes = document.createElement('button');
            btnYes.className = `compliance-btn ${item.value === '是' ? 'active-yes' : ''}`;
            btnYes.textContent = '符合';
            btnYes.addEventListener('click', () => {
                item.value = '是';
                btnYes.classList.add('active-yes');
                btnNo.classList.remove('active-no');
                calculateAndRenderScore();
            });
            
            const btnNo = document.createElement('button');
            btnNo.className = `compliance-btn ${item.value === '否' ? 'active-no' : ''}`;
            btnNo.textContent = '不符合';
            btnNo.addEventListener('click', () => {
                item.value = '否';
                btnNo.classList.add('active-no');
                btnYes.classList.remove('active-yes');
                calculateAndRenderScore();
            });
            
            toggle.appendChild(btnYes);
            toggle.appendChild(btnNo);
            actions.appendChild(toggle);
        } 
        else if (item.type === 'options') {
            const select = document.createElement('select');
            select.className = 'form-control';
            select.style.padding = '6px 30px 6px 12px';
            select.style.width = 'auto';
            select.style.minWidth = '140px';
            
            item.options.forEach(opt => {
                const o = document.createElement('option');
                o.value = opt;
                o.textContent = opt;
                if (opt === item.value) o.selected = true;
                select.appendChild(o);
            });
            
            select.addEventListener('change', (e) => {
                item.value = e.target.value;
                calculateAndRenderScore();
            });
            
            actions.appendChild(select);
        }
        
        // 刪除按鈕 (僅限自訂項目)
        if (item.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-item-btn';
            delBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
            `;
            delBtn.addEventListener('click', () => {
                appState.equipment = appState.equipment.filter(x => x.id !== item.id);
                renderEquipment();
                updateBadges();
                calculateAndRenderScore();
                showToast(`已刪除自訂裝備「${item.name}」`, 'warning');
            });
            actions.appendChild(delBtn);
        }
        
        card.appendChild(actions);
        elements.eqContainer.appendChild(card);
    });
}

// 渲染「電力功能檢查」
function renderPower() {
    elements.powerContainer.innerHTML = '';
    
    appState.power.forEach(item => {
        const row = document.createElement('div');
        row.className = 'grid-row';
        row.id = `row-${item.id}`;
        
        // 項目標題
        const titleCol = document.createElement('div');
        titleCol.className = 'grid-row-title';
        titleCol.textContent = item.name;
        if (item.isCustom) {
            const tag = document.createElement('span');
            tag.style.fontSize = '10px';
            tag.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
            tag.style.color = 'var(--secondary)';
            tag.style.padding = '2px 6px';
            tag.style.borderRadius = '10px';
            tag.style.marginLeft = '8px';
            tag.textContent = '自訂';
            titleCol.appendChild(tag);
        }
        row.appendChild(titleCol);
        
        // 評分星星/數字組
        const ratingCol = document.createElement('div');
        ratingCol.className = 'rating-container';
        
        const options = document.createElement('div');
        options.className = 'rating-options';
        
        for (let score = 5; score >= 1; score--) {
            const btn = document.createElement('button');
            btn.className = `score-btn ${item.score === score ? 'active' : ''}`;
            btn.setAttribute('data-score', score);
            btn.textContent = score;
            btn.addEventListener('click', () => {
                item.score = score;
                // 清除其他 active 並設定此 active
                options.querySelectorAll('.score-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                calculateAndRenderScore();
            });
            options.appendChild(btn);
        }
        
        ratingCol.appendChild(options);
        
        // 刪除按鈕 (僅限自訂項目)
        if (item.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-item-btn';
            delBtn.style.marginLeft = '10px';
            delBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
            `;
            delBtn.addEventListener('click', () => {
                appState.power = appState.power.filter(x => x.id !== item.id);
                renderPower();
                updateBadges();
                calculateAndRenderScore();
                showToast(`已刪除自訂電力項目「${item.name}」`, 'warning');
            });
            ratingCol.appendChild(delBtn);
        }
        
        row.appendChild(ratingCol);
        elements.powerContainer.appendChild(row);
    });
}

// 渲染「耗材效期」
function renderExpiry() {
    elements.expiryContainer.innerHTML = '';
    
    appState.expiry.forEach(item => {
        const row = document.createElement('div');
        row.className = 'consumable-row';
        row.id = `row-${item.id}`;
        
        // 項目名稱
        const nameCol = document.createElement('div');
        nameCol.style.fontWeight = '600';
        nameCol.textContent = item.name;
        if (item.isCustom) {
            const tag = document.createElement('span');
            tag.style.fontSize = '10px';
            tag.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
            tag.style.color = 'var(--secondary)';
            tag.style.padding = '2px 6px';
            tag.style.borderRadius = '10px';
            tag.style.marginLeft = '8px';
            tag.textContent = '自訂';
            nameCol.appendChild(tag);
        }
        row.appendChild(nameCol);
        
        // 日期輸入框
        const dateCol = document.createElement('div');
        const input = document.createElement('input');
        input.type = 'date';
        input.className = 'form-control';
        input.style.padding = '6px 12px';
        input.value = item.date;
        input.addEventListener('change', (e) => {
            item.date = e.target.value;
            // 重新計算此列狀態，不需重畫整張表以維持焦點
            updateConsumableRowStatus(row, item);
            calculateAndRenderScore();
        });
        dateCol.appendChild(input);
        row.appendChild(dateCol);
        
        // 狀態 Badge 容器
        const statusCol = document.createElement('div');
        statusCol.style.textAlign = 'center';
        statusCol.className = 'status-cell';
        row.appendChild(statusCol);
        
        // 操作欄 (刪除自訂)
        const actionCol = document.createElement('div');
        actionCol.style.textAlign = 'right';
        if (item.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-item-btn';
            delBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
            `;
            delBtn.addEventListener('click', () => {
                appState.expiry = appState.expiry.filter(x => x.id !== item.id);
                renderExpiry();
                updateBadges();
                calculateAndRenderScore();
                showToast(`已刪除自訂耗材「${item.name}」`, 'warning');
            });
            actionCol.appendChild(delBtn);
        }
        row.appendChild(actionCol);
        
        // 首次初始化列的狀態
        updateConsumableRowStatus(row, item);
        
        elements.expiryContainer.appendChild(row);
    });
}

// 輔助函數：比對日期並回傳耗材狀態
function getExpiryStatus(dateStr) {
    if (!dateStr) return { text: '未填寫', css: 'status-danger', isValid: false, days: 0 };
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const expDate = new Date(dateStr);
    expDate.setHours(0,0,0,0);
    
    const timeDiff = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (diffDays < 0) {
        return { text: `已過期 (${Math.abs(diffDays)}天)`, css: 'status-danger', isValid: false, days: diffDays };
    } else if (diffDays <= 90) { // 3個月內
        return { text: `即將到期 (${diffDays}天)`, css: 'status-warning', isValid: true, days: diffDays };
    } else {
        return { text: '正常', css: 'status-safe', isValid: true, days: diffDays };
    }
}

// 輔助函數：更新耗材列的徽章狀態與文字
function updateConsumableRowStatus(rowElement, item) {
    const statusCell = rowElement.querySelector('.status-cell');
    if (!statusCell) return;
    
    const status = getExpiryStatus(item.date);
    statusCell.innerHTML = `<span class="status-badge ${status.css}">${status.text}</span>`;
}

// 渲染「車觀整潔與管理」
function renderAppearance() {
    elements.appearanceContainer.innerHTML = '';
    
    appState.appearance.forEach(item => {
        const row = document.createElement('div');
        row.className = 'grid-row';
        row.id = `row-${item.id}`;
        
        // 項目標題
        const titleCol = document.createElement('div');
        titleCol.className = 'grid-row-title';
        titleCol.textContent = item.name;
        if (item.isCustom) {
            const tag = document.createElement('span');
            tag.style.fontSize = '10px';
            tag.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
            tag.style.color = 'var(--secondary)';
            tag.style.padding = '2px 6px';
            tag.style.borderRadius = '10px';
            tag.style.marginLeft = '8px';
            tag.textContent = '自訂';
            titleCol.appendChild(tag);
        }
        row.appendChild(titleCol);
        
        // 評分星星/數字組
        const ratingCol = document.createElement('div');
        ratingCol.className = 'rating-container';
        
        const options = document.createElement('div');
        options.className = 'rating-options';
        
        for (let score = 5; score >= 1; score--) {
            const btn = document.createElement('button');
            btn.className = `score-btn ${item.score === score ? 'active' : ''}`;
            btn.setAttribute('data-score', score);
            btn.textContent = score;
            btn.addEventListener('click', () => {
                item.score = score;
                options.querySelectorAll('.score-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                calculateAndRenderScore();
            });
            options.appendChild(btn);
        }
        
        ratingCol.appendChild(options);
        
        // 刪除按鈕 (僅限自訂項目)
        if (item.isCustom) {
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-item-btn';
            delBtn.style.marginLeft = '10px';
            delBtn.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
            `;
            delBtn.addEventListener('click', () => {
                appState.appearance = appState.appearance.filter(x => x.id !== item.id);
                renderAppearance();
                updateBadges();
                calculateAndRenderScore();
                showToast(`已刪除自訂車觀項目「${item.name}」`, 'warning');
            });
            ratingCol.appendChild(delBtn);
        }
        
        row.appendChild(ratingCol);
        elements.appearanceContainer.appendChild(row);
    });
}

// 一次渲染所有分頁列表
function renderAll() {
    renderEquipment();
    renderPower();
    renderExpiry();
    renderAppearance();
    renderHistoryList();
}

// ==================== 5. 成績與評估計算 (Scoring System) ====================

function calculateAndRenderScore() {
    // 1. 裝備符合率計算 (佔25分)
    // 規則：'是' 為符合。選項型態若不為 '無' 或 '0' 則為符合。
    let eqCompliant = 0;
    appState.equipment.forEach(item => {
        if (item.type === 'boolean' && item.value === '是') {
            eqCompliant++;
        } else if (item.type === 'options' && item.value !== '無' && item.value !== '0') {
            eqCompliant++;
        }
    });
    const eqScore = appState.equipment.length > 0 
        ? (eqCompliant / appState.equipment.length) * 25 
        : 25;
    
    // 2. 醫療電力評分計算 (佔25分)
    // 規則：各項得分(1~5)之平均比例換算成25分。例如：皆為5分則得25分，皆為1分則得5分。
    let totalPowerPoints = 0;
    appState.power.forEach(item => {
        totalPowerPoints += item.score;
    });
    const maxPossiblePower = appState.power.length * 5;
    const powerScore = maxPossiblePower > 0 
        ? (totalPowerPoints / maxPossiblePower) * 25 
        : 25;
        
    // 3. 耗材效期合格率計算 (佔25分)
    // 規則：只要過期就是不合格，其餘為合格。未過期比例乘上25分。
    let expiryValid = 0;
    let expiredItems = [];
    let warningItems = [];
    appState.expiry.forEach(item => {
        const status = getExpiryStatus(item.date);
        if (status.isValid) {
            expiryValid++;
            if (status.css === 'status-warning') {
                warningItems.push(item.name);
            }
        } else {
            expiredItems.push(item.name);
        }
    });
    const expiryScore = appState.expiry.length > 0 
        ? (expiryValid / appState.expiry.length) * 25 
        : 25;
        
    // 4. 車觀整潔及管理評分計算 (佔25分)
    // 規則：各項得分(1~5)之平均比例換算成25分。
    let totalAppearancePoints = 0;
    appState.appearance.forEach(item => {
        totalAppearancePoints += item.score;
    });
    const maxPossibleAppearance = appState.appearance.length * 5;
    const appearanceScore = maxPossibleAppearance > 0 
        ? (totalAppearancePoints / maxPossibleAppearance) * 25 
        : 25;
        
    // 5. 總分計算與等級設定
    const totalScoreVal = Math.round(eqScore + powerScore + expiryScore + appearanceScore);
    
    // 渲染數值到儀表板
    elements.totalScore.textContent = totalScoreVal;
    
    // 圓環動畫計算
    // Circumference = 2 * PI * r = 2 * 3.14159 * 75 = 471.2
    const circumference = 471.2;
    const offset = circumference - (circumference * (totalScoreVal / 100));
    elements.scoreRing.style.strokeDashoffset = offset;
    
    // 根據總分更換圓環顏色
    if (totalScoreVal >= 90) {
        elements.scoreRing.style.stroke = 'var(--success)';
        elements.grade.textContent = '優等 (Excellent)';
        elements.grade.style.backgroundColor = 'rgba(16, 185, 129, 0.2)';
        elements.grade.style.color = 'var(--success)';
    } else if (totalScoreVal >= 80) {
        elements.scoreRing.style.stroke = 'var(--primary)';
        elements.grade.textContent = '甲等 (Good)';
        elements.grade.style.backgroundColor = 'rgba(59, 130, 246, 0.2)';
        elements.grade.style.color = 'var(--primary)';
    } else if (totalScoreVal >= 70) {
        elements.scoreRing.style.stroke = 'var(--warning)';
        elements.grade.textContent = '乙等 (Satisfactory)';
        elements.grade.style.backgroundColor = 'rgba(245, 158, 11, 0.2)';
        elements.grade.style.color = 'var(--warning)';
    } else {
        elements.scoreRing.style.stroke = 'var(--danger)';
        elements.grade.textContent = '待改進 (Needs Improvement)';
        elements.grade.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
        elements.grade.style.color = 'var(--danger)';
    }
    
    // 渲染細項分數進度條與文字
    elements.scoreValEq.textContent = `${eqScore.toFixed(1)}分 / 25分 (${Math.round(eqScore/25*100)}%)`;
    elements.barEq.style.width = `${(eqScore/25*100)}%`;
    
    elements.scoreValPower.textContent = `${powerScore.toFixed(1)}分 / 25分 (${Math.round(powerScore/25*100)}%)`;
    elements.barPower.style.width = `${(powerScore/25*100)}%`;
    
    elements.scoreValExpiry.textContent = `${expiryScore.toFixed(1)}分 / 25分 (${Math.round(expiryScore/25*100)}%)`;
    elements.barExpiry.style.width = `${(expiryScore/25*100)}%`;
    
    elements.scoreValAppearance.textContent = `${appearanceScore.toFixed(1)}分 / 25分 (${Math.round(appearanceScore/25*100)}%)`;
    elements.barAppearance.style.width = `${(appearanceScore/25*100)}%`;
    
    // 6. 異常與警示項目渲染
    elements.alertItems.innerHTML = '';
    
    // 電池電力不足警示 (低於 3 分)
    let lowPowerItems = [];
    appState.power.forEach(item => {
        if (item.score < 3) {
            lowPowerItems.push(`${item.name}電力/功能異常 (評分: ${item.score})`);
        }
    });
    
    // 車觀整潔不足警示 (低於 3 分)
    let badAppearanceItems = [];
    appState.appearance.forEach(item => {
        if (item.score < 3) {
            badAppearanceItems.push(`${item.name}狀況欠佳 (評分: ${item.score})`);
        }
    });
    
    // 合併所有的異常與警告
    const allAlerts = [];
    expiredItems.forEach(item => allAlerts.push(`🔴 耗材過期：${item}`));
    warningItems.forEach(item => allAlerts.push(`🟡 耗材即將到期：${item}`));
    lowPowerItems.forEach(item => allAlerts.push(`🔋 電力異常：${item}`));
    badAppearanceItems.forEach(item => allAlerts.push(`🧹 整潔管理問題：${item}`));
    
    // 沒填基本資料的警告
    if (!elements.squad.value || !elements.plate.value) {
        allAlerts.push(`📋 基本資料填寫不完整 (分隊與車牌為必填)`);
    }
    
    if (allAlerts.length > 0) {
        elements.alertBox.style.display = 'block';
        allAlerts.forEach(alertText => {
            const li = document.createElement('li');
            li.textContent = alertText;
            elements.alertItems.appendChild(li);
        });
    } else {
        elements.alertBox.style.display = 'none';
    }

    // --- 7. 更新首頁門戶 (Portal) 的總分與卡片狀態 ---
    const portalScore = document.getElementById('portal-score');
    if (portalScore) {
        portalScore.textContent = totalScoreVal;
    }

    // 更新基本資料狀態
    const statusBasic = document.getElementById('status-basic-info');
    if (statusBasic) {
        if (appState.basicInfo.plate) {
            statusBasic.innerHTML = '<span class="status-badge status-safe">已填寫</span>';
        } else {
            statusBasic.innerHTML = '<span class="status-badge status-danger">未填寫</span>';
        }
    }

    // 更新裝備器材狀態
    const statusEq = document.getElementById('status-equipment');
    if (statusEq) {
        const nonCompliant = appState.equipment.length - eqCompliant;
        if (nonCompliant > 0) {
            statusEq.innerHTML = `<span class="status-badge status-danger">❌ 異常 ${nonCompliant} 項</span>`;
        } else {
            statusEq.innerHTML = '<span class="status-badge status-safe">✅ 全數符合</span>';
        }
    }

    // 更新電力檢查狀態
    const statusPower = document.getElementById('status-power');
    if (statusPower) {
        let lowPowerCount = 0;
        appState.power.forEach(p => { if (p.score < 3) lowPowerCount++; });
        const avgPower = appState.power.length > 0 ? (totalPowerPoints / appState.power.length).toFixed(1) : 0;
        if (lowPowerCount > 0) {
            statusPower.innerHTML = `<span class="status-badge status-danger">⚠️ 弱電 ${lowPowerCount} 項 (均分:${avgPower})</span>`;
        } else {
            statusPower.innerHTML = `<span class="status-badge status-safe">✅ 正常 (均分:${avgPower})</span>`;
        }
    }

    // 更新耗材效期狀態
    const statusExpiry = document.getElementById('status-expiry');
    if (statusExpiry) {
        const expiredCount = expiredItems.length;
        const warningCount = warningItems.length;
        if (expiredCount > 0) {
            statusExpiry.innerHTML = `<span class="status-badge status-danger">❌ 過期 ${expiredCount} 項</span>`;
        } else if (warningCount > 0) {
            statusExpiry.innerHTML = `<span class="status-badge status-warning">⚠️ 警告 ${warningCount} 項</span>`;
        } else {
            statusExpiry.innerHTML = '<span class="status-badge status-safe">✅ 全數安全</span>';
        }
    }

    // 更新車觀整潔狀態
    const statusAppearance = document.getElementById('status-appearance');
    if (statusAppearance) {
        let lowAppearanceCount = 0;
        appState.appearance.forEach(a => { if (a.score < 3) lowAppearanceCount++; });
        const avgAppearance = appState.appearance.length > 0 ? (totalAppearancePoints / appState.appearance.length).toFixed(1) : 0;
        if (lowAppearanceCount > 0) {
            statusAppearance.innerHTML = `<span class="status-badge status-danger">⚠️ 待改進 ${lowAppearanceCount} 項 (均分:${avgAppearance})</span>`;
        } else {
            statusAppearance.innerHTML = `<span class="status-badge status-safe">✅ 良好 (均分:${avgAppearance})</span>`;
        }
    }
}

// ==================== 6. 動態新增檢查項目 (Modal dialog) ====================

function showAddItemModal(category) {
    elements.modalCategory.value = category;
    elements.modalItemName.value = '';
    elements.modalEqOptions.value = '';
    elements.modalEqType.value = 'boolean';
    
    // 預設關閉裝備專用輸入
    elements.modalEqTypeGroup.style.display = 'none';
    elements.modalEqOptionsGroup.style.display = 'none';
    
    let title = '新增項目';
    let label = '項目名稱';
    let placeholder = '';
    
    if (category === 'equipment') {
        title = '🚒 新增救護車裝備器材項目';
        label = '裝備器材名稱';
        placeholder = '例如：喉頭鏡、甦醒球組';
        // 裝備專用配置
        elements.modalEqTypeGroup.style.display = 'block';
    } else if (category === 'power') {
        title = '⚡ 新增電力功能檢查項目';
        placeholder = '例如：手持式抽吸器、車載通訊無線電';
    } else if (category === 'expiry') {
        title = '📅 新增耗材項目';
        label = '耗材名稱';
        placeholder = '例如：保護性敷料、氣切包';
    } else if (category === 'appearance') {
        title = '✨ 新增外觀整潔項目';
        placeholder = '例如：輪胎胎紋及胎壓狀況';
    }
    
    elements.modalTitle.textContent = title;
    elements.modalLabelName.textContent = label;
    elements.modalItemName.placeholder = placeholder;
    
    elements.modal.classList.add('active');
    elements.modalItemName.focus();
}

// 處理裝備型態變更 (如果是 options，顯示選項清單輸入)
elements.modalEqType.addEventListener('change', (e) => {
    if (e.target.value === 'options') {
        elements.modalEqOptionsGroup.style.display = 'block';
    } else {
        elements.modalEqOptionsGroup.style.display = 'none';
    }
});

// 確認新增自訂項目
elements.btnModalSubmit.addEventListener('click', () => {
    const category = elements.modalCategory.value;
    const name = elements.modalItemName.value.trim();
    
    if (!name) {
        showToast('請輸入項目名稱！', 'danger');
        return;
    }
    
    const customId = `custom-${category}-${Date.now()}`;
    
    if (category === 'equipment') {
        const type = elements.modalEqType.value;
        let itemValue = '是';
        let options = [];
        
        if (type === 'options') {
            const rawOpts = elements.modalEqOptions.value.trim();
            if (!rawOpts) {
                showToast('單選類型必須輸入選項清單！', 'danger');
                return;
            }
            options = rawOpts.split(',').map(s => s.trim()).filter(s => s.length > 0);
            if (options.length === 0) {
                showToast('選項清單解析無效！', 'danger');
                return;
            }
            itemValue = options[0];
        }
        
        appState.equipment.push({
            id: customId,
            name: name,
            type: type,
            value: itemValue,
            options: options,
            isCustom: true,
            desc: '使用者自訂項目'
        });
        
        renderEquipment();
        
    } else if (category === 'power') {
        appState.power.push({
            id: customId,
            name: name,
            score: 5,
            isCustom: true
        });
        
        renderPower();
        
    } else if (category === 'expiry') {
        appState.expiry.push({
            id: customId,
            name: name,
            date: getFutureDate(12), // 預設未來一年
            isCustom: true
        });
        
        renderExpiry();
        
    } else if (category === 'appearance') {
        appState.appearance.push({
            id: customId,
            name: name,
            score: 5,
            isCustom: true
        });
        
        renderAppearance();
    }
    
    updateBadges();
    calculateAndRenderScore();
    elements.modal.classList.remove('active');
    showToast(`成功新增自訂項目「${name}」！`, 'success');
});

// 取消關閉 Modal
elements.btnModalCancel.addEventListener('click', () => {
    elements.modal.classList.remove('active');
});

// 點擊 Modal 外部亦可關閉
elements.modal.addEventListener('click', (e) => {
    if (e.target === elements.modal) {
        elements.modal.classList.remove('active');
    }
});

// ==================== 7. 歷史紀錄存取 (LocalStorage) ====================

// 儲存紀錄
function saveInspectionToHistory() {
    syncInputsToState();
    
    if (!appState.basicInfo.squad || !appState.basicInfo.plate) {
        showToast('儲存失敗：單位/分隊與車牌號碼為必填欄位！', 'danger');
        // 切換回基本資料頁籤
        switchTab('basic-info');
        return;
    }
    
    calculateAndRenderScore(); // 取得最新分數
    
    const scoreVal = parseInt(elements.totalScore.textContent);
    const timeStr = appState.basicInfo.time ? appState.basicInfo.time.replace('T', ' ') : new Date().toLocaleString();
    
    const record = {
        id: `ins-${Date.now()}`,
        dateSaved: new Date().toLocaleString(),
        score: scoreVal,
        state: JSON.parse(JSON.stringify(appState)) // 深度複製當前狀態
    };
    
    // 讀取既有歷史紀錄
    let history = [];
    const localHistory = localStorage.getItem('ambulance_inspection_history');
    if (localHistory) {
        try {
            history = JSON.parse(localHistory);
        } catch (e) {
            history = [];
        }
    }
    
    // 將新紀錄推入最前
    history.unshift(record);
    
    // 寫入 localStorage
    localStorage.setItem('ambulance_inspection_history', JSON.stringify(history));
    
    renderHistoryList();
    showToast(`紀錄已儲存！得分：${scoreVal} 分 (等級：${elements.grade.textContent.split(' ')[0]})`, 'success');
}

// 渲染歷史紀錄列表
function renderHistoryList() {
    elements.historyContainer.innerHTML = '';
    
    let history = [];
    const localHistory = localStorage.getItem('ambulance_inspection_history');
    if (localHistory) {
        try {
            history = JSON.parse(localHistory);
        } catch (e) {
            history = [];
        }
    }
    
    if (history.length === 0) {
        elements.historyContainer.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 30px; border: 1px dashed var(--border-color); border-radius: var(--radius-md);">
                目前尚無本機歷史檢查紀錄
            </div>
        `;
        return;
    }
    
    history.forEach(rec => {
        const card = document.createElement('div');
        card.className = 'history-card';
        
        let gradeClass = 'grade-d';
        if (rec.score >= 90) gradeClass = 'grade-a';
        else if (rec.score >= 80) gradeClass = 'grade-b';
        else if (rec.score >= 70) gradeClass = 'grade-c';
        
        card.innerHTML = `
            <div class="history-card-header">
                <div class="history-card-details">
                    <span style="font-weight: 700; color: var(--text-primary); font-size: 16px;">${rec.state.basicInfo.squad || '未知分隊'}</span>
                    <span style="font-size: 13px;">車牌: <strong style="color: var(--primary);">${rec.state.basicInfo.plate || '未填'}</strong> (${rec.state.basicInfo.code || '無代號'})</span>
                </div>
                <div class="history-card-score ${gradeClass}">${rec.score} <span style="font-size:12px; font-weight:normal; color:var(--text-secondary);">分</span></div>
            </div>
            <div class="history-card-details" style="border-top: 1px solid var(--border-color); padding-top: 10px;">
                <span>👤 車長: ${rec.state.basicInfo.commander || '未填'} | 評核人員: ${rec.state.basicInfo.inspector || '未填'}</span>
                <span>📅 檢查時間: ${rec.state.basicInfo.time ? rec.state.basicInfo.time.replace('T', ' ') : '未知'}</span>
            </div>
            <div class="history-card-actions">
                <button class="btn btn-secondary btn-load" data-id="${rec.id}" style="padding: 6px 12px; font-size: 12px;">📂 載入資料</button>
                <button class="btn btn-danger btn-delete" data-id="${rec.id}" style="padding: 6px 12px; font-size: 12px;">🗑️ 刪除</button>
            </div>
        `;
        
        // 綁定載入按鈕
        card.querySelector('.btn-load').addEventListener('click', () => {
            loadRecord(rec.id);
        });
        
        // 綁定刪除按鈕
        card.querySelector('.btn-delete').addEventListener('click', () => {
            if (confirm(`確定要刪除 ${rec.state.basicInfo.squad} 在 ${rec.dateSaved} 的這筆檢查紀錄嗎？`)) {
                deleteRecord(rec.id);
            }
        });
        
        elements.historyContainer.appendChild(card);
    });
}

// 載入指定歷史紀錄
function loadRecord(id) {
    let history = [];
    const localHistory = localStorage.getItem('ambulance_inspection_history');
    if (localHistory) {
        try {
            history = JSON.parse(localHistory);
        } catch (e) {
            return;
        }
    }
    
    const rec = history.find(x => x.id === id);
    if (!rec) {
        showToast('找不到指定的檢查紀錄！', 'danger');
        return;
    }
    
    // 將儲存的 state 還原到 appState (深拷貝)
    appState = JSON.parse(JSON.stringify(rec.state));
    
    // 同步到 UI Inputs
    syncStateToInputs();
    
    // 重新繪製 UI
    renderAll();
    updateBadges();
    calculateAndRenderScore();
    
    // 切換回基本資料頁籤
    switchTab('basic-info');
    showToast(`已載入歷史紀錄：${rec.state.basicInfo.squad} 車牌 ${rec.state.basicInfo.plate}`, 'success');
}

// 刪除指定歷史紀錄
function deleteRecord(id) {
    let history = [];
    const localHistory = localStorage.getItem('ambulance_inspection_history');
    if (localHistory) {
        try {
            history = JSON.parse(localHistory);
        } catch (e) {
            return;
        }
    }
    
    history = history.filter(x => x.id !== id);
    localStorage.setItem('ambulance_inspection_history', JSON.stringify(history));
    
    renderHistoryList();
    showToast('歷史紀錄已刪除！', 'warning');
}

// ==================== 8. 主題與導覽事件監聽器 ====================

// 主題切換 (深淺色)
elements.themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.body.setAttribute('data-theme', newTheme);
    
    // 更換按鈕內的 SVG
    if (newTheme === 'light') {
        elements.themeIcon.innerHTML = `
            <!-- 太陽圖示 -->
            <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.01a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
        `;
    } else {
        elements.themeIcon.innerHTML = `
            <!-- 月亮圖示 -->
            <path d="M12 3c.132 0 .263 0 .393.007a7.5 7.5 0 0 0 7.92 12.446A9 9 0 1 1 12 3z"/>
        `;
    }
    
    showToast(`已切換為 ${newTheme === 'dark' ? '深色' : '淺色'} 主題`, 'success');
});

// 頁籤點擊事件
elements.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // 先將目前的 inputs 儲存至 state，避免切換頁籤遺失
        syncInputsToState();
        switchTab(tab.getAttribute('data-tab'));
    });
});

// 下一步、上一步按鈕事件
elements.nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        syncInputsToState();
        switchTab(btn.getAttribute('data-next'));
    });
});

elements.prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        syncInputsToState();
        switchTab(btn.getAttribute('data-prev'));
    });
});

// 首頁卡片點擊事件
document.querySelectorAll('.portal-card').forEach(card => {
    card.addEventListener('click', () => {
        syncInputsToState();
        switchTab(card.getAttribute('data-target'));
    });
});

// 返回首頁按鈕點擊事件
document.querySelectorAll('.btn-back-home').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        syncInputsToState();
        switchTab('home-portal');
    });
});

// 新增項目按鈕綁定 (開啟對話框)
document.querySelectorAll('.add-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-category');
        showAddItemModal(cat);
    });
});

// 重設表單按鈕
elements.resetBtn.addEventListener('click', () => {
    if (confirm('確定要清空當前填寫的資料，並恢復預設檢查項目嗎？這將不會刪除已儲存的歷史紀錄。')) {
        initForm();
        switchTab('home-portal');
        showToast('表單已成功重設！', 'warning');
    }
});

// 儲存按鈕
elements.saveBtn.addEventListener('click', () => {
    saveInspectionToHistory();
});

// ==================== 9. 列印/匯出 PDF (Print System) ====================

elements.exportBtn.addEventListener('click', () => {
    // 1. 同步當前輸入到 state
    syncInputsToState();
    
    // 2. 驗證基本資料是否填寫
    if (!appState.basicInfo.squad || !appState.basicInfo.plate) {
        showToast('列印失敗：請先到「基本資料」填寫分隊與車牌號碼！', 'danger');
        switchTab('basic-info');
        return;
    }
    
    // 3. 更新列印專用頁眉的欄位
    document.getElementById('print-date').textContent = appState.basicInfo.time ? appState.basicInfo.time.replace('T', ' ') : '__________________';
    document.getElementById('print-squad').textContent = appState.basicInfo.squad || '__________________';
    document.getElementById('print-code').textContent = appState.basicInfo.code || '__________________';
    document.getElementById('print-plate').textContent = appState.basicInfo.plate || '__________________';
    
    // 4. 計算並確保儀表板為最新
    calculateAndRenderScore();
    
    // 5. 調用瀏覽器列印
    window.print();
});

// ==================== 10. 啟動載入 ====================
window.addEventListener('DOMContentLoaded', () => {
    initForm();
});

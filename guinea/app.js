// --- Core Application Logic & UI Handlers ---

function handleLogin(e) {
    e.preventDefault();
    window.location.href = 'admin.html';
}

function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج من النظام القنصلي؟')) {
        window.location.href = 'index.html';
    }
}

document.addEventListener("DOMContentLoaded", function () {
    // 1. ضمان وجود روابط المحررين (الأبيض والأسود + الملون) في القائمة الجانبية تلقائياً دون تكرار
    ensureEditorLinksInSidebar();

    // 2. تفعيل الرابط النشط في القائمة الجانبية
    const currentPage = window.location.pathname.split("/").pop() || 'index.html';
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });

    // 3. عرض جدول المواطنين في حال وجوده بالصفحة
    const tableBody = document.getElementById('table-body');
    if (tableBody && typeof getCitizensData === 'function') {
        renderCitizensTable();
    }
});

/**
 * يضيف رابطي محرر الوثائق (النسخة العادية للطباعة والنسخة الملونة للإيميلات و PDF)
 * إلى القائمة الجانبية إن لم يكونا مضافَين مسبقاً في ملف HTML.
 */
function ensureEditorLinksInSidebar() {
    const menu = document.querySelector('.sidebar-menu');
    if (!menu) return;

    const hasBWEditor = !!menu.querySelector('a[href="editor.html"]');
    const hasColoredEditor = !!menu.querySelector('a[href="editor_colored.html"]');

    if (!hasBWEditor && !hasColoredEditor) {
        const divider = document.createElement('li');
        divider.className = 'sidebar-divider';
        menu.appendChild(divider);

        const title = document.createElement('li');
        title.className = 'sidebar-section-title';
        title.textContent = 'تحرير الوثائق والبرقيات';
        menu.appendChild(title);
    }

    if (!hasBWEditor) {
        const liBW = document.createElement('li');
        liBW.innerHTML = `
            <a href="editor.html">
                <span>🖨️ محرر الطباعة</span>
                <span class="sidebar-badge badge-bw">أبيض وأسود</span>
            </a>
        `;
        menu.appendChild(liBW);
    }

    if (!hasColoredEditor) {
        const liColor = document.createElement('li');
        liColor.innerHTML = `
            <a href="editor_colored.html" class="editor-colored-link">
                <span>🎨 المحرر الملون</span>
                <span class="sidebar-badge badge-color">PDF / إيميل</span>
            </a>
        `;
        menu.appendChild(liColor);
    }
}

function renderCitizensTable(filterText = '') {
    const tableBody = document.getElementById('table-body');
    if (!tableBody || typeof getCitizensData !== 'function') return;

    tableBody.innerHTML = '';
    const query = (filterText || '').trim().toLowerCase();
    const citizens = getCitizensData().filter(c => {
        if (!query) return true;
        return (
            String(c.id || '').toLowerCase().includes(query) ||
            String(c.nameAr || '').toLowerCase().includes(query) ||
            String(c.nameFr || '').toLowerCase().includes(query) ||
            String(c.passport || '').toLowerCase().includes(query)
        );
    });

    if (citizens.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="6" style="text-align: center; padding: 25px; color: #64748b;">
                لا توجد بيانات مطابقة حالياً.
            </td>
        `;
        tableBody.appendChild(emptyRow);
        return;
    }

    citizens.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.id}</td>
            <td><b>${c.nameAr}</b><br><small style="color:#64748b;">${c.nameFr}</small></td>
            <td>${c.family}</td>
            <td>${c.passport}</td>
            <td>${c.status}</td>
            <td>
                <a href="card.html?id=${c.id}" class="btn btn-warning" style="padding: 5px 10px; font-size: 12px;" target="_blank"><i class="fa-solid fa-id-card"></i> بطاقة</a>
                <a href="profile.html?id=${c.id}" class="btn btn-primary" style="padding: 5px 10px; font-size: 12px;"><i class="fa-solid fa-user"></i> ملف</a>
            </td>
        `;
        tableBody.appendChild(tr);
    });

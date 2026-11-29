const contentFields = {
    siteName: 'settingSiteName',
    heroBadge: 'settingHeroBadge',
    heroTitleMain: 'settingHeroTitleMain',
    heroTitleHighlight: 'settingHeroTitleHighlight',
    heroDesc: 'settingHeroDesc',
    heroImg: 'settingHeroImg',
    aboutMission: 'settingAboutMission',
    aboutVision: 'settingAboutVision',
    contactAddress: 'settingAddress',
    contactPhone: 'settingPhone',
    contactEmail: 'settingEmail',
    whatsappNumber: 'settingWhatsapp'
};

function showDashboardNotice(message, isError = false) {
    const notice = document.getElementById('dashboardNotice');
    if (!notice) return;
    notice.textContent = message;
    notice.classList.toggle('form-message-error', isError);
}

function setSaveStatus(isDirty) {
    const status = document.getElementById('saveStatus');
    if (!status) return;
    status.classList.toggle('is-dirty', isDirty);
    status.innerHTML = isDirty
        ? '<i class="fas fa-circle-exclamation"></i> توجد تغييرات غير محفوظة'
        : '<i class="fas fa-circle-check"></i> لا توجد تغييرات غير محفوظة';
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        if (!(await window.MadarDatabase.isAuthenticated())) {
            window.location.replace('../login/login.html');
            return;
        }

        const settings = await window.MadarDatabase.getSettings();
        Object.entries(contentFields).forEach(([key, id]) => {
            document.getElementById(id).value = settings.content[key] || '';
        });
        setSaveStatus(false);
        updateHeroPreview();
    } catch (error) {
        showDashboardNotice(error.message || 'تعذر تحميل محتوى الموقع.', true);
    }

    document.getElementById('contentForm').addEventListener('submit', async event => {
        event.preventDefault();
        const saveButton = document.getElementById('saveSettings');
        saveButton.disabled = true;
        try {
            const settings = await window.MadarDatabase.getSettings();
            const content = { ...settings.content };
            Object.entries(contentFields).forEach(([key, id]) => {
                content[key] = document.getElementById(id).value.trim();
            });
            content.whatsappNumber = content.whatsappNumber.replace(/\D/g, '');

            await window.MadarDatabase.saveSettings({ ...settings, content });
            setSaveStatus(false);
            showDashboardNotice('تم حفظ التغييرات. افتح الموقع أو حدّثه لمشاهدة المحتوى الجديد.');
        } catch (error) {
            showDashboardNotice(error.message || 'تعذر حفظ التغييرات.', true);
        } finally {
            saveButton.disabled = false;
        }
    });

    document.getElementById('logoutButton').addEventListener('click', async () => {
        try {
            await window.MadarDatabase.logout();
            window.location.replace('../login/logout.html');
        } catch (error) {
            showDashboardNotice(error.message || 'تعذر تسجيل الخروج.', true);
        }
    });

    document.querySelectorAll('#contentForm input, #contentForm textarea').forEach(field => {
        field.addEventListener('input', () => setSaveStatus(true));
    });

    document.getElementById('settingHeroImg').addEventListener('input', updateHeroPreview);

    document.querySelectorAll('.admin-nav a, .editor-nav a').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.admin-nav a, .editor-nav a').forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });
});

function updateHeroPreview() {
    const input = document.getElementById('settingHeroImg');
    const preview = document.getElementById('heroImagePreview');
    if (input && preview && input.value.trim()) preview.src = input.value.trim();
}

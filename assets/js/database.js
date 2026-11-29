(() => {
    const SETTINGS_KEY = 'madar-site-settings';
    const BOOKINGS_KEY = 'madar-bookings';
    const SESSION_KEY = 'madar-admin-session';
    const USERS_KEY = 'madar-admin-users';
    const CURRENT_USER_KEY = 'madar-admin-user';

    const defaultSettings = {
        content: {
            siteName: 'MADAR TECH',
            heroBadge: 'البيئة المثالية للإبداع والتطوير',
            heroTitleMain: 'مساحتك الخاصة للعمل',
            heroTitleHighlight: 'والابتكار التكنولوجي',
            heroDesc: 'نجمع بين بيئة العمل المشتركة المجهزة بأحدث التقنيات، والقهوة الاختصاص، والتدريب التكنولوجي المتقدم لتمكين الشباب والشركات الناشئة.',
            aboutMission: 'تقديم خدمات مساحات العمل المشتركة وتطوير المهارات الرقمية بأعلى معايير الجودة، مع توفير بيئة مريحة تدعم الابتكار والنمو المهني المستمر.',
            aboutVision: 'أن نكون المركز الإقليمي الرائد في دعم وتطوير الكفاءات التكنولوجية وتوفير المساحات الإبداعية للرياديين والمستقلين.',
            heroImg: 'assets/images/hero-img.jpeg',
            contactAddress: 'فلسطين - قطاع غزة - المركز الرئيسي',
            contactPhone: '+970 59 000 0000',
            contactEmail: 'info@madartech.ps',
            whatsappNumber: '970590000000'
        },
        colors: {}
    };

    function readJson(key, fallback) {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        } catch (error) {
            console.error('تعذر قراءة بيانات الموقع المحلية.', error);
            return fallback;
        }
    }

    window.MadarDatabase = {
        getBookings: async () => readJson(BOOKINGS_KEY, []),
        addBooking: async booking => {
            const bookings = readJson(BOOKINGS_KEY, []);
            const saved = { ...booking, createdAt: new Date().toISOString() };
            bookings.unshift(saved);
            localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
            return saved;
        },
        getSettings: async () => {
            const saved = readJson(SETTINGS_KEY, {});
            return {
                ...defaultSettings,
                ...saved,
                content: { ...defaultSettings.content, ...(saved.content || {}) },
                colors: { ...defaultSettings.colors, ...(saved.colors || {}) }
            };
        },
        saveSettings: async settings => {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
            return settings;
        },
        isAuthenticated: async () => sessionStorage.getItem(SESSION_KEY) === 'true',
        login: async (email, password) => {
            const users = readJson(USERS_KEY, []);
            const normalizedEmail = email.trim().toLowerCase();
            const user = users.find(item => item.email.toLowerCase() === normalizedEmail && item.password === password);
            if (!user) throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
            sessionStorage.setItem(SESSION_KEY, 'true');
            sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ name: user.name, email: user.email }));
        },
        register: async (name, email, password) => {
            const users = readJson(USERS_KEY, []);
            const normalizedEmail = email.trim().toLowerCase();
            if (!name.trim()) throw new Error('يرجى إدخال الاسم.');
            if (password.length < 6) throw new Error('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
            if (users.some(item => item.email.toLowerCase() === normalizedEmail)) {
                throw new Error('يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل.');
            }
            const user = { name: name.trim(), email: normalizedEmail, password };
            users.push(user);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            sessionStorage.setItem(SESSION_KEY, 'true');
            sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ name: user.name, email: user.email }));
            return user;
        },
        logout: async () => {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(CURRENT_USER_KEY);
        }
    };
})();

const MAWUFEMOR_DB_NAME = 'mawufemor-db';
const MAWUFEMOR_DB_VERSION = 1;

let dbPromise = null;

function openDatabase() {
    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(MAWUFEMOR_DB_NAME, MAWUFEMOR_DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                if (!db.objectStoreNames.contains('quotes')) {
                    db.createObjectStore('quotes', { keyPath: 'id', autoIncrement: true });
                }

                if (!db.objectStoreNames.contains('admins')) {
                    db.createObjectStore('admins', { keyPath: 'id', autoIncrement: true });
                }
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    return dbPromise;
}

async function addQuote(payload) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('quotes', 'readwrite');
        const store = tx.objectStore('quotes');
        const request = store.add({
            ...payload,
            createdAt: new Date().toISOString()
        });

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function getQuotes() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('quotes', 'readonly');
        const store = tx.objectStore('quotes');
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });
}

async function addAdmin(payload) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('admins', 'readwrite');
        const store = tx.objectStore('admins');
        const request = store.add({
            ...payload,
            createdAt: new Date().toISOString()
        });

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function getAdmins() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('admins', 'readonly');
        const store = tx.objectStore('admins');
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
    });
}

async function findAdminByEmail(email) {
    const admins = await getAdmins();
    return admins.find((admin) => admin.email.toLowerCase() === email.toLowerCase()) || null;
}

async function ensureDefaultAdmin() {
    const existing = await findAdminByEmail('admin@mawufemor.com');
    if (!existing) {
        await addAdmin({
            name: 'System Administrator',
            email: 'admin@mawufemor.com',
            password: 'admin12345'
        });
    }
}

function setLoggedInAdmin(email) {
    sessionStorage.setItem('mawufemorAdminEmail', email);
}

function getLoggedInAdmin() {
    return sessionStorage.getItem('mawufemorAdminEmail');
}

function clearLoggedInAdmin() {
    sessionStorage.removeItem('mawufemorAdminEmail');
}

function isLoggedInAdmin() {
    return Boolean(getLoggedInAdmin());
}

window.mawufemorDB = {
    addQuote,
    getQuotes,
    addAdmin,
    getAdmins,
    findAdminByEmail,
    ensureDefaultAdmin,
    setLoggedInAdmin,
    getLoggedInAdmin,
    clearLoggedInAdmin,
    isLoggedInAdmin
};

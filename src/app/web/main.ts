type LinkItem = {
    id: number;
    originalUrl: string;
    code: string;
    clicks: number;
    createdAt: string;
};

type ScreenId = 'create' | 'list' | 'stats';

const STORAGE_KEY = 'acortador.h1_2.links';
const MAX_URL_LENGTH = 2048;

function byId<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`No existe el elemento #${id}`);
    }
    return element as T;
}

function isValidHttpUrl(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > MAX_URL_LENGTH) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

function createCode(id: number): string {
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let num = Math.max(1, id);
    let out = '';
    while (num > 0) {
        out = alphabet[num % 62] + out;
        num = Math.floor(num / 62);
    }
    return out;
}

function loadStoredLinks(): LinkItem[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as LinkItem[]) : [];
    } catch {
        return [];
    }
}

function saveStoredLinks(items: LinkItem[]): void {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
        // Ignorar errores de almacenamiento si el navegador restringe localStorage
    }
}

function formatShortDisplay(code: string): string {
    return `${window.location.origin}/r/${code}`;
}

function startLinkScreens(): void {
    const navCreate = byId<HTMLButtonElement>('nav-create');
    const navList = byId<HTMLButtonElement>('nav-list');
    const navStats = byId<HTMLButtonElement>('nav-stats');

    const screenCreate = byId<HTMLElement>('screen-create');
    const screenList = byId<HTMLElement>('screen-list');
    const screenStats = byId<HTMLElement>('screen-stats');

    const form = byId<HTMLFormElement>('link-form');
    const urlInput = byId<HTMLInputElement>('original-url');
    const formError = byId<HTMLParagraphElement>('form-error');

    const createdResult = byId<HTMLDivElement>('created-result');
    const createdShortUrl = byId<HTMLElement>('created-short-url');
    const copyCreatedBtn = byId<HTMLButtonElement>('copy-created-btn');
    const statusMessage = byId<HTMLParagraphElement>('status-message');

    const linkCount = byId<HTMLSpanElement>('link-count');
    const linkList = byId<HTMLUListElement>('link-list');
    const emptyState = byId<HTMLParagraphElement>('empty-state');

    const statTotalLinks = byId<HTMLElement>('stat-total-links');
    const statTotalClicks = byId<HTMLElement>('stat-total-clicks');
    const topLinksList = byId<HTMLUListElement>('top-links-list');

    const detailBox = byId<HTMLDivElement>('link-detail');
    const detailCode = byId<HTMLSpanElement>('detail-code');
    const detailUrl = byId<HTMLSpanElement>('detail-url');
    const detailClicks = byId<HTMLSpanElement>('detail-clicks');
    const detailCreatedAt = byId<HTMLSpanElement>('detail-created-at');

    let links: LinkItem[] = loadStoredLinks();
    let lastCreatedCode: string | null = null;
    let selectedDetailId: number | null = null;

    function showScreen(target: ScreenId): void {
        formError.textContent = '';
        statusMessage.textContent = '';

        screenCreate.hidden = target !== 'create';
        screenList.hidden = target !== 'list';
        screenStats.hidden = target !== 'stats';

        navCreate.setAttribute('aria-pressed', String(target === 'create'));
        navList.setAttribute('aria-pressed', String(target === 'list'));
        navStats.setAttribute('aria-pressed', String(target === 'stats'));

        if (target === 'list') {
            renderList();
        } else if (target === 'stats') {
            renderStats();
        }
    }

    async function copyText(text: string, button: HTMLButtonElement): Promise<void> {
        const previousText = button.textContent ?? 'Copiar';
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                button.textContent = 'Copiado';
                statusMessage.textContent = `Enlace copiado al portapapeles: ${text}`;
            } else {
                button.textContent = 'No disponible';
                statusMessage.textContent = 'El portapapeles no está disponible en este contexto.';
            }
        } catch {
            button.textContent = 'No disponible';
            statusMessage.textContent = 'No se pudo copiar el enlace automáticamente.';
        }
        window.setTimeout(() => {
            button.textContent = previousText;
        }, 1500);
    }

    function renderDetail(item: LinkItem | undefined): void {
        if (!item) {
            detailBox.hidden = true;
            return;
        }
        detailBox.hidden = false;
        detailCode.textContent = formatShortDisplay(item.code);
        detailUrl.textContent = item.originalUrl;
        detailClicks.textContent = String(item.clicks);
        detailCreatedAt.textContent = item.createdAt;
    }

    function renderList(): void {
        linkCount.textContent = String(links.length);
        emptyState.hidden = links.length > 0;

        linkList.replaceChildren(
            ...links.map((item) => {
                const li = document.createElement('li');
                li.className = 'link-item';

                const meta = document.createElement('div');
                meta.className = 'link-meta';

                const shortTitle = document.createElement('strong');
                shortTitle.textContent = formatShortDisplay(item.code);

                const destText = document.createElement('p');
                destText.className = 'muted';
                destText.textContent = item.originalUrl;

                const clicksText = document.createElement('p');
                clicksText.className = 'muted';
                clicksText.textContent = `Clics: ${item.clicks} · Creado: ${item.createdAt}`;

                meta.append(shortTitle, destText, clicksText);

                const actions = document.createElement('div');
                actions.className = 'link-actions';

                const copyBtn = document.createElement('button');
                copyBtn.type = 'button';
                copyBtn.className = 'secondary';
                copyBtn.textContent = 'Copiar';
                copyBtn.setAttribute('aria-label', `Copiar enlace ${item.code}`);
                copyBtn.addEventListener('click', () => {
                    void copyText(formatShortDisplay(item.code), copyBtn);
                });

                const detailBtn = document.createElement('button');
                detailBtn.type = 'button';
                detailBtn.className = 'secondary';
                detailBtn.textContent = 'Detalle';
                detailBtn.addEventListener('click', () => {
                    item.clicks += 1;
                    selectedDetailId = item.id;
                    saveStoredLinks(links);
                    showScreen('stats');
                    renderDetail(item);
                });

                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'link';
                deleteBtn.textContent = 'Eliminar';
                deleteBtn.setAttribute('aria-label', `Eliminar enlace ${item.code}`);
                deleteBtn.addEventListener('click', () => {
                    links = links.filter((current) => current.id !== item.id);
                    if (selectedDetailId === item.id) {
                        selectedDetailId = null;
                        renderDetail(undefined);
                    }
                    saveStoredLinks(links);
                    renderList();
                });

                actions.append(copyBtn, detailBtn, deleteBtn);
                li.append(meta, actions);
                return li;
            }),
        );
    }

    function renderStats(): void {
        const totalLinks = links.length;
        const totalClicks = links.reduce((acc, item) => acc + item.clicks, 0);

        statTotalLinks.textContent = String(totalLinks);
        statTotalClicks.textContent = String(totalClicks);

        const topLinks = [...links]
            .sort((a, b) => b.clicks - a.clicks || a.id - b.id)
            .slice(0, 10);

        topLinksList.replaceChildren(
            ...topLinks.map((item) => {
                const li = document.createElement('li');
                li.className = 'link-item';

                const meta = document.createElement('div');
                meta.className = 'link-meta';

                const title = document.createElement('strong');
                title.textContent = `${formatShortDisplay(item.code)} (${item.clicks} clics)`;

                const dest = document.createElement('p');
                dest.className = 'muted';
                dest.textContent = item.originalUrl;

                meta.append(title, dest);

                const inspectBtn = document.createElement('button');
                inspectBtn.type = 'button';
                inspectBtn.className = 'secondary';
                inspectBtn.textContent = 'Ver detalle';
                inspectBtn.addEventListener('click', () => {
                    selectedDetailId = item.id;
                    renderDetail(item);
                });

                li.append(meta, inspectBtn);
                return li;
            }),
        );

        const activeDetail = links.find((item) => item.id === selectedDetailId) ?? topLinks[0];
        renderDetail(activeDetail);
    }

    navCreate.addEventListener('click', () => showScreen('create'));
    navList.addEventListener('click', () => showScreen('list'));
    navStats.addEventListener('click', () => showScreen('stats'));

    urlInput.addEventListener('input', () => {
        if (formError.textContent) {
            formError.textContent = '';
        }
    });

    copyCreatedBtn.addEventListener('click', () => {
        if (!lastCreatedCode) return;
        void copyText(formatShortDisplay(lastCreatedCode), copyCreatedBtn);
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        formError.textContent = '';
        statusMessage.textContent = '';

        const rawUrl = urlInput.value.trim();
        if (!rawUrl) {
            formError.textContent = 'La URL es obligatoria.';
            return;
        }

        if (rawUrl.length > MAX_URL_LENGTH) {
            formError.textContent = 'La URL no puede superar los 2048 caracteres.';
            return;
        }

        if (!isValidHttpUrl(rawUrl)) {
            formError.textContent = 'Debe ser una URL válida con http:// o https://.';
            return;
        }

        const nextId = links.reduce((max, item) => Math.max(max, item.id), 0) + 1;
        const created: LinkItem = {
            id: nextId,
            originalUrl: rawUrl,
            code: createCode(nextId),
            clicks: 0,
            createdAt: new Date().toISOString().slice(0, 10),
        };

        links = [created, ...links];
        lastCreatedCode = created.code;
        selectedDetailId = created.id;
        saveStoredLinks(links);

        createdShortUrl.textContent = formatShortDisplay(created.code);
        createdResult.hidden = false;
        urlInput.value = '';
    });

    showScreen('create');
}

startLinkScreens();
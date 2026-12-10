// Interacciones de tu recreación (JavaScript puro)
const linksData = [
    { id: 1, slug: "lp-guia", url: "https://ejemplo.com/guia-rapida", clicks: 128 },
    { id: 2, slug: "lp-docs", url: "https://ejemplo.com/documentacion", clicks: 64 }
];

const tabs = document.querySelectorAll(".tab-btn");
const views = document.querySelectorAll(".view");
const form = document.getElementById("shorten-form");
const resultBox = document.getElementById("result-box");
const shortUrlOutput = document.getElementById("short-url-output");
const copyBtn = document.getElementById("copy-btn");
const linksList = document.getElementById("links-list");
const statsDetail = document.getElementById("stats-detail");

function switchView(targetView) {
    tabs.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === targetView));
    views.forEach((sec) => sec.classList.toggle("is-active", sec.id === `view-${targetView}`));
    if (targetView === "links") renderLinks();
    if (targetView === "stats") renderStats(linksData[0]);
}

function renderLinks() {
    linksList.innerHTML = "";
    linksData.forEach((item) => {
        const row = document.createElement("article");
        row.className = "link-item";
        row.innerHTML = `
      <div>
        <strong>lp.app/${item.slug}</strong>
        <div><small>${item.url}</small></div>
      </div>
      <div>
        <span>${item.clicks} clics</span>
        <button type="button" class="btn-secondary" data-id="${item.id}">Ver métricas</button>
      </div>
    `;
        row.querySelector("button").addEventListener("click", () => {
            renderStats(item);
            switchView("stats");
        });
        linksList.appendChild(row);
    });
}

function renderStats(item) {
    if (!item) {
        statsDetail.innerHTML = "<p>No hay enlaces registrados todavía.</p>";
        return;
    }
    statsDetail.innerHTML = `
    <p><strong>Enlace corto:</strong> lp.app/${item.slug}</p>
    <p><strong>Destino:</strong> ${item.url}</p>
    <p><strong>Total de clics:</strong> ${item.clicks}</p>
  `;
}

tabs.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const urlInput = document.getElementById("long-url");
    const slugInput = document.getElementById("custom-slug");
    const slug = (slugInput.value.trim() || `enlace-${linksData.length + 1}`).replace(/\s+/g, "-");
    const newItem = { id: Date.now(), slug, url: urlInput.value.trim(), clicks: 0 };
    linksData.unshift(newItem);
    shortUrlOutput.textContent = `https://lp.app/${newItem.slug}`;
    resultBox.hidden = false;
    form.reset();
});

copyBtn.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(shortUrlOutput.textContent || "");
        copyBtn.textContent = "¡Copiado!";
        setTimeout(() => {
            copyBtn.textContent = "Copiar";
        }, 1500);
    } catch {
        copyBtn.textContent = "Listo";
    }
});

let noticias = [];
let categoriaAtual = "todas";

// 🏷️ Categorias por palavras-chave
const REGEX_CATEGORIAS = {
    esports: /esports?|campeonato|torneio|valorant|cs2|counter-strike|league of legends|free fire|major|mundial|liga|e-sport/i,
    tecnologia: /tecnologia|smartphone|hardware|intelig[eê]ncia artificial|\bia\b|chip|processador|notebook|gadget|aplicativo|drone|tablet/i,
    anime: /anime|mang[aá]|otaku|naruto|one piece|dragon ball|crunchyroll|funimation|shonen|manhwa/i
};

function pertenceCategoria(noticia, categoria) {
    if (categoria === "todas") return true;

    const texto = `${noticia.title} ${noticia.description || ""}`;
    const regex = REGEX_CATEGORIAS[categoria];

    return regex ? regex.test(texto) : true;
}

// 📰 Carregar notícias da API
async function carregar() {

    const news = document.getElementById("news");

    try {

        const res = await fetch("/api/noticias");
        noticias = await res.json();

        if (!Array.isArray(noticias)) {
            throw new Error("Resposta inválida");
        }

        render();

    } catch (erro) {
        news.innerHTML = "<p>Erro ao carregar notícias.</p>";
        document.getElementById("destaque").innerHTML = "";
    }

}

// 🖼️ Renderizar destaque + grid
function render() {

    const destaqueDiv = document.getElementById("destaque");
    const box = document.getElementById("news");

    box.innerHTML = "";
    destaqueDiv.innerHTML = "";

    const filtradas = noticias.filter(n => pertenceCategoria(n, categoriaAtual));

    if (filtradas.length === 0) {
        destaqueDiv.innerHTML = "";
        box.innerHTML = "<p>Nenhuma notícia encontrada nessa categoria.</p>";
        return;
    }

    // índices reais na lista completa (pra abrir() funcionar certo)
    const indices = filtradas.map(n => noticias.indexOf(n));

    // 🌟 Destaque (primeira notícia da categoria)
    const principal = filtradas[0];
    const indicePrincipal = indices[0];

    destaqueDiv.innerHTML = `
        <div class="destaque" onclick="abrir(${indicePrincipal})">
            <div class="img-wrap">
                <img src="${principal.urlToImage || 'https://via.placeholder.com/600x400'}">
            </div>
            <div class="destaque-info">
                <span class="tag">Destaque</span>
                <h3>${principal.title}</h3>
                <p>${principal.description || "Sem descrição"}</p>
                <button onclick="event.stopPropagation(); abrir(${indicePrincipal})">Ver notícia</button>
            </div>
        </div>
    `;

    // demais notícias em grid
    filtradas.slice(1).forEach((n, i) => {

        const indiceReal = indices[i + 1];

        box.innerHTML += `
            <div class="card" onclick="abrir(${indiceReal})">
                <div class="img-wrap">
                    <img src="${n.urlToImage || 'https://via.placeholder.com/400x200'}">
                </div>
                <h3>${n.title}</h3>
                <p>${n.description || "Sem descrição"}</p>
                <button onclick="event.stopPropagation(); abrir(${indiceReal})">Ver notícia</button>
            </div>
        `;

    });

}

// 🏷️ Cliques no menu de categorias
document.querySelectorAll("nav button").forEach(botao => {

    botao.addEventListener("click", () => {

        document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
        botao.classList.add("active");

        categoriaAtual = botao.dataset.categoria;

        document.getElementById("search").value = "";

        render();

    });

});

// 🔎 Pesquisa
document.getElementById("search").addEventListener("input", e => {

    const v = e.target.value.toLowerCase();

    document.querySelectorAll("#news .card, .destaque").forEach(card => {
        const match = card.innerText.toLowerCase().includes(v);
        card.style.display = match ? "" : "none";
    });

});

// 📰 Abrir notícia
function abrir(i) {
    localStorage.setItem("news", JSON.stringify(noticias[i]));
    window.location.href = "noticia.html";
}

// ⏰ Relógio
function atualizarRelogio() {
    document.getElementById("relogio").innerText =
        new Date().toLocaleTimeString();
}

setInterval(atualizarRelogio, 1000);
atualizarRelogio();

// 🔝 Botão topo
document.getElementById("topoBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

carregar();

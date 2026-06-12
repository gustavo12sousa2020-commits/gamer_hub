const noticia = JSON.parse(localStorage.getItem("news"));

const post = document.getElementById("post");

if (!noticia) {

    post.innerHTML = `<p style="text-align:center;">Notícia não encontrada. Volte e escolha outra.</p>`;

} else {

    post.innerHTML = `
        <div class="news-card">

            <img src="${noticia.urlToImage || 'https://via.placeholder.com/800x400'}">

            <h1>${noticia.title}</h1>

            <p class="descricao">${noticia.description || ""}</p>

            <div class="full" id="conteudoCompleto">
                <p>Carregando conteúdo completo da notícia...</p>
            </div>

            <p class="fonte">
                Fonte: ${noticia.source && noticia.source.name ? noticia.source.name : "desconhecida"}
                ${noticia.author ? " — " + noticia.author : ""}
            </p>

        </div>
    `;

    carregarConteudoCompleto(noticia);

}

async function carregarConteudoCompleto(noticia) {

    const div = document.getElementById("conteudoCompleto");

    try {

        const resposta = await fetch(`/api/noticia?url=${encodeURIComponent(noticia.url)}`);
        const dados = await resposta.json();

        if (dados.content && dados.content.length > 0) {

            div.innerHTML = dados.content
                .map(paragrafo => `<p>${paragrafo}</p>`)
                .join("");

        } else {
            mostrarFallback(div, noticia);
        }

    } catch (erro) {
        mostrarFallback(div, noticia);
    }

}

function mostrarFallback(div, noticia) {

    const trecho = noticia.content
        ? noticia.content.split("[")[0]
        : "Conteúdo não disponível.";

    div.innerHTML = `
        <p>${trecho}</p>
        <p class="aviso">
            Não foi possível carregar a notícia completa automaticamente.
            <a href="${noticia.url}" target="_blank">Leia na fonte original</a>.
        </p>
    `;

}

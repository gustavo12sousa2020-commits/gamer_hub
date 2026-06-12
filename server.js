require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");
const cheerio = require("cheerio");

const app = express();

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

const API_KEY = process.env.NEWS_API_KEY;

// 📰 Lista de notícias (jogos, esports, anime, tecnologia)
app.get("/api/noticias", async (req, res) => {

    try {

        const resposta = await axios.get("https://newsapi.org/v2/everything", {
            params: {
                q: '(gaming OR videogames OR esports OR anime OR manga OR crunchyroll OR otaku OR naruto OR "one piece" OR "dragon ball" OR "demon slayer" OR "jujutsu kaisen" OR "attack on titan" OR "video game")',
                language: "pt",
                sortBy: "publishedAt",
                pageSize: 100,
                apiKey: API_KEY
            }
        });

        res.json(resposta.data.articles);

    } catch (erro) {

        console.log(erro.response ? erro.response.data : erro.message);

        res.status(500).json({
            erro: "Erro ao buscar notícias"
        });

    }

});

// 🔎 Conteúdo completo de uma notícia (scraping da fonte original)
app.get("/api/noticia", async (req, res) => {

    const url = req.query.url;

    if (!url) {
        return res.status(400).json({ erro: "URL não informada" });
    }

    try {

        const resposta = await axios.get(url, {
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
            },
            timeout: 8000
        });

        const $ = cheerio.load(resposta.data);

        $("script, style, nav, header, footer, aside, iframe, form").remove();
        $(".ad, .ads, .advertisement, .related, .newsletter, .share, .social, .comments").remove();

        let container = $("article");
        if (container.length === 0) container = $('[itemprop="articleBody"]');
        if (container.length === 0) container = $(".post-content, .entry-content, .article-content, .content-article, .article-body");
        if (container.length === 0) container = $("main");
        if (container.length === 0) container = $("body");

        const paragrafos = [];

        container.find("p").each((i, el) => {
            const texto = $(el).text().replace(/\s+/g, " ").trim();
            if (texto.length > 40) {
                paragrafos.push(texto);
            }
        });

        if (paragrafos.length === 0) {
            return res.status(404).json({ erro: "Não foi possível extrair o conteúdo" });
        }

        res.json({ content: paragrafos });

    } catch (erro) {

        console.log("Erro no scraping:", erro.message);

        res.status(500).json({ erro: "Erro ao buscar conteúdo completo" });

    }

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("🎮 Gamer Hub rodando em http://localhost:" + PORT);
});

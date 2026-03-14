const express = require("express");
const puppeteer = require("puppeteer-core");
const cheerio = require("cheerio");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8000;
const BASE_URL = "https://argentumonline.com.ar";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

app.use(cors());
app.use(express.json());

async function getHTML(url) {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );
  await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
  const html = await page.content();
  await browser.close();
  return html;
}

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "AO Scrapper API" });
});

app.get("/mercado", async (req, res) => {
  const page = req.query.page || 1;
  try {
    const html = await getHTML(`${BASE_URL}/mercadoao?page=${page}`);
    const $ = cheerio.load(html);
    const characters = [];
    $("a[href*='/personaje/'], a[href*='/character/']").each((_, el) => {
      const href = $(el).attr("href");
      const fullUrl = href.startsWith("http") ? href : `${BASE_URL}${href}`;
      const name = $(el).find("h2, h3, .font-bold").first().text().trim();
      const img = $(el).find("img").first().attr("src") || null;
      if (name) characters.push({ name, detail_url: fullUrl, img });
    });
    res.json({ page: Number(page), results: characters });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/personaje", async (req, res) => {
  const { url } = req.query;
  if (!url || !url.includes("argentumonline.com.ar")) {
    return res.status(400).json({ error: "URL inválida" });
  }
  try {
    const html = await getHTML(url);
    const $ = cheerio.load(html);
    const img = $(".w-40.h-40 img, .rounded-lg img").first().attr("src") || null;
    const name = $("h1").first().text().trim();
    const badges = [];
    $(".rounded-full.font-semibold").each((_, el) => badges.push($(el).text().trim()));
    const clase = badges[0] || "";
    const level = parseInt((badges[1] || "").replace("Nivel", "").trim()) || null;
    const charGrid = {};
    $(".bg-gray-700.p-3.rounded-lg").each((_, el) => {
      const label = $(el).find(".text-gray-400").text().trim().replace(":", "");
      const val = $(el).find(".font-semibold").text().trim();
      if (label && val) charGrid[label] = val;
    });
    let hp = null, hpMod = null;
    $("*").each((_, el) => {
      const text = $(el).text();
      if (text.includes("Vida") && text.includes("HP")) {
        const nums = text.match(/\d+/g);
        if (nums) hp = parseInt(nums[0]);
        const mod = text.match(/([+-]\d+)/);
        if (mod) hpMod = parseInt(mod[1]);
        return false;
      }
    });
    let priceUsd = null, priceArs = null;
    $("*").each((_, el) => {
      const text = $(el).text();
      if (text.includes("US$") && !priceUsd) {
        const m = text.match(/US\$\s*[\s\S]*?([\d.]+)/);
        if (m) priceUsd = parseFloat(m[1].replace(".", ""));
      }
      if (text.includes("ARS") && !priceArs) {
        const m = text.match(/\$([\d.]+)\s*ARS/);
        if (m) priceArs = parseInt(m[1].replace(".", ""));
      }
    });
    const skills = [];
    $(".rounded-full").each((_, el) => {
      const skillName = $(el).find(".text-gray-300").text().trim().replace(":", "");
      const skillVal = parseInt($(el).find(".font-semibold").text().trim());
      if (skillName && !isNaN(skillVal)) skills.push({ name: skillName, val: skillVal });
    });
    const parseItems = (selector) => {
      const items = [];
      $(selector).each((_, el) => {
        const itemImg = $(el).find("img").first().attr("src") || null;
        const itemName = $(el).find("h3").text().trim();
        const itemDesc = $(el).find("p").text().trim();
        const qty = $(el).find(".text-green-300").text().trim().replace("Cantidad:", "").trim();
        if (itemName) items.push({ name: itemName, desc: itemDesc, qty, img: itemImg });
      });
      return items;
    };
    res.json({
      name, img, class: clase, level,
      race: charGrid["Raza"], gender: charGrid["Género"],
      exp: charGrid["Experiencia"], city: charGrid["Ciudad"] || "",
      hp, hp_mod: hpMod, price_usd: priceUsd, price_ars: priceArs,
      faction: { status: charGrid["Criminal"] || charGrid["Ciudadano"] || "" },
      skills,
      inventory: parseItems("[id$='-inventario']"),
      bank: parseItems("[id$='-bancoinventario']"),
      detail_url: url,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/debug", async (req, res) => {
  const html = await getHTML("https://argentumonline.com.ar/mercadoao");
  res.send(html);
});

app.listen(PORT, () => {
  console.log(`AO Scrapper API corriendo en http://localhost:${PORT}`);
});
import Product from "../modal/Product.js";

const PRODUCT_META = {
  "Simple Pearl Earring": {
    category: "Earrings",
    color: "Pearl",
    style: "Minimal",
    occasion: "Daily wear",
  },
  "Blossom Diamond Bangle": {
    category: "Bracelets",
    color: "Gold",
    style: "Floral",
    occasion: "Festive",
  },
  "Chic Diamond Ring": {
    category: "Rings",
    color: "Silver",
    style: "Modern",
    occasion: "Party wear",
  },
  "Gemstone Jhumkas": {
    category: "Earrings",
    color: "Emerald",
    style: "Traditional",
    occasion: "Wedding",
  },
  "Cluster Diamond Ring": {
    category: "Rings",
    color: "Gold",
    style: "Luxury",
    occasion: "Engagement",
  },
  "Flora Diamond Bangle": {
    category: "Bracelets",
    color: "Rose Gold",
    style: "Floral",
    occasion: "Gift",
  },
  "Golden Pendant Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Classic",
    occasion: "Gift",
  },
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "best",
  "buy",
  "can",
  "for",
  "from",
  "gift",
  "give",
  "hello",
  "help",
  "i",
  "in",
  "is",
  "jewellery",
  "jewelry",
  "me",
  "need",
  "of",
  "on",
  "please",
  "recommend",
  "show",
  "something",
  "the",
  "to",
  "under",
  "want",
  "with",
]);

const CHAT_POLICIES = `
- This is Jelwo, a jewelry shopping assistant.
- Only answer about jewelry products, recommendations, pricing, care, gifting, and general store help.
- If the user asks for shipping, returns, or policy details and exact data is not available, say that the store team will confirm those details.
- Keep answers concise, warm, and sales-assistive.
- Prefer recommending products from the provided catalog data.
- When listing products, mention why they fit the request.
`.trim();

const normalizeText = (value = "") => value.toLowerCase().trim();

const extractBudget = (message = "") => {
  const amountMatches = [...message.matchAll(/\b\d{3,6}\b/g)].map((match) => Number(match[0]));
  if (!amountMatches.length) {
    return null;
  }

  if (/\bunder\b|\bbelow\b|\bwithin\b|\bupto\b/i.test(message)) {
    return { max: Math.max(...amountMatches) };
  }

  if (/\babove\b|\bover\b|\bmore than\b/i.test(message)) {
    return { min: Math.min(...amountMatches) };
  }

  return { max: Math.max(...amountMatches) };
};

const extractKeywords = (message = "") =>
  normalizeText(message)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !STOP_WORDS.has(word));

const tokenize = (value = "") =>
  normalizeText(value)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const enrichProducts = (products) =>
  products.map((product) => ({
    ...product,
    ...(
      PRODUCT_META[product.title] || {
        category: "Jewelry",
        color: "Gold",
        style: "Classic",
        occasion: "Gift",
      }
    ),
  }));

const scoreProduct = (product, keywords, budget) => {
  let score = 0;
  const haystackWords = tokenize(
    `${product.title} ${product.category} ${product.color} ${product.style} ${product.occasion}`
  );

  keywords.forEach((keyword) => {
    if (haystackWords.includes(keyword)) {
      score += 3;
    }
  });

  if (budget?.max && Number(product.price) <= budget.max) {
    score += 4;
  }

  if (budget?.min && Number(product.price) >= budget.min) {
    score += 2;
  }

  if (!keywords.length) {
    score += 1;
  }

  return score;
};

const findRelevantProducts = (products, message) => {
  const keywords = extractKeywords(message);
  const budget = extractBudget(message);
  const categoryIntent =
    keywords.includes("ring") || keywords.includes("rings")
      ? "Rings"
      : keywords.includes("earring") || keywords.includes("earrings")
        ? "Earrings"
        : keywords.includes("necklace")
          ? "Necklace"
          : keywords.includes("bracelet") || keywords.includes("bracelets") || keywords.includes("bangle")
            ? "Bracelets"
            : null;

  const scored = enrichProducts(products)
    .map((product) => ({
      ...product,
      relevanceScore: scoreProduct(product, keywords, budget),
    }))
    .filter((product) => {
      if (budget?.max && Number(product.price) > budget.max) {
        return false;
      }

      if (budget?.min && Number(product.price) < budget.min) {
        return false;
      }

      if (categoryIntent && product.category !== categoryIntent) {
        return false;
      }

      if (!keywords.length) {
        return true;
      }

      return product.relevanceScore > 0;
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore || a.price - b.price);

  return scored.slice(0, 4);
};

const formatProductCatalog = (products) =>
  products
    .map(
      (product) =>
        `- ${product.title} | Rs ${product.price} | ${product.category} | ${product.color} | ${product.style} | ${product.occasion}`
    )
    .join("\n");

const buildFallbackReply = (message, products) => {
  const normalizedMessage = normalizeText(message);

  if (!products.length) {
    return "I could not find a close jewelry match in the current catalog. Try asking by category like rings, earrings, necklace, or by budget such as under Rs 3000.";
  }

  if (normalizedMessage.includes("shipping") || normalizedMessage.includes("delivery")) {
    return `We can help with product selection here, but shipping timing should be confirmed by the store team. Meanwhile, these products match your request: ${products.map((product) => product.title).join(", ")}.`;
  }

  if (normalizedMessage.includes("return") || normalizedMessage.includes("refund")) {
    return `Return and refund details should be confirmed by the store team. For your jewelry search, these are the closest matches: ${products.map((product) => `${product.title} (Rs ${product.price})`).join(", ")}.`;
  }

  if (normalizedMessage.includes("gift")) {
    return `For gifting, I recommend ${products.map((product) => `${product.title} at Rs ${product.price}`).join(", ")}. These are versatile jewelry picks that work well for gifting.`;
  }

  return `These jewelry options fit best: ${products.map((product) => `${product.title} (Rs ${product.price})`).join(", ")}. If you want, ask by budget, category, or occasion and I’ll narrow it down further.`;
};

const createPrompt = ({ message, history, products }) => {
  const recentHistory = history
    .slice(-6)
    .map((item) => `${item.role === "assistant" ? "Assistant" : "User"}: ${item.text}`)
    .join("\n");

  return `
${CHAT_POLICIES}

Recent conversation:
${recentHistory || "No previous conversation."}

Relevant catalog products:
${formatProductCatalog(products)}

User request:
${message}

Answer as Jelwo's jewelry shopping assistant. If suitable, recommend up to 3 products. Keep it concise.
`.trim();
};

export const chatWithAssistant = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ msg: "Message is required" });
    }

    const products = await Product.find().lean();
    const relevantProducts = findRelevantProducts(products, message);
    const fallbackReply = buildFallbackReply(message, relevantProducts);

    if (!process.env.OPENAI_API_KEY) {
      return res.status(200).json({
        reply: fallbackReply,
        products: relevantProducts,
        source: "fallback",
        quickReplies: [
          "Show gold rings",
          "Gift under Rs 3000",
          "Bridal jewelry",
          "Daily wear earrings",
        ],
      });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: CHAT_POLICIES,
        input: createPrompt({
          message,
          history,
          products: relevantProducts.length ? relevantProducts : enrichProducts(products).slice(0, 4),
        }),
        max_output_tokens: 300,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI chat error:", errorText);
      return res.status(200).json({
        reply: fallbackReply,
        products: relevantProducts,
        source: "fallback",
        quickReplies: [
          "Show gold rings",
          "Gift under Rs 3000",
          "Bridal jewelry",
          "Daily wear earrings",
        ],
      });
    }

    const data = await response.json();
    const reply = data.output_text || fallbackReply;

    return res.status(200).json({
      reply,
      products: relevantProducts,
      source: "openai",
      quickReplies: [
        "Show gold rings",
        "Gift under Rs 3000",
        "Bridal jewelry",
        "Daily wear earrings",
      ],
    });
  } catch (error) {
    console.error("AI assistant error:", error);
    return res.status(500).json({ msg: "Unable to process chat request" });
  }
};

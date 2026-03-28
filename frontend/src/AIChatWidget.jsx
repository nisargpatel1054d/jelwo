import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./AIChatWidget.css";
import fallbackCatalog from "./fallbackCatalog";
import { getProductImageSrc } from "./utils/productImages";
import { mergeCatalogWithFallback } from "./utils/catalog";

const INITIAL_QUICK_REPLIES = [
  "Show gold rings",
  "Gift under Rs 3000",
  "Bridal jewelry",
  "Daily wear earrings",
];

const INITIAL_MESSAGE = {
  id: "welcome-message",
  role: "assistant",
  text: "Ask me for jewelry recommendations by budget, category, gifting, bridal, or daily wear.",
  quickReplies: INITIAL_QUICK_REPLIES,
  products: [],
};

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
  "Moonlight Stud Earrings": {
    category: "Earrings",
    color: "Gold",
    style: "Minimal",
    occasion: "Gift",
  },
  "Heritage Charm Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Traditional",
    occasion: "Wedding",
  },
  "Classic Gold Bracelet": {
    category: "Bracelets",
    color: "Gold",
    style: "Classic",
    occasion: "Daily wear",
  },
  "Royal Solitaire Ring": {
    category: "Rings",
    color: "Gold",
    style: "Luxury",
    occasion: "Engagement",
  },
  "Pearl Bloom Necklace": {
    category: "Necklace",
    color: "Pearl",
    style: "Classic",
    occasion: "Gift",
  },
  "Emerald Drop Earrings": {
    category: "Earrings",
    color: "Emerald",
    style: "Festive",
    occasion: "Party wear",
  },
  "Heirloom Cuff Bracelet": {
    category: "Bracelets",
    color: "Rose Gold",
    style: "Statement",
    occasion: "Festive",
  },
  "Antique Gold Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Traditional",
    occasion: "Wedding",
  },
  "Golden Aura Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Classic",
    occasion: "Gift",
  },
  "Diamond Grace Chain": {
    category: "Necklace",
    color: "Gold",
    style: "Luxury",
    occasion: "Party wear",
  },
  "Regal Layered Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Statement",
    occasion: "Wedding",
  },
  "Sunlit Gold Necklace": {
    category: "Necklace",
    color: "Gold",
    style: "Minimal",
    occasion: "Daily wear",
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

  return enrichProducts(products)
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
    .sort((a, b) => b.relevanceScore - a.relevanceScore || a.price - b.price)
    .slice(0, 4);
};

const mergeMatchedProducts = (primaryProducts = [], secondaryProducts = []) => {
  const merged = new Map();

  [...primaryProducts, ...secondaryProducts].forEach((product) => {
    if (!product?.title) {
      return;
    }

    if (!merged.has(product.title)) {
      merged.set(product.title, product);
    }
  });

  return Array.from(merged.values()).slice(0, 4);
};

const buildMatchedProductsReply = (products, messageText, fallbackText = "") => {
  if (!products.length) {
    return fallbackText;
  }

  const normalizedMessage = normalizeText(messageText);

  if (normalizedMessage.includes("gift")) {
    return `For gifting, these are strong picks: ${products
      .map((product) => `${product.title} (Rs ${product.price})`)
      .join(", ")}.`;
  }

  if (normalizedMessage.includes("ring") || normalizedMessage.includes("rings")) {
    return `These ring options fit best: ${products
      .map((product) => `${product.title} (Rs ${product.price})`)
      .join(", ")}.`;
  }

  if (normalizedMessage.includes("necklace")) {
    return `These necklace options fit best: ${products
      .map((product) => `${product.title} (Rs ${product.price})`)
      .join(", ")}.`;
  }

  if (normalizedMessage.includes("earring")) {
    return `These earring options fit best: ${products
      .map((product) => `${product.title} (Rs ${product.price})`)
      .join(", ")}.`;
  }

  if (normalizedMessage.includes("bracelet") || normalizedMessage.includes("bangle")) {
    return `These bracelet options fit best: ${products
      .map((product) => `${product.title} (Rs ${product.price})`)
      .join(", ")}.`;
  }

  return `These jewelry options fit best: ${products
    .map((product) => `${product.title} (Rs ${product.price})`)
    .join(", ")}.`;
};

const createOfflineReply = (messageText, matchingProducts) => {
  const normalizedMessage = messageText.toLowerCase();

  if (matchingProducts.length > 0) {
    return {
      text: `These jewelry options match best: ${matchingProducts.map((product) => `${product.title} (Rs ${product.price})`).join(", ")}.`,
      quickReplies: ["Show gold rings", "Gift under Rs 3000", "Bridal jewelry", "Daily wear earrings"],
      products: matchingProducts,
    };
  }

  if (normalizedMessage.includes("ring")) {
    return {
      text: "If you are shopping for rings, start with Chic Diamond Ring for a modern look or Cluster Diamond Ring for a more premium occasion piece.",
      quickReplies: ["Gold rings", "Engagement ring", "Under Rs 5000"],
      products: [],
    };
  }

  if (normalizedMessage.includes("gift")) {
    return {
      text: "For gifting, pendant necklaces, pearl earrings, and floral bangles are usually the safest choices. Try asking for a budget like under Rs 3000 or under Rs 5000.",
      quickReplies: ["Gift under Rs 3000", "Gift under Rs 5000", "Pendant necklace"],
      products: [],
    };
  }

  if (normalizedMessage.includes("bridal") || normalizedMessage.includes("wedding")) {
    return {
      text: "For bridal jewelry, gemstone jhumkas, layered necklaces, and statement bangles are strong options. Ask by category and budget and I can narrow it down further.",
      quickReplies: ["Bridal earrings", "Bridal necklace", "Wedding bangles"],
      products: [],
    };
  }

  if (normalizedMessage.includes("earring")) {
    return {
      text: "For daily wear, pearl or stud earrings are a good fit. For festive styling, jhumkas or gemstone earrings work better.",
      quickReplies: ["Daily wear earrings", "Gold earrings", "Party earrings"],
      products: [],
    };
  }

  return {
    text: "I am having trouble connecting to the live jewelry assistant right now. You can still ask by category, budget, gifting, bridal, rings, earrings, necklace, or bracelets.",
    quickReplies: INITIAL_QUICK_REPLIES,
    products: [],
  };
};

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [catalogProducts, setCatalogProducts] = useState([]);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/products`)
      .then((response) => {
        setCatalogProducts(mergeCatalogWithFallback(response.data || []));
      })
      .catch(() => {
        setCatalogProducts(mergeCatalogWithFallback([]));
      });
  }, []);

  const historyPayload = useMemo(
    () =>
      messages.map((message) => ({
        role: message.role,
        text: message.text,
      })),
    [messages]
  );

  const sendMessage = async (messageText) => {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || isLoading) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmedMessage,
      products: [],
      quickReplies: [],
    };
    const nextHistory = [...historyPayload, { role: "user", text: trimmedMessage }];

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/ai/chat`, {
        message: trimmedMessage,
        history: nextHistory,
      });

      const localMatches = findRelevantProducts(catalogProducts, trimmedMessage);
      const mergedProducts = mergeMatchedProducts(response.data.products || [], localMatches);

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text:
          mergedProducts.length > 1
            ? buildMatchedProductsReply(mergedProducts, trimmedMessage, response.data.reply)
            : response.data.reply,
        products: mergedProducts,
        quickReplies: response.data.quickReplies || [],
      };

      setMessages((current) => [...current, assistantMessage]);

    } catch (error) {
      const offlineProducts = findRelevantProducts(catalogProducts, trimmedMessage);
      const offlineReply = createOfflineReply(trimmedMessage, offlineProducts);
      setMessages((current) => [
        ...current,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          text: offlineReply.text,
          products: offlineReply.products,
          quickReplies: offlineReply.quickReplies,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="ai-chat-shell">
      {isOpen ? (
        <div className="ai-chat-panel">
          <div className="ai-chat-header">
            <div>
              <h5>Jelwo Assistant</h5>
              <span>Jewelry recommendations and product help</span>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} className="ai-chat-close">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="ai-chat-body">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-chat-message ${message.role === "user" ? "user" : "assistant"}`}
              >
                <div className="ai-chat-bubble">{message.text}</div>

                {message.products?.length > 0 ? (
                  <div className="ai-chat-products">
                    {message.products.map((product) => (
                      <Link
                        key={product._id}
                        to={`/product/${product._id}`}
                        className="ai-chat-product-card text-decoration-none"
                        onClick={() => setIsOpen(false)}
                      >
                        <img
                          src={getProductImageSrc(product, "front")}
                          alt={product.title}
                        />
                        <div>
                          <strong>{product.title}</strong>
                          <span>{`Rs ${product.price}`}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : null}

                {message.quickReplies?.length > 0 ? (
                  <div className="ai-chat-quick-replies">
                    {message.quickReplies.map((quickReply) => (
                      <button
                        key={quickReply}
                        type="button"
                        className="ai-chat-chip"
                        onClick={() => sendMessage(quickReply)}
                      >
                        {quickReply}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            {isLoading ? <div className="ai-chat-loading">Finding matching jewelry...</div> : null}
          </div>

          <form className="ai-chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about rings, gifts, budgets, bridal..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={isLoading}>
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </form>
        </div>
      ) : null}

      <button type="button" className="ai-chat-toggle" onClick={() => setIsOpen((current) => !current)}>
        <i className="fa-solid fa-comment-dots"></i>
        <span>Ask AI</span>
      </button>
    </div>
  );
};

export default AIChatWidget;

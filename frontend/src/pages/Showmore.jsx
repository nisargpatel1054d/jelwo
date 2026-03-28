import React from "react";
import { useState, useEffect,useContext } from "react";
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import "./Showmore.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode, Navigation, Thumbs } from "swiper/modules";
import Slider from "@mui/material/Slider";
import { useCart } from "../Context/CartContext";
import Offcanvas from "react-bootstrap/Offcanvas";
import Box from "@mui/material/Box";
import Rating from "@mui/material/Rating";
import axios from "axios";
import { useBuynow } from "../Context/BuynowContext";
import { useNavigate } from "react-router-dom";
import { getProductImageSrc } from "../utils/productImages";
import { mergeCatalogWithFallback } from "../utils/catalog";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { WishlistContext } from "../Context/WhishlistContext";

const PRODUCT_FILTER_META = {
  "Simple Pearl Earring": {
    category: "Earrings",
    color: "Pearl",
    availability: "In stock",
  },
  "Blossom Diamond Bangle": {
    category: "Bracelets",
    color: "Gold",
    availability: "In stock",
  },
  "Chic Diamond Ring": {
    category: "Rings",
    color: "Silver",
    availability: "In stock",
  },
  "Gemstone Jhumkas": {
    category: "Earrings",
    color: "Emerald",
    availability: "In stock",
  },
  "Cluster Diamond Ring": {
    category: "Rings",
    color: "Gold",
    availability: "In stock",
  },
  "Flora Diamond Bangle": {
    category: "Bracelets",
    color: "Rose Gold",
    availability: "In stock",
  },
  "Golden Pendant Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Moonlight Stud Earrings": {
    category: "Earrings",
    color: "Gold",
    availability: "In stock",
  },
  "Heritage Charm Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Classic Gold Bracelet": {
    category: "Bracelets",
    color: "Gold",
    availability: "In stock",
  },
  "Royal Solitaire Ring": {
    category: "Rings",
    color: "Gold",
    availability: "In stock",
  },
  "Pearl Bloom Necklace": {
    category: "Necklace",
    color: "Pearl",
    availability: "In stock",
  },
  "Emerald Drop Earrings": {
    category: "Earrings",
    color: "Emerald",
    availability: "In stock",
  },
  "Heirloom Cuff Bracelet": {
    category: "Bracelets",
    color: "Rose Gold",
    availability: "In stock",
  },
  "Antique Gold Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Golden Aura Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Diamond Grace Chain": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Regal Layered Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
  "Sunlit Gold Necklace": {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  },
};

const CATEGORY_OPTIONS = ["Earrings", "Necklace", "Rings", "Bracelets"];
const AVAILABILITY_OPTIONS = ["In stock", "Out of stock"];
const COLOR_OPTIONS = ["Gold", "Silver", "Rose Gold", "Pearl", "Emerald"];

const getProductMeta = (product) =>
  PRODUCT_FILTER_META[product.title] || {
    category: "Necklace",
    color: "Gold",
    availability: "In stock",
  };

const Showmore = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {addBuyNow } = useBuynow();
  const { addToCart, openCart } = useCart();
  const {  wishlist, toggleWishlist, wishlistCount } = useContext(WishlistContext);
  const [priceRange, setPriceRange] = useState([0, 0]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [sortOrder, setSortOrder] = useState("best-selling");
  const [show, setShow] = useState(false);
  const [show1, setShow1] = useState(false);
  const [size, setSize] = useState("2-12");
  const [count, setCount] = useState(0);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  // state for send data  in cart
  const [selectedProduct, setSelectedProduct] = useState(null);
  //offcanvas usestate
const handleSort = (value)=> {
    setSortOrder(value);
}
  const handleShow1 = (product) => {
    setSelectedProduct(product);
    setShow1(true);
  };
  const handleShow = () => {
    setShow(true);
  };
  const handleClose = () =>{
    setShow(false);
  }
  const handleClose1 = () => {
    setShow1(false);
    setCount(0);
    setSelectedProduct(null);
    setSize("2-12");
    // Reset thumbs swiper to prevent destroyed reference
    setThumbsSwiper(null);
  };
  // functions for count
  const increment = () => setCount(count + 1);
  const decrement = () => {
    if (count > 0) setCount(count - 1);
  };
const handleAdd = () => {
  if (selectedProduct) {
    addToCart(selectedProduct);
    openCart(); // open global offcanvas
  }
};
const handleBuyNow = (item) => {
   addBuyNow(item); // store clicked product
    navigate("/buynow");      // move to buynow page
  };
  //useEffect for dipaly the data from api
  useEffect(() => {
    setProductsLoading(true);
    setProductsError("");
    axios
      .get(`${import.meta.env.VITE_API_URL}/products`)
      .then((res) => {
        const mergedProducts = mergeCatalogWithFallback(res.data);
        setProducts(mergedProducts);
        const highest = mergedProducts.reduce(
          (max, product) => Math.max(max, Number(product.price) || 0),
          0
        );
        setPriceRange([0, highest]);
      })
      .catch((err) => {
        console.log("data fething erro", err);
        const fallbackProducts = mergeCatalogWithFallback([]);
        setProducts(fallbackProducts);
        const highest = fallbackProducts.reduce(
          (max, product) => Math.max(max, Number(product.price) || 0),
          0
        );
        setPriceRange([0, highest]);
        setProductsError("");
      })
      .finally(() => {
        setProductsLoading(false);
      });
  }, []);

  useEffect(() => {
    const categoryFromQuery = searchParams.get("category");
    const searchFromQuery = searchParams.get("search");

    if (categoryFromQuery && CATEGORY_OPTIONS.includes(categoryFromQuery)) {
      setSelectedCategories([categoryFromQuery]);
    } else if (!categoryFromQuery) {
      setSelectedCategories([]);
    }

    if (searchFromQuery) {
      setSortOrder("best-selling");
    }
  }, [searchParams]);

  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();
  const searchTerms = searchQuery
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

  const highestPrice = products.reduce(
    (max, product) => Math.max(max, Number(product.price) || 0),
    0
  );

  const productsWithMeta = products.map((product) => ({
    ...product,
    ...getProductMeta(product),
  }));

  const toggleSelection = (setter, selectedValues, value) => {
    setter(
      selectedValues.includes(value)
        ? selectedValues.filter((item) => item !== value)
        : [...selectedValues, value]
    );
  };

  const resetPriceRange = () => setPriceRange([0, highestPrice]);
  const resetAvailability = () => setSelectedAvailability([]);
  const resetColors = () => setSelectedColors([]);

  const handleMinPriceChange = (nextMin) => {
    const parsedMin = Number(nextMin) || 0;
    setPriceRange((current) => [Math.max(0, Math.min(parsedMin, current[1])), current[1]]);
  };

  const handleMaxPriceChange = (nextMax) => {
    const parsedMax = Number(nextMax) || 0;
    setPriceRange((current) => [current[0], Math.max(current[0], parsedMax)]);
  };

  const filteredProducts = productsWithMeta.filter((product) => {
    const matchesPrice =
      product.price >= priceRange[0] && product.price <= priceRange[1];
    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(product.category);
    const matchesAvailability =
      selectedAvailability.length === 0 ||
      selectedAvailability.includes(product.availability);
    const matchesColor =
      selectedColors.length === 0 || selectedColors.includes(product.color);
    const searchableText = [
      product.title,
      product.heading || "",
      product.category,
      product.color,
      product.availability,
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch =
      searchTerms.length === 0 ||
      searchTerms.every((term) => searchableText.includes(term));

    return (
      matchesPrice &&
      matchesCategory &&
      matchesAvailability &&
      matchesColor &&
      matchesSearch
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOrder) {
      case "price-asc":
        return a.price - b.price;
      case "price-dsc":
        return b.price - a.price;
      case "name-asc":
        return a.title.localeCompare(b.title);
      case "name-dsc":
        return b.title.localeCompare(a.title);
      default:
        return 0;
    }
  });

  const matchesSearchTerms = (product) => {
    const searchableText = [
      product.title,
      product.heading || "",
      product.category,
      product.color,
      product.availability,
    ]
      .join(" ")
      .toLowerCase();

    return (
      searchTerms.length === 0 ||
      searchTerms.every((term) => searchableText.includes(term))
    );
  };

  const getOptionCount = (key, value) =>
    productsWithMeta.filter((product) => {
      const matchesPrice =
        product.price >= priceRange[0] && product.price <= priceRange[1];
      const matchesSearch = matchesSearchTerms(product);
      const matchesCategory =
        key === "category" ||
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category);
      const matchesAvailability =
        key === "availability" ||
        selectedAvailability.length === 0 ||
        selectedAvailability.includes(product.availability);
      const matchesColor =
        key === "color" ||
        selectedColors.length === 0 ||
        selectedColors.includes(product.color);

      return (
        matchesPrice &&
        matchesSearch &&
        matchesCategory &&
        matchesAvailability &&
        matchesColor &&
        product[key] === value
      );
    }).length;

  const renderCategories = (prefix) => (
    <div className="categories p-3 border-bottom ">
      <h4>Categories</h4>
      <ul className="list-unstyled categories-list m-0 p-0">
        {CATEGORY_OPTIONS.map((category, index) => {
          const inputId = `${prefix}-category-${index}`;
          return (
            <li key={category} className="d-flex justify-content-between align-items-center">
              <div>
                <input
                  type="checkbox"
                  id={inputId}
                  checked={selectedCategories.includes(category)}
                  onChange={() =>
                    toggleSelection(setSelectedCategories, selectedCategories, category)
                  }
                />
                <label htmlFor={inputId}> {category}</label>
                <br />
              </div>
              <div>({getOptionCount("category", category)})</div>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const renderAvailability = (prefix) => (
    <div className="border-bottom p-3">
      <h4>Availability</h4>
      <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
        <div>{selectedAvailability.length} selected</div>
        <div onClick={resetAvailability} className="reset">
          <u>Reset</u>
        </div>
      </div>
      <ul className="list-unstyled p-0 mt-3 ">
        {AVAILABILITY_OPTIONS.map((availability, index) => {
          const inputId = `${prefix}-availability-${index}`;
          return (
            <li key={availability} className="pb-2">
              <div className="d-flex justify-content-between">
                <div>
                  <input
                    type="checkbox"
                    id={inputId}
                    checked={selectedAvailability.includes(availability)}
                    onChange={() =>
                      toggleSelection(
                        setSelectedAvailability,
                        selectedAvailability,
                        availability
                      )
                    }
                  />
                  <label htmlFor={inputId}>{availability}</label>
                  <br />
                </div>
                <div>
                  <span>({getOptionCount("availability", availability)})</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const renderPriceFilter = () => (
    <div className="range p-3 border-bottom">
      <h4>Price</h4>
      <div className="d-flex justify-content-between align-items-center mt-3 mb-4">
        <div>{`The Highest price is Rs.${highestPrice}`}</div>
        <div onClick={resetPriceRange} className="reset">
          <u>Reset</u>
        </div>
      </div>
      <div>
        <Slider
          value={priceRange}
          onChange={(e, newValue) => setPriceRange(newValue)}
          valueLabelDisplay="off"
          min={0}
          max={highestPrice || 0}
          step={100}
        />
        <div className="d-flex gap-4">
          <div>
            <label>From</label>
            <input
              className="border"
              type="number"
              onChange={(e) => handleMinPriceChange(e.target.value)}
              value={priceRange[0]}
            />
          </div>

          <div>
            <label>To</label>
            <input
              className="border"
              type="number"
              onChange={(e) => handleMaxPriceChange(e.target.value)}
              value={priceRange[1]}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderColors = (prefix) => (
    <div className="color-section border-bottom p-3">
      <h4>Color</h4>
      <div className="d-flex justify-content-between align-items-center ">
        <div>{selectedColors.length} selected</div>
        <div onClick={resetColors} className="reset">
          <u>Reset</u>
        </div>
      </div>
      <div className="colorcheckbox mt-4">
        {COLOR_OPTIONS.map((color, index) => {
          const inputId = `${prefix}-color-${index}`;
          return (
            <label key={color} className="color-option d-flex justify-content-between mb-2 me-2 ">
              <div>
                <input
                  type="checkbox"
                  id={inputId}
                  checked={selectedColors.includes(color)}
                  onChange={() =>
                    toggleSelection(setSelectedColors, selectedColors, color)
                  }
                />
                <span className={`circle ${color === "Gold" ? "gold1" : color === "Silver" ? "silver" : color === "Emerald" ? "green" : color === "Pearl" ? "beige" : "bronze"}`}></span>
                {color}
              </div>
              <div>
                <span className="num">({getOptionCount("color", color)})</span>
              </div>
            </label>
          );
        })}
      </div>
      <div className="pt-4">
        <div className="side">
          <img className="w-100" src="./img/side-banner.webp" alt="" />
        </div>
      </div>
    </div>
  );

  const renderFilterSidebar = (prefix) => (
    <>
      {renderCategories(prefix)}
      <div className="filter p-3 border-bottom">
        <h3>Filter</h3>
      </div>
      {renderAvailability(prefix)}
      {renderPriceFilter()}
      {renderColors(prefix)}
    </>
  );

  const currentCollectionTitle =
    searchQuery
      ? `Search results for "${searchParams.get("search")}"`
      : selectedCategories.length === 1
        ? selectedCategories[0]
        : "Collection";
  return (
    <div>
      <div className="container-section text-center showmore text-white pt-5 pb-5">
        <span>{`HOME - ${currentCollectionTitle.toUpperCase()}`}</span>
        <h2>{currentCollectionTitle}</h2>
      </div>
      {/*  col */}
      <div className="row">
        <div className=" col-12 col-xl-3 d-none d-xl-block">
          {renderFilterSidebar("desktop")}
        </div>
        <div className=" col-12 col-xl-9 p-3">
          <div>
            <h4>Best Seller</h4>
            <div class="mb-3">
              <img
                class=" coll w-100"
                src="img/collection-banner1.webp"
                alt=""
              />
            </div>
            <span>
              Care for fiber: 30% more recycled polyester. We label garments
              manufactured using environmentally friendly technologies and raw
              materials with the Join Life label.
            </span>
            <div class="d-flex flex-wrap justify-content-between align-items-center mt-3 border-bottom pb-4">
              <div class="list">
                <ul class="nav nav-tabs " id="myTab" role="tablist">
                  <li class="nav-item net pe-3 d-lg-none" role="presentation">
                    <span onClick={handleShow}>
                      <i class="fa-solid fa-filter"></i> Filters
                    </span>
                  </li>
                  <li class="nav-item net pe-3" role="presentation">
                    <button
                      class="nav-link"
                      id="profile-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#profile"
                      role="tab"
                      aria-controls="profile"
                      aria-selected="false"
                    >
                      <i class="fa-solid fa-table-cells-large"></i>
                    </button>
                  </li>
                  <li class="nav-item net" role="presentation">
                    <button
                      class="nav-link"
                      id="contact-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#contact"
                      role="tab"
                      aria-controls="contact"
                      aria-selected="false"
                    >
                      <i class="fa-solid fa-list"></i>
                    </button>
                  </li>
                </ul>
              </div>
              <div class="d-flex flex-wrap mt-3 mt-lg-0">
                <div>
                  <span class="pe-3">{`${sortedProducts.length} products`}</span>
                </div>
                <div>
                  {" "}
                  <span class="pe-3">Sort by:</span>
                  <span>
                    <select name=""onChange={(e) => handleSort(e.target.value)} >
                      <option value="best selling">Best selling</option>
                      <option value="featured">Featured</option>
                      <option value="name-asc">Alphabetically, A-Z</option>
                      <option value="name-dsc">Alphabetically, Z-A</option>
                      <option value="price-asc">Price low to high</option>
                      <option value="price-dsc">Price,heigh to low</option>
                    </select>
                  </span>
                </div>
              </div>
            </div>

            <div class="tab-content" id="myTabContent">
              <div
                class="mt-4 tab-pane fade show active "
                id="profile"
                role="tabpanel"
                aria-labelledby="profile-tab"
              >
                {productsError ? (
                  <div className="text-center mt-5 w-100">
                    <h1>Products Unavailable</h1>
                    <p className="text-danger">{productsError}</p>
                  </div>
                ) : productsLoading ? (
                  <div className="text-center mt-5 w-100">
                    <h1>Loading Products...</h1>
                  </div>
                ) : (
                <div className="grid-layout">
                  {sortedProducts.length > 0 ? (
                    sortedProducts.map((product) => (
                      <div class="design-card p-3" key={product._id}>
                        <Link to={`/product/${product._id}`}>
                          <div class="img-content">
                            <img
                              class="w-100 front-img"
                              src={getProductImageSrc(product, "front")}
                              alt=""
                            />
                            <img
                              class="w-100 back-img"
                              src={getProductImageSrc(product, "back")}
                              alt=""
                            />
                            <div class="offer text-start">
                              <span class="pre-inc">{`${product.discount}%`}</span>
                            </div>
                            <div class="heart-icon">
                              <div class="mb-4">
                                <a href="" onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}>
                                  <i class="fa-regular fa-heart"></i>
                                </a>
                              </div>
                              <div>
                                <a href="">
                                  <i class="fa-regular fa-eye"></i>
                                </a>
                              </div>
                            </div>
                          </div>
                        </Link>
                        <div class="design-content text-center mt-4">
                          <p class="m-0">{product.title}</p>
                          <span class="text-danger">
                            {`Rs: ${product.price}`}{" "}
                            <del class="text-secondary">{`Rs: ${product.discountPercentage}`}</del>
                          </span>
                          <div>
                            <Box sx={{ "& > legend": { mt: 2 } }}>
                              <Rating
                                name="simple-controlled"
                                value={product.rating}
                                readOnly
                              />
                            </Box>
                          </div>
                        </div>
                        <div>
                          <button
                            onClick={() => {
                              handleShow1(product);
                            }}
                            class="btn-add w-100 mt-3"
                          >
                            Read More <i class="fa-solid fa-arrow-right"></i>
                          </button>
                        </div>
                        <div>
                          <Offcanvas
                            show={show1}
                            onHide={handleClose1}
                            backdrop={false}
                            scroll={true}
                            placement="bottom"
                          >
                            <button onClick={handleClose1} className="cross1">
                              <i className="fa-solid fa-xmark fs-4"></i>
                            </button>
                            <Offcanvas.Body>
                              {show1 && selectedProduct ? (
                                <div
                                  key={selectedProduct._id}
                                  className="row p-4"
                                >
                                  {/* LEFT IMAGE SECTION */}
                                  <div className="col-12 col-lg-6">
                                    <div>
                                      {/* MAIN Swiper */}
                                      <Swiper
                                        key={selectedProduct._id + "-main"}
                                        loop={false}
                                        spaceBetween={10}
                                        navigation={{
                                          prevEl: ".prev",
                                          nextEl: ".next",
                                        }}
                                        thumbs={{ swiper: thumbsSwiper }}
                                        modules={[FreeMode, Navigation, Thumbs]}
                                        className="mySwiper3"
                                        onInit={(swiper) => {
                                          // Safety check for destroyed thumbs
                                          if (
                                            thumbsSwiper &&
                                            thumbsSwiper.destroyed
                                          ) {
                                            setThumbsSwiper(null);
                                          }
                                        }}
                                      >
                                        {[
                                         getProductImageSrc(selectedProduct, "front"),
  getProductImageSrc(selectedProduct, "back")
                                        ]
                                          .filter(Boolean)
                                          .flatMap((img) => [img, img])
                                          .map((img, idx) => (
                                            <SwiperSlide
                                              key={idx}
                                              className="swiper-slide1"
                                            >
                                              <img
                                                src={img}
                                                alt={`Product view ${idx + 1}`}
                                              />
                                            </SwiperSlide>
                                          ))}

                                        <div className="swiper-button-prev prev">
                                          <i className="fa-solid fa-arrow-left"></i>
                                        </div>
                                        <div className="swiper-button-next next">
                                          <i className="fa-solid fa-arrow-right"></i>
                                        </div>
                                      </Swiper>

                                      {/* THUMBNAIL Swiper */}
                                      <Swiper
                                        key={selectedProduct._id + "-thumbs"}
                                        onSwiper={setThumbsSwiper}
                                        loop={false}
                                        spaceBetween={10}
                                        slidesPerView={4}
                                        freeMode={true}
                                        watchSlidesProgress={true}
                                        modules={[FreeMode, Navigation, Thumbs]}
                                        className="mySwiper1"
                                      >
                                        {[
                                         getProductImageSrc(selectedProduct, "front"),
  getProductImageSrc(selectedProduct, "back")
                                        ]
                                          .filter(Boolean)
                                          .flatMap((img) => [img, img])
                                          .map((img, idx) => (
                                            <SwiperSlide
                                              key={idx}
                                              className="swiper-slide1"
                                            >
                                              <img
                                                src={img}
                                                alt={`Thumb ${idx + 1}`}
                                              />
                                            </SwiperSlide>
                                          ))}
                                      </Swiper>
                                    </div>
                                  </div>

                                  {/* RIGHT DETAILS SECTION */}
                                  <div className="col-12 col-lg-6 pt-3">
                                    <div className="border-bottom pb-4">
                                      <h3>{selectedProduct.title}</h3>
                                      <Box sx={{ "& > legend": { mt: 2 } }}>
                                        <Rating
                                          name="simple-controlled"
                                          value={selectedProduct.rating}
                                          readOnly
                                        />
                                      </Box>
                                      <div>
                                        <span className="fs-1 text-danger me-2">
                                          {`Rs: ${selectedProduct.price}`}
                                        </span>
                                        <del className="me-2 fs-4">
                                          {`Rs ${
                                            selectedProduct.price +
                                            selectedProduct.discount
                                          }`}
                                        </del>
                                        <button className="sale">
                                          {`Sale ${selectedProduct.discountPercentage}%`}
                                        </button>
                                        <br />
                                        <span>
                                          Tax included. Shipping calculated at
                                          checkout.
                                        </span>
                                        <div>
                                          <span className="circle-1 me-2"></span>
                                          <span>16 in Stock</span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mt-3">
                                      <span>
                                        Care for fiber: 30% more recycled
                                        polyester. We label garments
                                        manufactured using environmentally
                                        friendly technologies and raw materials
                                        with the Join Life label.
                                      </span>

                                      <div className="mt-3">
                                        <span className="fw-bold me-3">
                                          Size:
                                        </span>
                                        <span className="text-grey">
                                          {size}
                                        </span>
                                        <div className="mt-3">
                                          {["2-12", "2-14", "2-16"].map((s) => (
                                            <button
                                              key={s}
                                              onClick={() => setSize(s)}
                                              className={`size ${
                                                size === s ? "set" : ""
                                              }`}
                                            >
                                              {s}
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="mt-2 mb-4">
                                        <span className="fw-bold fs-4">
                                          Color:
                                        </span>{" "}
                                        <span>Gold</span>
                                      </div>

                                      {/* <div className="count-btn">
                                        <button
                                          className="counter"
                                          onClick={increment}
                                        >
                                          <i className="fa-solid fa-plus"></i>
                                        </button>
                                        <span className="ps-3 pe-3">
                                          {count}
                                        </span>
                                        <button
                                          className="counter"
                                          onClick={decrement}
                                        >
                                          <i className="fa-solid fa-minus"></i>
                                        </button>
                                      </div> */}

                                      <div className="add-buy mt-5 d-flex gap-4">
                                        <div className="w-100">
                                          <button onClick ={()=>handleAdd(selectedProduct)} className="w-100 add1">
                                            ADD TO CART
                                          </button>
                                        </div>
                                        {/* <div className="w-100">
                                            <Link to='/buynow'><button onClick={() => selectedProduct && handleBuyNow(selectedProduct)} className="w-100 add">
                                              BUY IT NOW
                                            </button></Link>
                                           
                                        </div> */}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <p>Product is not selected</p>
                              )}
                            </Offcanvas.Body>
                          </Offcanvas>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center mt-5 w-100">
                      <h6>😊😊</h6>
                      <h1>No Products Found</h1>
                      <p className="text-danger">
                        There are no products matching from selection, please
                        select fewer or clear all.
                      </p>
                    </div>
                  )}
                </div>
                )}
              </div>
              <div
                class="list-layout tab-pane fade show"
                id="contact"
                role="tabpanel"
                aria-labelledby="contact-tab"
              >
                {productsError ? (
                  <div className="text-center mt-5 ">
                    <h1>Products Unavailable</h1>
                    <p className="text-danger">{productsError}</p>
                  </div>
                ) : productsLoading ? (
                  <div className="text-center mt-5 ">
                    <h1>Loading Products...</h1>
                  </div>
                ) : sortedProducts.length > 0 ? (
                  sortedProducts.map((product) => (
                    <div class="row border rounded-3 m-3 justify-content-center align-items-center pt-3 pb-3  bg-white mt-3">
                      <div class="col-12 col-sm-4">
                        <Link to={`/product/${product._id}`}>
                          <div class="img-content">
                            <img
                              class=" w-100 front-img"
                              src={getProductImageSrc(product, "front")}
                              alt=""
                            />
                            <img
                              class="w-100 back-img"
                              src={getProductImageSrc(product, "back")}
                              alt=""
                            />
                          </div>
                        </Link>
                      </div>
                      <div class="col-12 col-sm-8">
                        <span>{product.heading}</span>
                        <h6 class="text-danger">{`Rs: ${product.price}`}</h6>
                        <div>
                          <Box sx={{ "& > legend": { mt: 2 } }}>
                            <Rating
                              name="simple-controlled"
                              value={product.rating}
                              readOnly
                            />
                          </Box>
                        </div>
                        <p>
                          Product Specifications Care for fiber: 30% more
                          recycled polyester. We label garments manufactured
                          using environmentally friendly technologies and raw
                          materials with the Join Life label. Washing
                          Instructions Iron maximum 100ºC. Do not bleach/bleach.
                          Do not...
                        </p>
                        <div>
                          <a class="icon-1" href="" onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}>
                            <i class="fa-regular fa-heart"></i>
                          </a>
                          <span
                            onClick={() => {
                              handleShow1(product);
                            }}
                            class="icon-1"
                          >
                            <i class="fa-solid fa-bag-shopping"></i>
                          </span>
                          <a class="icon-1" href="">
                            <i class="fa-solid fa-eye"></i>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center mt-5 ">
                    <h6>😊😊</h6>
                    <h1>No Products Found</h1>
                    <p className="text-danger">
                      There are no products matching from selection, please
                      select fewer or clear all.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* offcanvas filter */}
        <div>
          <Offcanvas show={show} onHide={handleClose}>
            <span className="cross" onClick={handleClose}>
              <i class="fa-solid fa-xmark"></i>
            </span>
            <Offcanvas.Body>
              {renderFilterSidebar("mobile")}
            </Offcanvas.Body>
          </Offcanvas>
        </div>
      </div>
    </div>
  );
};

export default Showmore;

"use client";

import Image from "next/image";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useDragControls,
  useReducedMotion,
} from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BadgePercent,
  Check,
  Clock3,
  CupSoda,
  Droplets,
  Grid2X2,
  House,
  MapPin,
  Minus,
  Plus,
  Pause,
  Play,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
  Zap,
} from "lucide-react";
import {
  categories,
  money,
  products,
  promotions,
  type Product,
} from "@/lib/shop-data";
import { useCart } from "@/lib/cart-store";
import { submitDemoOrder } from "@/lib/order-adapter";
import { ProductFilter } from "@/components/product-filter";
import { motionTokens } from "@/lib/motion-tokens";

const categoryTones: Record<string, string> = {
  Todo: "glyph-3",
  Cervezas: "glyph-2",
  Vinos: "glyph-3",
  Aperitivos: "glyph-0",
  Gaseosas: "glyph-0",
  Aguas: "glyph-1",
  Energizantes: "glyph-2",
};

type Screen = "home" | "promos" | "catalog" | "cart";

// Keep the active sheet keyboard-contained and restore focus to its opener.
function useDialogFocus(open: boolean, close: () => void, titleId: string) {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const background = document.querySelectorAll<HTMLElement>(
      ".topbar,.layout-wrap,.bottom-nav",
    );
    background.forEach((element) => {
      element.inert = true;
    });
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element) => {
        element.inert = false;
      });
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const dialog = document.querySelector<HTMLElement>(
      `[aria-labelledby="${titleId}"]`,
    );
    if (!dialog) return;
    const focusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input,select,[tabindex="0"]',
        ),
      );
    const frame = requestAnimationFrame(() =>
      focusable()[0]?.focus({ preventScroll: true }),
    );
    const sheet = document.querySelector<HTMLElement>(".product-sheet");
    if (titleId === "age-title" && sheet) sheet.inert = true;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0],
        last = items[items.length - 1];
      if (
        !dialog.contains(document.activeElement) ||
        (event.shiftKey && document.activeElement === first)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      if (sheet) sheet.inert = false;
    };
  }, [open, titleId]);
}

export function HannoverShop() {
  const [screen, setScreen] = useState<Screen>("home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todo");
  const [activePromo, setActivePromo] = useState(0);
  const [selected, setSelected] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [ageCheck, setAgeCheck] = useState<Product | null>(null);
  const [filter, setFilter] = useState("Todas");
  const [reviewing, setReviewing] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [orderReference, setOrderReference] = useState("");
  const [toast, setToast] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();
  const lines = useCart((state) => state.lines);
  const add = useCart((state) => state.add);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const count = lines.reduce((total, line) => total + line.quantity, 0);
  const subtotal = lines.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0,
  );
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCategory =
          category === "Todo" || product.category === category;
        const matchesSearch =
          `${product.name} ${product.brand} ${product.category} ${product.format}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesFilter =
          filter === "Todas" ||
          (filter === "Disponibles"
            ? product.available
            : filter === "Alcohólicas"
              ? product.alcohol
              : filter.startsWith("Marca:")
                ? product.brand === filter.slice(6)
                : filter.startsWith("Formato:")
                  ? product.format.includes(filter.slice(8))
                  : product.format.includes(filter));
        return matchesCategory && matchesSearch && matchesFilter;
      }),
    [category, search, filter],
  );

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);
  const closeDialog = useCallback(() => {
    if (ageCheck) setAgeCheck(null);
    else setSelected(null);
  }, [ageCheck]);
  useDialogFocus(
    !!selected || !!ageCheck,
    closeDialog,
    ageCheck ? "age-title" : "detail-title",
  );
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };
  const addProduct = (product: Product, qty = 1) => {
    if (!product.available) return;
    if (product.alcohol) {
      setAgeCheck(product);
      return;
    }
    add(product, qty);
    notify("Sumado a tu pedido");
  };
  const acceptAge = () => {
    if (ageCheck) {
      add(ageCheck, selected ? detailQty : 1);
      notify("Sumado a tu pedido");
    }
    setAgeCheck(null);
    setSelected(null);
  };
  const openProduct = (product: Product) => {
    setSelected(product);
    setDetailQty(1);
  };
  const openCatalog = (categoryName = "Todo") => {
    setCategory(categoryName);
    setSearch("");
    setFilter("Todas");
    setScreen("catalog");
  };
  const nav = (next: Screen) => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setScreen(next);
    setSearch("");
    setReviewing(false);
    setOrderSent(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="shop-shell">
        <header className="topbar">
          <button
            className="wordmark"
            aria-label="Hannover Bebidas, inicio"
            onClick={() => nav("home")}
          >
            <span className="brand-logo-frame">
              <Image
                src="/hannover-logo.svg"
                alt="Hannover Bebidas"
                fill
                priority
                sizes="(max-width: 360px) 128px, (max-width: 760px) 146px, 174px"
              />
            </span>
          </button>
          <div className="location-chip">
            <MapPin size={14} />
            <b>Villa Carlos Paz</b>
          </div>
          <button
            className="header-cart"
            aria-label={`Carrito, ${count} artículos`}
            onClick={() => nav("cart")}
          >
            <ShoppingBag size={19} />
            <AnimatePresence mode="popLayout">
              {count > 0 && (
                <motion.span
                  className="cart-count"
                  aria-hidden="true"
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={motionTokens.spring.badge}
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </header>

        <div className="layout-wrap">
          <nav className="desktop-rail" aria-label="Navegación de escritorio">
            {(
              [
                ["home", "Inicio", House],
                ["promos", "Promociones", BadgePercent],
                ["catalog", "Catálogo", Grid2X2],
                ["cart", "Mi pedido", ShoppingBag],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                className={`rail-link ${screen === id ? "is-active" : ""}`}
                aria-current={screen === id ? "page" : undefined}
                onClick={() => nav(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
                {id === "cart" && count > 0 && <b>{count}</b>}
              </button>
            ))}
          </nav>
          <motion.section
            className="main-column"
            key={screen}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: motionTokens.duration.screen,
              ease: motionTokens.ease,
            }}
          >
            {screen === "home" && (
              <>
                <SearchBar
                  value={search}
                  onChange={(value) => {
                    setSearch(value);
                    setCategory("Todo");
                    setFilter("Todas");
                    setScreen("catalog");
                  }}
                />
                <Campaign
                  promoIndex={activePromo}
                  setPromoIndex={setActivePromo}
                  reduceMotion={!!reduceMotion}
                  onExplore={() => nav("promos")}
                />
                <div className="section-head category-head">
                  <h2>Explorá Hannover</h2>
                </div>
                <div className="category-list">
                  {[
                    { label: "Gaseosas", category: "Gaseosas", Icon: CupSoda },
                    { label: "Aguas", category: "Aguas", Icon: Droplets },
                    { label: "Energía", category: "Energizantes", Icon: Zap },
                    { label: "Todo", category: "Todo", Icon: Grid2X2 },
                  ].map(({ label, category: categoryName, Icon }, index) => (
                    <button
                      key={label}
                      className="category-tile"
                      onClick={() => openCatalog(categoryName)}
                    >
                      <span className={`category-glyph glyph-${index}`}>
                        <Icon />
                      </span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                <div className="section-head">
                  <h2>Selección Hannover</h2>
                  <button className="text-link" onClick={() => openCatalog()}>
                    Ver todo <ArrowRight size={15} />
                  </button>
                </div>
                <div className="product-grid home-selection">
                  {[products[5], products[3], products[0], products[6]].map(
                    (product, index) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        index={index}
                        onOpen={openProduct}
                        onAdd={addProduct}
                      />
                    ),
                  )}
                </div>
                <div className="section-head home-promo-heading">
                  <h2>Mejor en compañía</h2>
                  <button className="text-link" onClick={() => nav("promos")}>
                    Ver promos <ArrowRight size={15} />
                  </button>
                </div>
                <div className="home-promo-grid">
                  {promotions.map((promo) => (
                    <button
                      key={promo.id}
                      className={`home-promo-card home-promo-${promo.accent}`}
                      onClick={() => nav("promos")}
                    >
                      <span className="home-promo-art">
                        <Image
                          src="/hannover-campaign.png"
                          alt=""
                          fill
                          sizes="(max-width: 700px) 45vw, 300px"
                        />
                      </span>
                      <span className="home-promo-copy">
                        <span>{promo.eyebrow}</span>
                        <b>{promo.title.replace(/\n/g, " ")}</b>
                        <small>{promo.detail}</small>
                        <strong>
                          {money(promo.price)} <i>demo</i>
                        </strong>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="delivery-strip">
                  <div className="delivery-icon">
                    <Truck size={20} />
                  </div>
                  <div>
                    <b>¿Delivery o pasás a buscar?</b>
                    <p>
                      Consultá disponibilidad y horarios antes de confirmar.
                    </p>
                  </div>
                  <Clock3 size={18} className="delivery-clock" />
                </div>
                <div className="demo-note">
                  EXPERIENCIA DE DEMOSTRACIÓN · Precios, stock, horarios y
                  promociones son ilustrativos.
                </div>
              </>
            )}

            {screen === "promos" && (
              <>
                <ScreenHeading
                  kicker="PARA BRINDAR MEJOR"
                  title="Promos"
                  description="Combinaciones pensadas para compartir. Todo lo que ves acá es una simulación."
                />
                <div className="promo-list">
                  {promotions.map((promo, index) => (
                    <article
                      key={promo.id}
                      className={`promo-card promo-card-${promo.accent}`}
                    >
                      <div className="promo-art">
                        <Image
                          src="/hannover-campaign.png"
                          alt="Bebidas frías bajo luces de color"
                          fill
                          sizes="(max-width: 700px) 100vw, 680px"
                          className="promo-photo"
                        />
                        <div className="promo-art-shade" />
                        <span className="promo-stamp">
                          HANNOVER
                          <br />
                          SELECCIÓN
                        </span>
                        <div className="promo-art-title">
                          {promo.title.split("\n").map((line) => (
                            <span key={line}>{line}</span>
                          ))}
                        </div>
                      </div>
                      <div className="promo-body">
                        <div className="promo-eyebrow">{promo.eyebrow}</div>
                        <h3>{promo.detail}</h3>
                        <div className="promo-bottom">
                          <span className="promo-price">
                            {money(promo.price)}
                            <small> precio ilustrativo</small>
                          </span>
                          <button
                            aria-label="Explorar productos de la promo"
                            className="round-arrow"
                            onClick={() => openCatalog()}
                          >
                            <ArrowRight size={18} />
                          </button>
                        </div>
                        <p className="promo-terms">
                          {promo.validity} · {promo.terms}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {screen === "catalog" && (
              <>
                <ScreenHeading
                  kicker="TODO PARA TU MESA"
                  title="Catálogo"
                  description="Buscá tu próxima favorita. Valores de demostración."
                />
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  autoFocus={!!search}
                />
                <div className="catalog-categories" aria-label="Categorías">
                  {categories.map((item) => (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      aria-pressed={category === item}
                      className={`${categoryTones[item]} ${category === item ? "selected" : ""}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="filter-row">
                  <span role="status">
                    {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "producto" : "productos"}
                  </span>
                  <ProductFilter value={filter} onChange={setFilter} />
                </div>
                {filteredProducts.length ? (
                  <div className="product-grid catalog-grid">
                    {filteredProducts.map((product, index) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        index={index}
                        onOpen={openProduct}
                        onAdd={addProduct}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-search">
                    <Search size={24} />
                    <h3>No encontramos eso</h3>
                    <p>Probá con otro nombre, marca o categoría.</p>
                    <button
                      className="text-link"
                      onClick={() => {
                        setSearch("");
                        setCategory("Todo");
                        setFilter("Todas");
                      }}
                    >
                      Limpiar búsqueda
                    </button>
                  </div>
                )}
                <p className="catalog-disclaimer">
                  Todos los precios y estados de disponibilidad son datos de
                  demostración.
                </p>
              </>
            )}

            {screen === "cart" && (
              <>
                <ScreenHeading
                  kicker={reviewing ? "ÚLTIMO PASO" : "TU SELECCIÓN"}
                  title={
                    orderSent
                      ? "¡Listo!"
                      : reviewing
                        ? "Revisá tu pedido"
                        : "Tu pedido"
                  }
                  description={
                    orderSent
                      ? "Esto fue solo una simulación. No enviamos tu pedido."
                      : "El envío de pedidos reales todavía no está habilitado."
                  }
                />
                {orderSent ? (
                  <div className="success-panel">
                    <div className="success-icon">
                      <Check size={28} />
                    </div>
                    <h2>Pedido de prueba listo</h2>
                    <p>
                      Referencia {orderReference}. No se transmitió ninguna
                      orden real. Gracias por probar Hannover.
                    </p>
                    <button
                      className="yellow-button"
                      onClick={() => {
                        clear();
                        nav("home");
                      }}
                    >
                      Volver al inicio <ArrowRight size={16} />
                    </button>
                  </div>
                ) : lines.length === 0 ? (
                  <div className="empty-cart">
                    <div className="empty-bag">
                      <ShoppingBag size={28} />
                    </div>
                    <h2>Tu carrito está vacío</h2>
                    <p>Algo rico para brindar te está esperando.</p>
                    <button
                      className="yellow-button"
                      onClick={() => nav("catalog")}
                    >
                      Explorar catálogo <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="cart-lines">
                      {lines.map(({ product, quantity }) => (
                        <article className="cart-line" key={product.id}>
                          <button
                            className="cart-image"
                            onClick={() => openProduct(product)}
                          >
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="76px"
                            />
                          </button>
                          <div className="cart-info">
                            <span>{product.brand}</span>
                            <b>{product.name}</b>
                            <small>{product.format}</small>
                            <strong>{money(product.price * quantity)}</strong>
                          </div>
                          <div className="quantity-control">
                            <button
                              onClick={() =>
                                setQuantity(product.id, quantity - 1)
                              }
                              aria-label={`Quitar una unidad de ${product.name}`}
                            >
                              <Minus size={13} />
                            </button>
                            <span>{quantity}</span>
                            <button
                              onClick={() =>
                                setQuantity(product.id, quantity + 1)
                              }
                              aria-label={`Agregar una unidad de ${product.name}`}
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <button
                            className="remove-line"
                            aria-label={`Eliminar ${product.name}`}
                            onClick={() => remove(product.id)}
                          >
                            <X size={15} />
                          </button>
                        </article>
                      ))}
                    </div>
                    <div className="cart-summary">
                      <div>
                        <span>Subtotal</span>
                        <b>{money(subtotal)}</b>
                      </div>
                      <div>
                        <span>Entrega</span>
                        <span className="pending-value">A coordinar</span>
                      </div>
                      <p>
                        El costo y la disponibilidad de entrega son
                        ilustrativos.
                      </p>
                      <div className="total-line">
                        <span>Total estimado</span>
                        <b>{money(subtotal)}</b>
                      </div>
                    </div>
                    {reviewing && (
                      <div className="review-note">
                        <MapPin size={16} />
                        <span>
                          <b>Entrega en Villa Carlos Paz</b>
                          <small>
                            Dirección y modalidad se confirmarían en una
                            integración futura.
                          </small>
                        </span>
                      </div>
                    )}
                    {!reviewing ? (
                      <button
                        className="checkout-button"
                        onClick={() => setReviewing(true)}
                      >
                        Revisar pedido <ArrowRight size={17} />
                      </button>
                    ) : (
                      <>
                        <button
                          className="checkout-button"
                          disabled={submitting}
                          onClick={async () => {
                            setSubmitting(true);
                            try {
                              const preview = await submitDemoOrder(lines);
                              setOrderReference(preview.reference);
                              setOrderSent(true);
                            } finally {
                              setSubmitting(false);
                            }
                          }}
                        >
                          {submitting ? "Preparando…" : "Simular pedido"}{" "}
                          <ArrowRight size={17} />
                        </button>
                        <p className="simulation-copy">
                          No se envía, cobra ni registra ningún pedido real.
                        </p>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </motion.section>
        </div>

        <nav className="bottom-nav" aria-label="Navegación principal">
          {(
            [
              ["home", "Inicio", House],
              ["promos", "Promos", BadgePercent],
              ["catalog", "Catálogo", Grid2X2],
              ["cart", "Carrito", ShoppingBag],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              aria-label={label}
              className={screen === id ? "active" : ""}
              onClick={() => nav(id)}
              aria-current={screen === id ? "page" : undefined}
            >
              {screen === id && (
                <motion.span
                  layoutId="active-nav"
                  className="nav-active"
                  transition={motionTokens.spring.navigation}
                />
              )}
              <span className="nav-icon">
                <Icon size={21} />
                {id === "cart" && count > 0 && <i>{count}</i>}
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <AnimatePresence>
          {selected && (
            <ProductSheet
              product={selected}
              quantity={detailQty}
              setQuantity={setDetailQty}
              close={() => setSelected(null)}
              add={() => {
                if (selected.alcohol) {
                  setAgeCheck(selected);
                } else {
                  add(selected, detailQty);
                  setSelected(null);
                  notify("Sumado a tu pedido");
                }
              }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {ageCheck && (
            <motion.div
              className="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAgeCheck(null)}
            >
              <motion.div
                className="age-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="age-title"
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 18, opacity: 0 }}
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  className="sheet-close"
                  aria-label="Cerrar"
                  onClick={() => setAgeCheck(null)}
                >
                  <X size={18} />
                </button>
                <span className="age-mark">18+</span>
                <div className="eyebrow">CONSUMO RESPONSABLE</div>
                <h2 id="age-title">
                  ¿Tenés 18 años
                  <br />o más?
                </h2>
                <p>
                  La venta de bebidas alcohólicas está prohibida a menores de 18
                  años. Disfrutá con responsabilidad.
                </p>
                <button
                  className="yellow-button full-button"
                  onClick={acceptAge}
                >
                  Sí, soy mayor de 18
                </button>
                <button
                  className="age-cancel"
                  onClick={() => setAgeCheck(null)}
                >
                  No, volver
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              className="toast-message"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <Check size={16} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

function SearchBar({
  value,
  onChange,
  autoFocus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <label className="search-bar">
      <Search size={17} />
      <input
        aria-label="Buscar bebidas"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="¿Qué estás buscando?"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          aria-label="Borrar búsqueda"
          onClick={() => onChange("")}
        >
          <X size={16} />
        </button>
      )}
    </label>
  );
}

function Campaign({
  promoIndex,
  setPromoIndex,
  reduceMotion,
  onExplore,
}: {
  promoIndex: number;
  setPromoIndex: (index: number) => void;
  reduceMotion: boolean;
  onExplore: () => void;
}) {
  const startX = useRef(0);
  const promo = promotions[promoIndex];
  const progressRef = useRef<HTMLSpanElement>(null);
  const elapsedRef = useRef(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const duration = 5000;

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    elapsedRef.current = 0;
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
  }, [promoIndex, cycle]);

  // One clock drives both the indicator and the slide change, without rerendering each frame.
  useEffect(() => {
    if (paused || !pageVisible || promotions.length < 2) return;
    let frame: number;
    let previous = performance.now();
    const advance = (now: number) => {
      elapsedRef.current = Math.min(
        duration,
        elapsedRef.current + now - previous,
      );
      previous = now;
      const progress = elapsedRef.current / duration;
      if (progressRef.current)
        progressRef.current.style.transform = `scaleX(${progress})`;
      if (progress >= 1) {
        setPromoIndex((promoIndex + 1) % promotions.length);
        return;
      }
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [promoIndex, cycle, paused, pageVisible, setPromoIndex]);

  const selectPromo = (index: number) => {
    setPromoIndex(index);
    setCycle((current) => current + 1);
  };
  return (
    <>
      <section
        className={`campaign campaign-${promo.accent}`}
        onTouchStart={(e) => {
          startX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const diff = startX.current - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 45)
            selectPromo(
              (promoIndex + (diff > 0 ? 1 : promotions.length - 1)) %
                promotions.length,
            );
        }}
        aria-roledescription="carrusel"
        aria-label="Campañas destacadas"
        aria-live="off"
      >
        <motion.div
          className="campaign-content"
          key={promoIndex}
          initial={reduceMotion ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: motionTokens.duration.content }}
        >
          <span className="campaign-kicker">HANNOVER / 0{promoIndex + 1}</span>
          <h1>
            {promoIndex === 0 ? (
              <>
                <span>SUPER</span>
                <span>PROMOS.</span>
              </>
            ) : (
              <>
                <span>PLAN</span>
                <span>REFRESCO.</span>
              </>
            )}
          </h1>
          <p>
            {promoIndex === 0
              ? "Tu próximo brindis empieza acá."
              : "Algo fresco. Un buen plan."}
          </p>
          <div className="campaign-action">
            <button onClick={onExplore}>
              Ver promociones <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
        <motion.div
          className="campaign-art"
          aria-hidden="true"
          key={`art-${promoIndex}`}
          initial={reduceMotion ? false : { rotate: -5, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{
            duration: motionTokens.duration.art,
            ease: motionTokens.ease,
          }}
        >
          <Sparkles className="campaign-orbit" />
          <div className="neon-can can-magenta">
            <span>h.</span>
            <small>HANNOVER</small>
          </div>
          <div className="neon-can can-cyan">
            <span>h.</span>
            <small>BEBIDAS</small>
          </div>
        </motion.div>
      </section>
      <div className="campaign-pagination" aria-label="Elegir campaña">
        {promotions.map((item, index) => (
          <button
            key={item.id}
            aria-label={`Campaña ${index + 1}: ${index === 0 ? "Super promos" : "Plan refresco"}`}
            aria-pressed={index === promoIndex}
            onClick={() => selectPromo(index)}
          >
            <span className="campaign-track" aria-hidden="true">
              {index === promoIndex && (
                <span className="campaign-progress" ref={progressRef} />
              )}
            </span>
          </button>
        ))}
        <button
          className="campaign-playback"
          aria-label={
            paused
              ? "Reanudar promociones automáticas"
              : "Pausar promociones automáticas"
          }
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      </div>
    </>
  );
}

function ProductCard({
  product,
  onOpen,
  onAdd,
}: {
  product: Product;
  index: number;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
}) {
  return (
    <article
      className={`product-card ${!product.available ? "unavailable" : ""}`}
    >
      <button
        className="product-photo"
        onClick={() => onOpen(product)}
        aria-label={`Ver ${product.name}`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 760px) 45vw, 260px"
        />
        {!product.available && <span className="sold-out">Sin stock</span>}
      </button>
      <div className="product-copy">
        <span className="product-brand">{product.brand}</span>
        <button className="product-name" onClick={() => onOpen(product)}>
          {product.name}
        </button>
        <span className="product-format">{product.format}</span>
        <div className="product-buy">
          <b>{money(product.price)}</b>
          <motion.button
            whileTap={{ scale: 0.85 }}
            aria-label={`Sumar ${product.name}`}
            disabled={!product.available}
            onClick={() => onAdd(product)}
          >
            <Plus size={17} />
          </motion.button>
        </div>
      </div>
    </article>
  );
}

function ScreenHeading({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description: string;
}) {
  return (
    <div className="screen-heading">
      <span className="eyebrow">{kicker}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function ProductSheet({
  product,
  quantity,
  setQuantity,
  close,
  add,
}: {
  product: Product;
  quantity: number;
  setQuantity: (n: number) => void;
  close: () => void;
  add: () => void;
}) {
  const dragControls = useDragControls();
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <motion.section
        className="product-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        transition={motionTokens.spring.sheet}
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 90 || info.velocity.y > 650) close();
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div
          className="sheet-drag-area"
          aria-hidden="true"
          onPointerDown={(event) => dragControls.start(event)}
        >
          <div className="sheet-handle" />
        </div>
        <button
          className="sheet-close"
          aria-label="Cerrar detalle"
          onClick={close}
        >
          <X size={18} />
        </button>
        <div className="sheet-photo">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 520px) 100vw, 520px"
          />
        </div>
        <div className="sheet-copy">
          <span className="eyebrow">
            {product.brand} · {product.category}
          </span>
          <h2 id="detail-title">{product.name}</h2>
          <span className="sheet-format">{product.format}</span>
          <p>{product.description}</p>
          <div className="availability">
            {product.available ? (
              <>
                <span className="available-dot" /> Disponible en catálogo demo
              </>
            ) : (
              <>
                <span className="unavailable-dot" /> Sin disponibilidad
              </>
            )}
          </div>
          {product.alcohol && (
            <div className="alcohol-notice">
              18+ · Prohibida su venta a menores de edad.
            </div>
          )}
          <div className="sheet-buy">
            <div className="sheet-price">
              {money(product.price)}
              <small>precio demo</small>
            </div>
            <div className="quantity-control large">
              <button
                aria-label="Disminuir cantidad"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={15} />
              </button>
              <span>{quantity}</span>
              <button
                aria-label="Aumentar cantidad"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          <button
            className="checkout-button"
            disabled={!product.available}
            onClick={add}
          >
            {product.available ? "Sumar al pedido" : "No disponible"}
            <Plus size={17} />
          </button>
        </div>
      </motion.section>
    </motion.div>
  );
}

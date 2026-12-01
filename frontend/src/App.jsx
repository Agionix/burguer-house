import { useEffect, useMemo, useState } from "react";

import {
  ArrowRight,
  Beef,
  ChefHat,
  Clock3,
  Instagram,
  LogIn,
  LogOut,
  Plus,
  ShieldCheck,
  ShoppingBag,
  X
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "/api";

const money = (value) =>
  Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const BASE64_IMAGE_REGEX =
  /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

function isValidImageInput(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return true;
  if (BASE64_IMAGE_REGEX.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getSafeImageSrc(value, fallbackIndex) {
  const trimmed = (value || "").trim();
  if (trimmed && isValidImageInput(trimmed)) {
    return trimmed;
  }
  return `https://images.unsplash.com/photo-${
    fallbackIndex % 2 === 0
      ? "1568901346375-23c9450c58cd"
      : "1550547660-d9450f859349"
  }?auto=format&fit=crop&w=700&q=80`;
}

function App() {

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState("Todos");

  const [loginOpen, setLoginOpen] = useState(false);

  const [adminOpen, setAdminOpen] = useState(false);

  const [token, setToken] = useState(
    () => localStorage.getItem("burger_token") || ""
  );

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [loginError, setLoginError] = useState("");

  const [apiError, setApiError] = useState("");

  const [formMessage, setFormMessage] = useState("");

  const [saving, setSaving] = useState(false);

  const [loggingIn, setLoggingIn] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Hambúrgueres Clássicos",
    image: ""
  });

  // Carregar produtos do banco

  async function loadProducts() {

    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/products`
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Erro ao carregar produtos.");
      }

      setProducts(Array.isArray(data) ? data : []);

      setApiError("");

    } catch (error) {

      setProducts([]);

      setApiError(
        error.message ||
        "Não foi possível conectar ao servidor. Verifique o backend."
      );

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Validar sessão persistida no backend

  useEffect(() => {
    if (!token) return;

    let active = true;

    fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (active && response.status === 401) {
          logout();
        }
      })
      .catch(() => {
        // Mantém estado local se servidor estiver momentaneamente inacessível
      });

    return () => {
      active = false;
    };
  }, [token]);

  // Categorias disponíveis

  const categories = useMemo(
    () => [
      "Todos",
      ...new Set(products.map(product => product.category))
    ],
    [products]
  );

  const visibleProducts = products.filter(
    product =>
      category === "Todos" ||
      product.category === category
  );

  // Login administrativo

  async function handleLogin(event) {

    event.preventDefault();

    setLoginError("");
    setLoggingIn(true);

    try {

      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Erro ao realizar login.");
      }

      localStorage.setItem(
        "burger_token",
        data.token
      );

      setToken(data.token);

      setLoginOpen(false);

      setAdminOpen(true);

      setPassword("");
      setFormMessage("");

    } catch (error) {

      setLoginError(
        error.message || "Erro ao realizar login."
      );

    } finally {

      setLoggingIn(false);

    }

  }

  // Cadastrar produto

  async function handleCreateProduct(event) {

    event.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedDescription = form.description.trim();
    const trimmedImage = form.image.trim();
    const numericPrice = Number(form.price);

    if (!trimmedName || !trimmedDescription || form.price === "") {
      setFormMessage("Preencha todos os campos obrigatórios.");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setFormMessage("Informe um preço válido.");
      return;
    }

    if (!isValidImageInput(trimmedImage)) {
      setFormMessage("Informe uma URL http(s) ou imagem Base64 válida.");
      return;
    }

    setSaving(true);

    setFormMessage("");

    try {

      const response = await fetch(
        `${API_URL}/products`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            ...form,
            name: trimmedName,
            description: trimmedDescription,
            image: trimmedImage
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {

        if (response.status === 401) {
          logout();
        }

        throw new Error(data.message || "Erro ao cadastrar produto.");

      }

      setForm({
        name: "",
        description: "",
        price: "",
        category: "Hambúrgueres Clássicos",
        image: ""
      });

      setFormMessage(
        "Produto cadastrado com sucesso!"
      );

      await loadProducts();

    } catch (error) {

      setFormMessage(
        error.message || "Erro ao cadastrar produto."
      );

    } finally {

      setSaving(false);

    }

  }

  // Sair da conta

  function logout() {

    localStorage.removeItem("burger_token");

    setToken("");

    setAdminOpen(false);

  }

  return (

    <div className="app-shell">

      {/* CABEÇALHO */}

      <header className="topbar">

        <a className="brand" href="#inicio">

          <span className="brand-mark">
            <Beef size={25} />
          </span>

          <span>
            BURGER<span className="accent">HOUSE</span>
            <small>ARTESANAL BURGERS</small>
          </span>

        </a>

        <nav className="nav-links">

          <a href="#cardapio">Cardápio</a>

          <a href="#sobre">Nossa casa</a>

        </nav>

        <button
          className="admin-button"
          onClick={() =>
            token
              ? setAdminOpen(true)
              : setLoginOpen(true)
          }
        >

          <LogIn size={16} />

          {token ? "Painel admin" : "Área administrativa"}

        </button>

      </header>

      <main>

        {/* INÍCIO */}

        <section className="hero" id="inicio">

          <div className="hero-content">

            <div className="eyebrow">
              <span />
              FEITO NA BRASA, FEITO COM PAIXÃO
            </div>

            <h1>
              O SEU NOVO
              <br />
              <span>HAMBÚRGUER</span>
              <br />
              FAVORITO.
            </h1>

            <p>
              Ingredientes selecionados, carne suculenta
              e aquele sabor que transforma qualquer dia
              em ocasião especial.
            </p>

            <a
              className="primary-button"
              href="#cardapio"
            >
              VER CARDÁPIO
              <ArrowRight size={18} />
            </a>

            <div className="hero-notes">

              <span>
                <ChefHat size={17} />
                Artesanal de verdade
              </span>

              <span>
                <Clock3 size={17} />
                Preparado na hora
              </span>

            </div>

          </div>

          <div className="hero-art">

            <div className="hero-circle"></div>

            <div className="hero-stamp">
              100%
              <b>ARTESANAL</b>
            </div>

            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1100&q=85"
              alt="Hambúrguer artesanal"
            />

            <div className="hero-caption">
              SABOR QUE
              <br />
              <b>MARCA.</b>
            </div>

          </div>

          <div className="hero-bottom">
            BURGERS • BATATAS • BEBIDAS
            <span>—</span>
            DESDE 2026
          </div>

        </section>

        {/* CARDÁPIO */}

        <section className="menu-section" id="cardapio">

          <div className="section-heading">

            <div>

              <div className="eyebrow dark">
                <span />
                ESCOLHA O SEU
              </div>

              <h2>
                Nosso <em>cardápio.</em>
              </h2>

            </div>

            <p>
              Receitas especiais, ingredientes frescos
              <br />
              e muito sabor em cada mordida.
            </p>

          </div>

          {/* FILTROS */}

          <div className="filters">

            {categories.map(item => (

              <button
                key={item}
                className={
                  category === item
                    ? "filter active"
                    : "filter"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>

            ))}

          </div>

          {apiError && (
            <div className="notice">
              {apiError}
            </div>
          )}

          {/* PRODUTOS */}

          {loading ? (

            <div className="empty-state">
              Carregando nosso cardápio...
            </div>

          ) : visibleProducts.length === 0 ? (

            <div className="empty-state">

              <ShoppingBag size={30} />

              <b>
                Nosso cardápio está sendo preparado.
              </b>

              <span>
                Em breve teremos novidades por aqui!
              </span>

            </div>

          ) : (

            <div className="product-grid">

              {visibleProducts.map((product, index) => (

                <article
                  className="product-card"
                  key={product._id}
                >

                  <div className="product-image">

                    <img
                      src={getSafeImageSrc(product.image, index)}
                      alt={product.name}
                    />

                    <span>
                      {product.category}
                    </span>

                  </div>

                  <div className="product-info">

                    <div className="product-title">

                      <h3>
                        {product.name}
                      </h3>

                      <strong>
                        {money(product.price)}
                      </strong>

                    </div>

                    <p>
                      {product.description}
                    </p>

                    <div className="product-footer">

                      <span>BURGER HOUSE</span>

                      <span>●●●●●</span>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

          <div className="menu-footnote">
            * Imagens ilustrativas. Consulte a disponibilidade dos produtos.
          </div>

        </section>

        {/* SOBRE */}

        <section className="about-section" id="sobre">

          <div className="about-icon">
            <Beef size={38} />
          </div>

          <div>

            <div className="eyebrow">
              <span />
              NOSSA ESSÊNCIA
            </div>

            <h2>
              Mais que um burger.
              <br />
              <em>Uma experiência.</em>
            </h2>

          </div>

          <p>
            Acreditamos que um bom hambúrguer começa
            com bons ingredientes. Cada pedido é preparado
            com cuidado para entregar sabor, qualidade
            e aquele gostinho de quero mais.
          </p>

        </section>

      </main>

      {/* RODAPÉ */}

      <footer className="footer">

        <a className="brand footer-brand" href="#inicio">

          <span className="brand-mark">
            <Beef size={23} />
          </span>

          <span>
            BURGER<span className="accent">HOUSE</span>
            <small>ARTESANAL BURGERS</small>
          </span>

        </a>

        <span>
          © 2026 Burger House. Projeto acadêmico.
        </span>

        <a
          className="social-link"
          href="https://www.instagram.com/"
          target="_blank"
          rel="noreferrer"
        >
          <Instagram size={17} />
          Instagram
        </a>

      </footer>

      {/* MODAL DE LOGIN */}

      {loginOpen && (

        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setLoginOpen(false);
            }
          }}
        >

          <section className="modal">

            <button
              className="close-button"
              onClick={() => setLoginOpen(false)}
            >
              <X />
            </button>

            <div className="modal-icon">
              <ShieldCheck />
            </div>

            <div className="eyebrow dark">
              <span />
              ACESSO RESTRITO
            </div>

            <h2>
              Área <em>administrativa.</em>
            </h2>

            <p>
              Entre com suas credenciais para
              gerenciar o cardápio.
            </p>

            <form onSubmit={handleLogin}>

              <label>
                E-mail

                <input
                  type="email"
                  value={email}
                  onChange={event =>
                    setEmail(event.target.value)
                  }
                  placeholder="admin@burgerhouse.com"
                  required
                />

              </label>

              <label>
                Senha

                <input
                  type="password"
                  value={password}
                  onChange={event =>
                    setPassword(event.target.value)
                  }
                  placeholder="Sua senha"
                  required
                />

              </label>

              {loginError && (
                <div className="form-error">
                  {loginError}
                </div>
              )}

              <button
                className="primary-button full"
                type="submit"
                disabled={loggingIn}
              >
                {loggingIn ? "ENTRANDO..." : "ENTRAR"}
                <ArrowRight size={17} />
              </button>

            </form>

          </section>

        </div>

      )}

      {/* PAINEL ADMINISTRATIVO */}

      {adminOpen && token && (

        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setAdminOpen(false);
            }
          }}
        >

          <section className="modal admin-modal">

            <button
              className="close-button"
              onClick={() => setAdminOpen(false)}
            >
              <X />
            </button>

            <div className="eyebrow dark">
              <span />
              PAINEL DO ADMINISTRADOR
            </div>

            <h2>
              Novo <em>produto.</em>
            </h2>

            <p>
              Preencha os dados para adicionar
              um item ao cardápio.
            </p>

            <form onSubmit={handleCreateProduct}>

              <label>
                Nome do produto

                <input
                  value={form.name}
                  onChange={event =>
                    setForm({
                      ...form,
                      name: event.target.value
                    })
                  }
                  placeholder="Ex.: Classic House"
                  required
                  maxLength="80"
                />

              </label>

              <label>
                Descrição

                <textarea
                  value={form.description}
                  onChange={event =>
                    setForm({
                      ...form,
                      description: event.target.value
                    })
                  }
                  placeholder="Descreva os ingredientes..."
                  required
                  maxLength="300"
                  rows="3"
                />

              </label>

              <div className="form-row">

                <label>
                  Preço (R$)

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={event =>
                      setForm({
                        ...form,
                        price: event.target.value
                      })
                    }
                    placeholder="29.90"
                    required
                  />

                </label>

                <label>
                  Categoria

                  <select
                    value={form.category}
                    onChange={event =>
                      setForm({
                        ...form,
                        category: event.target.value
                      })
                    }
                  >
                    <option>Entradas e Porções</option>
                    <option>Hambúrgueres Clássicos</option>
                    <option>Hambúrgueres Especiais</option>
                    <option>Frango e Alternativos</option>
                    <option>Vegetarianos e Veganos</option>
                    <option>Menu Kids</option>
                    <option>Combos</option>
                    <option>Molhos Extras</option>
                    <option>Adicionais (Extras)</option>
                    <option>Bebidas</option>
                    <option>Sobremesas</option>
                  </select>

                </label>

              </div>

              <label>
                URL da imagem (opcional)

                <input
                  type="text"
                  value={form.image}
                  onChange={event =>
                    setForm({
                      ...form,
                      image: event.target.value
                    })
                  }
                  placeholder="https://..."
                />

              </label>

              {formMessage && (

                <div
                  className={
                    formMessage.includes("sucesso")
                      ? "form-success"
                      : "form-error"
                  }
                >
                  {formMessage}
                </div>

              )}

              <button
                className="primary-button full"
                type="submit"
                disabled={saving}
              >

                {saving
                  ? "SALVANDO..."
                  : "CADASTRAR PRODUTO"}

                <Plus size={17} />

              </button>

            </form>

            <button
              className="logout-button"
              onClick={logout}
            >
              <LogOut size={16} />
              Sair da conta
            </button>

          </section>

        </div>

      )}

    </div>

  );

}

export default App;
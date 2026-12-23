import { useEffect, useMemo, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import {
  SignIn,
  SignUp,
  UserButton,
  useAuth,
  useUser,
} from "@clerk/clerk-react";
import { createClient } from "@supabase/supabase-js";
import { filterStrains, collection, mergeCatalog } from "./catalog.js";

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    document.title =
      location.pathname === "/strains"
        ? "Browse Strains — Pack Haus"
        : "Retailer Access — Pack Haus";
  }, [location.pathname]);
  return (
    <header className="haus-header">
      <a className="haus-logo" href="/pack-haus/index.html">
        PACK HAUS<span>INDEPENDENT BY NATURE</span>
      </a>
      <button
        className="haus-menu"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="haus-nav"
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav
        id="haus-nav"
        className={open ? "is-open" : ""}
        aria-label="Main navigation"
      >
        <a href="/pack-haus/index.html#brands">The brands</a>
        <a href="/pack-haus/apparel.html">Shop</a>
        <Link to="/strains">Browse strains</Link>
        <Link to="/retailers">Retailers</Link>
        <Link className="nav-account" to="/retailers/sign-in">
          Sign in
        </Link>
      </nav>
    </header>
  );
}
function Footer() {
  return (
    <footer className="haus-footer">
      <a href="/pack-haus/index.html">PACK HAUS</a>
      <p>Distinct identities. A shared home.</p>
      <div>
        <a href="/pack-haus/apparel.html">Shop</a>
        <Link to="/strains">Browse strains</Link>
        <Link to="/retailers/sign-up">Create retailer account</Link>
      </div>
      <small>© {new Date().getFullYear()} Pack Haus</small>
    </footer>
  );
}
function RetailerLanding() {
  return (
    <main>
      <section className="retailer-intro">
        <div className="retailer-photo" />
        <div className="retailer-intro-copy">
          <p className="eyebrow">THE RETAILER PORTAL</p>
          <h1>
            YOUR PLACE
            <br />
            IN THE <em>HAUS.</em>
          </h1>
          <p>
            Explore the brands. Get to know the collection.
            <br />
            Start a conversation with Pack Haus.
          </p>
          <div className="haus-actions">
            <Link className="haus-button" to="/retailers/sign-up">
              Create an account
            </Link>
            <Link className="haus-button outline" to="/retailers/sign-in">
              Retailer sign in
            </Link>
          </div>
        </div>
        <span className="vertical-note">PACK HAUS / RETAIL PARTNERSHIPS</span>
      </section>
      <section className="portal-steps">
        <div>
          <p className="eyebrow">A SHARED POINT OF VIEW</p>
          <h2>
            Good things start
            <br />
            with a connection.
          </h2>
        </div>
        <div>
          <article>
            <h3>Make yourself at home.</h3>
            <p>
              Create an account with your business email, or sign in to your
              existing account.
            </p>
          </article>
          <article>
            <h3>Find your fit.</h3>
            <p>
              Browse the catalog and explore the individual worlds of our
              brands.
            </p>
          </article>
          <article>
            <h3>Introduce your business.</h3>
            <p>
              Send a retailer inquiry from your account. Our team can then
              follow up about your business.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
function AuthPage({ mode, configured }) {
  return (
    <main className="auth-page">
      <div className="auth-editorial">
        <p className="eyebrow">PACK HAUS / RETAILERS</p>
        <h1>
          {mode === "sign-up" ? (
            <>
              A NEW
              <br />
              <em>CONNECTION.</em>
            </>
          ) : (
            <>
              BACK IN
              <br />
              <em>THE HAUS.</em>
            </>
          )}
        </h1>
        <p>
          {mode === "sign-up"
            ? "Your retailer account starts here."
            : "Sign in to continue the conversation."}
        </p>
        <Link to="/retailers">Back to retailers</Link>
      </div>
      <div className="auth-panel">
        {configured ? <AuthContent mode={mode} /> : <Unavailable />}
      </div>
    </main>
  );
}
function Unavailable() {
  return (
    <div className="notice" role="status">
      <h2>Sign-in is unavailable.</h2>
      <p>We couldn’t load account access. Please try again later.</p>
      <Link to="/strains">Continue browsing</Link>
    </div>
  );
}
function AuthContent({ mode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 12000);
    return () => clearTimeout(timer);
  }, []);
  if (!isLoaded)
    return (
      <div role="status">
        {slow ? (
          <>
            Account access is taking longer than expected.{" "}
            <button
              className="text-button"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </>
        ) : (
          "Loading secure account access…"
        )}
      </div>
    );
  if (isSignedIn) return <Navigate to="/retailers/account" replace />;
  const appearance = {
    variables: {
      colorPrimary: "#554637",
      borderRadius: "2px",
      fontFamily: "Arial, sans-serif",
    },
    elements: {
      logoBox: { display: "none" },
      headerTitle: {
        fontSize: "28px",
        lineHeight: "1.15",
        letterSpacing: "-0.04em",
        margin: "0",
        fontWeight: "700",
      },
      cardBox: { boxShadow: "none", width: "100%", maxWidth: "440px" },
      rootBox: { width: "100%" },
    },
  };
  return mode === "sign-up" ? (
    <SignUp
      routing="path"
      path="/retailers/sign-up"
      signInUrl="/retailers/sign-in"
      forceRedirectUrl="/retailers/account"
      signInForceRedirectUrl="/retailers/account"
      appearance={appearance}
    />
  ) : (
    <SignIn
      routing="path"
      path="/retailers/sign-in"
      signUpUrl="/retailers/sign-up"
      forceRedirectUrl="/retailers/account"
      signUpForceRedirectUrl="/retailers/account"
      appearance={appearance}
    />
  );
}
function AccountGate() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded)
    return (
      <main className="account-page">
        <p role="status">Loading your account…</p>
      </main>
    );
  if (!isSignedIn) return <Navigate to="/retailers/sign-in" replace />;
  return <RetailerAccount />;
}
function RetailerAccount() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const inFlight = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    values.consent = form.elements.consent.checked;
    inFlight.current = true;
    setPending(true);
    setStatus("Sending your inquiry…");
    try {
      const token = await getToken();
      if (!token)
        throw new Error("Your session expired. Please sign in again.");
      const response = await fetch("/api/retailer-inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.error || "Please try again later.");
      setStatus(
        "Your inquiry has been received. Thank you for introducing your business.",
      );
      form.reset();
    } catch (error) {
      setStatus(
        error.name === "TimeoutError"
          ? "Your inquiry was not confirmed. Please try again later."
          : error.message || "Unable to send your inquiry. Please try again.",
      );
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return (
    <main className="account-page">
      <div className="account-heading">
        <div>
          <p className="eyebrow">YOUR RETAILER ACCOUNT</p>
          <h1>
            WELCOME
            <br />
            <em>TO THE HAUS.</em>
          </h1>
        </div>
        <UserButton afterSignOutUrl="/retailers" />
      </div>
      <div className="account-grid">
        <aside>
          <h2>Let’s get acquainted.</h2>
          <p>
            Tell us about your business and the brands you’re interested in.
          </p>
          <p className="muted">
            An account lets you send inquiries. Partnership approval is a
            separate step.
          </p>
          <Link className="haus-button outline" to="/strains">
            Browse strains
          </Link>
        </aside>
        <form onSubmit={submit} className="inquiry-form" aria-busy={pending}>
          <h2>Introduce your business</h2>
          <div className="form-grid">
            {[
              [
                "firstname",
                "First name",
                100,
                user?.firstName || "",
                "given-name",
              ],
              [
                "lastname",
                "Last name",
                100,
                user?.lastName || "",
                "family-name",
              ],
              [
                "email",
                "Business email",
                254,
                user?.primaryEmailAddress?.emailAddress || "",
                "email",
              ],
              ["company", "Business name", 200, "", "organization"],
              ["city", "City", 100, "", "address-level2"],
              ["state", "State / region", 100, "", "address-level1"],
            ].map(([name, label, maxLength, value, autoComplete]) => (
              <label key={name}>
                {label}
                <input
                  name={name}
                  type={name === "email" ? "email" : "text"}
                  defaultValue={value}
                  maxLength={maxLength}
                  autoComplete={autoComplete}
                  required
                />
              </label>
            ))}
          </div>
          <label>
            Tell us about your business
            <textarea name="message" rows="5" maxLength="2000" required />
          </label>
          <div className="form-trap" aria-hidden="true">
            <input
              name="website_confirm"
              tabIndex="-1"
              autoComplete="off"
              aria-label="Leave this blank"
            />
          </div>
          <label className="consent">
            <input type="checkbox" name="consent" required />I agree that Pack
            Haus may store and process these details to respond to my retailer
            inquiry.
          </label>
          <button className="haus-button" type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send inquiry"}
          </button>
          <p role="status" aria-live="polite">
            {status}
          </p>
        </form>
      </div>
    </main>
  );
}
function Flower({ strain }) {
  const [failed, setFailed] = useState(false);
  if (strain.image && !failed)
    return (
      <img
        src={strain.image}
        alt={strain.name}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  if (strain.cell == null) return <span className="image-placeholder">PH</span>;
  const cell = strain.cell;
  return (
    <div
      className="flower-art"
      role="img"
      aria-label={strain.name + " — generated illustration"}
      style={{
        backgroundPosition:
          (cell % 5) * 25 + "% " + Math.floor(cell / 5) * 25 + "%",
      }}
    />
  );
}

function Strains() {
  const [params, setParams] = useSearchParams();
  const [strains, setStrains] = useState(collection);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const filters = {
    query: params.get("q") || "",
    brand: params.get("brand") || "all",
    type: params.get("type") || "all",
  };
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      try {
        const url = import.meta.env.VITE_SUPABASE_URL;
        const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
        if (!url || !key) return;
        const client = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data, error } = await client
          .from("products")
          .select("*")
          .order("created_at", { ascending: false })
          .abortSignal(controller.signal);
        if (error) throw error;
        if (active) setStrains(mergeCatalog(data || []));
      } catch {
        /* The local collection remains available offline. */
      }
    }
    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);
  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }, [selected]);
  const brands = useMemo(
    () =>
      [
        ...new Set([
          "LAF",
          "Members Only",
          ...strains.map((strain) => strain.brand),
        ]),
      ].sort(),
    [strains],
  );
  const results = filterStrains(strains, filters);
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  return (
    <main className="catalog-page">
      <section className="catalog-heading">
        <p className="eyebrow">THE PACK HAUS CATALOG</p>
        <h1>
          HOME OF FIRE
          <br />
          <em>AND THE FLAVORS.</em>
        </h1>
        <div>
          <h2>Browse strains</h2>
          <p>Elite drops from coast to coast.</p>
        </div>
      </section>
      <section className="catalog-content" aria-label="Strain catalog">
        <div className="catalog-filters">
          <label className="search-label">
            Search strains
            <input
              type="search"
              value={filters.query}
              placeholder="Search by name or brand"
              onChange={(event) => filter("q", event.target.value)}
            />
          </label>
          <label>
            Brand
            <select
              value={filters.brand}
              onChange={(event) => filter("brand", event.target.value)}
            >
              <option value="all">All brands</option>
              {brands.map((brand) => (
                <option key={brand}>{brand}</option>
              ))}
            </select>
          </label>
          <label>
            Type
            <select
              value={filters.type}
              onChange={(event) => filter("type", event.target.value)}
            >
              <option value="all">All types</option>
              {["Hybrid", "Indica", "Sativa", "Other"].map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <button className="text-button" onClick={() => setParams({})}>
            Reset filters
          </button>
        </div>
        <p className="catalog-count" role="status">
          {results.length} {results.length === 1 ? "strain" : "strains"} ·
          Generated flower illustrations are for reference.
        </p>
        {!results.length ? (
          <div className="catalog-empty">
            <h2>
              {strains.length
                ? "No strains match these filters."
                : "The next chapter is on its way."}
            </h2>
            <p>
              {strains.length
                ? "Try another name, brand, or type."
                : "Published strains will appear here when the catalog is available."}
            </p>
            <button
              className="haus-button outline"
              onClick={() => setParams({})}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="strain-grid">
            {results.map((strain) => (
              <button
                className="strain-tile"
                key={strain.id}
                onClick={() => setSelected(strain)}
              >
                <div className="strain-image">
                  <Flower strain={strain} />
                  {strain.type !== "Other" && (
                    <span className="strain-type">{strain.type}</span>
                  )}
                </div>
                <div className="strain-caption">
                  <span>{strain.brand}</span>
                  <h3>{strain.name}</h3>
                  <span className="strain-view">View strain</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
      {selected && (
        <dialog
          className="strain-dialog"
          ref={dialog}
          onClose={() => setSelected(null)}
        >
          <button
            className="dialog-close"
            onClick={() => dialog.current.close()}
            aria-label="Close strain details"
          >
            Close ×
          </button>
          <div className="dialog-grid">
            <div className="strain-image">
              <Flower strain={selected} />
            </div>
            <div>
              <p className="eyebrow">
                {selected.brand}
                {selected.type !== "Other" && " / " + selected.type}
              </p>
              <h2>{selected.name}</h2>
              <p>{selected.description || ""}</p>
              {selected.cell != null && !selected.image && (
                <small>AI-generated illustration</small>
              )}
            </div>
          </div>
        </dialog>
      )}
    </main>
  );
}
export default function HausApp({ authConfigured }) {
  return (
    <BrowserRouter>
      <div className="haus-app">
        <Header />
        <Routes>
          <Route path="/strains" element={<Strains />} />
          <Route path="/retailers" element={<RetailerLanding />} />
          <Route
            path="/retailers/sign-in/*"
            element={<AuthPage mode="sign-in" configured={authConfigured} />}
          />
          <Route
            path="/retailers/sign-up/*"
            element={<AuthPage mode="sign-up" configured={authConfigured} />}
          />
          <Route
            path="/retailers/account"
            element={
              authConfigured ? (
                <AccountGate />
              ) : (
                <AuthPage mode="sign-in" configured={false} />
              )
            }
          />
          <Route path="*" element={<Navigate to="/retailers" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

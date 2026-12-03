import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button, Drawer, Dropdown } from "antd";
import { DownOutlined, MenuOutlined } from "@ant-design/icons";
import logo from "../../assets/logo.png";
import { CATEGORIES } from "../../data/accommodations";
import { useLang } from "../../i18n/LanguageContext";

export default function Header() {
  const { t, tr } = useLang();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const accActive = pathname.startsWith("/accommodations");
  const accItems = [
    {
      key: "all",
      label: <Link to="/accommodations">{t("filters.allTitle")}</Link>,
    },
    { type: "divider" },
    ...CATEGORIES.map((c) => ({
      key: c.key,
      label: <Link to={`/accommodations/${c.key}`}>{tr(c.title)}</Link>,
    })),
  ];

  // Le lien « News » a été retiré du menu à la demande du client.
  const links = [
    { to: "/", label: t("nav.home"), end: true },
    { to: "/about", label: t("nav.about") },
    { dropdown: true },
    { to: "/services", label: t("nav.services") },
    { to: "/gallery", label: t("nav.gallery") },
    { to: "/contact", label: t("nav.contact") },
  ];

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container site-header__inner">
        <Link
          to="/"
          className="site-header__logo"
          aria-label="St. Michael's GUEST HOME"
        >
          <img src={logo} alt="St. Michael's GUEST HOME" />
        </Link>

        <nav className="site-nav" aria-label="Main">
          {links.map((l) =>
            l.dropdown ? (
              <Dropdown
                key="acc"
                menu={{ items: accItems, selectedKeys: [] }}
                placement="bottom"
              >
                <button
                  type="button"
                  className={`site-nav__link ${accActive ? "active" : ""}`}
                  onClick={() => navigate("/accommodations")}
                >
                  {t("nav.accommodation")}{" "}
                  <DownOutlined style={{ fontSize: 10 }} />
                </button>
              </Dropdown>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className="site-nav__link"
              >
                {l.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="site-header__actions">
          <Link to="/reservations" className="site-header__resa">
            {t("nav.reservations")}
          </Link>
          <Button className="btn-gold" onClick={() => navigate("/book")}>
            {t("nav.book")}
          </Button>
          <Button
            className="site-header__burger"
            type="text"
            icon={<MenuOutlined />}
            aria-label="Menu"
            onClick={() => setOpen(true)}
          />
        </div>
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        placement="right"
        size={300}
        title={<img src={logo} alt="" style={{ height: 40 }} />}
        className="mobile-drawer"
      >
        <nav className="mobile-nav">
          <NavLink to="/" end>
            {t("nav.home")}
          </NavLink>
          <NavLink to="/about">{t("nav.about")}</NavLink>
          <span className="mobile-nav__group">{t("nav.accommodation")}</span>
          <NavLink to="/accommodations" end className="mobile-nav__sub">
            {t("filters.allTitle")}
          </NavLink>
          {CATEGORIES.map((c) => (
            <NavLink
              key={c.key}
              to={`/accommodations/${c.key}`}
              className="mobile-nav__sub"
            >
              {tr(c.title)}
            </NavLink>
          ))}
          <NavLink to="/services">{t("nav.services")}</NavLink>
          <NavLink to="/gallery">{t("nav.gallery")}</NavLink>
          <NavLink to="/contact">{t("nav.contact")}</NavLink>
          <NavLink to="/faq">{t("nav.faq")}</NavLink>
          <NavLink to="/reservations">{t("nav.reservations")}</NavLink>
        </nav>
        <Button
          block
          className="btn-gold"
          size="large"
          onClick={() => navigate("/book")}
          style={{ marginTop: 24 }}
        >
          {t("nav.book")}
        </Button>
      </Drawer>
    </header>
  );
}

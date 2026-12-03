import { Link } from "react-router-dom";
import { ArrowRightOutlined } from "@ant-design/icons";
import logo from "../../assets/logo.png";
import { CATEGORIES } from "../../data/accommodations";
import { SITE } from "../../data/site";
import { useLang } from "../../i18n/LanguageContext";

export default function Footer() {
  const { t, tr } = useLang();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <img src={logo} alt="St. Michael's GUEST HOME" />
          <p>{t("footer.about")}</p>
        </div>

        <div>
          <h4>{t("footer.explore")}</h4>
          <ul>
            <li>
              <Link to="/about">{t("nav.about")}</Link>
            </li>
            <li>
              <Link to="/services">{t("nav.services")}</Link>
            </li>
            <li>
              <Link to="/gallery">{t("nav.gallery")}</Link>
            </li>
            <li>
              <Link to="/faq">{t("nav.faq")}</Link>
            </li>
            <li>
              <Link to="/contact">{t("nav.contact")}</Link>
            </li>
            <li>
              <Link to="/book">{t("footer.bookStay")}</Link>
            </li>
            <li>
              <Link to="/reservations">{t("nav.reservations")}</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>{t("footer.accommodation")}</h4>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.key}>
                <Link to={`/accommodations/${c.key}`}>{tr(c.title)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>{t("footer.contact")}</h4>
          <ul>
            <li>
              <a href={`tel:${SITE.phones[0].replace(/\s/g, "")}`}>
                {SITE.phones[0]}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
            <li>{SITE.address}</li>
            <li>
              <a href={SITE.mapsUrl} target="_blank" rel="noreferrer">
                {t("footer.directions")}{" "}
                <ArrowRightOutlined style={{ fontSize: 11 }} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>
          © {year} {SITE.name}. {t("footer.rights")}
        </span>
        <span className="site-footer__legal">
          <Link to="/legal/legal-notice">{t("footer.legalNotice")}</Link>
          <Link to="/legal/terms">{t("footer.terms")}</Link>
          <Link to="/legal/cancellation">{t("footer.cancellation")}</Link>
          <Link to="/legal/privacy">{t("footer.privacy")}</Link>
        </span>
      </div>
    </footer>
  );
}

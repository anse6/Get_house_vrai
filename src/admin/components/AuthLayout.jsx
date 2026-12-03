import { Link } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import logo from "../../assets/logo.png";
import { IMG } from "../../data/images";
import { useLang } from "../../i18n/LanguageContext";
import { FlagEN, FlagFR } from "../../components/layout/TopBar";

// Textes des pages d'authentification (FR / EN, suit le sélecteur de langue du site)
export const AUTH_TEXT = {
  fr: {
    back: "Retour au site",
    tagline1: "Venez en invité.",
    tagline2: "Sentez-vous chez vous.",
    taglineSub:
      "Un confort attentionné. Un accueil chaleureux. Un séjour qui vous ressemble.",
    perks: ["Simbock, Yaoundé", "Parking sécurisé", "Eau potable"],
    privacy: "Confidentialité",
    terms: "Conditions",
    email: "Adresse e-mail",
    emailPh: "vous@exemple.com",
    emailReq: "Saisissez votre e-mail",
    emailBad: "Adresse e-mail invalide",
    // Connexion
    loginTitle: "Bon retour.",
    loginSub:
      "Connectez-vous pour gérer les réservations, les arrivées et votre établissement en toute simplicité.",
    password: "Mot de passe",
    passwordPh: "Saisissez votre mot de passe",
    passwordReq: "Saisissez votre mot de passe",
    remember: "Rester connecté",
    forgot: "Mot de passe oublié ?",
    signIn: "Se connecter",
    newHere: "Nouveau chez St. Michael’s GUEST HOME ?",
    createAccount: "Créer un compte",
    // Mot de passe oublié
    forgotTitle: "Mot de passe oublié ?",
    forgotSub:
      "Indiquez votre e-mail : votre demande sera transmise à l’administrateur, qui vous communiquera un mot de passe temporaire.",
    forgotSend: "Envoyer la demande",
    forgotDoneTitle: "Demande envoyée",
    forgotDone:
      "Si un compte correspond à cette adresse, l’administrateur réinitialisera votre mot de passe et vous le communiquera. À la prochaine connexion, il vous sera demandé de le changer.",
    backToLogin: "Retour à la connexion",
    remembered: "Vous vous en souvenez ?",
    // Créer un compte
    registerTitle: "Créer un compte.",
    registerSub:
      "Les comptes du personnel sont validés par l’administrateur. Remplissez ce formulaire : vous recevrez vos identifiants dès que votre accès sera créé.",
    firstName: "Prénom",
    lastName: "Nom",
    required: "Champ obligatoire",
    phone: "Téléphone",
    phonePh: "+237 6XX XX XX XX",
    role: "Poste souhaité",
    roles: {
      Réceptionniste: "Réceptionniste",
      Gérant: "Gérant",
      Autre: "Autre",
    },
    message: "Message (facultatif)",
    messagePh: "Ex. : nouvelle réceptionniste, équipe de nuit",
    registerSend: "Envoyer la demande",
    registerDoneTitle: "Demande envoyée",
    registerDone:
      "Merci ! L’administrateur a reçu votre demande. Il créera votre compte et vous transmettra vos identifiants.",
    haveAccount: "Vous avez déjà un compte ?",
    signInLink: "Se connecter",
  },
  en: {
    back: "Back to website",
    tagline1: "Come as a guest.",
    tagline2: "Feel at home.",
    taglineSub:
      "Thoughtful comforts. Warm hospitality. A stay that’s unmistakably yours.",
    perks: ["Simbock, Yaoundé", "Secure parking", "Potable water"],
    privacy: "Privacy",
    terms: "Terms",
    email: "Email address",
    emailPh: "you@example.com",
    emailReq: "Enter your email",
    emailBad: "Invalid email address",
    loginTitle: "Welcome back.",
    loginSub:
      "Sign in to manage your reservations, arrivals and property effortlessly.",
    password: "Password",
    passwordPh: "Enter your password",
    passwordReq: "Enter your password",
    remember: "Remember me",
    forgot: "Forgot password?",
    signIn: "Sign in",
    newHere: "New to St. Michael’s GUEST HOME?",
    createAccount: "Create account",
    forgotTitle: "Forgot password?",
    forgotSub:
      "Enter your email: your request will be sent to the administrator, who will give you a temporary password.",
    forgotSend: "Send request",
    forgotDoneTitle: "Request sent",
    forgotDone:
      "If an account matches this address, the administrator will reset your password and send it to you. You will be asked to change it at your next sign-in.",
    backToLogin: "Back to sign in",
    remembered: "Remembered it?",
    registerTitle: "Create account.",
    registerSub:
      "Staff accounts are approved by the administrator. Fill in this form: you will receive your credentials once your access is created.",
    firstName: "First name",
    lastName: "Last name",
    required: "Required",
    phone: "Phone",
    phonePh: "+237 6XX XX XX XX",
    role: "Requested position",
    roles: {
      Réceptionniste: "Receptionist",
      Gérant: "Manager",
      Autre: "Other",
    },
    message: "Message (optional)",
    messagePh: "e.g. new receptionist, night shift",
    registerSend: "Send request",
    registerDoneTitle: "Request sent",
    registerDone:
      "Thank you! The administrator has received your request and will create your account and send you your credentials.",
    haveAccount: "Already have an account?",
    signInLink: "Sign in",
  },
};

export function useAuthText() {
  const { lang } = useLang();
  return AUTH_TEXT[lang] || AUTH_TEXT.en;
}

export default function AuthLayout({ children }) {
  const { lang, setLang } = useLang();
  const t = useAuthText();

  return (
    <div className="bo bo-auth">
      <section
        className="bo-auth__visual"
        style={{ "--auth-img": `url(${IMG.heroSuite})` }}
      >
        <Link to="/" className="bo-auth__brand">
          <img src={logo} alt="" />
          <span>
            <strong>St. Michael’s GUEST HOME</strong>
            <small>Guest House</small>
          </span>
        </Link>

        <div className="bo-auth__tagline">
          <h2>
            {t.tagline1}
            <br />
            {t.tagline2}
          </h2>
          <p>{t.taglineSub}</p>
          <ul>
            {t.perks.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bo-auth__panel">
        <header className="bo-auth__top">
          <Link to="/" className="bo-auth__back">
            <ArrowLeftOutlined /> {t.back}
          </Link>
          <div className="bo-auth__lang">
            <button
              type="button"
              className={lang === "fr" ? "is-active" : ""}
              onClick={() => setLang("fr")}
              aria-pressed={lang === "fr"}
            >
              <FlagFR /> FR
            </button>
            <button
              type="button"
              className={lang === "en" ? "is-active" : ""}
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
            >
              <FlagEN /> EN
            </button>
          </div>
        </header>

        <main className="bo-auth__body">
          <div className="bo-auth__form">{children}</div>
        </main>

        <footer className="bo-auth__footer">
          © {new Date().getFullYear()} St. Michael’s GUEST HOME
          <span>·</span>
          <Link to="/legal/privacy">{t.privacy}</Link>
          <span>·</span>
          <Link to="/legal/terms">{t.terms}</Link>
        </footer>
      </section>
    </div>
  );
}


import {
  Compass,
  ClipboardList,
  Flower2,
  MessageSquareText,
  HeartHandshake,
  Sparkles,
  CalendarDays,
} from "lucide-react";

import { NavLink, Link, Outlet } from "react-router-dom";
import styles from "./AppLayout.module.css";
import LanguageSwitcher from "../../common/LanguageSwitcher/LanguageSwitcher";


const navigation = [
  {
    label: "Mijn kompas",
    shortLabel: "Kompas",
    path: "/",
    icon: Compass,
  },
  {
    label: "Mijn plan",
    shortLabel: "Plan",
    path: "/plan",
    icon: ClipboardList,
  },
  {
    label: "Mijn check-ins",
    shortLabel: "Check-ins",
    path: "/check-ins",
    icon: CalendarDays,
  },
  {
    label: "Mijn toolbox",
    shortLabel: "Toolbox",
    path: "/toolbox",
    icon: Flower2,
  },
  {
    label: "Communicatiekaartjes",
    shortLabel: "Kaartjes",
    path: "/communication",
    icon: MessageSquareText,
  },
];


function AppLayout() {
  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <Link to="/" className={styles.brand}>
          <div className={styles.brandIcon}>
            <Sparkles size={24} />
          </div>

          <div>
            <span className={styles.brandName}>
              houvast<span>.</span>
            </span>

            <span className={styles.brandSubtitle}>
              Mijn signaleringsplan
            </span>
          </div>
        </Link>

        <nav
          className={styles.navigation}
          aria-label="Hoofdnavigatie"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `${styles.navLink} ${
                    isActive ? styles.active : ""
                  }`
                }
              >
                <Icon size={21} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.quote}>
            <Sparkles size={20} />

            <h3>Op mijn eigen tempo.</h3>

            <p>Mijn plan mag met mij meegroeien.</p>
          </div>

          <Link to="/help" className={styles.helpButton}>
            <HeartHandshake size={20} />
            Ik heb hulp nodig
          </Link>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.mobileHeader}>
          <Link to="/" className={styles.brandName}>
            houvast<span>.</span>
          </Link>

          <LanguageSwitcher variant="light" />
        </header>

        <div className={styles.content}>
          <div className={styles.desktopToolbar}>
            <LanguageSwitcher variant="light" />
          </div>

          <Outlet />
        </div>
      </main>

      <nav
        className={styles.mobileNavigation}
        aria-label="Mobiele navigatie"
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `${styles.mobileLink} ${
                  isActive ? styles.mobileActive : ""
                }`
              }
            >
              <Icon size={22} />
              <span>{item.shortLabel}</span>
            </NavLink>
          );
        })}

        <Link
          to="/help"
          className={`${styles.mobileLink} ${styles.mobileHelp}`}
        >
          <HeartHandshake size={22} />
          <span>Hulp</span>
        </Link>
      </nav>
    </div>
  );
}

export default AppLayout;

import {
  Compass,
  ClipboardList,
  Flower2,
  MessageSquareText,
  HeartHandshake,
  Sparkles,
  CalendarDays,
  Settings as SettingsIcon,
} from "lucide-react";

import {
  NavLink,
  Link,
  Outlet,
} from "react-router-dom";

import { useTranslation } from "react-i18next";

import LanguageSwitcher from "../../common/LanguageSwitcher/LanguageSwitcher";
import PWAUpdateNotice from "../../common/PWAUpdateNotice/PWAUpdateNotice";

import styles from "./AppLayout.module.css";

const navigation = [
  {
    key: "dashboard",
    path: "/",
    icon: Compass,
  },
  {
    key: "plan",
    path: "/plan",
    icon: ClipboardList,
  },
  {
    key: "checkIns",
    path: "/check-ins",
    icon: CalendarDays,
  },
  {
    key: "toolbox",
    path: "/toolbox",
    icon: Flower2,
  },
  {
    key: "communication",
    path: "/communication",
    icon: MessageSquareText,
  },
];

function ToolbarActions() {
  const { t } = useTranslation();

  return (
    <div className={styles.toolbarActions}>
      <LanguageSwitcher variant="light" />

      <NavLink
        to="/settings"
        aria-label={t("navigation.settings")}
        title={t("navigation.settings")}
        className={({ isActive }) =>
          `${styles.settingsLink} ${
            isActive ? styles.settingsActive : ""
          }`
        }
      >
        <SettingsIcon
          size={21}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </NavLink>
    </div>
  );
}

export default function AppLayout() {
  const { t } = useTranslation();

  return (
    <div className={styles.app}>
      {/* Desktop sidebar */}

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
              {t("app.subtitle")}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}

        <nav
          className={styles.navigation}
          aria-label={t("navigation.mainLabel")}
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

                <span>
                  {t(`navigation.${item.key}`)}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar footer */}

        <div className={styles.sidebarBottom}>
          <div className={styles.quote}>
            <Sparkles size={20} />

            <h3>{t("sidebar.title")}</h3>

            <p>{t("sidebar.description")}</p>
          </div>

          <Link
            to="/help"
            className={styles.helpButton}
          >
            <HeartHandshake size={20} />

            {t("navigation.help")}
          </Link>
        </div>
      </aside>

      {/* Main content */}

      <main className={styles.main}>
        {/* Mobile header */}

        <header className={styles.mobileHeader}>
          <Link to="/" className={styles.brandName}>
            houvast<span>.</span>
          </Link>

          <ToolbarActions />
        </header>

        <div className={styles.content}>
          {/* Desktop toolbar */}

          <div className={styles.desktopToolbar}>
            <ToolbarActions />
          </div>

          <PWAUpdateNotice />

          <Outlet />
        </div>
      </main>

      {/* Mobile navigation */}

      <nav
        className={styles.mobileNavigation}
        aria-label={t("navigation.mobileLabel")}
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

              <span>
                {t(`navigationShort.${item.key}`)}
              </span>
            </NavLink>
          );
        })}

        <Link
          to="/help"
          className={`${styles.mobileLink} ${styles.mobileHelp}`}
        >
          <HeartHandshake size={22} />

          <span>
            {t("navigationShort.help")}
          </span>
        </Link>
      </nav>
    </div>
  );
}
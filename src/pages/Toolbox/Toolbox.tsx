import { useState } from "react";
import {
  Link,
  useSearchParams,
} from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Sprout,
  Palette,
  Music2,
  Coffee,
  Users,
  Sparkles,
  Heart,
  Plus,
  Pencil,
  Trash2,
  Settings2,
  Check,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import ToolboxCardEditor from "../../components/toolbox/ToolboxCardEditor/ToolboxCardEditor";

import {
  useToolbox,
} from "../../hooks/useToolbox";

import {
  TOOLBOX_CATEGORIES,
} from "../../types/toolbox";

import type {
  ToolboxDraft,
  ToolboxFilter,
} from "../../types/toolbox";

import styles from "./Toolbox.module.css";

const categoryIcons = {
  nature: Sprout,
  creative: Palette,
  music: Music2,
  rest: Coffee,
  connection: Users,
  joy: Sparkles,
};

interface EditorState {
  mode: "create" | "edit";
  draft: ToolboxDraft;
}

export default function Toolbox() {
  const { t } = useTranslation();

  const {
    items,
    favorites,
    toggleFavorite,
    getEditableItem,
    saveItem,
    removeItem,
    moveItem,
  } = useToolbox();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [manageMode, setManageMode] =
    useState(false);

  const [editor, setEditor] =
    useState<EditorState | null>(null);

  const [feedback, setFeedback] =
    useState("");

  /* Category filters */

  const categoryParam =
    searchParams.get("category");

  const filter: ToolboxFilter =
    categoryParam === "favorites" ||
    TOOLBOX_CATEGORIES.some(
      (id) => id === categoryParam
    )
      ? (categoryParam as ToolboxFilter)
      : "all";

  function setFilter(
    nextFilter: ToolboxFilter
  ) {
    setSearchParams(
      nextFilter === "all"
        ? {}
        : { category: nextFilter },
      { replace: true }
    );
  }

  const filteredItems = items.filter((item) => {
    if (filter === "all") return true;

    if (filter === "favorites") {
      return favorites.includes(item.id);
    }

    return item.category === filter;
  });

  // Management mode always displays the full
  // collection so cards can be reordered correctly.

  const visibleItems = manageMode
    ? items
    : filteredItems;

  /* Open management mode */

  function toggleManageMode() {
    setManageMode((previous) => !previous);
    setFeedback("");
  }

  /* Create card */

  function createCard() {
    setFeedback("");

    setEditor({
      mode: "create",

      draft: {
        id: crypto.randomUUID(),

        category:
          filter !== "all" &&
          filter !== "favorites"
            ? filter
            : "joy",

        texts: {
          nl: {
            title: "",
            description: "",
          },

          en: {
            title: "",
            description: "",
          },
        },
      },
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* Edit existing card */

  function editCard(id: string) {
    const draft = getEditableItem(id);

    if (!draft) return;

    setFeedback("");

    setEditor({
      mode: "edit",
      draft,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  /* Save card */

  function handleSave(
    draft: ToolboxDraft
  ): boolean {
    const success = saveItem(draft);

    if (success) {
      const wasCreating =
        editor?.mode === "create";

      setEditor(null);

      if (wasCreating) {
        setFilter("all");
      }

      setFeedback(
        "toolbox.manage.saved"
      );
    }

    return success;
  }

  /* Cancel editor */

  function cancelEditor() {
    setEditor(null);
    setFeedback("");
  }

  /* Toggle favourite */

  function handleFavorite(id: string) {
    if (!toggleFavorite(id)) {
      setFeedback(
        "toolbox.feedback.favoriteFailed"
      );
    }
  }

  /* Delete card */

  function handleRemove(id: string) {
    if (
      !window.confirm(
        t("toolbox.confirm.delete")
      )
    ) {
      return;
    }

    if (removeItem(id)) {
      setFeedback(
        "toolbox.feedback.deleted"
      );

      if (items.length === 1) {
        setManageMode(false);
        setFilter("all");
      }
    } else {
      setFeedback(
        "toolbox.feedback.deleteFailed"
      );
    }
  }

  /* Move card */

  function handleMove(
    id: string,
    direction: -1 | 1
  ) {
    if (!moveItem(id, direction)) {
      setFeedback(
        "toolbox.manage.orderFailed"
      );
    } else {
      setFeedback("");
    }
  }

  return (
    <div className={styles.page}>
      {/* Page heading */}

      <header className={styles.header}>
        <div>
          <h1>
            {t("toolbox.title")}
            <span>.</span>
          </h1>

          <p>
            {t("toolbox.description")}
          </p>
        </div>

        {items.length > 0 && (
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={createCard}
              disabled={editor !== null}
            >
              <Plus size={19} />

              {t("toolbox.newCard")}
            </button>

            <button
              type="button"
              className={`${styles.manageButton} ${
                manageMode
                  ? styles.manageActive
                  : ""
              }`}
              aria-pressed={manageMode}
              onClick={toggleManageMode}
              disabled={editor !== null}
            >
              {manageMode ? (
                <Check size={18} />
              ) : (
                <Settings2 size={18} />
              )}

              {manageMode
                ? t("toolbox.manage.done")
                : t("toolbox.manage.open")}
            </button>
          </div>
        )}
      </header>

      {/* Reusable card editor */}

      {editor && (
        <ToolboxCardEditor
          key={editor.draft.id}
          initialDraft={editor.draft}
          mode={editor.mode}
          onSave={handleSave}
          onCancel={cancelEditor}
        />
      )}

      {/* Normal category filters */}

      {!manageMode && items.length > 0 && (
        <nav
          className={styles.filters}
          aria-label={t(
            "toolbox.categories.label"
          )}
        >
          <button
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`${styles.filter} ${
              filter === "all"
                ? styles.activeFilter
                : ""
            }`}
          >
            {t("toolbox.categories.all")}
          </button>

          <button
            onClick={() =>
              setFilter("favorites")
            }
            aria-pressed={
              filter === "favorites"
            }
            className={`${styles.filter} ${
              filter === "favorites"
                ? styles.activeFilter
                : ""
            }`}
          >
            <Heart size={16} />

            {t("toolbox.categories.favorites")}
          </button>

          {TOOLBOX_CATEGORIES.map(
            (category) => (
              <button
                key={category}
                onClick={() =>
                  setFilter(category)
                }
                aria-pressed={
                  filter === category
                }
                className={`${styles.filter} ${
                  filter === category
                    ? styles.activeFilter
                    : ""
                }`}
              >
                {t(
                  `toolbox.categories.${category}`
                )}
              </button>
            )
          )}
        </nav>
      )}

      {/* Management instructions */}

      {manageMode && (
        <p className={styles.manageHint}>
          {t("toolbox.manage.hint")}
        </p>
      )}

      {/* Toolbox cards */}

      <section className={styles.grid}>
        {visibleItems.map((item, index) => {
          const Icon =
            categoryIcons[item.category];

          const isFavorite =
            favorites.includes(item.id);

          return (
            <article
              key={item.id}
              className={styles.card}
              data-category={item.category}
            >
              {/* Image or category icon */}

              <div className={styles.cardVisual}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />
                ) : (
                  <Icon
                    size={46}
                    strokeWidth={1.3}
                    className={styles.largeIcon}
                  />
                )}

                {/* Favourite button */}

                <button
                  className={`${styles.favoriteButton} ${
                    isFavorite
                      ? styles.favorited
                      : ""
                  }`}
                  onClick={() =>
                    handleFavorite(item.id)
                  }
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite
                      ? t(
                          "toolbox.card.removeFavorite"
                        )
                      : t(
                          "toolbox.card.addFavorite"
                        )
                  }
                >
                  <Heart
                    size={20}
                    fill={
                      isFavorite
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
              </div>

              {/* Card content */}

              <div className={styles.cardContent}>
                <span className={styles.categoryLabel}>
                  {t(
                    `toolbox.categories.${item.category}`
                  )}
                </span>

                <h3>{item.title}</h3>

                {item.description && (
                  <p>{item.description}</p>
                )}

                {/* Management controls */}

                {manageMode && (
                  <div
                    className={styles.managementActions}
                  >
                    <button
                      type="button"
                      className={styles.editAction}
                      onClick={() =>
                        editCard(item.id)
                      }
                      aria-label={t(
                        "toolbox.manage.editLabel",
                        {
                          title: item.title,
                        }
                      )}
                      disabled={editor !== null}
                    >
                      <Pencil size={17} />

                      <span>
                        {t("toolbox.manage.edit")}
                      </span>
                    </button>

                    <button
                      type="button"
                      className={styles.iconAction}
                      onClick={() =>
                        handleMove(item.id, -1)
                      }
                      aria-label={t(
                        "toolbox.manage.moveUp",
                        {
                          title: item.title,
                        }
                      )}
                      disabled={
                        index === 0 ||
                        editor !== null
                      }
                    >
                      <ArrowUp size={18} />
                    </button>

                    <button
                      type="button"
                      className={styles.iconAction}
                      onClick={() =>
                        handleMove(item.id, 1)
                      }
                      aria-label={t(
                        "toolbox.manage.moveDown",
                        {
                          title: item.title,
                        }
                      )}
                      disabled={
                        index ===
                          visibleItems.length - 1 ||
                        editor !== null
                      }
                    >
                      <ArrowDown size={18} />
                    </button>

                    <button
                      type="button"
                      className={`${styles.iconAction} ${styles.dangerAction}`}
                      onClick={() =>
                        handleRemove(item.id)
                      }
                      aria-label={t(
                        "toolbox.manage.deleteLabel",
                        {
                          title: item.title,
                        }
                      )}
                      disabled={editor !== null}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Completely empty toolbox */}

      {items.length === 0 && !editor && (
        <div className={styles.emptyState}>
          <Sparkles
            size={38}
            strokeWidth={1.5}
          />

          <h2>
            {t("toolbox.firstCard.title")}
          </h2>

          <p>
            {t(
              "toolbox.firstCard.description"
            )}
          </p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={createCard}
          >
            <Plus size={19} />

            {t("toolbox.firstCard.button")}
          </button>
        </div>
      )}

      {/* Empty filter */}

      {items.length > 0 &&
        visibleItems.length === 0 && (
          <div className={styles.emptyState}>
            <Heart
              size={32}
              strokeWidth={1.5}
            />

            <h2>
              {t("toolbox.empty.title")}
            </h2>

            <p>
              {t("toolbox.empty.description")}
            </p>
          </div>
        )}

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          {t(feedback)}
        </p>
      )}

      {/* Footer */}

      <footer className={styles.footer}>
        <p>
          {t("toolbox.footer")}
        </p>

        <Link to="/help">
          {t("navigation.help")}
        </Link>
      </footer>
    </div>
  );
}
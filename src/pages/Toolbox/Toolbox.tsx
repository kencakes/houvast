import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
  Trash2,
  X,
  ImagePlus,
} from "lucide-react";

import { categories } from "../../data/toolbox";
import { useToolbox } from "../../hooks/useToolbox";

import type {
  ToolboxCategory,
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

const categoryIds = Object.keys(
  categories
) as ToolboxCategory[];

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));

    reader.onerror = () =>
      reject(new Error("Unable to read image"));

    reader.readAsDataURL(file);
  });
}

export default function Toolbox() {
  const { t } = useTranslation();

  const {
    items,
    favorites,
    toggleFavorite,
    addItem,
    removeItem,
  } = useToolbox();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const categoryParam = searchParams.get("category");

  const filter: ToolboxFilter =
    categoryParam === "favorites" ||
    categoryIds.some((id) => id === categoryParam)
      ? (categoryParam as ToolboxFilter)
      : "all";

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [category, setCategory] =
    useState<ToolboxCategory>("joy");

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  /* Category filter */

  function setFilter(nextFilter: ToolboxFilter) {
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

  /* Reset form */

  function resetForm() {
    setTitle("");
    setDescription("");
    setCategory("joy");
    setImageFile(null);
    setShowForm(false);
  }

  /* Add personal card */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim()) return;

    setFeedback("");
    setSaving(true);

    try {
      let image: string | undefined;

      if (imageFile) {
        const acceptedTypes = [
          "image/jpeg",
          "image/png",
          "image/webp",
        ];

        if (!acceptedTypes.includes(imageFile.type)) {
          setFeedback("toolbox.feedback.invalidImage");
          return;
        }

        if (imageFile.size > 1024 * 1024) {
          setFeedback("toolbox.feedback.imageTooLarge");
          return;
        }

        image = await readImage(imageFile);
      }

      const success = addItem({
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        category,
        image,
      });

      if (success) {
        resetForm();
        setFilter("all");
        setFeedback("toolbox.feedback.added");
      } else {
        setFeedback("toolbox.feedback.saveFailed");
      }
    } catch {
      setFeedback("toolbox.feedback.imageFailed");
    } finally {
      setSaving(false);
    }
  }

  /* Favourites */

  function handleFavorite(id: string) {
    if (!toggleFavorite(id)) {
      setFeedback("toolbox.feedback.favoriteFailed");
    }
  }

  /* Remove card */

  function handleRemove(id: string) {
    if (
      !window.confirm(t("toolbox.confirm.delete"))
    ) {
      return;
    }

    if (removeItem(id)) {
      setFeedback("toolbox.feedback.deleted");
    } else {
      setFeedback("toolbox.feedback.deleteFailed");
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

        <button
          className={styles.primaryButton}
          onClick={() => setShowForm(true)}
          disabled={showForm}
        >
          <Plus size={19} />

          {t("toolbox.newCard")}
        </button>
      </header>

      {/* Personal activity form */}

      {showForm && (
        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >
          <div className={styles.formHeader}>
            <h2>
              {t("toolbox.form.heading")}
            </h2>

            <button
              type="button"
              className={styles.iconButton}
              onClick={resetForm}
              aria-label={t("toolbox.form.close")}
              disabled={saving}
            >
              <X size={21} />
            </button>
          </div>

          {/* Title */}

          <label>
            {t("toolbox.form.title")}

            <input
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder={t(
                "toolbox.form.titlePlaceholder"
              )}
              maxLength={100}
              required
            />
          </label>

          {/* Description */}

          <label>
            {t("toolbox.form.description")}

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder={t(
                "toolbox.form.descriptionPlaceholder"
              )}
              rows={3}
              maxLength={600}
            />
          </label>

          {/* Category */}

          <label>
            {t("toolbox.form.category")}

            <select
              value={category}
              onChange={(event) =>
                setCategory(
                  event.target.value as ToolboxCategory
                )
              }
            >
              {categoryIds.map((id) => (
                <option key={id} value={id}>
                  {t(`toolbox.categories.${id}`)}
                </option>
              ))}
            </select>
          </label>

          {/* Personal photo */}

          <label className={styles.photoLabel}>
            <span>
              <ImagePlus size={19} />

              {t("toolbox.form.photo")}
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setImageFile(
                  event.target.files?.[0] ?? null
                )
              }
            />

            <small>
              {t("toolbox.form.photoHint")}
            </small>
          </label>

          {/* Form actions */}

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={saving}
            >
              {saving
                ? t("toolbox.form.saving")
                : t("toolbox.form.add")}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={resetForm}
              disabled={saving}
            >
              {t("toolbox.form.cancel")}
            </button>
          </div>
        </form>
      )}

      {/* Category filters */}

      <nav
        className={styles.filters}
        aria-label={t("toolbox.categories.label")}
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
          onClick={() => setFilter("favorites")}
          aria-pressed={filter === "favorites"}
          className={`${styles.filter} ${
            filter === "favorites"
              ? styles.activeFilter
              : ""
          }`}
        >
          <Heart size={16} />

          {t("toolbox.categories.favorites")}
        </button>

        {categoryIds.map((id) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={`${styles.filter} ${
              filter === id
                ? styles.activeFilter
                : ""
            }`}
          >
            {t(`toolbox.categories.${id}`)}
          </button>
        ))}
      </nav>

      {/* Activity cards */}

      <section className={styles.grid}>
        {filteredItems.map((item) => {
          const Icon = categoryIcons[item.category];

          const isFavorite =
            favorites.includes(item.id);

          return (
            <article
              key={item.id}
              className={styles.card}
              data-category={item.category}
            >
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
                      ? t("toolbox.card.removeFavorite")
                      : t("toolbox.card.addFavorite")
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
                <p>{item.description}</p>

                {item.custom && (
                  <button
                    className={styles.deleteButton}
                    onClick={() =>
                      handleRemove(item.id)
                    }
                  >
                    <Trash2 size={15} />

                    {t("toolbox.card.delete")}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Empty state */}

      {filteredItems.length === 0 && (
        <div className={styles.emptyState}>
          <Heart size={32} strokeWidth={1.5} />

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

import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";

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

const categoryEntries = Object.entries(categories) as [
  ToolboxCategory,
  string,
][];

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Leesfout"));

    reader.readAsDataURL(file);
  });
}

export default function Toolbox() {
  const {
    items,
    favorites,
    toggleFavorite,
    addItem,
    removeItem,
  } = useToolbox();

  
const [searchParams, setSearchParams] = useSearchParams();

const categoryParam = searchParams.get("category");

const filter: ToolboxFilter =
  categoryParam === "favorites" ||
  categoryEntries.some(([id]) => id === categoryParam)
    ? (categoryParam as ToolboxFilter)
    : "all";

function setFilter(nextFilter: ToolboxFilter) {
  setSearchParams(
    nextFilter === "all"
      ? {}
      : { category: nextFilter },
    { replace: true }
  );
}


  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] =
    useState<ToolboxCategory>("joy");

  const [imageFile, setImageFile] =
    useState<File | null>(null);

  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredItems = items.filter((item) => {
    if (filter === "all") return true;

    if (filter === "favorites") {
      return favorites.includes(item.id);
    }

    return item.category === filter;
  });

  function resetForm() {
    setTitle("");
    setDescription("");
    setCategory("joy");
    setImageFile(null);
    setShowForm(false);
  }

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
          setFeedback("Kies een JPG-, PNG- of WebP-bestand.");
          return;
        }

        if (imageFile.size > 1024 * 1024) {
          setFeedback("Kies een foto kleiner dan 1 MB.");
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
        setFeedback("Toegevoegd aan mijn toolbox.");
      } else {
        setFeedback(
          "Opslaan is niet gelukt. Mogelijk is de browseropslag vol."
        );
      }
    } catch {
      setFeedback("De afbeelding kon niet worden geladen.");
    } finally {
      setSaving(false);
    }
  }

  function handleFavorite(id: string) {
    if (!toggleFavorite(id)) {
      setFeedback("Je favoriet kon niet worden opgeslagen.");
    }
  }

  function handleRemove(id: string) {
    if (!window.confirm("Wil je dit kaartje verwijderen?")) {
      return;
    }

    if (removeItem(id)) {
      setFeedback("Kaartje verwijderd.");
    } else {
      setFeedback("Verwijderen is niet gelukt.");
    }
  }

  return (
    <div className={styles.page}>
      {/* Page heading */}

      <header className={styles.header}>
        <div>
          <h1>Kleine dingen<span>.</span></h1>

          <p>
            Een verzameling van dingen die mij
            houvast kunnen geven.
          </p>
        </div>

        <button
          className={styles.primaryButton}
          onClick={() => setShowForm(true)}
          disabled={showForm}
        >
          <Plus size={19} />
          Nieuw kaartje
        </button>
      </header>

      {/* Personal activity form */}

      {showForm && (
        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >
          <div className={styles.formHeader}>
            <h2>Mijn eigen kaartje</h2>

            <button
              type="button"
              className={styles.iconButton}
              onClick={resetForm}
              aria-label="Sluiten"
              disabled={saving}
            >
              <X size={21} />
            </button>
          </div>

          <label>
            Titel
            <input
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Bijvoorbeeld: foto's van mijn hond"
              maxLength={100}
              required
            />
          </label>

          <label>
            Beschrijving
            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Wat betekent dit voor mij?"
              rows={3}
              maxLength={600}
            />
          </label>

          <label>
            Categorie

            <select
              value={category}
              onChange={(event) =>
                setCategory(
                  event.target.value as ToolboxCategory
                )
              }
            >
              {categoryEntries.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.photoLabel}>
            <span>
              <ImagePlus size={19} />
              Persoonlijke foto (optioneel)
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
              Maximaal 1 MB. Je foto blijft in deze browser.
            </small>
          </label>

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={saving}
            >
              {saving ? "Opslaan..." : "Kaartje toevoegen"}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={resetForm}
              disabled={saving}
            >
              Annuleren
            </button>
          </div>
        </form>
      )}

      {/* Category filters */}

      <nav
        className={styles.filters}
        aria-label="Toolboxcategorieën"
      >
        <button
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
          className={`${styles.filter} ${
            filter === "all" ? styles.activeFilter : ""
          }`}
        >
          Alles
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
          Favorieten
        </button>

        {categoryEntries.map(([id, name]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={`${styles.filter} ${
              filter === id ? styles.activeFilter : ""
            }`}
          >
            {name}
          </button>
        ))}
      </nav>

      {/* Activity cards */}

      <section className={styles.grid}>
        {filteredItems.map((item) => {
          const Icon = categoryIcons[item.category];
          const isFavorite = favorites.includes(item.id);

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

                <button
                  className={`${styles.favoriteButton} ${
                    isFavorite ? styles.favorited : ""
                  }`}
                  onClick={() =>
                    handleFavorite(item.id)
                  }
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite
                      ? "Verwijder uit favorieten"
                      : "Voeg toe aan favorieten"
                  }
                >
                  <Heart
                    size={20}
                    fill={isFavorite ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div className={styles.cardContent}>
                <span className={styles.categoryLabel}>
                  {categories[item.category]}
                </span>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                {item.custom && (
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleRemove(item.id)}
                  >
                    <Trash2 size={15} />
                    Verwijderen
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {filteredItems.length === 0 && (
        <div className={styles.emptyState}>
          <Heart size={32} strokeWidth={1.5} />
          <h2>Nog geen kaartjes</h2>
          <p>
            Voeg iets toe of bewaar een activiteit
            als favoriet.
          </p>
        </div>
      )}

      {feedback && (
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

      <footer className={styles.footer}>
        <p>
          Mijn toolbox is er om mij te ondersteunen.
          Als ik mij niet veilig voel, vraag ik hulp.
        </p>

        <Link to="/help">Ik heb hulp nodig</Link>
      </footer>
    </div>
  );
}

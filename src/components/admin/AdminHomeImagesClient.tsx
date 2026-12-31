'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { HOME_IMAGE_SECTIONS, homeImageKey, MAX_IMAGE_DESCRIPTION } from '@/data/home-images';
import type { HomeImage, HomeImages, HomeImageSection } from '@/data/home-images';
import { MAX_UPLOAD_IMAGE_BYTES, UPLOAD_IMAGE_TYPES } from '@/lib/image-upload';

type DraftImage = HomeImage & { file?: File };
type Feedback = { type: 'ok' | 'error'; text: string };

function ImagePreview({ image }: { image: DraftImage }) {
  const [objectUrl, setObjectUrl] = useState('');
  const { file } = image;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = file ? objectUrl : image.src;
  return <div className="admin-image-preview">{src && <img src={src} alt={image.alt} />}</div>;
}

function ImagePicker({ label, onSelect }: {
  label: string;
  onSelect: (file: File) => void;
}) {
  return (
    <label className="admin-btn admin-btn-secondary admin-btn-sm admin-image-picker">
      <input
        type="file"
        aria-label={label}
        accept={Object.keys(UPLOAD_IMAGE_TYPES).join(',')}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) onSelect(file);
        }}
      />
      {label}
    </label>
  );
}

export function AdminHomeImagesClient({ defaults, initialImages }: {
  defaults: HomeImages;
  initialImages: HomeImages;
}) {
  const [section, setSection] = useState<HomeImageSection>('hero');
  const [selected, setSelected] = useState({
    hero: HOME_IMAGE_SECTIONS.hero.groups[0].slug,
    portfolio: HOME_IMAGE_SECTIONS.portfolio.groups[0].slug,
  });
  const [images, setImages] = useState(initialImages);
  const [drafts, setDrafts] = useState<Partial<Record<string, DraftImage | null>>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const slug = selected[section];
  const { groups } = HOME_IMAGE_SECTIONS[section];
  const isBanner = section === 'portfolio';
  const key = homeImageKey(section, slug);
  const saved = images[key];
  const draft = drafts[key];
  const hasDraft = draft !== undefined;
  const image = (hasDraft ? draft : saved) ?? defaults[key];

  function setDraft(value: DraftImage | null | undefined) {
    setDrafts((current) => ({ ...current, [key]: value }));
  }

  function selectImage(file: File) {
    if (!file.size || !Object.hasOwn(UPLOAD_IMAGE_TYPES, file.type) || file.size > MAX_UPLOAD_IMAGE_BYTES) {
      setFeedback({ type: 'error', text: 'Elige una imagen JPG, PNG o WebP de máximo 5 MB.' });
      return;
    }
    setDraft({ src: '', alt: '', file });
    setFeedback(null);
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasDraft || saving) return;
    setSaving(true);
    setFeedback(null);
    let pending = draft;

    try {
      if (pending?.file) {
        const form = new FormData();
        form.set('file', pending.file);
        const response = await fetch('/api/admin/upload', { method: 'POST', body: form });
        const uploaded = await response.json().catch(() => null);
        if (!response.ok || !uploaded?.ok || typeof uploaded.url !== 'string') {
          throw new Error(uploaded?.error || 'No se pudo subir la imagen.');
        }
        pending = { src: uploaded.url, alt: pending.alt };
        setDraft(pending);
      }

      const response = await fetch('/api/admin/home-images', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, slug, images: pending ? [pending] : [] }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.ok || !Array.isArray(result.images)) {
        throw new Error(result?.error || 'No se pudo publicar la imagen.');
      }
      setImages((current) => ({ ...current, [key]: result.images[0] ?? null }));
      setDraft(undefined);
      setFeedback({ type: 'ok', text: 'Cambios publicados en la página de inicio.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error instanceof Error ? error.message : 'No se pudo publicar la imagen.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Imágenes del inicio</h1>
          <p>Cambia las imágenes de portada y el banner completo de cada marca.</p>
        </div>
        <Link href={section === 'portfolio' ? '/#marcas' : '/'} target="_blank" className="admin-btn admin-btn-secondary">
          Ver página de inicio ↗
        </Link>
      </div>

      <form className="admin-card admin-home-images" onSubmit={publish}>
        <fieldset disabled={saving} className="admin-home-images-fields">
          <div role="group" aria-label="Sección del inicio" className="admin-image-actions">
            {(Object.keys(HOME_IMAGE_SECTIONS) as HomeImageSection[]).map((item) => (
              <button
                key={item}
                type="button"
                className="admin-btn admin-btn-secondary admin-image-section"
                aria-pressed={section === item}
                onClick={() => { setSection(item); setFeedback(null); }}
              >
                {HOME_IMAGE_SECTIONS[item].label}
              </button>
            ))}
          </div>

          <div className="admin-field admin-image-group">
            <label htmlFor="home-image-group">{section === 'hero' ? 'Pestaña de la portada' : 'Marca'}</label>
            <select
              id="home-image-group"
              className="admin-select"
              value={slug}
              onChange={(event) => {
                setSelected({ ...selected, [section]: event.currentTarget.value });
                setFeedback(null);
              }}
            >
              {groups.map((group) => (
                <option key={group.slug} value={group.slug}>{group.label}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="admin-card-head admin-image-heading">
              <h2>{isBanner ? 'Vista previa del banner' : 'Vista previa'}</h2>
              <span className="admin-pill admin-pill--muted">
                {hasDraft ? 'Cambios sin publicar' : (saved ? 'Personalizado' : 'De origen')}
              </span>
            </div>
            <p className="admin-image-hint">
              {isBanner
                ? 'Una imagen horizontal JPG, PNG o WebP de máximo 5 MB. Proporción recomendada 4:1.'
                : 'Una imagen JPG, PNG o WebP de máximo 5 MB.'}
            </p>
            {image ? (
              <div className={`admin-image-slot${isBanner ? ' admin-image-slot--banner' : ''}`}>
                <ImagePreview image={image} />
                <div className="admin-field">
                  <label htmlFor="home-image-alt">Descripción de la imagen (opcional)</label>
                  <input
                    id="home-image-alt"
                    className="admin-input"
                    value={image.alt}
                    maxLength={MAX_IMAGE_DESCRIPTION}
                    onChange={(event) => {
                      setDraft({ ...image, alt: event.currentTarget.value });
                      setFeedback(null);
                    }}
                  />
                </div>
              </div>
            ) : <p className="admin-image-empty">Esta marca aún no tiene banner.</p>}
          </div>

          <div className="admin-image-actions">
            <ImagePicker
              label={isBanner ? (image ? 'Cambiar banner' : 'Subir banner') : 'Cambiar imagen'}
              onSelect={selectImage}
            />
            {(hasDraft ? draft !== null : Boolean(saved)) && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary admin-btn-sm"
                onClick={() => {
                  setDraft(saved ? null : undefined);
                  setFeedback(null);
                }}
              >
                {isBanner
                  ? (defaults[key] ? 'Recuperar banner de origen' : 'Volver a la ficha de la marca')
                  : 'Recuperar imagen de origen'}
              </button>
            )}
          </div>
        </fieldset>

        {feedback && (
          <div className={`admin-alert admin-alert--${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>
            {feedback.text}
          </div>
        )}

        <div className="admin-image-actions">
          <button type="submit" className="admin-btn admin-btn-primary" disabled={!hasDraft || saving}>
            {saving ? 'Publicando…' : 'Publicar cambios'}
          </button>
          {hasDraft && (
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              disabled={saving}
              onClick={() => { setDraft(undefined); setFeedback(null); }}
            >
              Descartar cambios
            </button>
          )}
        </div>
      </form>
    </>
  );
}

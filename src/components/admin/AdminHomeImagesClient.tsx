'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { HOME_IMAGE_SECTIONS, homeGalleryKey, MAX_IMAGE_DESCRIPTION } from '@/data/home-images';
import type { HomeGalleries, HomeImage, HomeImageSection } from '@/data/home-images';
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

function ImagePicker({ label, name, onSelect }: {
  label: string;
  name: string;
  onSelect: (file: File) => void;
}) {
  return (
    <label className="admin-btn admin-btn-secondary admin-btn-sm admin-image-picker">
      <input
        type="file"
        aria-label={name}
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

export function AdminHomeImagesClient({ defaults, initialGalleries }: {
  defaults: HomeGalleries;
  initialGalleries: HomeGalleries;
}) {
  const [section, setSection] = useState<HomeImageSection>('hero');
  const [selected, setSelected] = useState({
    hero: HOME_IMAGE_SECTIONS.hero.groups[0].slug,
    portfolio: HOME_IMAGE_SECTIONS.portfolio.groups[0].slug,
  });
  const [galleries, setGalleries] = useState(initialGalleries);
  const [drafts, setDrafts] = useState<Record<string, DraftImage[] | undefined>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const slug = selected[section];
  const { groups, maxImages } = HOME_IMAGE_SECTIONS[section];
  const singleImage = maxImages === 1;
  const key = homeGalleryKey(section, slug);
  const saved = galleries[key];
  const draft = drafts[key];
  const images: DraftImage[] = draft
    ? (draft.length ? draft : defaults[key])
    : (saved.length ? saved : defaults[key]);

  function setDraft(value: DraftImage[] | undefined) {
    setDrafts((current) => ({ ...current, [key]: value }));
  }

  function selectImage(file: File, index: number) {
    if (!file.size || !Object.hasOwn(UPLOAD_IMAGE_TYPES, file.type) || file.size > MAX_UPLOAD_IMAGE_BYTES) {
      setFeedback({ type: 'error', text: 'Elige una imagen JPG, PNG o WebP de máximo 5 MB.' });
      return;
    }
    const next = [...images];
    next[index] = { src: '', alt: '', file };
    setDraft(next);
    setFeedback(null);
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || saving) return;
    setSaving(true);
    setFeedback(null);
    const pending = [...draft];

    try {
      for (const [index, image] of pending.entries()) {
        if (!image.file) continue;
        const form = new FormData();
        form.set('file', image.file);
        const response = await fetch('/api/admin/upload', { method: 'POST', body: form });
        const uploaded = await response.json().catch(() => null);
        if (!response.ok || !uploaded?.ok || typeof uploaded.url !== 'string') {
          throw new Error(uploaded?.error || 'No se pudo subir la imagen.');
        }
        pending[index] = { src: uploaded.url, alt: image.alt };
        setDraft([...pending]);
      }

      const response = await fetch('/api/admin/home-images', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, slug, images: pending }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error || 'No se pudieron publicar las imágenes.');
      }
      setGalleries((current) => ({ ...current, [key]: result.images }));
      setDraft(undefined);
      setFeedback({ type: 'ok', text: 'Cambios publicados en la página de inicio.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error instanceof Error ? error.message : 'No se pudieron publicar las imágenes.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Imágenes del inicio</h1>
          <p>Elige una imagen por pestaña de la portada y administra las fotos de cada marca.</p>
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
              <h2>Vista previa</h2>
              <span className="admin-pill admin-pill--muted">
                {draft ? 'Cambios sin publicar' : (saved.length ? 'Personalizada' : 'De origen')}
              </span>
            </div>
            <p className="admin-image-hint">
              {singleImage
                ? 'Una imagen JPG, PNG o WebP de máximo 5 MB.'
                : `Hasta ${maxImages} imágenes JPG, PNG o WebP de máximo 5 MB cada una.`}
            </p>
            {images.length ? (
              <ol className={`admin-image-grid${singleImage ? ' admin-image-grid--single' : ''}`}>
                {images.map((image, index) => (
                  <li className="admin-image-slot" key={index}>
                    <ImagePreview image={image} />
                    <div className="admin-field">
                      <label htmlFor={`home-image-alt-${index}`}>
                        Descripción de la imagen{singleImage ? '' : ` ${index + 1}`} (opcional)
                      </label>
                      <input
                        id={`home-image-alt-${index}`}
                        className="admin-input"
                        value={image.alt}
                        maxLength={MAX_IMAGE_DESCRIPTION}
                        onChange={(event) => {
                          const next = [...images];
                          next[index] = { ...image, alt: event.currentTarget.value };
                          setDraft(next);
                          setFeedback(null);
                        }}
                      />
                    </div>
                    <div className="admin-image-actions">
                      <ImagePicker
                        label="Cambiar imagen"
                        name={singleImage ? 'Cambiar imagen' : `Cambiar imagen ${index + 1}`}
                        onSelect={(file) => selectImage(file, index)}
                      />
                      {images.length > 1 && (
                        <button
                          type="button"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          aria-label={`Quitar imagen ${index + 1}`}
                          onClick={() => {
                            setDraft(images.filter((_, position) => position !== index));
                            setFeedback(null);
                          }}
                        >
                          Quitar
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            ) : <p className="admin-image-empty">Esta pestaña aún no tiene imágenes. Agrega una para mostrarla en el inicio.</p>}
          </div>

          <div className="admin-image-actions">
            {images.length < maxImages && (
              <ImagePicker label="+ Agregar imagen" name="Agregar imagen" onSelect={(file) => selectImage(file, images.length)} />
            )}
            {(draft ? draft.length > 0 : saved.length > 0) && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary admin-btn-sm"
                onClick={() => {
                  setDraft(saved.length ? [] : undefined);
                  setFeedback(null);
                }}
              >
                {singleImage ? 'Recuperar imagen de origen' : 'Recuperar imágenes de origen'}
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
          <button type="submit" className="admin-btn admin-btn-primary" disabled={!draft || saving}>
            {saving ? 'Publicando…' : 'Publicar cambios'}
          </button>
          {draft && (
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

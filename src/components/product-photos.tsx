'use client';

import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';


interface ProductPhotosProps {
  photos: string[];
  title: string;
  description: string;
  children: (open: () => void) => ReactNode;
}

export function ProductPhotoThumb({ photos, title }: { photos: string[]; title: string }) {
  const first = photos[0];

  if (!first) {
    return <span className="border rounded bg-body-secondary d-inline-block" style={{ width: 48, height: 36 }} />;
  }

  return (
    <img
      src={`/photo/${first}`}
      alt={title}
      width={48}
      height={36}
      className="rounded border object-fit-cover"
    />
  );
}

export default function ProductPhotos({ photos, title, description, children }: ProductPhotosProps) {
  const t = useTranslations('dashboard');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const openPhotos = () => {
    if (!photos.length) return;
    setIndex(0);
    setOpen(true);
  };

  const close = () => setOpen(false);

  return (
    <>
      {children(openPhotos)}

      {open ? (
        <>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog">
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{title}</h5>
                  <button type="button" className="btn-close" onClick={close} />
                </div>
                <div className="modal-body">
                  <style>{`
                    .product-photos-carousel .carousel-control-prev,
                    .product-photos-carousel .carousel-control-next {
                      width: 3rem;
                      opacity: 1;
                    }
                    .product-photos-carousel .carousel-control-prev-icon,
                    .product-photos-carousel .carousel-control-next-icon {
                      background-color: var(--bs-body-color);
                      border-radius: 50%;
                      padding: 1.25rem;
                      background-size: 55%;
                    }
                    [data-bs-theme="dark"] .product-photos-carousel .carousel-control-prev-icon,
                    [data-bs-theme="dark"] .product-photos-carousel .carousel-control-next-icon {
                      filter: invert(1);
                    }
                  `}</style>
                  <div className="carousel slide product-photos-carousel bg-body-tertiary rounded">
                    <div className="carousel-inner">
                      {photos.map((photo, photoIndex) => (
                        <div
                          className={`carousel-item ${photoIndex === index ? 'active' : ''}`}
                          key={`${photo}-${photoIndex}`}
                        >
                          <img
                            src={`/photo/${photo}`}
                            alt=""
                            className="d-block w-100 rounded"
                            style={{ maxHeight: 480, objectFit: 'contain' }}
                          />
                        </div>
                      ))}
                    </div>
                    {photos.length > 1 ? (
                      <>
                        <button
                          type="button"
                          className="carousel-control-prev"
                          onClick={() => setIndex((current) => Math.max(0, current - 1))}
                          disabled={index === 0}
                        >
                          <span className="carousel-control-prev-icon" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="carousel-control-next"
                          onClick={() => setIndex((current) => Math.min(photos.length - 1, current + 1))}
                          disabled={index === photos.length - 1}
                        >
                          <span className="carousel-control-next-icon" aria-hidden="true" />
                        </button>
                      </>
                    ) : null}
                  </div>
                  {description ? (
                    <div className="border-top mt-3 pt-3">
                      <div className="text-secondary small mb-1">{t('photoDescription')}</div>
                      <p className="mb-0">{description}</p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={close} />
        </>
      ) : null}
    </>
  );
}

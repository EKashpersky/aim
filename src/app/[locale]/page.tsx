import { getTranslations } from 'next-intl/server';
import { cookies } from 'next/headers';
import { Suspense } from 'react';

import GoogleMap from '@components/google-map';
import { Link } from '@i18n/navigation';

import LandingNav from './page.landing-nav';



function FeatureCard({ title, description }: { title: string, description: string }) {
  return (
    <div className="col-md-4">
      <div className="card h-100 shadow-sm border-0">
        <div className="card-body p-4">
          <h5 className="card-title">{title}</h5>
          <div className="card-text text-secondary">{description}</div>
        </div>
      </div>
    </div>
  )
}


export default async function LandingPage() {
  const tc = await getTranslations('common');
  const tl = await getTranslations('landing');

  const email = 'aim@teknologia.info';
  const phone = '+380441234567';

  const lat  = 48.46093298634487;
  const lng  = 35.0339533500872;
  const zoom = 16;

  return (
    <div className="bg-body-secondary">
      <div className="container-xl px-0">
        <Suspense fallback={<div>{tc('loading')}</div>}>
          <LandingNav isAuthenticated={(await cookies()).has('token')} />
        </Suspense>

        <main>
          <section id="hero" className="py-4">
            <div className="row">
              <div className="col-lg-8">
                <h1 className="display-4 fw-bold mb-3">{tl('hero.title')}</h1>
                <p className="lead text-secondary mb-4">{tl('hero.description')}</p>

                <Link className="nav-item btn btn-primary btn-lg me-2" href="/receipts">
                  <span>{tl('hero.actions.myInventory')}</span>
                </Link>

                <Link className="nav-item btn btn-outline-primary btn-lg" href="#features">
                  <span>{tl('hero.actions.learnMore')}</span>
                </Link>
              </div>
            </div>
          </section>

          <section id="about" className="py-4">
            <h2 className="mb-3">{tl('about.title')}</h2>

            <p className="text-secondary fs-5">
              {tl('about.description')}
            </p>
          </section>

          <section id="features" className="py-4">
            <h2 className="mb-4">{tl('features.title')}</h2>

            <div className="row g-4">
              {
                [0, 1, 2].map(i =>
                  <FeatureCard
                    key={i}
                    title={tl(`features.card.${i}.title`)}
                    description={tl(`features.card.${i}.description`)}
                  />
                )
              }
            </div>
          </section>

          <section id="contacts" className="py-4 d-flex flex-column flex-md-row gap-4">
            <div id="contact-info" className=" col-4">
              <h2 className="mb-4">{tl('contacts.title')}</h2>

              <h6>{tl('contacts.companyName')}:</h6>
              <p className="text-secondary mb-1">{tl('contacts.location')}</p>
              <p className="text-secondary mb-1">{email}</p>
              <p className="text-secondary mb-1">{phone}</p>
            </div>

            <div id="contact-map" className="col-8">
              <GoogleMap
                lat={lat}
                lng={lng}
                zoom={zoom}
                height={550}
              ></GoogleMap>
            </div>
          </section>
        </main>

        <footer className="py-4">
          <p className="text-body-secondary text-center">
            {tl('footer.copyright')} &copy; 2026
            <br />
            <span className="text-body-tertiary">{tl('footer.rights')}</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

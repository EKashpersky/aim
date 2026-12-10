import { getTranslations } from 'next-intl/server';


export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <div>
      <h1>{t('title')}</h1>
    </div>
  );
}

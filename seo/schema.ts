import type { Flat } from '@/other-modules/flat-card/store';
import { getRoomsCount } from '@/plugins/rooms-count';
import type { ComplexOne } from '@/repositories/complexes';
import type { ProjectOne } from '@/repositories/towns/projects';
import type { ArticleOne } from '@/types/articles';
import type { EstateCard } from '@/types/estate/estate-card';
import { getEstatePath } from '@/utils/estate-paths';
import type { SchemaNode } from './types';
import { getApiSeo, seoText } from './utils';

const COMPANY = 'ГК «Жилой Квартал»';
const REGION = 'Республика Башкортостан';
const OFFICE_PHONE = '+7-347-294-00-40';
const OFFICE_STREET = 'ул. Зайнаб Биишевой, д. 13';

function postalAddress(locality: string, street?: string) {
  return {
    '@type': 'PostalAddress',
    addressCountry: 'RU',
    addressRegion: REGION,
    addressLocality: locality,
    streetAddress: street,
  };
}

function numericValue(value?: string | number | null) {
  const input = typeof value === 'string' ? seoText(value) : value;
  if (input == null) return undefined;
  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function floorSize(area?: string) {
  const value = numericValue(area);
  return value === undefined ? undefined : {
    '@type': 'QuantitativeValue',
    value,
    unitCode: 'MTK',
  };
}

function property(name: string, value: string | number, unitText?: string) {
  return { '@type': 'PropertyValue', name, value, unitText };
}

function estateFeatures(about?: ComplexOne['about'] | null) {
  return [
    [about?.feature_1_value, about?.feature_1_title],
    [about?.feature_2_value, about?.feature_2_title],
    [about?.feature_3_value, about?.feature_3_title],
  ].flatMap(([label, text]) => {
    const name = seoText(label);
    const value = seoText(text);
    if (!name || !value) return [];

    const measurement = value.match(/^(\d+(?:[.,]\d+)?)\s*(км|мин\.?)$/i);
    if (measurement?.[1] && measurement[2]) {
      return [property(name, Number(measurement[1].replace(',', '.')), measurement[2].toLowerCase() === 'км' ? 'км' : 'минут')];
    }

    const count = /^количество /i.test(name) ? value.match(/^\d+(?=\s|$)/)?.[0] : undefined;
    return [property(name, count ? Number(count) : value)];
  });
}

export function createSchema(origin: string, pageUrl: () => string) {
  const absolute = (path: string) => new URL(path, origin).href;
  const homeUrl = absolute('/');
  const organizationId = homeUrl + '#organization';
  const websiteId = homeUrl + '#website';

  function images(urls: (string | null | undefined)[]) {
    const links = urls.flatMap((url) => {
      const path = seoText(url);
      return path ? [absolute(path)] : [];
    });
    return links.length ? [...new Set(links)] : undefined;
  }

  function estate(estate: ComplexOne | EstateCard) {
    const location = seoText(estate.location);
    const latitude = numericValue(estate.latitude);
    const longitude = numericValue(estate.longitude);
    return {
      name: seoText(estate.name),
      url: pageUrl(),
      description: getApiSeo(estate.seo).description ?? seoText(estate.about?.description),
      image: images(estate.images?.map(({ url }) => url) ?? []) ?? images([estate.sight_picture?.url]),
      address: location ? postalAddress(location) : undefined,
      geo: latitude !== undefined && longitude !== undefined ? { '@type': 'GeoCoordinates', latitude, longitude } : undefined,
    };
  }

  return {
    organization(): SchemaNode {
      const logo = absolute('/images/logo.svg');
      return {
        '@type': 'Organization',
        '@id': organizationId,
        name: COMPANY,
        alternateName: 'Жилой Квартал',
        legalName: 'ООО «КОМФОРТ-С»',
        url: homeUrl,
        description: 'ГК «Жилой Квартал» — девелоперская компания, работающая на рынке жилой недвижимости Уфы и Республики Башкортостан. Компания занимается строительством жилых комплексов, коттеджных поселков, квартир, коттеджей и таунхаусов.',
        logo: { '@type': 'ImageObject', url: logo },
        image: logo,
        telephone: OFFICE_PHONE,
        address: { ...postalAddress('Уфа', OFFICE_STREET), postalCode: '450074' },
        identifier: [
          { '@type': 'PropertyValue', propertyID: 'ИНН', value: '0278082253' },
          { '@type': 'PropertyValue', propertyID: 'ОГРН', value: '1030204609962' },
        ],
        areaServed: [
          { '@type': 'City', name: 'Уфа' },
          { '@type': 'AdministrativeArea', name: REGION },
        ],
        knowsAbout: [
          'Строительство жилых комплексов',
          'Новостройки в Уфе',
          'Продажа квартир от застройщика',
          'Коттеджное строительство',
          'Коттеджные поселки',
          'Строительство таунхаусов',
          'Загородная недвижимость',
          'Девелопмент недвижимости',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          telephone: OFFICE_PHONE,
          areaServed: 'RU',
          availableLanguage: 'Russian',
        },
      };
    },

    webSite(): SchemaNode {
      return {
        '@type': 'WebSite',
        '@id': websiteId,
        url: homeUrl,
        name: COMPANY,
        description: 'Официальный сайт ГК «Жилой Квартал». Квартиры в новостройках, коттеджи, таунхаусы и загородная недвижимость в Уфе и Республике Башкортостан.',
        publisher: { '@id': organizationId },
        inLanguage: 'ru-RU',
      };
    },

    aboutPage(): SchemaNode {
      const url = pageUrl();
      return {
        '@type': 'AboutPage',
        '@id': url + '#webpage',
        url,
        name: 'О компании ГК «Жилой Квартал»',
        description: 'Информация о ГК «Жилой Квартал», истории компании, направлениях деятельности, строительстве и реализации проектов жилой недвижимости в Уфе и Республике Башкортостан.',
        inLanguage: 'ru-RU',
        isPartOf: { '@id': websiteId },
        about: { '@id': organizationId },
        mainEntity: { '@id': organizationId },
      };
    },

    headOffice(): SchemaNode {
      const url = absolute('/contacts');
      return {
        '@type': 'LocalBusiness',
        '@id': url + '#head-office',
        name: 'Центральный офис ГК «Жилой Квартал»',
        url,
        telephone: OFFICE_PHONE,
        parentOrganization: { '@id': organizationId },
        address: postalAddress('Уфа', OFFICE_STREET),
        geo: { '@type': 'GeoCoordinates', latitude: 54.694118, longitude: 55.982973 },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '18:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday', 'Sunday'],
            opens: '10:00',
            closes: '18:00',
          },
        ],
        description: 'Центральный офис ГК «Жилой Квартал». Режим работы: будние дни с 09:00 до 18:00; выходные дни с 10:00 до 18:00.',
      };
    },

    breadcrumbs(crumbs: { label: string; path?: string }[]): SchemaNode {
      return {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(({ label, path }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: label,
          item: path ? absolute(path) : pageUrl(),
        })),
      };
    },

    apartmentComplex(complex: ComplexOne): SchemaNode[] {
      const url = pageUrl();
      const complexId = url + '#apartment-complex';
      return [
        {
          '@type': 'ApartmentComplex',
          '@id': complexId,
          ...estate(complex),
          additionalProperty: [...estateFeatures(complex.about), property('Застройщик', COMPANY)],
        },
        {
          '@type': 'WebPage',
          '@id': url + '#webpage',
          url,
          name: seoText(complex.name),
          isPartOf: { '@id': websiteId },
          publisher: { '@id': organizationId },
          mainEntity: { '@id': complexId },
        },
      ];
    },

    place(town: EstateCard): SchemaNode {
      const properties = estateFeatures(town.about);
      const { completion_quarter: quarter, completion_year: year } = town;
      if (quarter && year) {
        properties.push(property('Планируемый срок сдачи', `${quarter} кв. ${year}`));
      }

      return {
        '@type': 'Place',
        '@id': pageUrl() + '#place',
        ...estate(town),
        additionalProperty: properties.length ? properties : undefined,
      };
    },

    apartment(flat: Flat): SchemaNode[] {
      const url = pageUrl();
      const apartmentId = url + '#apartment';
      const rooms = getRoomsCount(flat.room_factor) ?? numericValue(flat.number_of_rooms);
      const area = seoText(flat.area_total);
      const complex = flat.complex;
      const complexPath = complex?.slug
        ? `/complexes/${encodeURIComponent(complex.slug)}`
        : complex?.id && getEstatePath('complexes', { id: complex.id });
      return [
        {
          '@type': 'Apartment',
          '@id': apartmentId,
          url,
          name: rooms && area ? `${rooms}-комнатная, ${area} м²` : undefined,
          numberOfRooms: rooms,
          floorLevel: flat.floor_number == null ? undefined : String(flat.floor_number),
          floorSize: floorSize(area),
          image: images([flat.plan_image_url]),
          containedInPlace: complexPath ? {
            '@id': absolute(complexPath) + '#apartment-complex',
          } : undefined,
        },
        {
          '@type': 'Offer',
          '@id': url + '#offer',
          url,
          seller: { '@id': organizationId },
          itemOffered: { '@id': apartmentId },
        },
      ];
    },

    house(project: ProjectOne): SchemaNode {
      const url = pageUrl();
      const alias = seoText(project.name_alias);
      const area = seoText(project.area_calc);
      const floors = numericValue(project.number_of_floors);
      const town = seoText(project.town?.name);
      const properties = [];
      if (floors !== undefined) properties.push(property('Количество этажей', floors));
      if (town) properties.push(property('Коттеджный поселок', town));

      return {
        '@type': 'House',
        '@id': url + '#house',
        url,
        name: alias && area ? `${alias} ${area} м²` : alias ?? seoText(project.name),
        description: getApiSeo(project.seo).description ?? seoText(project.description),
        image: images(project.feed_images?.filter(({ is_plan }) => !is_plan).map(({ url }) => url) ?? []),
        accommodationCategory: seoText(project.type?.title),
        numberOfRooms: numericValue(project.number_of_rooms),
        floorSize: floorSize(area),
        additionalProperty: properties.length ? properties : undefined,
      };
    },

    article(article: ArticleOne): SchemaNode {
      const url = pageUrl();
      return {
        '@type': 'Article',
        '@id': url + '#article',
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        headline: seoText(article.title),
        description: getApiSeo(article.seo).description,
        image: images([article.image?.url]),
        publisher: { '@id': organizationId },
        datePublished: article.published_at?.match(/^\d{4}-\d{2}-\d{2}/)?.[0],
        inLanguage: 'ru-RU',
      };
    },
  };
}

export type SchemaBuilders = ReturnType<typeof createSchema>;

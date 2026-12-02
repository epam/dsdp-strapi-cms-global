import type { Core } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { onDocumentWrite } from '../../../utils/document-write';

const SERVICE_CATALOG_UID = 'api::service-catalog.service-catalog';

export const assertServiceCatalogUidExists = (strapi: Core.Strapi) => {
  if (strapi.contentTypes[SERVICE_CATALOG_UID]) {
    return;
  }

  throw new errors.ApplicationError(
    `[service-catalog] Missing content type UID ${SERVICE_CATALOG_UID}. If the content type was renamed, update this middleware target UID.`,
  );
};

type ServiceCatalogTab = {
  type?: string | null;
};

type ServiceCatalogDocumentInput = {
  tabs?: ServiceCatalogTab[];
};

const getDuplicateTabTypes = (tabs: ServiceCatalogTab[] = []) => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const tab of tabs) {
    const type = tab?.type;

    if (!type) {
      continue;
    }

    if (seen.has(type)) {
      duplicates.add(type);
      continue;
    }

    seen.add(type);
  }

  return [...duplicates];
};

const validateServiceCatalogTabs = (tabs: ServiceCatalogTab[] = []) => {
  const duplicates = getDuplicateTabTypes(tabs);

  if (duplicates.length === 0) {
    return;
  }

  throw new errors.ValidationError(
    `Each service catalog tab type must be unique. Duplicate values: ${duplicates.join(', ')}`,
  );
};

export const serviceCatalogUniqueTabTypesMiddleware =
  onDocumentWrite<ServiceCatalogDocumentInput>(SERVICE_CATALOG_UID, ({ data }) => {
    if (Array.isArray(data.tabs)) {
      validateServiceCatalogTabs(data.tabs);
    }
  });

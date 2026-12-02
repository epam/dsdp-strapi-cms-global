/**
 * provider controller
 */

import { factories } from '@strapi/strapi';
import type {Core} from "@strapi/types";
import getSortedResByIdList from "../../../utils/sort/getSortedResByIdList";

type TGetSortedListByServiceCountProps = {
    strapi: Core.Strapi;
    locale: string;
    page: number;
    pageSize: number;
}

const getSortedIdListByServiceCount = async ({strapi, locale, page, pageSize}: TGetSortedListByServiceCountProps) => {
    const rows = await strapi.db.connection('providers as p')
        .leftJoin('services_provider_lnk as spl', 'spl.provider_id', 'p.id')
        .leftJoin('services as s', function () {
            this.on('s.id', 'spl.service_id').andOnNotNull('s.published_at');
        })
        .where('p.locale', locale)
        .whereNotNull('p.published_at')
        .groupBy('p.id')
        .orderByRaw('COUNT(s.id) DESC')
        .select('p.id');

    const sortedIds: number[] = rows.map((r) => Number(r.id));
    const pageIds = sortedIds.slice((page - 1) * pageSize, page * pageSize);

    return {sortedIds, pageIds}
}

export default factories.createCoreController('api::provider.provider', ({ strapi }) => ({
  async find(ctx) {
      return getSortedResByIdList(ctx, {getSortedIdList: getSortedIdListByServiceCount, strapi, superFind: super.find.bind(this)})
  },
}));
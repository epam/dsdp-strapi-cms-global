import { factories } from '@strapi/strapi';
import type {Core} from "@strapi/types";
import getSortedResByIdList from "../../../utils/sort/getSortedResByIdList";

type GetSortedListByServiceCountProps = {
    strapi: Core.Strapi;
    locale: string;
    page: number;
    pageSize: number;
}

const getSortedIdListByServiceCount = async ({strapi, locale, page, pageSize}: GetSortedListByServiceCountProps) => {
    const rows = await strapi.db.connection('categories as c')
        .leftJoin('services_categories_lnk as scl', 'scl.category_id', 'c.id')
        .leftJoin('services as s', function () {
            this.on('s.id', 'scl.service_id').andOnNotNull('s.published_at');
        })
        .where('c.locale', locale)
        .groupBy('c.id')
        .orderByRaw('COUNT(s.id) DESC')
        .select('c.id');
    console.log('rows', rows)

    const sortedIds: number[] = rows.map((r) => Number(r.id));
    const pageIds = sortedIds.slice((page - 1) * pageSize, page * pageSize);

    return {sortedIds, pageIds}
}

export default factories.createCoreController('api::category.category', ({ strapi }) => ({
  async find(ctx){
      return getSortedResByIdList(ctx, {getSortedIdList: getSortedIdListByServiceCount, strapi, superFind: super.find.bind(this)})
  }
}));

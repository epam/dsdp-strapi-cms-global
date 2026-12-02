import { Context } from 'koa';

type GetSortedIdListProps = {
  strapi: any;
  locale: string;
  page: number;
  pageSize: number;
}

type GetSortedIdListRes = {
  sortedIds: number[];
  pageIds: number[];
}

type GetSortedResByIdListProps = {
  strapi: any;
  getSortedIdList: (props: GetSortedIdListProps) => Promise<GetSortedIdListRes>;
  superFind: (ctx: Context) => Promise<any>;
}

const getSortedResByIdList = async (ctx: Context, { getSortedIdList, strapi, superFind }: GetSortedResByIdListProps) => {
  const query = ctx.query as any;
  const locale = query?.locale ?? 'en';
  const page = Number(query?.pagination?.page ?? 1);
  const pageSize = Number(query?.pagination?.pageSize ?? 25);

  const { sortedIds, pageIds } = await getSortedIdList({ strapi, locale, page, pageSize });

  if (pageIds.length === 0) {
    return { data: [], meta: { pagination: { page, pageSize, pageCount: 0, total: 0 } } };
  }

  ctx.query = {
    ...query,
    filters: { ...(query?.filters ?? {}), id: { $in: pageIds } },
    pagination: { page: 1, pageSize: pageIds.length },
  };
  const result = await superFind(ctx);

  const idOrder = new Map(pageIds.map((id, i) => [id, i]));
  result.data.sort((a, b) => (idOrder.get(a.id) ?? 0) - (idOrder.get(b.id) ?? 0));

  result.meta.pagination = {
    page,
    pageSize,
    pageCount: Math.ceil(sortedIds.length / pageSize),
    total: sortedIds.length,
  };

  return result;
};

export default getSortedResByIdList;
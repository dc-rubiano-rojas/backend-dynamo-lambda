export function toPaginationMeta(total: number, page: number, limit: number) {
  const pageCount = Math.ceil(total / limit);
  return { total, page, limit, pageCount };
}

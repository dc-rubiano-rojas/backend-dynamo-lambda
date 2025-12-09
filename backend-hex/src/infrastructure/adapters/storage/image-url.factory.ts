// Factoría para crear URLs de imágenes (públicas o MinIO)
export function imageUrl(objectKey: string) {
  if (!process.env.MINIO_ENDPOINT) {
    return `https://picsum.photos/seed/${encodeURIComponent(objectKey)}/600/400`;
  }
  // Aquí podrías generar una URL firmada con el cliente de MinIO
  return `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${process.env.MINIO_BUCKET}/${objectKey}`;
}

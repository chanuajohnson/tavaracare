type StorageClient = {
  storage: {
    listBuckets(): Promise<{ data: { name: string }[] | null; error: { message: string } | null }>;
    from(bucket: string): {
      list(path: string, options: { limit: number; offset: number; sortBy: { column: string; order: string } }): Promise<{ data: { name: string; id: string | null }[] | null; error: { message: string } | null }>;
      remove(paths: string[]): Promise<{ error: { message: string } | null }>;
    };
  };
};

export const belongsToUser = (path: string, userId: string) => path.split("/").includes(userId);

/** Use Storage's API, not direct writes to its managed tables. All app-owned files use a UUID path segment. */
export async function removeUserUploads(client: StorageClient, userId: string) {
  const { data: buckets, error } = await client.storage.listBuckets();
  if (error) throw new Error(`Could not check uploads: ${error.message}`);
  for (const bucket of buckets ?? []) {
    const store = client.storage.from(bucket.name);
    const paths: string[] = [];
    const visit = async (prefix: string) => {
      for (let offset = 0; ; offset += 1000) {
        const { data, error: listError } = await store.list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
        if (listError) throw new Error(`Could not check uploads in ${bucket.name}: ${listError.message}`);
        for (const entry of data ?? []) {
          const path = prefix ? `${prefix}/${entry.name}` : entry.name;
          if (!entry.id) await visit(path);
          else if (belongsToUser(path, userId)) paths.push(path);
        }
        if ((data?.length ?? 0) < 1000) break;
      }
    };
    await visit("");
    for (let i = 0; i < paths.length; i += 100) {
      const { error: removeError } = await store.remove(paths.slice(i, i + 100));
      if (removeError) throw new Error(`Could not remove uploads in ${bucket.name}: ${removeError.message}`);
    }
  }
}
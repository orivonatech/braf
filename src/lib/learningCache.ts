// Private learning data stays in account-scoped memory only. Access is rechecked separately.
export const learningCache={staleTime:30_000,gcTime:120_000,retry:false} as const;

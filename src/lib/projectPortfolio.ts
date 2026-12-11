export const WEBSITE_DEVELOPMENT = 'Website Development';
export function safeProjectUrl(value: string | null | undefined): string | null {
  const input = value?.trim();
  if (!input || input.length > 2048 || !/^https:\/\/[A-Za-z0-9]/.test(input) || /[\s<>\\]/.test(input)) return null;
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

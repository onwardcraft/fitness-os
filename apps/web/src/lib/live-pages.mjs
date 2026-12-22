// True when /blog/<slug>/ will be built: the page file exists without the leading "_"
// that holds a scheduled page back. Used to link to scheduled siblings only once they are live.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const isLiveBlog = (slug) => existsSync(join(process.cwd(), 'src/pages/blog', `${slug}.astro`));

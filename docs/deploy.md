# Deploying

The demo is two Vercel projects from this one repository: the site (`apps/web`) and Storybook (`packages/blocks`). Each folder has a `vercel.json` with its install and build commands and its output directory, so the only setting to choose is the root directory.

## Site

1. On [vercel.com/new](https://vercel.com/new), import the repository and set **Root Directory** to `apps/web`. Leave the build settings as they are; `apps/web/vercel.json` builds the workspace packages the app imports, then the app.
2. Deploy. With no environment variables the site serves the Acme Cloud sample content (`CMS=memory`).

To serve from Sanity, add these under **Settings → Environment Variables**, then redeploy:

| Variable                        | Value                                                                      |
| ------------------------------- | -------------------------------------------------------------------------- |
| `CMS`                           | `sanity`                                                                   |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | The project ID                                                             |
| `NEXT_PUBLIC_SANITY_DATASET`    | `production`                                                               |
| `SANITY_API_READ_TOKEN`         | A token with the Viewer role, for draft mode and the Presentation tool     |
| `SANITY_REVALIDATE_SECRET`      | Any long random string (`openssl rand -hex 32`); the webhook uses the same |

Then, in [sanity.io/manage](https://www.sanity.io/manage), open the project's **API** tab:

- **CORS origins:** add the site's URL (such as `https://<project>.vercel.app`) with **Allow credentials**, so the Studio at `/studio` can sign in.
- **Webhooks:** add one as described in [`apps/web`](../apps/web#revalidation-webhook), pointing at `https://<project>.vercel.app/api/revalidate`.

Fill the dataset with the sample content first; see [`cms/sanity`](../cms/sanity).

## Storybook

On [vercel.com/new](https://vercel.com/new), import the same repository again and set **Root Directory** to `packages/blocks`. `packages/blocks/vercel.json` builds the static Storybook into `storybook-static`.

## WordPress

There is no hosted WordPress demo. CI tests the WordPress adapter against responses recorded from a local site (see [`cms/wordpress`](../cms/wordpress)). To host one, run the `acme-blocks` plugin on any WordPress with the plugins listed in `cms/wordpress/.wp-env.json`, then set `CMS=wordpress` and the `WORDPRESS_*` variables from [`apps/web/.env.example`](../apps/web/.env.example).

export default defineNuxtPlugin({
  name: 'seo-json-ld',
  enforce: 'post',
  setup(nuxtApp) {
    const head = nuxtApp.vueApp.runWithContext(() => injectHead());

    head?.hooks?.hook('ssr:render', ({ tags }) => {
      for (const tag of tags) {
        if (tag.tag === 'script' && tag.props.type === 'application/ld+json' && typeof tag.innerHTML === 'string') {
          // Unhead reserializes JSON-LD. Escape after normalization and before writing HTML.
          tag.innerHTML = tag.innerHTML.replace(/</g, '\\u003c');
        }
      }
    });
  },
});

/**
 * Tailwind v4 passe par son propre plugin PostCSS, qui s'appuie sur
 * Lightning CSS et gère déjà le préfixage constructeur.
 *
 * `autoprefixer` a été retiré : il faisait double emploi et n'apportait rien
 * qu'une seconde passe sur les mêmes déclarations.
 */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;

# Portfolio · N'Golo dit Ladji TOGOLA

> Mon portfolio d'élève-ingénieur mécatronique, en français et en anglais, entièrement modifiable depuis une administration, sans toucher au code.

**En ligne : [togola-portfolio.vercel.app](https://togola-portfolio.vercel.app/fr)**

![Next.js](https://img.shields.io/badge/Next.js%2016-0B1A2E?style=flat-square&logo=nextdotjs&logoColor=22D3EE)
![React](https://img.shields.io/badge/React%2019-0B1A2E?style=flat-square&logo=react&logoColor=22D3EE)
![Supabase](https://img.shields.io/badge/Supabase-0B1A2E?style=flat-square&logo=supabase&logoColor=22D3EE)
![Tailwind](https://img.shields.io/badge/Tailwind%204-0B1A2E?style=flat-square&logo=tailwindcss&logoColor=22D3EE)
![Claude Code](https://img.shields.io/badge/conçu%20et%20piloté%20avec-Claude%20Code-0B1A2E?style=flat-square)

![Accueil du portfolio : portrait, accroche et statut de disponibilité](.github/assets/portfolio-accueil.webp)

## En bref

| | |
|---|---|
| Contexte | Projet personnel, 2026 |
| Mon rôle | Cahier des charges, direction artistique, découpage en phases, validation de chaque étape, contenu ; site conçu et piloté avec Claude Code |
| Résultat | Accessibilité 100 et SEO 100 sur Lighthouse mobile, 21 tests automatiques, site bilingue |
| Stack | Next.js 16 · React 19 · Tailwind 4 · Supabase · Vercel |

## Ce que fait le site

- **Compétences reliées à leurs preuves** : chaque outil mène automatiquement au projet qui l'utilise.
- **Trois réalisations phares** avec mon rôle, un résultat vérifiable et le lien vers le code.
- **Bras robotique animé** calculé par modèle géométrique inverse (3 axes), qui rejoue un cycle prise et dépose.
- **Projets et expériences** dans une même page, avec filtres, et une fiche technique par réalisation.
- **Recherche rapide** `Ctrl + K` dans tout le site.
- **Administration** : textes, projets, expériences, compétences, CV et photo se modifient en ligne, en français et en anglais ; une fiche ajoutée s'affiche sans redéploiement.
- **Référencement** : une page par langue, image de partage générée automatiquement.

![Compétences reliées aux projets et bras robotique](.github/assets/portfolio-competences.webp)

## Lancer le projet

Variables d'environnement à créer dans `.env.local` (valeurs personnelles, jamais versionnées) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # 21 tests
npm run build
```

Les mêmes commandes fonctionnent sous Windows et sous Linux.

## English summary

Bilingual (French and English) portfolio of a mechatronics engineering student, built with Next.js 16, React 19, Tailwind 4 and Supabase, deployed on Vercel.
Every text, project and file is editable from an admin area, without touching the code.
Highlights: an animated 3-axis robot arm driven by inverse kinematics, a combined projects and experience explorer, a Ctrl+K quick search, and generated social sharing images.
Lighthouse mobile: 100 accessibility, 100 SEO. Designed and piloted with Claude Code.

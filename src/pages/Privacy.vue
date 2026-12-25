<template>
  <article class="w-full max-w-3xl mx-auto px-6 py-8 space-y-8">
    <header class="space-y-2 border-b border-white/15 pb-6">
      <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
        Protection des données
      </p>
      <h1 class="text-3xl sm:text-4xl font-semibold text-white">
        Politique de confidentialité
      </h1>
      <p class="text-xs text-white/55">Dernière mise à jour : décembre 2026</p>
    </header>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">1. Données collectées</h2>
      <p>
        Museum enregistre uniquement les informations strictement nécessaires à
        votre espace personnel : nom affiché, pseudo, adresse e-mail,
        publications, likes, favoris, collections et carnet de visite.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">2. Stockage local et base SQLite</h2>
      <p>
        Les données peuvent être stockées dans votre navigateur
        (<code>localStorage</code>) en mode démonstration, ou dans la base
        SQLite hébergée par le serveur fourni dans le dossier
        <code>server/</code>. Aucune donnée n’est transmise à des services
        publicitaires tiers.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">3. Images téléversées</h2>
      <p>
        Les fichiers image ajoutés depuis votre appareil sont contrôlés (type
        MIME image et taille maximale de 5 Mo) afin de prévenir tout abus.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">4. Vos droits</h2>
      <p>
        Vous pouvez modifier votre profil, supprimer vos publications ou
        collections, et effacer votre historique de visite à tout moment depuis
        votre espace personnel.
      </p>
    </section>
  </article>
</template>

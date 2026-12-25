<template>
  <article class="w-full max-w-3xl mx-auto px-6 py-8 space-y-8">
    <header class="space-y-2 border-b border-white/15 pb-6">
      <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
        Informations légales
      </p>
      <h1 class="text-3xl sm:text-4xl font-semibold text-white">
        Conditions d’utilisation
      </h1>
      <p class="text-xs text-white/55">Dernière mise à jour : décembre 2026</p>
    </header>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">1. Objet de la plateforme</h2>
      <p>
        Museum est une plateforme culturelle dédiée à la découverte, à
        l’apprentissage et au partage d’œuvres artistiques et de collections
        thématiques.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">2. Droits d’auteur & publications</h2>
      <p>
        Les œuvres historiques présentées proviennent en priorité de collections
        ouvertes et du domaine public, avec mention de leur provenance. En
        publiant une image, vous confirmez disposer des droits nécessaires à son
        affichage sur la plateforme.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">3. Respect de la communauté</h2>
      <p>
        Les commentaires et publications doivent rester respectueux et centrés
        sur l’art. Tout contenu inapproprié peut être signalé via le bouton dédié
        sur la fiche de l’œuvre afin d’être examiné.
      </p>
    </section>

    <section class="space-y-3 text-sm sm:text-base text-white/80 leading-relaxed">
      <h2 class="text-lg font-semibold text-white">4. Comptes & sécurité</h2>
      <p>
        Lorsque le serveur SQLite local est utilisé, les mots de passe sont
        hachés via <code>scrypt</code> avec sel aléatoire et les sessions sont
        signées. Le mode hors ligne (<code>localStorage</code>) est destiné
        uniquement à la démonstration locale sur votre navigateur.
      </p>
    </section>
  </article>
</template>

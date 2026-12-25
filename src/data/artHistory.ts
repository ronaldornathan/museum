import type { ArtworkTheme } from '../composables/useClassicalAudio'

export interface ArtMovement {
  id: string
  name: string
  period: string
  theme: ArtworkTheme
  origins: string
  characteristics: string[]
  artists: string[]
  context: string
  description: string
}

export interface VirtualExhibition {
  id: string
  title: string
  subtitle: string
  theme: ArtworkTheme
  coverImage: string
  introduction: string
  conclusion: string
  publicationIds: Array<string | number>
}

export const ART_MOVEMENTS: ArtMovement[] = [
  {
    id: 'baroque',
    name: 'Baroque',
    period: 'XVIIe siècle (env. 1600 – 1750)',
    theme: 'Baroque',
    origins: 'Italie, puis Flandres, Espagne et France',
    characteristics: [
      'Clair-obscur théâtral et contrastes marqués',
      'Dynamisme des diagonales et des draperies',
      'Palette chaude, carnations lumineuses',
    ],
    artists: ['Peter Paul Rubens', 'Johannes Vermeer', 'Antoine van Dyck', 'Caravage'],
    context:
      'Né dans le contexte de la Contre-Réforme et de l’essor des cours européennes, le baroque cherche à émouvoir directement le spectateur.',
    description:
      'Le baroque privilégie l’intensité dramatique, la richesse des textures et la maîtrise de la lumière rasante.',
  },
  {
    id: 'impressionnisme',
    name: 'Impressionnisme',
    period: 'Fin du XIXe siècle (1870 – 1890)',
    theme: 'Impressionnisme',
    origins: 'France (Paris, Normandie)',
    characteristics: [
      'Peinture en plein air pour capter la lumière fugitive',
      'Touches rapides et visibles',
      'Couleurs juxtaposées plutôt que fondues',
    ],
    artists: ['Claude Monet', 'Auguste Renoir', 'Edgar Degas', 'Berthe Morisot'],
    context:
      'Porté par l’invention des tubes de peinture et le développement des transports, le mouvement s’affranchit des règles académiques.',
    description:
      'Son nom vient du tableau « Impression, soleil levant » de Monet (1872), exposé pour la première fois en 1874.',
  },
  {
    id: 'expressionnisme',
    name: 'Expressionnisme',
    period: 'Fin XIXe – début XXe siècle',
    theme: 'Expressionnisme',
    origins: 'Norvège et Allemagne',
    characteristics: [
      'Distorsion volontaire des formes pour exprimer l’émotion',
      'Couleurs intenses et souvent symboliques',
      'Exploration de la psychologie humaine',
    ],
    artists: ['Edvard Munch', 'Ernst Ludwig Kirchner', 'Egon Schiele'],
    context:
      'Face aux bouleversements industriels et sociaux de la modernité, les artistes placent le ressenti intérieur au centre de la toile.',
    description:
      'Plutôt que de reproduire fidèlement le réel, l’expressionnisme rend visible la tension, l’émerveillement ou l’angoisse.',
  },
  {
    id: 'surrealisme',
    name: 'Surréalisme',
    period: 'XXe siècle (années 1920 – 1950)',
    theme: 'Surréalisme',
    origins: 'France, Belgique et Espagne',
    characteristics: [
      'Exploration des rêves et de l’inconscient',
      'Associations d’objets inattendues',
      'Précision réaliste au service de l’imaginaire',
    ],
    artists: ['Salvador Dalí', 'René Magritte', 'Max Ernst', 'Leonora Carrington'],
    context:
      'Influencé par la psychanalyse et l’après-guerre, le mouvement cherche à libérer la pensée de la seule logique rationnelle.',
    description:
      'Les œuvres surréalistes ouvrent des fenêtres sur des temps suspendus et des paysages poétiques.',
  },
  {
    id: 'moderne',
    name: 'Art moderne & contemporain',
    period: 'XXe – XXIe siècle',
    theme: 'Moderne',
    origins: 'Mouvement international',
    characteristics: [
      'Liberté des supports, des matériaux et de l’espace',
      'Abstraction et minimalisme lumineux',
      'Dialogue direct avec l’architecture et le visiteur',
    ],
    artists: ['Collections contemporaines et créateurs émergents'],
    context:
      'Les musées d’art moderne invitent à une expérience sensorielle où la lumière et la perception du public font partie de l’œuvre.',
    description:
      'Un espace ouvert aux expérimentations actuelles et aux voix de notre temps.',
  },
]

export const VIRTUAL_EXHIBITIONS: VirtualExhibition[] = [
  {
    id: 'expo-monet-lumiere',
    title: 'Les couleurs de Monet & l’éveil du matin',
    subtitle: 'Parcours impressionniste et pastoral',
    theme: 'Impressionnisme',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/5/54/Claude_Monet,_Impression,_soleil_levant.jpg',
    introduction:
      'Cette visite guidée explore comment la lumière naturelle transforme la perception d’un port, d’un jardin ou d’un horizon lointain.',
    conclusion:
      'En quittant l’atelier pour le plein air, ces artistes ont appris à peindre le temps qui passe autant que le paysage lui-même.',
    publicationIds: [2, 8, 9, 6],
  },
  {
    id: 'expo-portraits',
    title: 'L’évolution du portrait à travers les siècles',
    subtitle: 'Du clair-obscur néerlandais à l’icône américaine',
    theme: 'Portrait',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/800px-Meisje_met_de_parel.jpg',
    introduction:
      'Comment un simple regard peint peut-il traverser quatre siècles sans perdre sa présence ? Découvrez trois visions complémentaires du visage humain.',
    conclusion:
      'Du raffinement de cour à la sobriété rurale, le portrait demeure un miroir silencieux de son époque.',
    publicationIds: [1, 10, 5],
  },
  {
    id: 'expo-reves',
    title: 'Les mystères du rêve et de l’émotion',
    subtitle: 'Surréalisme & expressionnisme',
    theme: 'Surréalisme',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/en/d/dd/The_Persistence_of_Memory.jpg',
    introduction:
      'Lorsque la raison s’efface devant le songe ou l’émotion brute, la couleur et le temps se déforment pour révéler ce que les mots ne disent pas.',
    conclusion:
      'Ces deux chefs-d’œuvre montrent que l’art peut exprimer l’invisible avec une force immédiate.',
    publicationIds: [4, 3],
  },
  {
    id: 'expo-baroque',
    title: 'Chaleur baroque & grands maîtres flamands',
    subtitle: 'Lumière dorée et composition théâtrale',
    theme: 'Baroque',
    coverImage:
      'https://upload.wikimedia.org/wikipedia/commons/9/9b/Peter_Paul_Rubens_-_Two_Satyrs_-_WGA20303.jpg',
    introduction:
      'Plongez dans l’atelier flamand du XVIIe siècle, où la générosité du pinceau rencontre l’équilibre des grandes scènes mythologiques.',
    conclusion:
      'Par la vitalité de ses mouvements et la profondeur de ses bruns dorés, le baroque continue d’illuminer les grandes salles de musée.',
    publicationIds: [7, 11, 12],
  },
]

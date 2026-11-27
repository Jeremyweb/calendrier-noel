export type AdventDay = {
  day: number
  title: string
  text: string
  /** Libellé affiché sur le bouton « Bon pour » — absent = pas de bon */
  voucher?: string
  /** Accent couleur de la case (placeholder / fallback) */
  accent: 'forest' | 'burgundy' | 'gold' | 'ivory'
  /** Photo (chemin public, ex. /images/…) */
  image?: string
  /** Cadrage object-position CSS (ex. '70% center') */
  imagePosition?: string
  /** Vidéo (chemin public) — prioritaire sur image si les deux sont présents */
  video?: string
}

export const ADVENT_DAYS: AdventDay[] = [
  {
    day: 1,
    title: 'Tout commence',
    text: '1ʳᵉ case = 1ᵉʳ moment de nous !\nJe me rappelle encore notre rencontre. Et je ne parle pas de la fois où j’ai vu tes fesses. Non : bien de la 1ʳᵉ fois où je t’ai vue, embrassée et déjà beaucoup aimée.\nDans certaines de ces cases se cachent de petits « bons pour ». Et on va commencer doucement avec la 1ʳᵉ. Je te laisse le découvrir.',
    voucher: 'un bain bien chaud à utiliser quand tu veux',
    accent: 'forest',
    image: '/images/1er-photo.JPG'
  },
  {
    day: 2,
    title: 'On rigole bien',
    text: 'Merci de me faire rire chaque jour avec tes/vos bêtises. Aujourd’hui pas de bon pour, mais juste un petit merci d’être là dans ma vie ♥.\nPS : un peu de patience… un nouveau bon peut-être demain ?!',
    accent: 'burgundy',
    image: '/images/fenetre.jpg'
  },
  {
    day: 3,
    title: 'Cette tête !',
    text: 'C’est vrai qu’ils te ressemblent beaucoup. En espérant qu’ils aient ta générosité débordante. C’est une chance qu’ils ressemblent à leur maman :).\nEncore un petit bon pour. Bah oui, on n’en est qu’au 3ᵉ jour ^^',
    voucher: 'des papouilles (pas juste 5 min)',
    accent: 'gold',
    image: '/images/lou.JPG'
  },
  {
    day: 4,
    title: 'Notre 1ᵉʳ bébé',
    text: 'Et te voilà maman pour la 1ʳᵉ fois. Un moment magique. J’ai l’impression que c’était hier. Mais notre bébé a déjà bien grandi. 6 ans déjà.',
    accent: 'ivory',
    image: '/images/vic-bebe.JPG'
  },
  {
    day: 5,
    title: 'Disney en amoureux',
    text: 'Un moment (vomitif) magique. L’exemple de ta générosité sans limite. Tu me fais vivre des choses merveilleuses. Et pour ça : merci ♥',
    voucher: 'un massage',
    accent: 'burgundy',
    image: '/images/disney-1.JPG',
    imagePosition: '26% center'
  },
  {
    day: 6,
    title: 'Victor grandit',
    text: 'Notre petit blond grandit, notre histoire continue de s’écrire à 3. Plein de souvenirs.\nMoi Bictor !',
    accent: 'forest',
    image: '/images/vic.jpg'
  },
  {
    day: 7,
    title: 'Allez les Bleus !',
    text: 'Encore un moment de fou ! Voir pour la première fois l’équipe de France, et en plus aux JO. Et quel match ! C’était juste incroyable !',
    voucher: 'une surprise à gratter',
    accent: 'gold',
    video: '/images/basket.mp4'
  },
  {
    day: 8,
    title: 'Chapeau !',
    text: 'Ding ding ! Plus que 17 j avant Noël.\nNotre bébé a mis son plus beau chapeau dans son bain de mousse. Un peu de patience, aujourd’hui pas de bon pour !',
    accent: 'ivory',
    image: '/images/vic-chapeau.JPG'
  },
  {
    day: 9,
    title: 'Notre 2ᵉ bébé !',
    text: 'Léon, notre 2ᵉ bébé est là !\n2 fois plus de fatigue, mais 2 fois plus de bonheur. Encore un moment inoubliable dans notre vie. Et notre famille s’agrandit.',
    voucher: 'une soirée où tu décides ce qu’on fait',
    accent: 'burgundy',
    image: '/images/bebe-leon.jpg'
  },
  {
    day: 10,
    title: 'Déjà très complices',
    text: 'Les voir tous les 2, c’est ma plus grande réussite. Et c’est grâce à toi. Je t’aime.',
    accent: 'forest',
    image: '/images/vic-leon.jpg'
  },
  {
    day: 11,
    title: 'Grand frère',
    text: 'Il remplit déjà son rôle de grand frère ♥',
    voucher: 'une soirée jeux de société',
    accent: 'gold',
    image: '/images/vic-bib-leon.jpg'
  },
  {
    day: 12,
    title: 'Papy ♥',
    text: 'Je sais qu’il est super important pour toi. Victor a eu la chance de le connaître et de ne pas l’oublier. Il restera sa lune à lui.\nOn pense fort à lui.',
    accent: 'ivory',
    image: '/images/papy.JPG'
  },
  {
    day: 13,
    title: 'La piscine !',
    text: 'Toujours un bonheur de voir maman et son bébé Léon. Sa petite tête me fera toujours sourir.',
    voucher: 'une petite surprise à gratter',
    accent: 'burgundy',
    image: '/images/maman-leon-piscine.jpg'
  },
  {
    day: 14,
    title: 'Noël approche !',
    text: 'Toujours aussi complices dans vos bêtises tous les 2. Je vous aime fort.',
    accent: 'forest',
    image: '/images/maman-vic.jpg'
  },
  {
    day: 15,
    title: 'Belle et souriante',
    text: 'J’essaie de te le dire le plus souvent possible. Tu es belle, et j’ai beaucoup de chance d’avoir une femme comme toi à mes côtés.\nAujourd’hui un petit bon pour t’attend. Celui-ci sera à utiliser au cours de l’année 2027.',
    voucher: 'un brunch',
    accent: 'gold',
    image: '/images/maman-vic-2.jpg'
  },
  {
    day: 16,
    title: 'Une maman formidable',
    text: 'Une maman en or qui fera passer ses enfants avant tout et les gâtera toujours.',
    accent: 'ivory',
    image: '/images/3-famille.JPEG'
  },
  {
    day: 17,
    title: 'Une famille',
    text: 'Nous 2, puis nous 3, puis nous 4. Notre famille se construit. Grandit, et surtout ressemblera à ce qu’on a imaginé. Protéger et rendre heureux nos enfants.',
    voucher: 'un cadeau parfumé',
    accent: 'burgundy',
    image: '/images/4-famille.JPEG'
  },
  {
    day: 18,
    title: 'Noël approche !',
    text: 'Bébé Léon va vivre son premier Noël ! Et vu déjà les cadeaux qui s’entassent, il sera bien gâté. Hâte d’y être pourtant.\nUn petit bon qui nous fera du bien quand on en aura besoin.',
    voucher: 'un resto',
    accent: 'forest',
    image: '/images/maman-leon.jpg'
  },
  {
    day: 19,
    title: 'Lui aussi grandit !',
    text: 'Léon grandit trop vite. Je n’oublierai jamais la petite crevette qu’il était. Et même s’il ne dort pas, je l’aime fort. Je vous aime fort ♥',
    accent: 'gold',
    image: '/images/leon-lit.jpg'
  },
  {
    day: 20,
    title: 'Disney en famille',
    text: 'Et on remet ça ! Mais cette fois, le vivre à travers leurs yeux. C’était 2 fois plus magique ! Cet endroit a une place particulière pour moi. Je pourrais y passer des heures. Mais le vivre avec vous, c’était tellement trop bien. Encore un super week-end grâce à toi. MERCI ♥.\nJ’espère que ce bon cadeau te plaira ! J’avoue avoir pensé un peu à moi aussi.',
    voucher: 'un petit cadeau « pour nous »',
    accent: 'ivory',
    image: '/images/dinsey-2.jpg'
  },
  {
    day: 21,
    title: 'Les meilleures vacances',
    text: 'Je vais devoir encore le dire. Mais c’est encore grâce à toi. Des vacances inoubliables. Merci.',
    accent: 'burgundy',
    image: '/images/corse.jpg'
  },
  {
    day: 22,
    title: 'À jamais notre 1ᵉʳ',
    text: 'Il a grandi trop vite. Mais je me souviens comme si c’était hier. Devoir le porter partout. Ne pas oublier les 3 doudous. Bictor. On s’envole ! Je l’aime si fort.\nPS : dernier petit bon avec la case bonus du 25. Il faudra patienter un peu.',
    voucher: 'une surprise à gratter',
    accent: 'forest',
    image: '/images/lou-vic-moi.JPG'
  },
  {
    day: 23,
    title: 'Presque Noël',
    text: 'Coucou maman. Couvre-toi bien. Il fait froid dehors. Regarde-moi, j’ai mis ma cagoule.',
    voucher: 'une gourmandise de ton choix',
    accent: 'gold',
    image: '/images/cagoule.jpg'
  },
  {
    day: 24,
    title: 'Mes bêtises',
    text: 'Merci de me suivre dans toutes mes conneries. De me supporter quand je n’ai pas confiance en moi, quand je suis pessimiste. Et surtout de venir m’encourager pendant ces événements. Sans toi je ne serais sûrement pas un ch’triman et encore moins marathonien. Merci pour tout ce que tu fais pour moi. Je t’aime.',
    accent: 'ivory',
    image: '/images/betise.jpg'
  },
  {
    day: 25,
    title: 'Joyeux Noël',
    text: 'C’est Noël ! Alors je te souhaite un joyeux Noël ! Je sais que ce jour est important pour toi. Ce dernier bon pour sera un cadeau futur. Mais je tiens à l’honorer. J’espère que, même s’il n’est pas encore concret, il te plaira quand même.',
    voucher: 'un week-end en amoureux',
    accent: 'burgundy',
    image: '/images/mariage.JPG'
  }
]

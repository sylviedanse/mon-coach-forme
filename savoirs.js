// Découvertes du jour : catégorie | titre | texte | source (adresse, ou titre de la page Wikipédia).
// Chaque ligne a été contrôlée sur une source avant d'être ajoutée.
export const RUBRIQUES = { H: ['📜', 'Histoire'], S: ['🔬', 'Sciences'], N: ['🌿', 'Nature'], B: ['🇧🇷', 'Brésil'], A: ['🎨', 'Arts'], F: ['👑', 'Femmes inspirantes'], M: ['💬', 'Mots'], C: ['✨', 'Citation'] };
const RAW = `
F|Deux prix Nobel|Marie Curie est la première femme à recevoir un prix Nobel, en physique en 1903. Elle en reçoit un second, de chimie, en 1911. Elle reste la seule femme à en avoir reçu deux.|Marie Curie
F|Le premier programme|En 1843, Ada Lovelace publie des notes sur une machine à calculer imaginée par Charles Babbage. Elle y décrit un algorithme : elle est largement considérée comme la première programmeuse de l'histoire.|Ada Lovelace
F|Une star et une invention|L'actrice Hedy Lamarr invente en 1941, avec le compositeur George Antheil, un système pour coder des transmissions par radio. Le principe a trouvé plus tard des usages dans les télécommunications.|Hedy Lamarr
F|La photo 51|Rosalind Franklin étudie l'ADN avec des rayons X. Ses clichés jouent un rôle essentiel dans la découverte de sa forme en double hélice.|Rosalind Franklin
F|Des calculs pour l'espace|La mathématicienne Katherine Johnson calcule et vérifie des trajectoires pour la NASA. Avant son vol autour de la Terre en 1962, John Glenn demande qu'elle vérifie elle-même, à la main, les calculs de l'ordinateur.|Katherine Johnson
F|Planter des arbres|En 1977, la Kényane Wangari Maathai fonde le Mouvement de la ceinture verte, qui plante des millions d'arbres. En 2004, elle devient la première femme africaine à recevoir le prix Nobel de la paix.|Wangari Muta Maathai
F|Le tour du monde de Jeanne|Au XVIIIe siècle, Jeanne Barret embarque déguisée en homme avec l'expédition de Bougainville. Elle est la première femme connue à avoir fait le tour du monde.|https://www.rmg.co.uk/stories/maritime-history/jeanne-baret-first-woman-sail-around-world
F|Lhassa à 55 ans|En 1924, l'exploratrice Alexandra David-Néel est la première femme occidentale à atteindre Lhassa, capitale du Tibet. Elle a 55 ans. Elle vivra jusqu'à 100 ans.|Alexandra David-Néel
F|Au sommet de l'Everest|Le 16 mai 1975, la Japonaise Junko Tabei devient la première femme à atteindre le sommet de l'Everest.|Junko Tabei
F|Première femme dans l'espace|En juin 1963, Valentina Terechkova devient la première femme dans l'espace. Elle fait 48 fois le tour de la Terre.|Valentina Terechkova
F|De la scène au Panthéon|Joséphine Baker fut danseuse, chanteuse et résistante. Elle est entrée au Panthéon le 30 novembre 2021.|Joséphine Baker
F|Égales en droits|En 1791, Olympe de Gouges écrit la Déclaration des droits de la femme et de la citoyenne. Son premier article commence ainsi : « La Femme naît libre et demeure égale à l'homme en droits. »|https://villeparisis.fr/sites/villeparisis/files/document/Declaration_des_droits_de_la_femme_et_de_la_citoyenne.pdf
F|Le monde en 72 jours|En 1889, la journaliste Nellie Bly part faire le tour du monde, inspirée par le roman de Jules Verne. Elle le termine en 72 jours, en janvier 1890.|https://www.smithsonianmag.com/smart-news/nellie-blys-record-breaking-trip-around-world-was-to-her-surprise-race-180957910/
F|La chasseuse de fossiles|Au XIXe siècle, l'Anglaise Mary Anning découvre à Lyme Regis des fossiles de reptiles marins, dont le premier squelette complet de plésiosaure.|https://www.nhm.ac.uk/discover/mary-anning-unsung-hero.html
F|Dossard 261|En 1967, Kathrine Switzer court le marathon de Boston avec un dossard officiel. Un organisateur tente de l'arrêter en pleine course, mais elle va jusqu'au bout.|Kathrine Switzer
F|Rester assise pour changer le monde|Le 1er décembre 1955, à Montgomery, Rosa Parks refuse de céder sa place dans un bus. Son geste déclenche un boycott de 381 jours contre la ségrégation.|Rosa Parks
F|Nobel à 17 ans|En 2014, Malala Yousafzai reçoit le prix Nobel de la paix à 17 ans pour son combat en faveur de l'éducation des filles. Elle en est la plus jeune lauréate.|Malala Yousafzai
F|Un remède venu d'un vieux livre|La Chinoise Tu Youyou découvre l'artémisinine, un médicament contre le paludisme, en étudiant la médecine traditionnelle chinoise. Elle reçoit le prix Nobel de médecine en 2015.|https://www.nobelprize.org/prizes/medicine/2015/tu/facts/
B|Un nom couleur de braise|Le Brésil doit son nom à un arbre, le pau-brasil, dont le bois a la couleur de la braise.|Brésil
B|Le temple de la samba|À Rio, les écoles de samba défilent au Sambodrome. Il a été dessiné par l'architecte Oscar Niemeyer et inauguré en 1984.|Sambodrome Marquês de Sapucaí
B|Un Christ un peu français|La statue du Christ rédempteur domine Rio depuis 1931. Son sculpteur, Paul Landowski, était français.|https://www.ebsco.com/research-starters/arts-and-entertainment/christ-redeemer-statue
B|Une capitale en avion|Brasília a été inaugurée le 21 avril 1960. Vu du ciel, son plan rappelle la forme d'un avion.|Brasilia
B|Une danse de combat|La capoeira mêle combat, danse et musique. La ronde de capoeira est inscrite au patrimoine immatériel de l'Unesco depuis 2014.|Capoeira
B|La reine du carnaval|En 1899, la compositrice brésilienne Chiquinha Gonzaga écrit Ó Abre Alas, une célèbre marche de carnaval.|Chiquinha Gonzaga
B|Le droit de vote de Bertha|Scientifique et féministe, Bertha Lutz a joué un grand rôle dans la conquête du droit de vote des Brésiliennes, obtenu en 1932.|Bertha Lutz
B|Saudade|Ce mot portugais désigne un mélange de mélancolie, de nostalgie, de désir et d'espoir. Il est réputé difficile à traduire.|Saudade
N|Trois cœurs et du sang bleu|La pieuvre a trois cœurs. Son sang est bleuté, car la molécule qui y transporte l'oxygène contient du cuivre.|Pieuvre
N|Championne de voyage|La sterne arctique vole chaque année de l'Arctique à l'Antarctique et retour. C'est la plus longue migration connue du règne animal.|https://www.nationalgeographic.com/animals/birds/facts/arctic-tern
N|Marche arrière|Le colibri peut voler sur place et même en marche arrière.|https://www.smithsonianmag.com/blogs/national-museum-of-natural-history/2022/09/02/four-reasons-why-there-is-more-to-hummingbirds-than-meets-the-eye/
N|Le géant des mers|La baleine bleue peut atteindre une trentaine de mètres. Pourtant, elle se nourrit surtout de krill, de minuscules crustacés.|Baleine bleue
N|La danse des abeilles|L'abeille indique à ses sœurs où trouver des fleurs en dansant. Karl von Frisch, qui a décrypté cette danse, a reçu le prix Nobel en 1973.|https://www.nobelprize.org/prizes/medicine/1973/frisch/facts/
N|Presque indestructible|Le tardigrade mesure environ un millimètre au plus. Il peut survivre un temps au vide de l'espace.|Tardigrada
N|Une alliance sous nos pieds|La plupart des plantes vivent associées à des champignons du sol. Le champignon les aide à puiser l'eau et les minéraux, la plante lui donne des sucres.|Mycorhize
N|Un bec climatiseur|Le grand bec du toucan toco l'aide à réguler la température de son corps.|Toucan toco
S|Un jour plus long qu'une année|Vénus met environ 243 jours terrestres à tourner sur elle-même, et environ 225 à faire le tour du Soleil.|Vénus (planète)
S|Une lumière venue du passé|La lumière du Soleil met un peu plus de 8 minutes à nous parvenir. Nous le voyons donc tel qu'il était il y a 8 minutes.|Soleil
S|La Lune s'éloigne|La Lune s'éloigne de la Terre d'environ 3,8 centimètres par an.|Lune
S|Un message pour les étoiles|Lancées en 1977, les sondes Voyager emportent un disque doré avec des sons de la Terre et des salutations en 55 langues.|Voyager Golden Record
S|Un oubli qui sauve des vies|En 1928, Alexander Fleming remarque qu'une moisissure empêche des bactéries de pousser dans une de ses boîtes de culture. C'est le début de la pénicilline.|Alexander Fleming
S|206 os|Le squelette humain adulte compte en général 206 os. Un bébé en a davantage : certains se soudent en grandissant.|Squelette humain
S|Six points pour lire|Devenu aveugle dans son enfance, Louis Braille met au point, vers 15 ans, le système d'écriture en points saillants qui porte son nom.|https://www.nationalgeographic.com/history/article/louis-braille-writing-system-creator
H|La grotte des adolescents|En septembre 1940, quatre jeunes gens découvrent la grotte de Lascaux et ses peintures préhistoriques.|Grotte de Lascaux
H|La clé des hiéroglyphes|La pierre de Rosette, découverte en 1799, porte le même texte en trois écritures. Elle aide Champollion à déchiffrer les hiéroglyphes en 1822.|https://www.smithsonianmag.com/history/rosetta-stone-hieroglyphs-champollion-decipherment-egypt-180980834/
H|Les Françaises votent|En France, les femmes obtiennent le droit de vote le 21 avril 1944. Elles votent pour la première fois le 29 avril 1945.|Droit de vote des femmes
H|27 ans de prison|Nelson Mandela a passé 27 ans en prison. En 1994, il devient le premier président noir d'Afrique du Sud.|Nelson Mandela
H|La plus haute du monde|La tour Eiffel a été construite pour l'Exposition universelle de 1889. Elle est restée la plus haute structure du monde jusqu'en 1930, quand le Chrysler Building l'a dépassée à New York.|Tour Eiffel
H|Un palais par amour|Le Taj Mahal, en Inde, est un mausolée que l'empereur Shâh Jahân fit construire en mémoire de son épouse Mumtaz Mahal.|Taj Mahal
H|La cité des nuages|Machu Picchu, au Pérou, a été bâtie par les Incas au XVe siècle, à plus de 2 400 mètres d'altitude.|Machu Picchu
A|Le vol de la Joconde|En 1911, la Joconde est volée au Louvre par un vitrier italien, Vincenzo Peruggia. Elle est retrouvée en Italie en 1913.|La Joconde
A|Peindre allongée|Après un grave accident de bus en 1925, Frida Kahlo se met à peindre depuis son lit, à l'aide d'un miroir.|Frida Kahlo
A|Une nuit étoilée|Vincent van Gogh peint La Nuit étoilée en 1889, pendant son séjour à l'asile de Saint-Rémy-de-Provence.|https://www.moma.org/collection/works/79802
A|Un jardin devenu tableau|Claude Monet a peint environ 250 tableaux de nymphéas, inspirés par le jardin de sa maison de Giverny.|Les Nymphéas
A|Réparer avec de l'or|Le kintsugi est un art japonais qui répare les poteries cassées avec de la laque et de la poudre d'or. On ne cache pas la cassure : elle fait partie de l'histoire de l'objet.|Kintsugi
A|Un triomphe sans l'entendre|Beethoven était devenu sourd quand sa Neuvième Symphonie fut jouée pour la première fois, à Vienne, en 1824.|https://www.history.com/this-day-in-history/may-7/beethoven-ninth-symphony-debuts-vienna
M|D'où vient « robot » ?|Le mot « robot » apparaît en 1920 dans une pièce de théâtre de l'écrivain tchèque Karel Čapek. Il vient d'un mot qui évoque la corvée.|Robot
M|Sérendipité|C'est l'art de faire une découverte par un heureux hasard. Le mot fut inventé en anglais par Horace Walpole en 1754, d'après un conte persan.|Sérendipité
C|Devenir soi|« On ne naît pas femme : on le devient. » Simone de Beauvoir, Le Deuxième Sexe, 1949.|Le Deuxième Sexe
C|Voir avec le cœur|« On ne voit bien qu'avec le cœur. L'essentiel est invisible pour les yeux. » Antoine de Saint-Exupéry, Le Petit Prince, 1943.|Le Petit Prince
C|Cultiver son jardin|« Il faut cultiver notre jardin. » Voltaire, Candide, 1759.|Candide
C|Partir à point|« Rien ne sert de courir ; il faut partir à point. » Jean de La Fontaine, Le Lièvre et la Tortue.|Le Lièvre et la Tortue (La Fontaine)
C|Patience|« Patience et longueur de temps font plus que force ni que rage. » Jean de La Fontaine, Le Lion et le Rat.|Le Lion et le Rat
C|Les raisons du cœur|« Le cœur a ses raisons, que la raison ne connaît point. » Blaise Pascal, Pensées.|https://www.vatican.va/content/francesco/fr/apost_letters/documents/20230619-sublimitas-et-miseria-hominis.pdf
`;
export const SAVOIRS = RAW.trim().split('\n').map((l) => { const [c, titre, texte, page] = l.split('|'); return { c, titre, texte, url: page.startsWith('https://') ? page : `https://fr.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, '_'))}` }; });
/** Un ordre mélangé mais fixe : aucune répétition avant d'avoir tout lu. */
export const savoirDuJour = (n) => SAVOIRS[(((n * 23) % SAVOIRS.length) + SAVOIRS.length) % SAVOIRS.length];

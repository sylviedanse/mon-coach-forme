// Aliments : nom | portion simple | calories de la portion | emoji | protéines glucides lipides (en grammes, pour la portion)
// Valeurs moyennes arrondies : elles servent de repère, pas de mesure exacte.
const RAW = `
Baguette|1 morceau (50 g)|135|🥖|4.5 28 0.6
Pain complet|1 tranche (40 g)|95|🍞|3.7 17 0.8
Pain de mie|1 tranche (28 g)|75|🍞|2.2 14 1.1
Biscotte|1 biscotte (environ 10 g)|40|🍞|1 7.5 0.6
Croissant|1 croissant (environ 60 g)|240|🥐|4.5 26 13
Pain au chocolat|1 pain au chocolat (environ 70 g)|290|🥐|5.5 32 15.5
Brioche|1 tranche (35 g)|130|🍞|2.9 18 5
Pão de queijo|1 petite boule (30 g)|90|🧀|2 10.5 4.3
Muesli|1 petit bol (45 g)|170|🥣|4.5 28 4
Flocons d'avoine|4 cuillères à soupe (40 g)|150|🥣|5.2 24 2.8
Céréales au chocolat|1 petit bol (30 g)|115|🥣|2.3 24 1
Crêpe nature|1 crêpe (environ 50 g)|110|🥞|3.7 14 4.2
Crêpe au sucre|1 crêpe (environ 60 g)|150|🥞|3.7 24 4.2
Crêpe pâte à tartiner|1 crêpe (environ 70 g)|210|🥞|4.7 25 10
Pancake|1 pancake (environ 40 g)|90|🥞|2.5 12 3.3
Beurre|1 noisette (10 g)|75|🧈|0.1 0.1 8.2
Confiture|1 cuillère à soupe (20 g)|50|🍓|0.1 12 0
Miel|1 cuillère à café (8 g)|25|🍯|0 6.5 0
Pâte à tartiner chocolat|1 cuillère à soupe (20 g)|108|🍫|1.3 11.5 6.2
Beurre de cacahuète|1 cuillère à soupe (15 g)|95|🥜|3.8 2.2 7.7
Sucre|1 morceau (environ 5 g)|20|🧊|0 5 0
Pomme|1 pomme (environ 150 g)|80|🍎|0.4 18 0.3
Banane|1 banane (environ 115 g)|105|🍌|1.3 24 0.4
Orange|1 orange (environ 150 g)|70|🍊|1.3 14 0.2
Clémentines|2 clémentines (environ 150 g)|70|🍊|1.2 14.5 0.3
Poire|1 poire (environ 150 g)|85|🍐|0.6 18.5 0.3
Pêche|1 pêche (environ 130 g)|55|🍑|1.2 11 0.3
Abricots|3 abricots (environ 130 g)|60|🍑|1.4 12 0.3
Kiwi|1 kiwi (environ 75 g)|45|🥝|0.9 9 0.5
Fraises|1 bol (150 g)|50|🍓|1.1 9 0.4
Framboises|1 petit bol (125 g)|60|🍓|1.5 7 0.8
Raisin|1 petite grappe (125 g)|88|🍇|0.9 20 0.3
Melon|1/2 melon (environ 250 g)|80|🍈|1.6 17 0.4
Pastèque|1 tranche (250 g)|80|🍉|1.5 18 0.4
Mangue|1/2 mangue (environ 140 g)|90|🥭|1 20 0.5
Ananas|2 tranches (150 g)|78|🍍|0.8 18 0.2
Avocat|1/2 avocat (environ 80 g)|160|🥑|2 2 15
Açaí en bol|1 bol garni (300 g)|400|🫐|5 62 14
Dattes|2 dattes (environ 40 g)|110|🌴|0.7 26 0.1
Compote sans sucre ajouté|1 pot (100 g)|52|🍎|0.3 11.5 0.2
Salade verte|1 assiette (environ 80 g)|15|🥬|1 1.5 0.2
Tomate|1 tomate (environ 120 g)|22|🍅|1 3.5 0.3
Tomates cerises|10 tomates (environ 120 g)|30|🍅|1.3 5 0.4
Concombre|1/2 concombre (environ 150 g)|20|🥒|0.9 3 0.2
Carottes râpées avec sauce|1 portion (100 g)|90|🥕|0.8 7 6
Carottes cuites|1 portion (150 g)|50|🥕|1 9 0.3
Brocoli|1 portion (150 g)|50|🥦|4 4.5 0.6
Haricots verts|1 portion (150 g)|45|🫛|2.7 6 0.3
Petits pois|1 portion (150 g)|110|🫛|8 14 0.7
Courgette|1 portion (150 g)|30|🥒|1.8 4 0.4
Épinards|1 portion (150 g)|40|🥬|4.5 2 0.6
Chou-fleur|1 portion (150 g)|38|🥦|2.8 4 0.5
Champignons|1 portion (100 g)|28|🍄|3 2.5 0.4
Poivron|1 poivron (environ 150 g)|40|🫑|1.3 7 0.4
Ratatouille|1 portion (200 g)|140|🍆|2.4 12 8.5
Maïs|3 cuillères à soupe (75 g)|70|🌽|2.1 12.5 1.1
Légumes grillés à l'huile|1 portion (150 g)|130|🍆|2.2 10 8.5
Soupe de légumes|1 bol (250 ml)|90|🍲|2.2 12.5 3
Gaspacho|1 verre (200 ml)|85|🍅|1.6 8 5
Pâtes cuites|1 assiette (200 g)|300|🍝|10 60 1.5
Riz cuit|1 assiette (180 g)|235|🍚|4.5 51 0.5
Semoule cuite|1 assiette (180 g)|230|🍚|7.5 47 0.5
Quinoa cuit|1 assiette (180 g)|215|🍚|8 38 3.4
Pommes de terre vapeur|3 petites (200 g)|160|🥔|3.6 34 0.2
Purée de pommes de terre|1 portion (200 g)|200|🥔|4 28 8
Frites|1 portion (150 g)|430|🍟|5 54 21
Pommes de terre sautées|1 portion (200 g)|300|🥔|4.5 40 13
Lentilles cuites|1 portion (200 g)|230|🫘|18 33 1
Pois chiches cuits|1 portion (150 g)|220|🫘|13 28 4
Haricots rouges cuits|1 portion (150 g)|185|🫘|13 26 0.8
Blanc de poulet|1 filet (125 g)|190|🍗|37 0 4.5
Cuisse de poulet avec peau|1 cuisse (environ 130 g)|280|🍗|30 0 17.5
Dinde|1 escalope (125 g)|170|🍗|36 0 2.7
Nuggets de poulet|6 nuggets (environ 110 g)|290|🍗|16 18 17
Steak haché 5 %|1 steak (100 g cuit)|155|🥩|26 0 5.5
Steak haché 15 %|1 steak (100 g cuit)|235|🥩|25 0 15
Bifteck|1 pièce (125 g)|215|🥩|34 0 8.5
Côte de porc|1 côte (125 g)|280|🥩|34 0 16
Jambon blanc|1 tranche (45 g)|50|🍖|9 0.4 1.3
Jambon cru|2 tranches (40 g)|90|🍖|11 0.2 5
Saucisse|1 saucisse (100 g)|300|🌭|16 1.5 25.5
Merguez|1 merguez (55 g)|165|🌭|9 0.8 14
Saucisson sec|5 tranches (30 g)|125|🥓|8 0.6 10
Lardons|1 poignée (50 g)|135|🥓|9 0.4 11
Pâté|1 tranche (40 g)|130|🍖|6 1.5 11
Saumon|1 pavé (125 g)|255|🐟|27 0 16
Saumon fumé|2 tranches (70 g)|125|🐟|15.5 0.3 7
Cabillaud|1 filet (150 g)|130|🐟|30 0 1
Poisson pané|2 bâtonnets (environ 60 g)|125|🐟|7 11 6
Thon en boîte nature|1 petite boîte (100 g)|115|🐟|26 0 1
Sardines à l'huile|1 petite boîte (90 g)|190|🐟|21 0 11.5
Crevettes|1 portion (100 g)|95|🦐|21 0.3 1
Œuf dur|1 œuf (environ 50 g)|75|🥚|6.3 0.4 5.2
Œuf au plat|1 œuf (environ 50 g)|100|🍳|6.5 0.4 8
Omelette|2 œufs (environ 110 g)|210|🍳|13 0.8 17
Tofu|1 portion (125 g)|170|🧊|17 2.5 10
Steak végétal|1 steak (90 g)|180|🌱|14 10 9
Falafels|4 falafels (environ 80 g)|230|🧆|7.5 21 12
Houmous|2 cuillères à soupe (50 g)|150|🥣|3.7 6 12
Yaourt nature|1 pot (125 g)|75|🥛|5 6.5 3
Yaourt nature 0 %|1 pot (125 g)|50|🥛|5.5 6.5 0.2
Yaourt aux fruits|1 pot (125 g)|115|🥛|4.3 17 3
Skyr nature|1 pot (150 g)|90|🥛|16 6 0.3
Fromage blanc|1 pot (100 g)|75|🥛|7.3 3.8 3.2
Petit-suisse|1 petit-suisse (60 g)|80|🥛|5.5 2 5.5
Lait demi-écrémé|1 verre (200 ml)|92|🥛|6.6 9.6 3.2
Boisson soja nature|1 verre (200 ml)|80|🥛|7 3 4.2
Camembert|1 part (30 g)|85|🧀|6.2 0.1 6.6
Emmental|1 morceau (30 g)|112|🧀|8.4 0.1 8.7
Comté|1 morceau (30 g)|125|🧀|8 0.1 10.3
Fromage de chèvre|1 morceau (30 g)|90|🧀|5.5 0.3 7.3
Mozzarella|1/2 boule (62 g)|155|🧀|11 1 12
Feta|1 morceau (30 g)|80|🧀|4.5 0.4 6.7
Fromage râpé|1 poignée (20 g)|75|🧀|5.6 0.1 5.8
Crème fraîche|1 cuillère à soupe (15 g)|45|🥛|0.4 0.5 4.5
Huile d'olive|1 cuillère à soupe (environ 10 g)|90|🫒|0 0 10
Vinaigrette|1 cuillère à soupe (environ 15 g)|70|🥗|0.1 0.6 7.5
Mayonnaise|1 cuillère à soupe (environ 15 g)|105|🥚|0.2 0.3 11.4
Ketchup|1 cuillère à soupe (environ 15 g)|17|🍅|0.2 3.9 0
Olives|10 olives (environ 30 g)|45|🫒|0.4 0.3 4.6
Amandes|1 petite poignée (25 g)|155|🥜|5.5 2 13.3
Noix|5 noix (25 g)|175|🥜|3.8 1.8 16.7
Cacahuètes|1 petite poignée (30 g)|185|🥜|7.5 4.5 15
Chips|1 petit bol (30 g)|160|🥔|1.9 16 9.8
Pop-corn|1 grand bol (30 g)|135|🍿|2.7 17 6.2
Pizza margherita|1 pizza entière (environ 350 g)|850|🍕|36 110 29
Pizza 4 fromages|1 pizza entière (environ 400 g)|1050|🍕|48 108 47
Pizza|1 part (environ 90 g)|220|🍕|9 28 8
Hamburger|1 hamburger simple (environ 105 g)|260|🍔|13 31 9.5
Cheeseburger|1 cheeseburger (environ 115 g)|300|🍔|16 31 12.5
Grand burger|1 burger garni (environ 215 g)|550|🍔|27 43 30
Kebab|1 sandwich sans frites (environ 330 g)|700|🥙|36 62 34
Tacos français|1 tacos taille moyenne (environ 400 g)|900|🌯|42 88 42
Sandwich jambon-beurre|1 sandwich (environ 190 g)|480|🥖|20 61 17
Sandwich poulet crudités|1 sandwich (environ 210 g)|450|🥪|24 54 15
Croque-monsieur|1 croque (environ 140 g)|350|🥪|19 29 17.5
Quiche lorraine|1 part (150 g)|400|🥧|13 27 26.5
Salade composée|1 grande assiette (environ 300 g)|400|🥗|16 20 28
Salade César|1 grande assiette (environ 300 g)|500|🥗|30 22 32
Taboulé|1 portion (150 g)|230|🥗|5.5 33 8
Lasagnes bolognaise|1 part (300 g)|420|🍝|22 40 19
Pâtes bolognaise|1 assiette (300 g)|430|🍝|22 53 14
Pâtes carbonara|1 assiette (300 g)|560|🍝|23 58 26
Gratin dauphinois|1 part (200 g)|310|🥔|6.5 27 19.5
Hachis parmentier|1 part (300 g)|390|🥔|21 36 18
Couscous garni|1 assiette (400 g)|600|🍲|35 66 21
Paella|1 assiette (350 g)|530|🥘|31 64 16
Chili con carne|1 assiette (300 g)|360|🌶️|25 28 15
Curry de poulet et riz|1 assiette (400 g)|580|🍛|34 68 19
Feijoada et riz|1 assiette (400 g)|650|🫘|35 67 26
Riz et haricots brésiliens|1 assiette (300 g)|370|🍛|12 66 5
Coxinha|1 pièce (80 g)|220|🍗|9 23 10
Riz cantonais|1 assiette (250 g)|400|🍚|12 61 12
Nems|2 nems (environ 120 g)|270|🥢|9 25 15
Sushis|6 pièces (environ 180 g)|290|🍣|14 45 5.5
Makis|6 pièces (environ 110 g)|170|🍣|6 30 2.6
Poke bowl saumon|1 bol (environ 450 g)|620|🍣|31 74 22
Bo bun|1 bol (environ 500 g)|600|🍜|30 74 20
Raclette complète|1 assiette (environ 450 g)|950|🧀|48 48 63
Chocolat noir|2 carrés (20 g)|112|🍫|1.7 8.5 7.8
Chocolat au lait|2 carrés (20 g)|108|🍫|1.5 11.5 6.2
Barre chocolatée|1 barre (50 g)|240|🍫|2.5 32 11
Biscuits au chocolat|2 biscuits (25 g)|125|🍪|1.6 16 6
Cookie|1 gros cookie (60 g)|290|🍪|3.5 37 14
Madeleine|1 madeleine (25 g)|110|🍪|1.5 13.5 5.5
Gâteau au chocolat|1 part (80 g)|330|🍰|5 37 18
Gâteau au yaourt|1 part (80 g)|290|🍰|4.8 39 12.5
Tarte aux pommes|1 part (125 g)|300|🥧|3.5 42 13
Éclair au chocolat|1 éclair (environ 100 g)|260|🍫|5.5 34 11
Brigadeiro|1 boule (20 g)|80|🍬|1.3 12 2.9
Mousse au chocolat|1 pot (60 g)|190|🍮|3.5 19 11
Crème dessert|1 pot (100 g)|130|🍮|3.2 20.5 3.8
Glace|1 boule (50 g)|110|🍨|2 13 5.5
Sorbet|1 boule (50 g)|65|🍧|0.3 15.5 0.1
Cône glacé|1 cône (environ 80 g)|230|🍦|3 29 11.5
Bonbons|5 bonbons (30 g)|105|🍬|1.2 25 0
Eau|1 verre (environ 200 ml)|0|💧|0 0 0
Café sans sucre|1 tasse (environ 100 ml)|2|☕|0.2 0.1 0
Thé sans sucre|1 tasse (environ 200 ml)|1|🍵|0 0.2 0
Café au lait|1 tasse (200 ml)|50|☕|3.4 5 1.7
Cappuccino|1 tasse (200 ml)|90|☕|4.5 9 4
Chocolat chaud|1 bol (250 ml)|190|☕|8 26 6
Jus d'orange|1 verre (200 ml)|88|🍊|1.4 19 0.2
Smoothie aux fruits|1 verre (250 ml)|140|🥤|1.2 32 0.5
Eau de coco|1 verre (200 ml)|40|🥥|0.4 9 0.2
Cola|1 canette (330 ml)|139|🥤|0 35 0
Cola sans sucre|1 canette (330 ml)|1|🥤|0 0.1 0
Limonade|1 verre (200 ml)|75|🥤|0 18.5 0
Thé glacé|1 canette (330 ml)|85|🥤|0 21 0
Vin|1 verre (125 ml)|105|🍷|0.1 0.5 0
Bière|1 verre (250 ml)|110|🍺|1 7 0
Champagne|1 coupe (100 ml)|80|🥂|0.1 1.5 0
Caïpirinha|1 verre (environ 150 ml)|230|🍹|0.1 15 0
`;
export const FOODS = RAW.trim().split('\n').map((l) => {
  const [name, portion, kcal, e, m] = l.split('|'), [p, g, li] = m.split(' ').map(Number);
  return { name, portion, kcal: Number(kcal), e, m: { p, g, l: li } };
});

export const PHRASES = [
  "Un petit pas aujourd'hui, c'est déjà un vrai pas.",
  'Pas besoin d’être parfaite : être là, ça compte.',
  'Tu avances à ton rythme, et c’est le bon.',
  'Ton corps est ton allié. Merci à lui !',
  'Aujourd’hui, on vise le plaisir de bouger.',
  'Chaque jour est une nouvelle partie. À toi de jouer !',
  'La régularité, c’est ton super-pouvoir.',
  'Une journée compliquée n’efface pas tes progrès.',
  'Mange avec plaisir, bouge avec joie.',
  'Tu apprends quelque chose chaque jour. Bravo !',
  'Doucement, mais sûrement : ça marche.',
  'Prends soin de toi comme de ta meilleure amie.',
  'Respire, souris, on y va ensemble.',
  'Se reposer fait partie de l’aventure.',
  'Tu as déjà fait le plus dur : commencer.',
  'Mets ta musique préférée et laisse-toi porter.',
  'Les petites habitudes font les grandes histoires.',
  'Il n’y a pas d’aliment interdit, juste des choix.',
  'Tu es plus forte que tu ne le crois.',
  'Écoute ta faim : elle te parle.',
  'Un verre d’eau, un sourire, et c’est parti !',
  'La balance ne mesure ni ton énergie ni ta valeur.',
  'Dix minutes, c’est toujours mieux que zéro.',
  'Sois fière du chemin, pas seulement de l’arrivée.',
  'Ton énergie d’aujourd’hui suffit.',
  'On garde le cap, sans se presser.',
  'Fais-toi confiance, tu sais faire.',
  'Aujourd’hui aussi, tu mérites de bien manger.',
];

export const DEFIS = [
  ['💃', 'Danse sur une chanson que tu adores'],
  ['🚶‍♀️', 'Marche 10 minutes dehors'],
  ['💧', 'Bois un grand verre d’eau en te levant'],
  ['🍓', 'Ajoute un fruit que tu aimes à ta journée'],
  ['🧘‍♀️', 'Étire-toi pendant 3 minutes'],
  ['🪜', 'Prends les escaliers une fois'],
  ['🥕', 'Ajoute un légume coloré à un repas'],
  ['😴', 'Pose ton téléphone 30 minutes avant de dormir'],
  ['🌬️', 'Fais 5 grandes respirations'],
  ['🍽️', 'Savoure un repas sans écran'],
  ['🦩', 'Tiens 20 secondes sur chaque pied'],
  ['🎶', 'Apprends un pas de samba'],
  ['☀️', 'Prends 10 minutes de lumière du jour'],
  ['🪑', 'Lève-toi et assieds-toi 10 fois'],
  ['📞', 'Marche pendant un appel'],
  ['🧑‍🍳', 'Cuisine quelque chose qui te fait envie'],
  ['✨', 'Note une chose dont tu es fière'],
  ['🌿', 'Goûte une épice ou une herbe nouvelle'],
  ['🧱', 'Fais 8 pompes contre un mur'],
  ['🛋️', 'Accorde-toi 15 minutes de vrai repos'],
  ['🤸‍♀️', 'Fais rouler tes épaules 10 fois'],
  ['🥜', 'Prends une collation qui te cale bien'],
  ['🚲', 'Fais un petit trajet à pied ou à vélo'],
];

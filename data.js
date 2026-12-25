// Aliments : nom | portion simple | calories de la portion | emoji
// Valeurs moyennes arrondies : elles servent de repère, pas de mesure exacte.
const RAW = `
Baguette|1 morceau (50 g)|135|🥖
Pain complet|1 tranche (40 g)|95|🍞
Pain de mie|1 tranche (28 g)|75|🍞
Biscotte|1 biscotte|40|🍞
Croissant|1 croissant|240|🥐
Pain au chocolat|1 pain au chocolat|290|🥐
Brioche|1 tranche (35 g)|130|🍞
Pão de queijo|1 petite boule (30 g)|90|🧀
Muesli|1 petit bol (45 g)|170|🥣
Flocons d'avoine|4 cuillères à soupe (40 g)|150|🥣
Céréales au chocolat|1 petit bol (30 g)|115|🥣
Crêpe nature|1 crêpe|110|🥞
Crêpe au sucre|1 crêpe|150|🥞
Crêpe pâte à tartiner|1 crêpe|210|🥞
Pancake|1 pancake|90|🥞
Beurre|1 noisette (10 g)|75|🧈
Confiture|1 cuillère à soupe (20 g)|50|🍓
Miel|1 cuillère à café (8 g)|25|🍯
Pâte à tartiner chocolat|1 cuillère à soupe (20 g)|108|🍫
Beurre de cacahuète|1 cuillère à soupe (15 g)|95|🥜
Sucre|1 morceau|20|🧊
Pomme|1 pomme|80|🍎
Banane|1 banane|105|🍌
Orange|1 orange|70|🍊
Clémentines|2 clémentines|70|🍊
Poire|1 poire|85|🍐
Pêche|1 pêche|55|🍑
Abricots|3 abricots|60|🍑
Kiwi|1 kiwi|45|🥝
Fraises|1 bol (150 g)|50|🍓
Framboises|1 petit bol (125 g)|60|🍓
Raisin|1 petite grappe (125 g)|88|🍇
Melon|1/2 melon|80|🍈
Pastèque|1 tranche (250 g)|80|🍉
Mangue|1/2 mangue|90|🥭
Ananas|2 tranches (150 g)|78|🍍
Avocat|1/2 avocat|160|🥑
Açaí en bol|1 bol garni (300 g)|400|🫐
Dattes|2 dattes|110|🌴
Compote sans sucre ajouté|1 pot (100 g)|52|🍎
Salade verte|1 assiette|15|🥬
Tomate|1 tomate|22|🍅
Tomates cerises|10 tomates|30|🍅
Concombre|1/2 concombre|20|🥒
Carottes râpées avec sauce|1 portion (100 g)|90|🥕
Carottes cuites|1 portion (150 g)|50|🥕
Brocoli|1 portion (150 g)|50|🥦
Haricots verts|1 portion (150 g)|45|🫛
Petits pois|1 portion (150 g)|110|🫛
Courgette|1 portion (150 g)|30|🥒
Épinards|1 portion (150 g)|40|🥬
Chou-fleur|1 portion (150 g)|38|🥦
Champignons|1 portion (100 g)|28|🍄
Poivron|1 poivron|40|🫑
Ratatouille|1 portion (200 g)|140|🍆
Maïs|3 cuillères à soupe (75 g)|70|🌽
Légumes grillés à l'huile|1 portion (150 g)|130|🍆
Soupe de légumes|1 bol (250 ml)|90|🍲
Gaspacho|1 verre (200 ml)|85|🍅
Pâtes cuites|1 assiette (200 g)|300|🍝
Riz cuit|1 assiette (180 g)|235|🍚
Semoule cuite|1 assiette (180 g)|230|🍚
Quinoa cuit|1 assiette (180 g)|215|🍚
Pommes de terre vapeur|3 petites (200 g)|160|🥔
Purée de pommes de terre|1 portion (200 g)|200|🥔
Frites|1 portion (150 g)|430|🍟
Pommes de terre sautées|1 portion (200 g)|300|🥔
Lentilles cuites|1 portion (200 g)|230|🫘
Pois chiches cuits|1 portion (150 g)|220|🫘
Haricots rouges cuits|1 portion (150 g)|185|🫘
Blanc de poulet|1 filet (125 g)|190|🍗
Cuisse de poulet avec peau|1 cuisse|280|🍗
Dinde|1 escalope (125 g)|170|🍗
Nuggets de poulet|6 nuggets|290|🍗
Steak haché 5 %|1 steak (100 g cuit)|155|🥩
Steak haché 15 %|1 steak (100 g cuit)|235|🥩
Bifteck|1 pièce (125 g)|215|🥩
Côte de porc|1 côte (125 g)|280|🥩
Jambon blanc|1 tranche (45 g)|50|🍖
Jambon cru|2 tranches (40 g)|90|🍖
Saucisse|1 saucisse (100 g)|300|🌭
Merguez|1 merguez (55 g)|165|🌭
Saucisson sec|5 tranches (30 g)|125|🥓
Lardons|1 poignée (50 g)|135|🥓
Pâté|1 tranche (40 g)|130|🍖
Saumon|1 pavé (125 g)|255|🐟
Saumon fumé|2 tranches (70 g)|125|🐟
Cabillaud|1 filet (150 g)|130|🐟
Poisson pané|2 bâtonnets|125|🐟
Thon en boîte nature|1 petite boîte (100 g)|115|🐟
Sardines à l'huile|1 petite boîte (90 g)|190|🐟
Crevettes|1 portion (100 g)|95|🦐
Œuf dur|1 œuf|75|🥚
Œuf au plat|1 œuf|100|🍳
Omelette|2 œufs|210|🍳
Tofu|1 portion (125 g)|170|🧊
Steak végétal|1 steak (90 g)|180|🌱
Falafels|4 falafels|230|🧆
Houmous|2 cuillères à soupe (50 g)|150|🥣
Yaourt nature|1 pot (125 g)|75|🥛
Yaourt nature 0 %|1 pot (125 g)|50|🥛
Yaourt aux fruits|1 pot (125 g)|115|🥛
Skyr nature|1 pot (150 g)|90|🥛
Fromage blanc|1 pot (100 g)|75|🥛
Petit-suisse|1 petit-suisse (60 g)|80|🥛
Lait demi-écrémé|1 verre (200 ml)|92|🥛
Boisson soja nature|1 verre (200 ml)|80|🥛
Camembert|1 part (30 g)|85|🧀
Emmental|1 morceau (30 g)|112|🧀
Comté|1 morceau (30 g)|125|🧀
Fromage de chèvre|1 morceau (30 g)|90|🧀
Mozzarella|1/2 boule (62 g)|155|🧀
Feta|1 morceau (30 g)|80|🧀
Fromage râpé|1 poignée (20 g)|75|🧀
Crème fraîche|1 cuillère à soupe (15 g)|45|🥛
Huile d'olive|1 cuillère à soupe|90|🫒
Vinaigrette|1 cuillère à soupe|70|🥗
Mayonnaise|1 cuillère à soupe|105|🥚
Ketchup|1 cuillère à soupe|17|🍅
Olives|10 olives|45|🫒
Amandes|1 petite poignée (25 g)|155|🥜
Noix|5 noix (25 g)|175|🥜
Cacahuètes|1 petite poignée (30 g)|185|🥜
Chips|1 petit bol (30 g)|160|🥔
Pop-corn|1 grand bol (30 g)|135|🍿
Pizza margherita|1 pizza entière|850|🍕
Pizza 4 fromages|1 pizza entière|1050|🍕
Pizza|1 part|220|🍕
Hamburger|1 hamburger simple|260|🍔
Cheeseburger|1 cheeseburger|300|🍔
Grand burger|1 burger garni|550|🍔
Kebab|1 sandwich sans frites|700|🥙
Tacos français|1 tacos taille moyenne|900|🌯
Sandwich jambon-beurre|1 sandwich|480|🥖
Sandwich poulet crudités|1 sandwich|450|🥪
Croque-monsieur|1 croque|350|🥪
Quiche lorraine|1 part (150 g)|400|🥧
Salade composée|1 grande assiette|400|🥗
Salade César|1 grande assiette|500|🥗
Taboulé|1 portion (150 g)|230|🥗
Lasagnes bolognaise|1 part (300 g)|420|🍝
Pâtes bolognaise|1 assiette (300 g)|430|🍝
Pâtes carbonara|1 assiette (300 g)|560|🍝
Gratin dauphinois|1 part (200 g)|310|🥔
Hachis parmentier|1 part (300 g)|390|🥔
Couscous garni|1 assiette (400 g)|600|🍲
Paella|1 assiette (350 g)|530|🥘
Chili con carne|1 assiette (300 g)|360|🌶️
Curry de poulet et riz|1 assiette (400 g)|580|🍛
Feijoada et riz|1 assiette (400 g)|650|🫘
Riz et haricots brésiliens|1 assiette (300 g)|370|🍛
Coxinha|1 pièce (80 g)|220|🍗
Riz cantonais|1 assiette (250 g)|400|🍚
Nems|2 nems|270|🥢
Sushis|6 pièces|290|🍣
Makis|6 pièces|170|🍣
Poke bowl saumon|1 bol|620|🍣
Bo bun|1 bol|600|🍜
Raclette complète|1 assiette|950|🧀
Chocolat noir|2 carrés (20 g)|112|🍫
Chocolat au lait|2 carrés (20 g)|108|🍫
Barre chocolatée|1 barre (50 g)|240|🍫
Biscuits au chocolat|2 biscuits (25 g)|125|🍪
Cookie|1 gros cookie (60 g)|290|🍪
Madeleine|1 madeleine (25 g)|110|🍪
Gâteau au chocolat|1 part (80 g)|330|🍰
Gâteau au yaourt|1 part (80 g)|290|🍰
Tarte aux pommes|1 part (125 g)|300|🥧
Éclair au chocolat|1 éclair|260|🍫
Brigadeiro|1 boule (20 g)|80|🍬
Mousse au chocolat|1 pot (60 g)|190|🍮
Crème dessert|1 pot (100 g)|130|🍮
Glace|1 boule (50 g)|110|🍨
Sorbet|1 boule (50 g)|65|🍧
Cône glacé|1 cône|230|🍦
Bonbons|5 bonbons (30 g)|105|🍬
Eau|1 verre|0|💧
Café sans sucre|1 tasse|2|☕
Thé sans sucre|1 tasse|1|🍵
Café au lait|1 tasse (200 ml)|50|☕
Cappuccino|1 tasse (200 ml)|90|☕
Chocolat chaud|1 bol (250 ml)|190|☕
Jus d'orange|1 verre (200 ml)|88|🍊
Smoothie aux fruits|1 verre (250 ml)|140|🥤
Eau de coco|1 verre (200 ml)|40|🥥
Cola|1 canette (330 ml)|139|🥤
Cola sans sucre|1 canette (330 ml)|1|🥤
Limonade|1 verre (200 ml)|75|🥤
Thé glacé|1 canette (330 ml)|85|🥤
Vin|1 verre (125 ml)|105|🍷
Bière|1 verre (250 ml)|110|🍺
Champagne|1 coupe (100 ml)|80|🥂
Caïpirinha|1 verre|230|🍹
`;
export const FOODS = RAW.trim().split('\n').map((l) => {
  const [name, portion, kcal, e] = l.split('|');
  return { name, portion, kcal: Number(kcal), e };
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

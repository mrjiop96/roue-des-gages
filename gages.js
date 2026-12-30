// Réglages de la roue. Le plus simple pour les changer : icône « Modifier la roue » sur le Bureau.
window.REGLAGES = {
  chaine: "psykerz_",      // chaîne dont on lit le chat
  commande: "!roue",       // « cache », « stop » et « vote » : streamer et modos. « cache » fait disparaître la roue, « stop » arrête les minuteurs
  dureeTour: 7,            // secondes
  dureeResultat: 15,       // secondes avant que la roue disparaisse
  pause: 8,               // minutes à attendre entre deux lancers (0 = pas d'attente) ; le streamer n'attend pas, mais doit finir le gage en cours
  viewers: true,           // true : tout le monde peut lancer la roue ; false : streamer et modos seulement
  parRoue: 7,             // gages tirés à chaque tour parmi la liste (0 = roue fixe avec toute la liste)
  voteTous: 0,            // nombre de roues avant que le chat vote pour changer un gage (0 = jamais ; roue fixe seulement)
  voteDuree: 60,          // secondes
  son: true,

  // roue : mot écrit sur la roue ; gage : phrase affichée à la fin ; minutes : compte à rebours (facultatif)
  gages: [
    {"roue":"Interdit de sauter","gage":"Interdit de sauter dans le jeu pendant 5 minutes","minutes":5},
    {"roue":"Mode sorcier","gage":"Parler comme un vieux sorcier pendant 5 minutes","minutes":5},
    {"roue":"10 squats","gage":"Faire 10 squats devant tout le monde"},
    {"roue":"Chuchoter","gage":"Chuchoter pendant 3 minutes","minutes":3},
    {"roue":"Blague nulle","gage":"Raconter ta blague la plus nulle"},
    {"roue":"Une seule main","gage":"Jouer d’une seule main pendant 2 minutes","minutes":2},
    {"roue":"Cri d’animal","gage":"Imiter l’animal choisi par le chat"},
    {"roue":"Voix de robot","gage":"Parler comme un robot pendant 3 minutes","minutes":3},
    {"roue":"Commentateur","gage":"Commenter la partie comme un match de foot pendant 3 minutes","minutes":3},
    {"roue":"Chanson","gage":"Chanter le refrain choisi par le chat"},
    {"roue":"5 pompes","gage":"Faire 5 pompes devant tout le monde"},
    {"roue":"À reculons","gage":"Marcher à reculons dans le jeu pendant 1 minute","minutes":1},
    {"roue":"Rire de méchant","gage":"Faire ton meilleur rire de méchant de film"},
    {"roue":"Accent du Sud","gage":"Parler avec l’accent du Sud pendant 3 minutes","minutes":3},
    {"roue":"Voix de bébé","gage":"Parler avec une voix de bébé pendant 2 minutes","minutes":2},
    {"roue":"Tout en rimes","gage":"Finir chaque phrase par une rime pendant 2 minutes","minutes":2},
    {"roue":"Ni oui ni non","gage":"Interdit de dire « oui » ou « non » pendant 5 minutes","minutes":5},
    {"roue":"Pirate","gage":"Parler comme un pirate pendant 3 minutes","minutes":3},
    {"roue":"Présentateur météo","gage":"Présenter la météo du jeu comme à la télé"},
    {"roue":"Muet","gage":"Ne plus dire un mot pendant 2 minutes","minutes":2},
    {"roue":"Au ralenti","gage":"Parler au ralenti pendant 1 minute","minutes":1},
    {"roue":"Chevalier","gage":"Vouvoyer tout le monde comme un chevalier pendant 5 minutes","minutes":5},
    {"roue":"Troisième personne","gage":"Parler de toi à la troisième personne pendant 5 minutes","minutes":5},
    {"roue":"Voix off","gage":"Raconter tes actions comme un documentaire animalier pendant 3 minutes","minutes":3},
    {"roue":"Chanter ses phrases","gage":"Chanter tout ce que tu dis pendant 2 minutes","minutes":2},
    {"roue":"Mot interdit","gage":"Le chat choisit un mot que tu ne dois plus dire pendant 10 minutes","minutes":10},
    {"roue":"Vendeur télé","gage":"Vendre un objet de ton bureau comme au téléachat"},
    {"roue":"Grimace","gage":"Faire ta pire grimace et la tenir 10 secondes"},
    {"roue":"Danse","gage":"Danser 20 secondes devant la caméra"},
    {"roue":"Statue","gage":"Rester immobile comme une statue pendant 30 secondes"},
    {"roue":"10 jumping jacks","gage":"Faire 10 jumping jacks"},
    {"roue":"Gainage","gage":"Tenir le gainage 30 secondes"},
    {"roue":"Sur un pied","gage":"Tenir sur un pied pendant 30 secondes"},
    {"roue":"Sourire forcé","gage":"Garder un grand sourire pendant 2 minutes","minutes":2},
    {"roue":"Sans rire","gage":"Le chat a 1 minute pour te faire rire : tu craques, tu fais 5 squats","minutes":1},
    {"roue":"Mime","gage":"Mimer un film, le chat doit deviner"},
    {"roue":"Dessin express","gage":"Dessiner en 1 minute ce que demande le chat","minutes":1},
    {"roue":"Les yeux fermés","gage":"Dessiner ton personnage les yeux fermés et montrer le résultat"},
    {"roue":"Verre d’eau","gage":"Boire un grand verre d’eau"},
    {"roue":"Chapeau bizarre","gage":"Garder un objet sur la tête pendant 3 minutes","minutes":3},
    {"roue":"Accessoire du chat","gage":"Porter l’accessoire choisi par le chat pendant 10 minutes","minutes":10},
    {"roue":"Mode pacifiste","gage":"Interdit d’attaquer pendant 3 minutes","minutes":3},
    {"roue":"Interdit de courir","gage":"Interdit de courir pendant 3 minutes","minutes":3},
    {"roue":"Accroupi","gage":"Jouer accroupi pendant 2 minutes","minutes":2},
    {"roue":"Sans le son","gage":"Jouer sans le son du jeu pendant 3 minutes","minutes":3},
    {"roue":"Caméra au sol","gage":"Jouer en regardant le sol pendant 1 minute","minutes":1},
    {"roue":"Le chat décide","gage":"Le chat choisit ta prochaine action dans le jeu"},
    {"roue":"Guide touristique","gage":"Faire visiter le lieu où tu es comme un guide touristique"},
    {"roue":"Danse en jeu","gage":"Faire danser ou gigoter ton personnage pendant 1 minute","minutes":1},
    {"roue":"Salut général","gage":"Saluer tous les personnages croisés pendant 5 minutes","minutes":5},
    {"roue":"Souris à l’envers","gage":"Jouer avec la souris dans l’autre main pendant 1 minute","minutes":1},
    {"roue":"Zéro soin","gage":"Interdit de te soigner pendant 3 minutes","minutes":3},
    {"roue":"Nouveau style","gage":"Changer la tenue ou l’arme de ton personnage : le chat choisit"},
    {"roue":"3 compliments","gage":"Faire un compliment à 3 personnes du chat"},
    {"roue":"Question du chat","gage":"Répondre franchement à une question du chat"},
    {"roue":"Pire souvenir gaming","gage":"Raconter ta pire honte dans un jeu"},
    {"roue":"Poème","gage":"Inventer un poème de 4 lignes sur le chat"},
    {"roue":"Devinette","gage":"Poser une devinette : si le chat trouve, tu fais 5 squats"},
    {"roue":"Imitation","gage":"Imiter la célébrité choisie par le chat"},
    {"roue":"Surnom","gage":"Le chat te trouve un surnom à garder jusqu’à la fin du live"},
    {"roue":"Fausse pub","gage":"Inventer une pub pour ta chaîne en 20 secondes"},
    {"roue":"Discours","gage":"Faire un discours comme si tu venais de gagner un Oscar"},
    {"roue":"Virelangue","gage":"Dire 3 fois très vite « les chaussettes de l’archiduchesse »"},
  ],

  // gages proposés au vote ; celui qui quitte la roue prend la place du gagnant ici
  reserve: [
  ],
};

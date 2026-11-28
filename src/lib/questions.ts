// Banque de questions d'entraînement au code de la route (règles générales,
// valables en Afrique de l'Ouest comme ailleurs). L'auto-école reste la
// référence pour les règles locales.
export interface Question { theme: string; text: string; options: string[]; answer: number; explain: string }

export const QUESTIONS: Question[] = [
  { theme: 'Signalisation', text: 'Un panneau triangulaire, bordé de rouge, pointe en haut. Il signale…', options: ['Une interdiction', 'Un danger', 'Une obligation', 'Une indication'], answer: 1, explain: 'Le triangle pointe en haut annonce un danger. Les panneaux ronds donnent un ordre (interdiction ou obligation).' },
  { theme: 'Priorités', text: 'À une intersection sans panneau ni feu, qui passe en premier ?', options: ['Le véhicule le plus rapide', 'Le véhicule qui vient de droite', 'Le véhicule qui vient de gauche', 'Le plus gros véhicule'], answer: 1, explain: "C'est la priorité à droite, la règle de base quand rien n'est indiqué." },
  { theme: 'Feux', text: 'Le feu passe à l’orange fixe alors que vous arrivez. Vous devez…', options: ['Accélérer pour passer', "Vous arrêter, sauf si c'est dangereux de freiner", 'Klaxonner', 'Passer si personne ne vient'], answer: 1, explain: "L'orange fixe impose l'arrêt, sauf si un freinage brusque créerait un danger." },
  { theme: 'Stop', text: 'Devant un panneau STOP, vous devez…', options: ['Ralentir seulement', "Marquer un arrêt complet, puis céder le passage", "Vous arrêter seulement s'il y a du monde", 'Klaxonner et passer'], answer: 1, explain: "Au STOP, l'arrêt est toujours obligatoire, même si la voie paraît libre." },
  { theme: 'Cédez le passage', text: 'Face à un « Cédez le passage » sans véhicule en vue…', options: ["Arrêt complet obligatoire", 'Vous pouvez passer en ralentissant', 'Vous devez klaxonner', 'Vous avez la priorité'], answer: 1, explain: "Contrairement au STOP, l'arrêt n'est obligatoire que si un véhicule arrive." },
  { theme: 'Distances', text: 'Quelle distance garder avec le véhicule de devant ?', options: ['1 mètre', "L'équivalent d'au moins 2 secondes", '5 mètres quelle que soit la vitesse', 'Aucune règle'], answer: 1, explain: "Règle des 2 secondes : plus vous roulez vite, plus la distance doit être grande." },
  { theme: 'Météo', text: 'Sous une forte pluie, la distance pour s’arrêter…', options: ['Ne change pas', 'Peut doubler', 'Diminue', 'Dépend seulement du klaxon'], answer: 1, explain: 'Sur route mouillée, il faut en moyenne deux fois plus de distance pour freiner.' },
  { theme: 'Piétons', text: 'Un piéton s’engage sur un passage piéton. Vous…', options: ['Klaxonnez pour le presser', 'Le laissez traverser', 'Passez si vous êtes plus rapide', 'Faites un appel de phares'], answer: 1, explain: 'Le piéton engagé sur le passage est toujours prioritaire.' },
  { theme: 'Ceinture', text: 'La ceinture de sécurité est obligatoire…', options: ["Seulement à l'avant", 'À toutes les places qui en ont une', 'Seulement sur autoroute', 'Seulement pour les longs trajets'], answer: 1, explain: 'Tous les passagers attachent leur ceinture, avant comme arrière.' },
  { theme: 'Téléphone', text: 'Téléphoner en tenant le téléphone en main en conduisant est…', options: ['Autorisé au feu rouge', 'Interdit', 'Autorisé en ville', 'Autorisé si on roule doucement'], answer: 1, explain: "Le téléphone tenu en main est interdit au volant : l'attention baisse fortement." },
  { theme: 'Alcool', text: 'Avant de conduire, la meilleure règle avec l’alcool est…', options: ['Un verre, ça va', 'Zéro alcool', 'Attendre 10 minutes', 'Boire un café après'], answer: 1, explain: "Même un seul verre ralentit les réflexes : zéro alcool avant de conduire." },
  { theme: 'Dépassement', text: 'Avant de dépasser, vous vérifiez notamment…', options: ['Que vous avez de la musique', "Les rétroviseurs et l'angle mort", 'Que vous roulez au plus près', 'Les feux de détresse'], answer: 1, explain: "Rétroviseurs, angle mort, voie libre devant, clignotant : puis vous dépassez." },
  { theme: 'Vitesse', text: 'En agglomération, la vitesse doit surtout être adaptée…', options: ['À la puissance de la voiture', 'À la circulation, aux piétons et à la visibilité', 'À la musique', "À l'heure"], answer: 1, explain: 'La limite est un maximum : on ralentit dès que la situation l’exige.' },
  { theme: 'Rond-point', text: 'Pour sortir d’un rond-point, vous…', options: ['Ne signalez rien', 'Mettez le clignotant à droite avant la sortie', 'Mettez le clignotant à gauche', 'Freinez fort'], answer: 1, explain: 'Le clignotant droit prévient les autres que vous quittez le rond-point.' },
  { theme: 'Éclairage', text: 'La nuit, face à une voiture qui arrive, vous…', options: ['Gardez les pleins phares', 'Passez en feux de croisement', 'Éteignez tout', 'Faites des appels de phares'], answer: 1, explain: "Les pleins phares éblouissent : on passe en croisement dès qu'un véhicule arrive." },
  { theme: 'Fatigue', text: 'Sur un long trajet, il est conseillé de faire une pause…', options: ['Toutes les 2 heures environ', 'Jamais', 'Toutes les 6 heures', 'Seulement la nuit'], answer: 0, explain: 'Une pause toutes les 2 heures environ limite la fatigue et la somnolence.' },
  { theme: 'Panne', text: 'Votre voiture tombe en panne sur la route. Vous…', options: ['Restez dedans sans rien faire', 'Allumez les feux de détresse et sécurisez les lieux', 'Laissez la voiture au milieu', 'Partez à pied sans prévenir'], answer: 1, explain: 'Feux de détresse, triangle, gilet, et tout le monde en sécurité hors de la chaussée.' },
  { theme: 'Enfants', text: 'Un jeune enfant voyage en voiture…', options: ['Sur les genoux d’un adulte', 'Dans un siège adapté à sa taille', 'Debout entre les sièges', 'Sans ceinture'], answer: 1, explain: 'Un siège adapté à son âge et à sa taille le protège vraiment en cas de choc.' },
  { theme: 'Bus', text: 'Un bus s’arrête et des passagers descendent. Vous…', options: ['Accélérez pour passer', 'Ralentissez : un piéton peut surgir', 'Klaxonnez', 'Ne changez rien'], answer: 1, explain: 'Des piétons peuvent traverser devant ou derrière le bus : prudence.' },
  { theme: 'Signalisation', text: 'Un panneau rond à fond bleu indique…', options: ['Un danger', 'Une obligation', 'Une interdiction', 'Une direction touristique'], answer: 1, explain: 'Rond et bleu = obligation (direction à suivre, voie réservée…).' },
];

export function pick(n: number) {
  const a = [...QUESTIONS];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

import { LanguageCode } from '../types/studio';

export interface LandingCopy {
  navHome: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroQuickTryLabel: string;
  heroCardCaption: string;
  kpis: Array<{ value: string; label: string; detail: string }>;
  capabilitiesHeading: string;
  capabilitiesLead: string;
  capabilities: Array<{
    num: string;
    title: string;
    desc: string;
    actionLabel: string;
    toolId: 'brand_shades' | 'basic_studio' | 'mani_pedi' | 'tech_card';
  }>;
  photoHowToTitle: string;
  photoHowToSteps: Array<{ num: string; title: string; detail: string }>;
  workflowHeading: string;
  steps: Array<{ num: string; title: string; body: string }>;
  testimonials: Array<{ quote: string; author: string; role: string }>;
  ctaBandEyebrow: string;
  ctaBandTitle: string;
  ctaBandSubtitle: string;
  ctaFreeTitle: string;
  ctaFreeItems: string[];
  ctaProTitle: string;
  ctaProItems: string[];
  ctaEnterStudioBtn: string;
  ctaUpgradeBtn: string;
  footerTagline: string;
  footerCopyright: string;
}

export const LANDING_TRANSLATIONS: Record<LanguageCode, LandingCopy> = {
  en: {
    navHome: 'Overview',
    heroKicker: 'Paris · Milan · Berlin · Madrid · London',
    heroTitle: 'Preview every manicure on your own hand before the salon.',
    heroSubtitle:
      'Test real OPI, DND, Gelish, and CND shades, layer mirror chrome or micro-French tips, calibrate press-on widths to 0.1 mm, and export a clear specification card for your nail artist.',
    heroPrimaryCta: 'Open Interactive Studio',
    heroSecondaryCta: 'See Salon Tech Card',
    heroQuickTryLabel: 'Try a shade directly in the studio:',
    heroCardCaption: 'Bordeaux Gloss · Almond · Medium',
    kpis: [
      { value: '4', label: 'Salon Polish Houses', detail: 'OPI · DND · Gelish · CND shades' },
      { value: '10', label: 'Precision Studio Tools', detail: 'Hand · Foot · Sizer · Estimator' },
      { value: '0.1 mm', label: 'Press-On Calibration', detail: 'Credit-card width scaling' },
      { value: 'PNG', label: 'Salon Spec Export', detail: 'Finger-by-finger tech card' },
    ],
    capabilitiesHeading: 'Built for exact salon results, not guesswork.',
    capabilitiesLead: 'Four focused ateliers inside one calm workspace—from bare-hand photo fitting to printable technician notes.',
    capabilities: [
      {
        num: '01.',
        title: 'Real Shade Matching & Multi-Layer Finishes',
        desc: 'Combine curated Gelish, OPI, DND, and CND tones with glossy, matte velvet, mirror chrome, glitter density, deep-V French tips, and smooth ombré gradients.',
        actionLabel: 'Explore Shade Library',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'Your Bare Hand & Foot Photo as the Live Canvas',
        desc: 'Upload a photo of your own hand or foot, align the five nail anchors once, save privately to the cloud, and preview every color and shape on your actual skin.',
        actionLabel: 'Try Photo Studio',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'Coordinated Mani-Pedi & Press-On Sizing',
        desc: 'View manicure and pedicure side by side in split canvas mode, sync matching pedicure shades in one tap, or measure all 10 nails in millimeters for custom press-ons.',
        actionLabel: 'Open Mani-Pedi Studio',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'Printable Salon Tech Card & Refill Planner',
        desc: 'Generate a clean high-resolution PNG card showing exact hex codes, brand formulas, nail shapes, French tip specs, and refill countdown reminders.',
        actionLabel: 'Build Tech Card',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'How to use it in 3 steps',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Capture in daylight',
        detail: 'Photograph your bare hand or foot flat from directly above with fingers slightly apart on a plain surface.',
      },
      {
        num: '02',
        title: 'Pin the 5 nail anchors',
        detail: 'Open Upload & Pin Photo, drag each guide onto your nails, and adjust size and rotation once.',
      },
      {
        num: '03',
        title: 'Preview every look live',
        detail: 'Save privately to your profile and test any shade, shape, chrome finish, or French tip on your skin.',
      },
    ],
    workflowHeading: 'Three calm steps before your appointment',
    steps: [
      {
        num: '01.',
        title: 'Select Skin Tone or Photo',
        body: 'Start with calibrated studio skin tones or pin your own bare-hand photograph.',
      },
      {
        num: '02.',
        title: 'Shape, Shade & Layer',
        body: 'Refine each finger individually with length, French tip width, chrome sheen, or ombré.',
      },
      {
        num: '03.',
        title: 'Export Your Salon Card',
        body: 'Download the PNG specification sheet so your technician delivers the exact look.',
      },
    ],
    testimonials: [
      {
        quote:
          'Clients used to show blurry inspiration photos with filters. When they bring a NailCraft Tech Card, we match the exact shade code, almond length, and micro-French width in under two minutes.',
        author: 'Camille Laurent',
        role: 'Lead Nail Artist · Atelier Marais, Paris',
      },
      {
        quote:
          'Calibrating my press-on sizes with a bank card took 40 seconds and eliminated every ill-fitting thumb tip. Worth far more than a single coffee each month.',
        author: 'Hannah Becker',
        role: 'Bridal Client · Munich',
      },
    ],
    ctaBandEyebrow: 'Transparent Studio Membership',
    ctaBandTitle: 'Less than a third of one salon color change, every month.',
    ctaBandSubtitle: 'Design freely in the studio, then subscribe whenever you want unlimited shade libraries, cloud saves, and HD Tech Card exports.',
    ctaFreeTitle: 'Free Atelier Access',
    ctaFreeItems: [
      'Interactive hand & foot canvas with 6 nail shapes',
      'Basic color palette, custom hex picker & cuticle care timer',
      '1 live preview across Pro tools to test before subscribing',
    ],
    ctaProTitle: 'Pro Studio Membership',
    ctaProItems: [
      'Unlimited Finish Mixer, Brand Shades & Seasonal Moodboards',
      'HD PNG Salon Tech Card export & instant spec clipboard copy',
      'Cloud Wardrobe sync, Event Countdowns & 10-nail Press-On Sizer',
    ],
    ctaEnterStudioBtn: 'Start Designing Free',
    ctaUpgradeBtn: 'Activate Pro',
    footerTagline: 'Precision manicure & pedicure visualization studio.',
    footerCopyright: '© 2026 NailCraft Studio. All rights reserved.',
  },
  fr: {
    navHome: 'Accueil',
    heroKicker: 'Paris · Milan · Berlin · Madrid · Londres',
    heroTitle: 'Visualisez chaque manucure sur votre propre main avant le salon.',
    heroSubtitle:
      'Testez de vraies teintes OPI, DND, Gelish et CND, superposez chrome miroir ou micro-French, calibrez vos capsules à 0,1 mm près et exportez une fiche technique claire pour votre prothésiste.',
    heroPrimaryCta: 'Ouvrir le Studio Interactif',
    heroSecondaryCta: 'Voir la Fiche Salon',
    heroQuickTryLabel: 'Essayer une teinte directement :',
    heroCardCaption: 'Bordeaux Brillant · Amande · Moyen',
    kpis: [
      { value: '4', label: 'Maisons Pro', detail: 'Teintes OPI · DND · Gelish · CND' },
      { value: '10', label: 'Outils de Précision', detail: 'Main · Pied · Tailles · Devis' },
      { value: '0.1 mm', label: 'Calibrage Press-On', detail: 'Échelle par carte bancaire' },
      { value: 'PNG', label: 'Fiche Salon HD', detail: 'Spécifications doigt par doigt' },
    ],
    capabilitiesHeading: 'Conçu pour un résultat exact en institut.',
    capabilitiesLead: 'Quatre ateliers précis dans un espace apaisé : de votre photo de main nue jusqu’à la fiche technique imprimable.',
    capabilities: [
      {
        num: '01.',
        title: 'Teintes Réelles & Mixeur de Finitions',
        desc: 'Associez les nuances OPI, DND, Gelish et CND aux finis brillant, mat velours, chrome miroir, paillettes, French en V et dégradé ombré.',
        actionLabel: 'Explorer le Nuancier',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'Votre Photo de Main ou Pied en Toile Directe',
        desc: 'Importez une photo de votre main sans vernis, alignez les repères une seule fois, sauvegardez dans le cloud et visualisez chaque couleur sur votre peau.',
        actionLabel: 'Essayer le Studio Photo',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'Harmonie Mani-Pédi & Mesures Press-On',
        desc: 'Affichez mains et pieds côte à côte, synchronisez la pédicure en un clic ou mesurez vos 10 ongles en millimètres pour des capsules sur mesure.',
        actionLabel: 'Ouvrir Mani-Pédi',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'Fiche Technique Salon & Suivi Remplissage',
        desc: 'Exportez une fiche PNG haute définition avec codes couleur, forme, longueur, détails French et rappel de remplissage.',
        actionLabel: 'Créer la Fiche Salon',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'Comment l’utiliser en 3 étapes',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Photographiez à la lumière du jour',
        detail: 'Posez votre main ou pied nu bien à plat sur un fond neutre, doigts légèrement écartés, et prenez la photo de dessus.',
      },
      {
        num: '02',
        title: 'Alignez les 5 repères',
        detail: 'Ouvrez Importer et aligner, placez chaque guide sur vos ongles et ajustez taille et inclinaison une seule fois.',
      },
      {
        num: '03',
        title: 'Visualisez en temps réel',
        detail: 'Enregistrez dans votre profil cloud et testez instantanément toutes les teintes, formes, French et effets chrome.',
      },
    ],
    workflowHeading: 'Trois étapes simples avant votre rendez-vous',
    steps: [
      { num: '01.', title: 'Choisissez la base', body: 'Sélectionnez une carnation calibrée ou votre propre photo de main.' },
      { num: '02.', title: 'Affinez chaque détail', body: 'Ajustez forme, longueur, finesse du trait French et intensité chrome.' },
      { num: '03.', title: 'Exportez pour le salon', body: 'Téléchargez la fiche PNG pour éviter toute erreur d’interprétation.' },
    ],
    testimonials: [
      {
        quote:
          'Avant, les clientes montraient des photos filtrées. Avec la fiche NailCraft, nous avons le code teinte exact, la longueur et la largeur de French en deux minutes.',
        author: 'Camille Laurent',
        role: 'Prothésiste Ongulaire · Atelier Marais, Paris',
      },
      {
        quote:
          'Le calibrage par carte bancaire m’a donné mes tailles exactes en millimètres du premier coup. Rentabilisé dès la première manucure.',
        author: 'Chloé Bernard',
        role: 'Cliente Mariage · Lyon',
      },
    ],
    ctaBandEyebrow: 'Abonnement Transparent',
    ctaBandTitle: 'Moins cher qu’une seule dépose en salon, chaque mois.',
    ctaBandSubtitle: 'Créez librement, puis passez à Pro pour débloquer les nuanciers complets, le cloud et l’export PNG des fiches salon.',
    ctaFreeTitle: 'Accès Gratuit',
    ctaFreeItems: [
      'Toile interactive main & pied avec 6 formes d’ongles',
      'Palette essentielle, sélecteur hexadécimal et minuteur soin',
      '1 aperçu gratuit sur chaque outil Pro pour tester',
    ],
    ctaProTitle: 'Studio Pro Illimité',
    ctaProItems: [
      'Mixeur de finitions, teintes de marques & moodboards illimités',
      'Export PNG HD de la Fiche Salon & copie des spécifications',
      'Garde-robe Cloud, compte à rebours événements & mesures Press-On',
    ],
    ctaEnterStudioBtn: 'Commencer Gratuitement',
    ctaUpgradeBtn: 'Passer à Pro',
    footerTagline: 'Studio interactif de design manucure et pédicure.',
    footerCopyright: '© 2026 NailCraft Studio. Tous droits réservés.',
  },
  de: {
    navHome: 'Übersicht',
    heroKicker: 'Berlin · München · Paris · Mailand · Madrid',
    heroTitle: 'Testen Sie jede Maniküre vor dem Salonbesuch direkt auf Ihrer Hand.',
    heroSubtitle:
      'Kombinieren Sie echte OPI-, DND-, Gelish- und CND-Nuancen, testen Sie Chrome- oder Micro-French-Effekte, messen Sie Press-Ons auf 0,1 mm genau und exportieren Sie eine klare Salon-Spezifikation.',
    heroPrimaryCta: 'Interaktives Studio öffnen',
    heroSecondaryCta: 'Salon-Karte ansehen',
    heroQuickTryLabel: 'Farbe direkt im Studio testen:',
    heroCardCaption: 'Bordeaux Glanz · Mandel · Mittel',
    kpis: [
      { value: '4', label: 'Profi-Marken', detail: 'OPI · DND · Gelish · CND' },
      { value: '10', label: 'Präzisions-Tools', detail: 'Hand · Fuß · Größen · Kalkulator' },
      { value: '0.1 mm', label: 'Press-On Maßstab', detail: 'Kreditkarten-Kalibrierung' },
      { value: 'PNG', label: 'Salon-Export', detail: 'Spezifikation pro Nagel' },
    ],
    capabilitiesHeading: 'Entwickelt für exakte Studio-Ergebnisse.',
    capabilitiesLead: 'Vier spezialisierte Bereiche in einer ruhigen Oberfläche—vom eigenen Handfoto bis zur druckfertigen Studio-Anleitung.',
    capabilities: [
      {
        num: '01.',
        title: 'Echte Markenfarben & Finish-Mixer',
        desc: 'Verbinden Sie OPI, DND, Gelish und CND mit Hochglanz, Samtmatt, Spiegel-Chrome, Glitzerdichte, Deep-V-French und weichem Ombré.',
        actionLabel: 'Farbbibliothek öffnen',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'Ihr eigenes Hand- & Fußfoto als Vorlage',
        desc: 'Laden Sie ein Foto Ihrer unlackierten Hand hoch, richten Sie die fünf Nagelanker einmalig aus und testen Sie jede Farbe direkt auf Ihrem Hautton.',
        actionLabel: 'Foto-Studio testen',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'Mani-Pedi Harmonie & Press-On Größenmesser',
        desc: 'Vergleichen Sie Hände und Füße nebeneinander, übertragen Sie den Look per Klick auf die Pediküre oder ermitteln Sie alle 10 Nagelbreiten in Millimetern.',
        actionLabel: 'Mani-Pedi öffnen',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'Salon-Spezifikationskarte & Refill-Planer',
        desc: 'Erzeugen Sie eine hochauflösende PNG-Karte mit exakten Farbcodes, Form, Länge, French-Breite und Erinnerung für den nächsten Studio-Termin.',
        actionLabel: 'Salon-Karte erstellen',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'So funktioniert es in 3 Schritten',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Bei Tageslicht fotografieren',
        detail: 'Legen Sie Hand oder Fuß unlackiert mit leicht gespreizten Fingern auf eine ruhige Fläche und fotografieren Sie senkrecht von oben.',
      },
      {
        num: '02',
        title: '5 Nagelanker einmalig ausrichten',
        detail: 'Tippen Sie auf Foto hochladen & fixieren und passen Sie Position, Größe und Winkel an Ihre fünf Nägel an.',
      },
      {
        num: '03',
        title: 'Jeden Look live testen',
        detail: 'Privat in der Cloud speichern und sofort jede Markenfarbe, Nagelform, French-Linie oder Chrome-Optik auf Ihrer Haut prüfen.',
      },
    ],
    workflowHeading: 'Drei klare Schritte vor Ihrem Termin',
    steps: [
      { num: '01.', title: 'Basis oder Foto wählen', body: 'Starten Sie mit kalibrierten Hauttönen oder Ihrem eigenen Handfoto.' },
      { num: '02.', title: 'Form & Finish abstimmen', body: 'Definieren Sie jeden Finger einzeln nach Länge, Glanz und French-Linie.' },
      { num: '03.', title: 'Salon-Karte mitnehmen', body: 'Exportieren Sie die PNG-Karte für ein präzises Ergebnis ohne Missverständnisse.' },
    ],
    testimonials: [
      {
        quote:
          'Mit der NailCraft-Karte sehen wir sofort den exakten Farbcode, die gewünschte Mandel-Länge und die French-Stärke—das spart am Tisch viel Zeit.',
        author: 'Hannah Becker',
        role: 'Studioleitung · Nail Atelier München',
      },
      {
        quote:
          'Die Millimeter-Messung per Bankkarte hat meine Press-On-Bestellung sofort perfekt passend gemacht.',
        author: 'Lena Hoffmann',
        role: 'Kundin · Berlin',
      },
    ],
    ctaBandEyebrow: 'Klare Mitgliedschaft',
    ctaBandTitle: 'Günstiger als ein einziger Farbwechsel im Studio.',
    ctaBandSubtitle: 'Gestalten Sie kostenfrei und aktivieren Sie Pro für unbegrenzte Markenfarben, Cloud-Speicher und HD-Salon-Karten.',
    ctaFreeTitle: 'Kostenloser Zugang',
    ctaFreeItems: [
      'Interaktive Hand- & Fuß-Vorschau mit 6 Nagelformen',
      'Basisfarben, eigener Hex-Wähler & Pflege-Timer',
      '1 kostenlose Test-Vorschau für jedes Pro-Werkzeug',
    ],
    ctaProTitle: 'Pro Studio Mitgliedschaft',
    ctaProItems: [
      'Unbegrenzter Finish-Mixer, Markenfarben & Moodboards',
      'HD-PNG Salon-Karten Export & Spezifikations-Kopie',
      'Cloud-Archiv, Event-Countdown & 10-Nägel Press-On Sizer',
    ],
    ctaEnterStudioBtn: 'Kostenlos starten',
    ctaUpgradeBtn: 'Pro aktivieren',
    footerTagline: 'Präzises Designstudio für Maniküre und Pediküre.',
    footerCopyright: '© 2026 NailCraft Studio. Alle Rechte vorbehalten.',
  },
  it: {
    navHome: 'Panoramica',
    heroKicker: 'Milano · Parigi · Berlino · Madrid · Londra',
    heroTitle: 'Prova ogni manicure sulla tua mano prima di andare in salone.',
    heroSubtitle:
      'Abbina tonalità reali OPI, DND, Gelish e CND, sovrapponi effetto chrome o micro-French, calibra le press-on al decimo di millimetro ed esporta la scheda tecnica per l’onicotecnica.',
    heroPrimaryCta: 'Apri lo Studio Interattivo',
    heroSecondaryCta: 'Vedi Scheda Salone',
    heroQuickTryLabel: 'Prova subito una tonalità nello studio:',
    heroCardCaption: 'Bordeaux Lucido · Mandorla · Media',
    kpis: [
      { value: '4', label: 'Brand Professionali', detail: 'OPI · DND · Gelish · CND' },
      { value: '10', label: 'Strumenti Studio', detail: 'Mani · Piedi · Misure · Stima' },
      { value: '0.1 mm', label: 'Calibrazione Press-On', detail: 'Scala con carta bancaria' },
      { value: 'PNG', label: 'Scheda Salone HD', detail: 'Dettagli dito per dito' },
    ],
    capabilitiesHeading: 'Pensato per risultati fedeli in salone.',
    capabilitiesLead: 'Quattro ambienti coordinati in uno studio essenziale: dalla foto della tua mano alla scheda tecnica pronta da mostrare.',
    capabilities: [
      {
        num: '01.',
        title: 'Tonalità Reali & Mixer di Finiture',
        desc: 'Unisci i colori OPI, DND, Gelish e CND con lucido, opaco vellutato, specchio chrome, glitter, French a V e sfumatura ombré.',
        actionLabel: 'Esplora i Colori',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'La Foto della Tua Mano o Piede dal Vivo',
        desc: 'Carica una foto senza smalto, allinea i cinque punti unghia una volta sola, salva nel cloud e prova ogni colore sul tuo incarnato.',
        actionLabel: 'Prova Studio Foto',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'Armonia Mani-Piedi & Misure Press-On',
        desc: 'Affianca manicure e pedicure, sincronizza lo smalto con un tocco o misura tutte le 10 unghie in millimetri per unghie press-on perfette.',
        actionLabel: 'Apri Mani-Piedi',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'Scheda Tecnica Salone & Promemoria Refill',
        desc: 'Genera una scheda PNG ad alta definizione con codici colore, forma, lunghezza, spessore French e conto alla rovescia per il ritocco.',
        actionLabel: 'Crea Scheda Salone',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'Come usarlo in 3 passaggi',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Scatta alla luce naturale',
        detail: 'Appoggia la mano o il piede senza smalto su un piano neutro con le dita leggermente aperte e fotografa dall’alto.',
      },
      {
        num: '02',
        title: 'Fissa i 5 punti unghia',
        detail: 'Apri Carica e fissa foto, posiziona ogni guida sulle tue unghie e regola dimensione e rotazione una sola volta.',
      },
      {
        num: '03',
        title: 'Prova ogni look dal vivo',
        detail: 'Salva nel tuo profilo cloud e visualizza subito tonalità reali, forma, effetto chrome e punta French sulla tua pelle.',
      },
    ],
    workflowHeading: 'Tre passaggi semplici prima dell’appuntamento',
    steps: [
      { num: '01.', title: 'Scegli base o foto', body: 'Inizia con tonalità calibrate o carica la foto della tua mano.' },
      { num: '02.', title: 'Definisci ogni unghia', body: 'Regola forma, lunghezza, intensità chrome e linea French.' },
      { num: '03.', title: 'Esporta per il salone', body: 'Scarica la scheda PNG per ottenere esattamente il risultato desiderato.' },
    ],
    testimonials: [
      {
        quote:
          'Le clienti arrivavano con foto piene di filtri. Con la scheda NailCraft conosciamo subito codice colore, forma a mandorla e larghezza della French.',
        author: 'Giulia Conti',
        role: 'Direttrice Salone · Studio Brera, Milano',
      },
      {
        quote:
          'Calibrare le press-on con la carta di credito ha reso ogni misura precisa al millimetro fin dal primo ordine.',
        author: 'Sofia Ricci',
        role: 'Cliente · Roma',
      },
    ],
    ctaBandEyebrow: 'Abbonamento Trasparente',
    ctaBandTitle: 'Meno di un terzo di una seduta in salone al mese.',
    ctaBandSubtitle: 'Progetta liberamente nello studio e attiva Pro quando vuoi librerie complete, salvataggi cloud ed export PNG.',
    ctaFreeTitle: 'Accesso Gratuito',
    ctaFreeItems: [
      'Anteprima interattiva mani e piedi con 6 forme',
      'Palette base, selettore esadecimale e timer cura',
      '1 anteprima gratuita per provare ogni strumento Pro',
    ],
    ctaProTitle: 'Studio Pro Illimitato',
    ctaProItems: [
      'Mixer finiture, colori di marca e moodboard illimitati',
      'Esportazione PNG HD della Scheda Salone & copia rapida',
      'Guardaroba Cloud, conto alla rovescia eventi e sizer 10 unghie',
    ],
    ctaEnterStudioBtn: 'Inizia Gratis',
    ctaUpgradeBtn: 'Attiva Pro',
    footerTagline: 'Studio interattivo di precisione per manicure e pedicure.',
    footerCopyright: '© 2026 NailCraft Studio. Tutti i diritti riservati.',
  },
  es: {
    navHome: 'Inicio',
    heroKicker: 'Madrid · París · Milán · Berlín · Londres',
    heroTitle: 'Visualiza cada manicura en tu propia mano antes de ir al salón.',
    heroSubtitle:
      'Prueba tonos reales de OPI, DND, Gelish y CND, combina efecto cromo o micro-francesa, calibra uñas press-on a 0,1 mm y exporta una ficha técnica exacta para tu manicurista.',
    heroPrimaryCta: 'Abrir Estudio Interactivo',
    heroSecondaryCta: 'Ver Ficha de Salón',
    heroQuickTryLabel: 'Prueba un tono directo en el estudio:',
    heroCardCaption: 'Burdeos Brillo · Almendra · Medio',
    kpis: [
      { value: '4', label: 'Marcas de Salón', detail: 'OPI · DND · Gelish · CND' },
      { value: '10', label: 'Herramientas Pro', detail: 'Manos · Pies · Tallas · Coste' },
      { value: '0.1 mm', label: 'Medición Press-On', detail: 'Calibrado con tarjeta' },
      { value: 'PNG', label: 'Ficha Técnica HD', detail: 'Especificación dedo a dedo' },
    ],
    capabilitiesHeading: 'Diseñado para resultados exactos en salón.',
    capabilitiesLead: 'Cuatro talleres integrados en un estudio sereno: desde la foto de tu mano al natural hasta la ficha lista para imprimir.',
    capabilities: [
      {
        num: '01.',
        title: 'Tonos Reales y Mezclador de Acabados',
        desc: 'Combina colores OPI, DND, Gelish y CND con acabado brillo, mate aterciopelado, espejo cromo, glitter, francesa en V y degradado ombré.',
        actionLabel: 'Explorar Tonos',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'Tu Propia Foto de Mano y Pie en Tiempo Real',
        desc: 'Sube una foto sin esmalte, ajusta las cinco guías una vez, guarda en la nube y visualiza cada color sobre tu tono de piel real.',
        actionLabel: 'Probar Estudio Foto',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'Armonía Mani-Pedi y Tallaje Press-On',
        desc: 'Compara manicura y pedicura en pantalla dividida, sincroniza tonos al instante o mide tus 10 uñas en milímetros con precisión.',
        actionLabel: 'Abrir Mani-Pedi',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'Ficha Técnica de Salón y Recordatorio',
        desc: 'Descarga una tarjeta PNG en alta definición con códigos de color, forma, largo, detalles de punta francesa y fecha ideal de retoque.',
        actionLabel: 'Crear Ficha Técnica',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'Cómo usarlo en 3 pasos',
    photoHowToSteps: [
      {
        num: '01',
        title: 'Fotografía con luz natural',
        detail: 'Apoya tu mano o pie sin esmalte sobre una superficie lisa con los dedos separados y haz la foto desde arriba.',
      },
      {
        num: '02',
        title: 'Ajusta las 5 guías de uña',
        detail: 'Entra en Subir y fijar foto, coloca cada marcador sobre tus uñas y calibra tamaño e inclinación una sola vez.',
      },
      {
        num: '03',
        title: 'Prueba cada diseño en vivo',
        detail: 'Guárdala en tu nube privada y visualiza al instante cualquier tono, forma, francesa o efecto cromo en tu piel.',
      },
    ],
    workflowHeading: 'Tres pasos claros antes de tu cita',
    steps: [
      { num: '01.', title: 'Elige base o foto', body: 'Comienza con tonos calibrados o tu propia foto de mano.' },
      { num: '02.', title: 'Ajusta cada uña', body: 'Define forma, longitud, brillo cromo y grosor de francesa.' },
      { num: '03.', title: 'Exporta para el salón', body: 'Lleva tu tarjeta PNG para lograr exactamente el diseño elegido.' },
    ],
    testimonials: [
      {
        quote:
          'Antes las clientas traían fotos llenas de filtros. Con la ficha de NailCraft tenemos el código exacto, largo almendra y ancho de francesa al momento.',
        author: 'Lucía Serrano',
        role: 'Directora · Salón Salamanca, Madrid',
      },
      {
        quote:
          'Medir mis uñas con una tarjeta bancaria tardó menos de un minuto y evitó errores en mi pedido press-on.',
        author: 'Elena Navarro',
        role: 'Clienta · Barcelona',
      },
    ],
    ctaBandEyebrow: 'Suscripción Transparente',
    ctaBandTitle: 'Menos de un tercio de una sola manicura al mes.',
    ctaBandSubtitle: 'Diseña libremente en el estudio y activa Pro cuando necesites bibliotecas completas, guardado en la nube y exportación PNG.',
    ctaFreeTitle: 'Acceso Gratuito',
    ctaFreeItems: [
      'Lienzo interactivo de mano y pie con 6 formas de uña',
      'Paleta base, selector hexadecimal y temporizador de cuidado',
      '1 vista previa gratuita en cada herramienta Pro',
    ],
    ctaProTitle: 'Estudio Pro Ilimitado',
    ctaProItems: [
      'Mezclador de acabados, marcas reales y moodboards ilimitados',
      'Exportación PNG HD de Ficha de Salón y copia de detalles',
      'Armario en la nube, cuenta atrás de eventos y medidor Press-On',
    ],
    ctaEnterStudioBtn: 'Empezar Gratis',
    ctaUpgradeBtn: 'Activar Pro',
    footerTagline: 'Estudio interactivo de diseño para manicura y pedicura.',
    footerCopyright: '© 2026 NailCraft Studio. Todos los derechos reservados.',
  },
  ar: {
    navHome: 'الرئيسية',
    heroKicker: 'باريس · ميلانو · برلين · مدريد · الرياض',
    heroTitle: 'عايني كل تصميم أظافر على يدك الحقيقية قبل موعد الصالون.',
    heroSubtitle:
      'جرّبي درجات OPI وDND وGelish وCND الأصلية، وامزجي لمسات الكروم والفرنش والأومبريه، وقيسي أظافر Press-On بدقة 0.1 ملم ثم صدّري بطاقة مواصفات جاهزة لخبيرة الصالون.',
    heroPrimaryCta: 'افتحي الاستوديو التفاعلي',
    heroSecondaryCta: 'استعراض بطاقة الصالون',
    heroQuickTryLabel: 'جرّبي درجة لون مباشرة في الاستوديو:',
    heroCardCaption: 'عنابي لامع · لوزي · طول متوسط',
    kpis: [
      { value: '4', label: 'دور طلاء عالمية', detail: 'OPI · DND · Gelish · CND' },
      { value: '10', label: 'أدوات تصميم دقيقة', detail: 'اليد · القدم · المقاس · التكلفة' },
      { value: '0.1 mm', label: 'دقة مقاس Press-On', detail: 'معايرة بالبطاقة البنكية' },
      { value: 'PNG', label: 'بطاقة الصالون', detail: 'مواصفات كل ظفر بدقة' },
    ],
    capabilitiesHeading: 'مصمم لنتيجة صالون مطابقة للتوقعات.',
    capabilitiesLead: 'أربع تجارب متكاملة في مساحة هادئة وأنيقة: من رفع صورة يدك بدون طلاء إلى تسليم بطاقة مواصفات دقيقة.',
    capabilities: [
      {
        num: '01.',
        title: 'درجات الماركات العالمية ومازج اللمسات',
        desc: 'نسّقي ألوان OPI وDND وGelish وCND مع لمسات اللمعان الفائق، المات المخملي، الكروم المرآتي، الجليتر، خط الفرنش المتنوع وتدرج الأومبريه.',
        actionLabel: 'استكشفي الدرجات',
        toolId: 'brand_shades',
      },
      {
        num: '02.',
        title: 'صورة يدك وقدمك الحقيقية كأساس للمحاكاة',
        desc: 'ارفعي صورة يدك أو قدمك بدون طلاء، ثبّتي أماكن الأظافر الخمسة مرة واحدة واحفظيها سحابياً لتجربة كل الألوان على بشرتك.',
        actionLabel: 'جرّبي استوديو الصورة',
        toolId: 'basic_studio',
      },
      {
        num: '03.',
        title: 'تناغم اليد والقدم ومقاس Press-On بالمليمتر',
        desc: 'عايني المانيكير والباديكير معاً في شاشة مقسمة، وزامني اللون بلمسة واحدة أو قيسي أظافرك العشرة بالمليمتر لطلبات Press-On.',
        actionLabel: 'افتحي التناغم',
        toolId: 'mani_pedi',
      },
      {
        num: '04.',
        title: 'بطاقة مواصفات الصالون والعدّ التنازلي للمناسبات',
        desc: 'صدّري بطاقة PNG عالية الدقة تضم الأكواد اللونية، الشكل، الطول، تفاصيل الفرنش وموعد الرتوش المثالي قبل مناسبتك.',
        actionLabel: 'أنشئي بطاقة الصالون',
        toolId: 'tech_card',
      },
    ],
    photoHowToTitle: 'طريقة الاستعمال في 3 خطوات',
    photoHowToSteps: [
      {
        num: '01',
        title: 'صوّري يدك بإضاءة طبيعية',
        detail: 'ضعي يدك أو قدمك بدون طلاء على سطح هادئ مع تباعد خفيف للأصابع والتقطي صورة عمودية من الأعلى.',
      },
      {
        num: '02',
        title: 'ثبّتي نقاط الأظافر الخمسة',
        detail: 'افتحي أداة «رفع وتثبيت الصورة»، واسحبي كل نقطة فوق ظفرك مع ضبط المقاس والميلان مرة واحدة.',
      },
      {
        num: '03',
        title: 'عايني كل الألوان مباشرة',
        detail: 'احفظي الصورة في حسابك السحابي وجرّبي فوراً كل الدرجات والأشكال والفرنش والكروم على لون بشرتك.',
      },
    ],
    workflowHeading: 'ثلاث خطوات هادئة قبل زيارة الصالون',
    steps: [
      { num: '01.', title: 'اختاري الأساس أو صورتك', body: 'ابدئي بدرجات بشرة معايرة أو ارفعي صورة يدك الحقيقية.' },
      { num: '02.', title: 'عدّلي كل ظفر بدقة', body: 'اضبطي الشكل والطول ودرجة الكروم وسماكة خط الفرنش.' },
      { num: '03.', title: 'صدّري بطاقة الصالون', body: 'احفظي بطاقة PNG لتضمني تنفيذ خبيرة الصالون لنفس التصميم تماماً.' },
    ],
    testimonials: [
      {
        quote:
          'سابقاً كانت الزبونات يحضرن صوراً بفلاتر مضللة. مع بطاقة NailCraft نحصل فوراً على كود الدرجة والشكل اللوزي وعرض الفرنش بدقة تامة.',
        author: 'سلمى المنصور',
        role: 'خبيرة أظافر رئيسية · صالون لافندر',
      },
      {
        quote:
          'معايرة مقاس أظافر Press-On بالبطاقة البنكية استغرقت أقل من دقيقة وأنهت مشكلة المقاسات غير الملائمة نهائياً.',
        author: 'نورة العتيبي',
        role: 'عميلة عرائس · باريس',
      },
    ],
    ctaBandEyebrow: 'اشتراك واضح ومرن',
    ctaBandTitle: 'بأقل من ثلث تكلفة جلسة أظافر واحدة شهرياً.',
    ctaBandSubtitle: 'ابدئي التصميم مجاناً في الاستوديو، وفعّلي Pro متى أردتِ فتح جميع الدرجات والحفظ السحابي وتصدير بطاقات الصالون.',
    ctaFreeTitle: 'الوصول المجاني',
    ctaFreeItems: [
      'لوحة تفاعلية لليد والقدم مع 6 أشكال أظافر احترافية',
      'ألوان أساسية، اختيار لون مخصص ومؤقت العناية بالبشرة',
      'تجربة معاينة واحدة لكل أداة Pro قبل الترقية',
    ],
    ctaProTitle: 'عضوية Studio Pro',
    ctaProItems: [
      'وصول غير محدود لمازج اللمسات، درجات الماركات ولوحات الإلهام',
      'تصدير بطاقة الصالون PNG عالية الدقة ونسخ المواصفات فوراً',
      'حفظ سحابي للتصاميم، عداد المناسبات ومقاس Press-On للعشرة أظافر',
    ],
    ctaEnterStudioBtn: 'ابدئي التصميم مجاناً',
    ctaUpgradeBtn: 'ترقية إلى Pro',
    footerTagline: 'استوديو تفاعلي فاخر لتصميم المانيكير والباديكير.',
    footerCopyright: '© 2026 NailCraft Studio. جميع الحقوق محفوظة.',
  },
};

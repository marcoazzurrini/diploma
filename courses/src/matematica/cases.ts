import type { Case } from "../cases.ts";

export const matematicaCases: readonly [string, Case][] = [
  // Numeri naturali
  [
    "mat.n.ordine-prodotto",
    {
      prompt: "Quanto spendi per un quaderno da 2 euro e tre penne da 4 euro?",
      answer:
        "Le penne costano 3 × 4 = 12 euro. Aggiungi 2 euro e ottieni 14. Il prodotto viene prima della somma.",
    },
  ],
  [
    "mat.n.ordine-parentesi",
    {
      prompt: "Perché (2 + 3) × 4 dà 20?",
      answer:
        "Ripeti quattro volte tutto il gruppo da 5. Le parentesi indicano cosa tenere insieme.",
    },
  ],
  [
    "mat.n.potenze",
    {
      prompt: "Che cosa conta il 3 in 2³?",
      answer: "Conta i fattori uguali a 2. Il prodotto è 2 × 2 × 2 = 8.",
    },
  ],
  [
    "mat.n.ordine-potenze",
    {
      prompt: "In 3 × 2² cosa viene prima?",
      answer: "Calcola 2² = 4. Poi moltiplica per 3 e ottieni 12.",
    },
  ],
  [
    "mat.n.divisione-resto",
    {
      prompt: "Quante scatole da 5 riempi con 17 matite?",
      answer:
        "Tre scatole contengono 15 matite. Ne avanzano 2, meno della capacità di una scatola.",
    },
  ],
  [
    "mat.n.divisori",
    {
      prompt: "Che rapporto c’è fra 4 e 12?",
      answer: "Poiché 4 × 3 = 12, 4 è divisore di 12 e 12 è multiplo di 4.",
    },
  ],
  [
    "mat.n.divisibilita",
    {
      prompt: "Puoi dividere 123 per 3 senza resto?",
      answer: "Somma le cifre. Ottieni 6, divisibile per 3. Lo è anche 123.",
    },
  ],
  [
    "mat.n.primi",
    {
      prompt: "Perché 1 non è primo?",
      answer:
        "Un primo ha esattamente due divisori positivi distinti. Il numero 1 ne ha uno solo.",
    },
  ],
  [
    "mat.n.fattori",
    {
      prompt: "Dove ti fermi scomponendo 12?",
      answer: "Scrivi 12 = 2 × 6 = 2 × 2 × 3. Tutti i fattori sono primi.",
    },
  ],
  [
    "mat.n.mcd",
    {
      prompt:
        "Qual è il lato più lungo di una piastrella quadrata per un rettangolo 12 per 18?",
      answer:
        "Il lato deve dividere entrambe le misure senza resto. Il massimo possibile è 6.",
    },
  ],
  [
    "mat.n.mcm",
    {
      prompt:
        "Due luci lampeggiano ogni 4 e 6 secondi. Quando tornano insieme?",
      answer:
        "I multipli di 4 sono 4, 8, 12. Quelli di 6 sono 6, 12. Il primo incontro è a 12 secondi.",
    },
  ],
  [
    "mat.n.mcd-mcm-problemi",
    {
      prompt: "Come distingui un problema di MCD da uno di mcm?",
      answer:
        "Per dividere in gruppi uguali cerca divisori comuni. Per trovare la prima coincidenza cerca multipli comuni.",
    },
  ],

  // Numeri relativi
  [
    "mat.z.retta",
    {
      prompt: "È più caldo a −2 °C o a −7 °C?",
      answer: "Sulla retta −2 è più a destra. È il numero maggiore.",
    },
  ],
  [
    "mat.z.valore-assoluto",
    {
      prompt: "Valore assoluto e opposto di 5 coincidono?",
      answer:
        "La distanza da zero è 5. Il punto simmetrico rispetto a zero è −5.",
    },
  ],
  [
    "mat.z.somma",
    {
      prompt: "Parti da −3 e avanzi di 5. Dove arrivi?",
      answer: "Tre passi portano a zero. Ne restano due e arrivi a 2.",
    },
  ],
  [
    "mat.z.sottrazione",
    {
      prompt: "Perché 4 − (−3) fa 7?",
      answer: "Sottrarre equivale a sommare l’opposto. L’opposto di −3 è 3.",
    },
  ],
  [
    "mat.z.somma-algebrica",
    {
      prompt: "Come togli le parentesi in 8 − (3 − 2)?",
      answer: "Il meno cambia entrambi i segni. Ottieni 8 − 3 + 2 = 7.",
    },
  ],
  [
    "mat.z.prodotto",
    {
      prompt: "Che segno ha (−2) × (−3) × (−4)?",
      answer:
        "I primi due segni meno si compensano. Resta un fattore negativo e il prodotto è −24.",
    },
  ],
  [
    "mat.z.divisione",
    {
      prompt: "Come controlli che −12 diviso 3 dia −4?",
      answer:
        "Moltiplica il risultato per il divisore. −4 × 3 restituisce −12.",
    },
  ],
  [
    "mat.z.potenze",
    {
      prompt: "Che cosa cambia fra (−3)² e −3²?",
      answer:
        "Nel primo caso il quadrato comprende il segno e vale 9. Nel secondo il meno resta fuori e ottieni −9.",
    },
  ],
  [
    "mat.z.espressioni",
    {
      prompt: "Quanto vale −2 + 3 × (−4)?",
      answer: "Prima il prodotto, che vale −12. Poi somma −2 e ottieni −14.",
    },
  ],
  [
    "mat.z.problemi",
    {
      prompt: "Da −4 °C a 3 °C quanto aumenta la temperatura?",
      answer:
        "Servono 4 gradi per arrivare a zero e altri 3 per arrivare a 3. L’aumento è di 7 gradi.",
    },
  ],

  // Frazioni
  [
    "mat.q.concetto",
    {
      prompt: "Dividi tre pizze fra quattro persone. Quanto spetta a ciascuna?",
      answer:
        "Taglia ogni pizza in quattro parti uguali. Ciascuno riceve tre quarti di pizza.",
    },
  ],
  [
    "mat.q.equivalenti",
    {
      prompt: "Perché 1/2 e 2/4 indicano la stessa quantità?",
      answer:
        "Taglia ciascuna metà in due. Cambia il numero dei pezzi, ma la parte scelta resta uguale.",
    },
  ],
  [
    "mat.q.semplificare",
    {
      prompt: "Come riduci 18/24 in un solo passo?",
      answer: "Dividi entrambi i termini per il loro MCD, 6. Ottieni 3/4.",
    },
  ],
  [
    "mat.q.confronto-semplice",
    {
      prompt: "È maggiore 3/5 o 3/8?",
      answer:
        "Prendi tre pezzi in entrambi i casi. I quinti sono pezzi più grandi degli ottavi.",
    },
  ],
  [
    "mat.q.denominatore-comune",
    {
      prompt: "Quale unità comune usi per i terzi e i quarti?",
      answer: "I dodicesimi. Un terzo vale 4/12 e un quarto vale 3/12.",
    },
  ],
  [
    "mat.q.confronto",
    {
      prompt: "Come confronti 2/3 e 3/5?",
      answer: "Scrivili in quindicesimi. 10/15 supera 9/15.",
    },
  ],
  [
    "mat.q.somma-stesso",
    {
      prompt: "Tre settimi più due settimi fanno quanti settimi?",
      answer:
        "Cinque settimi. Sommi il numero dei pezzi e mantieni la loro dimensione.",
    },
  ],
  [
    "mat.q.somma",
    {
      prompt: "Perché 1/2 + 1/3 non dà 2/5?",
      answer:
        "I pezzi hanno dimensioni diverse. Convertili in sesti e somma 3/6 + 2/6 = 5/6.",
    },
  ],
  [
    "mat.q.interi",
    {
      prompt: "Quanti interi contiene 7/3?",
      answer: "Sei terzi formano due interi. Avanza un terzo.",
    },
  ],
  [
    "mat.q.prodotto",
    {
      prompt: "Quanto vale la metà di tre quarti?",
      answer: "Dividi ogni quarto in due. La metà di 3/4 è 3/8.",
    },
  ],
  [
    "mat.q.semplificazione-incrociata",
    {
      prompt: "Come semplifichi 3/5 × 10/9 prima di moltiplicare?",
      answer: "Riduci 10 con 5 e 3 con 9. Resta 2/3.",
    },
  ],
  [
    "mat.q.reciproco",
    {
      prompt: "Per quale numero moltiplichi 3/7 per ottenere 1?",
      answer: "Per 7/3. Il prodotto vale 21/21.",
    },
  ],
  [
    "mat.q.divisione",
    {
      prompt: "Quanti quarti entrano in una metà?",
      answer: "Due. Dividere per 1/4 equivale a moltiplicare per 4.",
    },
  ],
  [
    "mat.q.negative",
    {
      prompt: "Dove puoi mettere il meno in −2/3?",
      answer:
        "Davanti alla frazione o in uno solo dei due termini. Due segni meno darebbero un valore positivo.",
    },
  ],
  [
    "mat.q.potenze",
    {
      prompt: "Quanto vale il quadrato di 2/3?",
      answer: "Moltiplica 2/3 per se stesso. Ottieni 4/9.",
    },
  ],
  [
    "mat.q.espressioni",
    {
      prompt: "In 1/2 + 1/3 × 3/4 da dove parti?",
      answer: "Il prodotto vale 1/4. Sommalo a 1/2 e ottieni 3/4.",
    },
  ],
  [
    "mat.q.frazione-di",
    {
      prompt: "Come trovi tre quinti di 20?",
      answer: "Un quinto vale 4. Tre quinti valgono 12.",
    },
  ],
  [
    "mat.q.problemi",
    {
      prompt: "Hai letto 2/5 di un libro di 100 pagine. Quante ne restano?",
      answer:
        "La parte da leggere è 3/5. Moltiplica per 100 e ottieni 60 pagine.",
    },
  ],

  // Decimali, percentuali, proporzioni
  [
    "mat.d.decimali",
    {
      prompt: "Che valore ha il 7 in 2,07?",
      answer: "È al posto dei centesimi. Vale 7/100.",
    },
  ],
  [
    "mat.d.decimali-operazioni",
    {
      prompt: "Come sommi 1,2 e 0,35?",
      answer: "Allinea le virgole. Scrivi 1,20 + 0,35 = 1,55.",
    },
  ],
  [
    "mat.d.potenze-dieci",
    {
      prompt: "Che cosa diventa 3,5 diviso 100?",
      answer: "Ogni cifra vale un centesimo di prima. Ottieni 0,035.",
    },
  ],
  [
    "mat.d.frazione-decimale",
    {
      prompt: "Come scrivi 3/4 con la virgola?",
      answer: "Dividi 3 per 4. Ottieni 0,75.",
    },
  ],
  [
    "mat.d.decimale-frazione",
    {
      prompt: "Quale frazione rappresenta 0,06?",
      answer: "Sei centesimi sono 6/100. Riduci a 3/50.",
    },
  ],
  [
    "mat.d.periodici",
    {
      prompt: "La scrittura 0,333 finisce come 1/3?",
      answer: "No. In 1/3 la cifra 3 si ripete senza fine.",
    },
  ],
  [
    "mat.d.arrotondare",
    {
      prompt: "Come arrotondi 2,478 ai centesimi?",
      answer: "Guarda i millesimi. L’8 fa salire il 7 a 8 e ottieni 2,48.",
    },
  ],
  [
    "mat.d.rapporti",
    {
      prompt: "Due biglie rosse e tre blu. Qual è il rapporto rosse su blu?",
      answer:
        "Confronti 2 con 3 e ottieni 2/3. Sul totale le rosse sarebbero 2/5.",
    },
  ],
  [
    "mat.d.proporzioni",
    {
      prompt: "Quanto vale x se 2 sta a 3 come x sta a 12?",
      answer:
        "Il secondo termine passa da 3 a 12. Moltiplica anche 2 per 4 e ottieni 8.",
    },
  ],
  [
    "mat.d.proporzionalita-diretta",
    {
      prompt:
        "Tre quaderni costano 6 euro. Quanto costano cinque allo stesso prezzo unitario?",
      answer: "Un quaderno costa 2 euro. Cinque costano 10 euro.",
    },
  ],
  [
    "mat.d.proporzionalita-inversa",
    {
      prompt:
        "A distanza fissa, se raddoppi la velocità media cosa accade al tempo?",
      answer:
        "Si dimezza. Il prodotto fra velocità media e tempo resta la distanza.",
    },
  ],
  [
    "mat.d.percentuale",
    {
      prompt: "Perché 25% è un quarto?",
      answer: "25 su 100 si riduce a 1/4, cioè 0,25.",
    },
  ],
  [
    "mat.d.percentuale-di",
    {
      prompt: "Quanto vale il 15% di 80?",
      answer: "Il 10% vale 8 e il 5% vale 4. Insieme fanno 12.",
    },
  ],
  [
    "mat.d.trovare-percentuale",
    {
      prompt: "Se 6 studenti su 24 sono assenti, qual è la percentuale?",
      answer: "6/24 è un quarto. Gli assenti sono il 25%.",
    },
  ],
  [
    "mat.d.trovare-totale",
    {
      prompt: "Se il 20% vale 14, quanto vale il totale?",
      answer: "Il 20% è un quinto. Moltiplica 14 per 5 e ottieni 70.",
    },
  ],
  [
    "mat.d.aumento-sconto",
    {
      prompt: "Uno sconto del 30% lascia quale parte del prezzo?",
      answer: "Paghi il 70%. Su 50 euro sono 35 euro.",
    },
  ],
  [
    "mat.d.variazione",
    {
      prompt: "Un aumento del 10% e uno sconto del 10% si annullano?",
      answer:
        "Da 100 passi a 110. Lo sconto vale 11 perché cambia la base. Restano 99.",
    },
  ],

  // Potenze e radici
  [
    "mat.p.prodotto-stessa-base",
    {
      prompt: "Perché 2³ × 2² dà 2⁵?",
      answer: "Metti in fila tre fattori 2 e altri due. In tutto sono cinque.",
    },
  ],
  [
    "mat.p.quoziente-stessa-base",
    {
      prompt: "Quanto vale 3⁵ diviso 3²?",
      answer:
        "Cancella due fattori 3 sopra e sotto. Restano tre fattori, cioè 27.",
    },
  ],
  [
    "mat.p.potenza-di-potenza",
    {
      prompt: "Quanti fattori 2 contiene (2³)²?",
      answer: "Ci sono due gruppi da tre fattori. In totale sei, quindi 2⁶.",
    },
  ],
  [
    "mat.p.stesso-esponente",
    {
      prompt: "Il quadrato di un prodotto coinvolge entrambi i fattori?",
      answer: "Sì. (2 × 3)² vale 2² × 3² = 36.",
    },
  ],
  [
    "mat.p.esponente-zero",
    {
      prompt: "Perché 5⁰ vale 1?",
      answer:
        "Dividi 5² per se stesso. Il quoziente è 1 e la differenza degli esponenti è zero.",
    },
  ],
  [
    "mat.p.esponente-negativo",
    {
      prompt: "Un esponente negativo rende negativo il risultato?",
      answer:
        "2⁻³ vale 1/2³, cioè 1/8. Il segno indica di prendere il reciproco.",
    },
  ],
  [
    "mat.p.esponente-negativo-frazioni",
    {
      prompt: "Quanto vale (2/3)⁻²?",
      answer: "Capovolgi la frazione e usa l’esponente positivo. Ottieni 9/4.",
    },
  ],
  [
    "mat.p.proprieta-miste",
    {
      prompt: "Come semplifichi 2³ × 2⁴ diviso 2⁵?",
      answer:
        "Combina gli esponenti della stessa base. 3 + 4 − 5 = 2, quindi il risultato è 4.",
    },
  ],
  [
    "mat.p.notazione-scientifica",
    {
      prompt: "Come scrivi 0,0042 in notazione scientifica?",
      answer: "Porta la virgola dopo il 4. Compensa i tre posti con 10⁻³.",
    },
  ],
  [
    "mat.p.radice-quadrata",
    {
      prompt: "Perché √49 vale 7 anche se (−7)² vale 49?",
      answer:
        "La radice quadrata indica il valore non negativo. L’equazione x² = 49 ha invece due soluzioni.",
    },
  ],
  [
    "mat.p.radice-cubica",
    {
      prompt: "Qual è la radice cubica di −8?",
      answer: "È −2. Tre fattori negativi danno un prodotto negativo.",
    },
  ],
  [
    "mat.p.radice-stima",
    {
      prompt: "Fra quali interi cade √20?",
      answer: "16 < 20 < 25. Prendendo le radici ottieni 4 < √20 < 5.",
    },
  ],
  [
    "mat.p.radice-prodotto",
    {
      prompt: "Come calcoli √36 usando due quadrati?",
      answer: "Scrivi 36 come 4 × 9. Le radici 2 e 3 danno 6.",
    },
  ],
  [
    "mat.p.numeri-reali",
    {
      prompt: "Dove collochi −3, 1/2 e √2?",
      answer:
        "−3 è intero. 1/2 è razionale ma non intero. √2 è reale irrazionale.",
    },
  ],

  // Calcolo letterale
  [
    "mat.l.lettere",
    {
      prompt: "Se x vale −2, quanto vale x² + 1?",
      answer: "Sostituisci x con (−2), parentesi comprese. Ottieni 4 + 1 = 5.",
    },
  ],
  [
    "mat.l.monomi",
    {
      prompt: "Che grado ha −3x²y?",
      answer:
        "Somma gli esponenti delle lettere. 2 + 1 = 3. Il coefficiente −3 non entra nel grado.",
    },
  ],
  [
    "mat.l.monomi-simili",
    {
      prompt: "Puoi sommare 2x e 3x² in un solo monomio?",
      answer:
        "Le parti letterali sono diverse. Puoi invece sommare 2x e 3x ottenendo 5x.",
    },
  ],
  [
    "mat.l.monomi-prodotto",
    {
      prompt: "Quanto vale 2x × 3x²?",
      answer:
        "Moltiplica i coefficienti e somma gli esponenti di x. Ottieni 6x³.",
    },
  ],
  [
    "mat.l.monomi-potenza",
    {
      prompt: "Come elevi al quadrato −2x³?",
      answer:
        "Il coefficiente diventa 4 e l’esponente di x raddoppia. Ottieni 4x⁶.",
    },
  ],
  [
    "mat.l.monomi-divisione",
    {
      prompt: "Come riduci 12x⁵ diviso 3x² per x diverso da zero?",
      answer: "Dividi 12 per 3 e sottrai 2 da 5. Ottieni 4x³.",
    },
  ],
  [
    "mat.l.polinomi",
    {
      prompt: "Che grado ha x³ + 2x − x³?",
      answer: "Riduci prima i termini simili. Resta 2x, di grado uno.",
    },
  ],
  [
    "mat.l.polinomi-somma",
    {
      prompt: "Come sottrai x − 3 da 2x + 1?",
      answer:
        "Cambia entrambi i segni del secondo polinomio. 2x + 1 − x + 3 dà x + 4.",
    },
  ],
  [
    "mat.l.monomio-per-polinomio",
    {
      prompt: "Come sviluppi 3x(x + 2)?",
      answer: "Moltiplica per ciascun termine. Ottieni 3x² + 6x.",
    },
  ],
  [
    "mat.l.polinomio-per-polinomio",
    {
      prompt: "Quanti prodotti scrivi per (x + 2)(x + 3)?",
      answer:
        "Ogni termine incontra entrambi quelli dell’altra parentesi. I quattro prodotti si riducono a x² + 5x + 6.",
    },
  ],
  [
    "mat.l.quadrato-binomio",
    {
      prompt: "Che cosa manca in (x + 3)² = x² + 9?",
      answer:
        "Il doppio prodotto 6x. Compare due volte il prodotto di x per 3.",
    },
  ],
  [
    "mat.l.somma-per-differenza",
    {
      prompt: "Perché (x + 4)(x − 4) non ha un termine in x?",
      answer: "I prodotti +4x e −4x si annullano. Resta x² − 16.",
    },
  ],
  [
    "mat.l.cubo-binomio",
    {
      prompt: "Quali termini stanno fra x³ e 1 nello sviluppo di (x + 1)³?",
      answer: "Sono 3x² e 3x. I coefficienti seguono l’ordine 1, 3, 3, 1.",
    },
  ],
  [
    "mat.l.espressioni",
    {
      prompt: "Come riduci (x + 1)² − x²?",
      answer:
        "Sviluppa il quadrato e cancella i due termini opposti in x². Resta 2x + 1.",
    },
  ],
  [
    "mat.l.mcd-monomi",
    {
      prompt: "Quali potenze scegli per MCD e mcm di x² e x⁵?",
      answer:
        "Il MCD prende l’esponente minore, 2. Il mcm prende il maggiore, 5.",
    },
  ],

  // Equazioni e disequazioni di primo grado
  [
    "mat.e.concetto",
    {
      prompt: "Come controlli se 4 risolve 2x + 1 = 9?",
      answer:
        "Sostituisci 4. Il primo membro diventa 8 + 1, uguale al secondo.",
    },
  ],
  [
    "mat.e.principi",
    {
      prompt: "Perché puoi togliere 3 da entrambi i membri?",
      answer:
        "Sottrarre lo stesso numero da quantità uguali mantiene l’uguaglianza.",
    },
  ],
  [
    "mat.e.un-passo",
    {
      prompt: "Quale operazione annulla il prodotto in 5x = 20?",
      answer: "Dividi entrambi i membri per 5 e ottieni x = 4.",
    },
  ],
  [
    "mat.e.due-passi",
    {
      prompt: "In 3x + 2 = 14 cosa annulli per primo?",
      answer:
        "Togli 2 da entrambi i membri. Poi dividi 12 per 3 e ottieni x = 4.",
    },
  ],
  [
    "mat.e.due-lati",
    {
      prompt: "Come raccogli le x in 5x = 2x + 9?",
      answer: "Sottrai 2x da entrambi i membri. Resta 3x = 9 e quindi x = 3.",
    },
  ],
  [
    "mat.e.parentesi",
    {
      prompt: "Serve distribuire il 2 in 2(x + 1) = 10?",
      answer:
        "Puoi prima dividere entrambi i membri per 2. Ottieni x + 1 = 5, dunque x = 4.",
    },
  ],
  [
    "mat.e.frazioni",
    {
      prompt: "Come elimini i denominatori in x/2 + x/3 = 5?",
      answer:
        "Moltiplica ogni termine per 6. Ottieni 3x + 2x = 30, quindi x = 6.",
    },
  ],
  [
    "mat.e.impossibili",
    {
      prompt: "Che cosa significa arrivare a 0x = 3?",
      answer:
        "Nessun numero moltiplicato per zero dà 3. L’equazione è impossibile.",
    },
  ],
  [
    "mat.e.formule",
    {
      prompt: "Come ricavi la base da A = b × h?",
      answer:
        "Se h è diverso da zero, dividi entrambi i membri per h. Ottieni b = A/h.",
    },
  ],
  [
    "mat.e.problemi",
    {
      prompt: "Un numero raddoppiato e aumentato di 3 dà 17. Come inizi?",
      answer: "Chiama x il numero e scrivi 2x + 3 = 17. Risolvendo ottieni 7.",
    },
  ],
  [
    "mat.e.intervalli",
    {
      prompt: "La condizione x < 3 comprende il 3?",
      answer: "No. Il punto 3 è un estremo aperto.",
    },
  ],
  [
    "mat.e.disequazioni",
    {
      prompt: "Quali numeri soddisfano 2x + 1 > 7?",
      answer: "Sottrai 1 e dividi per 2. Ottieni x > 3.",
    },
  ],
  [
    "mat.e.disequazioni-verso",
    {
      prompt: "Perché −2x > 6 dà x < −3?",
      answer:
        "Dividendo per un numero negativo si inverte l’ordine. Verifica con x = −4.",
    },
  ],
  [
    "mat.e.disequazioni-frazioni",
    {
      prompt: "Come elimini il 2 in (x − 1)/2 ≤ 3?",
      answer:
        "Moltiplica per 2 positivo. Il verso resta uguale e ottieni x ≤ 7.",
    },
  ],
  [
    "mat.e.sistemi-disequazioni",
    {
      prompt: "Cosa significa rispettare insieme x > 1 e x ≤ 4?",
      answer:
        "Prendi l’intersezione. Sono ammessi i numeri fra 1 escluso e 4 incluso.",
    },
  ],
  [
    "mat.e.valore-assoluto",
    {
      prompt: "Quali punti distano 3 dallo zero?",
      answer: "Sulla retta sono due, −3 e 3. Entrambi risolvono |x| = 3.",
    },
  ],

  // Piano cartesiano, retta, sistemi
  [
    "mat.r.punti",
    {
      prompt: "Come raggiungi il punto (−2, 3) dall’origine?",
      answer:
        "Vai due unità a sinistra e tre in alto. Leggi prima l’ascissa e poi l’ordinata.",
    },
  ],
  [
    "mat.r.distanza",
    {
      prompt: "Quanto distano (0, 0) e (3, 4)?",
      answer: "Le differenze 3 e 4 sono i cateti. L’ipotenusa misura √25 = 5.",
    },
  ],
  [
    "mat.r.punto-medio",
    {
      prompt: "Qual è il punto medio fra (2, 4) e (6, 8)?",
      answer:
        "Fai la media delle ascisse e delle ordinate separatamente. Ottieni (4, 6).",
    },
  ],
  [
    "mat.r.retta-grafico",
    {
      prompt: "Come leggi y = 2x + 3 sul grafico?",
      answer:
        "La retta passa per (0, 3). Ogni passo a destra fa salire di due unità.",
    },
  ],
  [
    "mat.r.pendenza",
    {
      prompt: "Se x cresce di 2 e y di 6, qual è la pendenza?",
      answer: "Dividi la variazione verticale per quella orizzontale. 6/2 = 3.",
    },
  ],
  [
    "mat.r.intercette",
    {
      prompt: "Dove y = x − 2 incontra l’asse x?",
      answer: "Sull’asse x vale y = 0. Risolvi x − 2 = 0 e trovi (2, 0).",
    },
  ],
  [
    "mat.r.appartenenza",
    {
      prompt: "Il punto (2, 5) sta su y = 3x − 1?",
      answer:
        "Inserisci x = 2. Il risultato è 5, proprio l’ordinata del punto.",
    },
  ],
  [
    "mat.r.retta-punto-pendenza",
    {
      prompt: "Come trovi la retta di pendenza 2 passante per (1, 5)?",
      answer: "Sostituisci il punto in y = 2x + q. Da 5 = 2 + q ricavi q = 3.",
    },
  ],
  [
    "mat.r.retta-due-punti",
    {
      prompt: "Che retta passa per (2, 1) e (2, 7)?",
      answer:
        "Le ascisse coincidono. La retta è verticale e ha equazione x = 2.",
    },
  ],
  [
    "mat.r.forma-implicita",
    {
      prompt: "Come espliciti 2x + y − 4 = 0?",
      answer: "Isola y. Ottieni y = −2x + 4.",
    },
  ],
  [
    "mat.r.parallele-perpendicolari",
    {
      prompt: "Quale pendenza è perpendicolare a 2?",
      answer:
        "Il reciproco cambiato di segno, −1/2. Il prodotto delle pendenze vale −1.",
    },
  ],
  [
    "mat.r.sistemi-sostituzione",
    {
      prompt: "Se y = x + 1 e x + y = 5, come elimini y?",
      answer: "Al suo posto scrivi x + 1. Da 2x + 1 = 5 ottieni x = 2 e y = 3.",
    },
  ],
  [
    "mat.r.sistemi-riduzione",
    {
      prompt: "Come combini x + y = 7 e x − y = 1?",
      answer:
        "Somma le equazioni. Le y spariscono e rimane 2x = 8. Quindi x = 4 e y = 3.",
    },
  ],
  [
    "mat.r.sistemi-tipo",
    {
      prompt: "Quante soluzioni danno due rette parallele distinte?",
      answer:
        "Nessuna. Due rette coincidenti invece hanno infiniti punti in comune.",
    },
  ],
  [
    "mat.r.intersezione-rette",
    {
      prompt: "Dove si incontrano y = x e y = 6 − x?",
      answer: "Uguaglia le ordinate. Da x = 6 − x ricavi il punto (3, 3).",
    },
  ],
  [
    "mat.r.problemi-sistemi",
    {
      prompt:
        "Hai dieci monete da uno o due euro per un totale di 14 euro. Come le conti?",
      answer:
        "Chiama x e y le due quantità. Da x + y = 10 e x + 2y = 14 ottieni quattro monete da due e sei da uno.",
    },
  ],

  // Scomposizione e frazioni algebriche
  [
    "mat.f.raccoglimento",
    {
      prompt: "Che cosa hanno in comune 6x² e 9x?",
      answer: "Entrambi contengono 3x. Scrivi la somma come 3x(2x + 3).",
    },
  ],
  [
    "mat.f.raccoglimento-parziale",
    {
      prompt: "Come scomponi ax + ay + bx + by?",
      answer:
        "Raggruppa a(x + y) e b(x + y). La parentesi comune dà (a + b)(x + y).",
    },
  ],
  [
    "mat.f.differenza-quadrati",
    {
      prompt: "Come riconosci x² − 25?",
      answer: "È una differenza di quadrati. Scrivi (x − 5)(x + 5).",
    },
  ],
  [
    "mat.f.quadrato-binomio",
    {
      prompt: "Come controlli se x² + 8x + 16 è un quadrato?",
      answer:
        "Il termine centrale è due volte x per 4. Il trinomio è (x + 4)².",
    },
  ],
  [
    "mat.f.trinomio",
    {
      prompt: "Quali numeri cerchi per scomporre x² + 5x + 6?",
      answer: "Somma 5 e prodotto 6. Sono 2 e 3, quindi scrivi (x + 2)(x + 3).",
    },
  ],
  [
    "mat.f.cubi",
    {
      prompt: "Quale fattore lineare riconosci in x³ − 8?",
      answer: "8 è il cubo di 2. Ottieni (x − 2)(x² + 2x + 4).",
    },
  ],
  [
    "mat.f.combinata",
    {
      prompt: "In 2x³ − 8x cosa raccogli per primo?",
      answer: "Raccogli 2x. Resta x² − 4, che diventa (x − 2)(x + 2).",
    },
  ],
  [
    "mat.f.annullamento",
    {
      prompt: "Quando si annulla x(x − 4)?",
      answer: "Basta che si annulli un fattore. Le soluzioni sono 0 e 4.",
    },
  ],
  [
    "mat.f.divisione-polinomi",
    {
      prompt: "Come controlli una divisione fra polinomi?",
      answer:
        "Moltiplica divisore e quoziente, poi aggiungi il resto. Devi ritrovare il dividendo.",
    },
  ],
  [
    "mat.f.ruffini",
    {
      prompt: "Dividi per x + 3 con Ruffini. Che numero scrivi a sinistra?",
      answer: "Usa −3 perché annulla il divisore.",
    },
  ],
  [
    "mat.f.resto",
    {
      prompt: "Come sai se x − 2 divide P(x) senza fare la divisione?",
      answer:
        "Calcola P(2). Se vale zero, il resto è nullo e x − 2 è un fattore.",
    },
  ],
  [
    "mat.f.mcd-polinomi",
    {
      prompt: "Come trovi il mcm di x(x + 1) e x²?",
      answer:
        "Prendi ogni fattore con il massimo esponente. Ottieni x²(x + 1).",
    },
  ],
  [
    "mat.f.condizioni",
    {
      prompt: "Cosa escludi da 1/(x − 3)?",
      answer: "Escludi x = 3 perché rende nullo il denominatore.",
    },
  ],
  [
    "mat.f.semplificare",
    {
      prompt: "Puoi sostituire (x² − 1)/(x − 1) con x + 1 ovunque?",
      answer:
        "Solo per x diverso da 1. La semplificazione non recupera il valore escluso.",
    },
  ],
  [
    "mat.f.prodotto",
    {
      prompt: "Prima di dividere per una frazione algebrica, cosa controlli?",
      answer:
        "Verifica i denominatori e imponi che il divisore sia diverso da zero. Poi moltiplica per il reciproco.",
    },
  ],
  [
    "mat.f.somma",
    {
      prompt: "Quale denominatore usi per 1/x + 1/(x + 1)?",
      answer:
        "Usa x(x + 1). Il numeratore diventa x + 1 + x, con x diverso da 0 e −1.",
    },
  ],
  [
    "mat.f.espressioni",
    {
      prompt: "Quando conviene annotare i valori esclusi?",
      answer:
        "Prima di semplificare. Un fattore cancellato può nascondere una condizione iniziale.",
    },
  ],
  [
    "mat.f.equazioni-fratte",
    {
      prompt: "Perché x = 2 non risolve (x − 2)/(x − 2) = 1?",
      answer:
        "Il denominatore originale si annulla. Tutti gli altri valori reali sono ammessi.",
    },
  ],

  // Radicali
  [
    "mat.k.definizione",
    {
      prompt: "Perché √(x − 2) richiede x ≥ 2?",
      answer:
        "Una radice di indice pari nei reali richiede un radicando non negativo.",
    },
  ],
  [
    "mat.k.portare-fuori",
    {
      prompt: "Quale quadrato trovi dentro √72?",
      answer: "72 = 36 × 2. Porta fuori la radice di 36 e ottieni 6√2.",
    },
  ],
  [
    "mat.k.portare-dentro",
    {
      prompt: "Come porti il 3 dentro 3√2?",
      answer: "Inseriscilo al quadrato. Ottieni √18.",
    },
  ],
  [
    "mat.k.prodotto",
    {
      prompt: "Come semplifichi √18 diviso √2?",
      answer: "I radicandi sono positivi. Calcola √(18/2) = √9 = 3.",
    },
  ],
  [
    "mat.k.simili",
    {
      prompt: "Quali termini puoi sommare in 2√3 + √2 + 4√3?",
      answer: "Riunisci i radicali con la stessa radice. Ottieni 6√3 + √2.",
    },
  ],
  [
    "mat.k.espressioni",
    {
      prompt: "Quanto vale √8 + √18?",
      answer: "Riduci i singoli radicali a 2√2 e 3√2. La somma è 5√2.",
    },
  ],
  [
    "mat.k.razionalizzare",
    {
      prompt: "Come togli la radice dal denominatore di 1/√3?",
      answer: "Moltiplica sopra e sotto per √3. Ottieni √3/3.",
    },
  ],
  [
    "mat.k.razionalizzare-binomio",
    {
      prompt: "Cosa moltiplichi per √3 + 1 per ottenere un numero razionale?",
      answer: "Il coniugato √3 − 1. La differenza di quadrati vale 2.",
    },
  ],
  [
    "mat.k.esponente-razionale",
    {
      prompt: "Come leggi 8 elevato a 2/3?",
      answer: "La radice cubica di 8 è 2. Elevando al quadrato ottieni 4.",
    },
  ],
  [
    "mat.k.equazioni-irrazionali",
    {
      prompt: "Perché √x = −2 non ha soluzioni reali?",
      answer:
        "La radice è non negativa. Elevando al quadrato troveresti 4, che fallisce la verifica.",
    },
  ],

  // Secondo grado
  [
    "mat.s.pure",
    {
      prompt: "Quante soluzioni ha x² = 9?",
      answer: "Due. Sia 3 sia −3 hanno quadrato 9.",
    },
  ],
  [
    "mat.s.spurie",
    {
      prompt: "Perché non devi dividere subito per x in x² − 5x = 0?",
      answer: "Perderesti x = 0. Raccogli x e ottieni anche la soluzione 5.",
    },
  ],
  [
    "mat.s.formula",
    {
      prompt: "In x² − 3x + 2 = 0 quanto vale −b?",
      answer: "Il coefficiente b è −3. Il suo opposto nella formula è 3.",
    },
  ],
  [
    "mat.s.discriminante",
    {
      prompt: "Che cosa dice Δ = 0?",
      answer:
        "Le due radici reali coincidono. La parabola tocca l’asse x in un solo punto.",
    },
  ],
  [
    "mat.s.somma-prodotto",
    {
      prompt: "Quali sono somma e prodotto delle radici di x² − 7x + 10?",
      answer: "La somma è 7, il prodotto è 10. Puoi controllare con 2 e 5.",
    },
  ],
  [
    "mat.s.scomposizione",
    {
      prompt:
        "Come scomponi un trinomio con radici 2 e 3 e coefficiente principale 4?",
      answer: "Mantieni anche il coefficiente. Scrivi 4(x − 2)(x − 3).",
    },
  ],
  [
    "mat.s.problemi",
    {
      prompt: "Un quadrato ha area 25. Perché scarti la soluzione −5?",
      answer:
        "L’equazione ammette due radici. Una lunghezza deve essere positiva, quindi il lato misura 5.",
    },
  ],
  [
    "mat.s.parabola",
    {
      prompt: "La parabola y = −2x² + 1 si apre verso l’alto?",
      answer:
        "Il coefficiente di x² è negativo. La concavità è rivolta verso il basso.",
    },
  ],
  [
    "mat.s.vertice",
    {
      prompt: "Dove cade il vertice di y = (x − 3)² + 2?",
      answer:
        "Il quadrato è minimo per x = 3. Il vertice è (3, 2) e l’asse è x = 3.",
    },
  ],
  [
    "mat.s.parabola-intersezioni",
    {
      prompt: "Dove y = x² − 4 taglia i due assi?",
      answer: "Con y = 0 trovi x = ±2. Con x = 0 trovi y = −4.",
    },
  ],
  [
    "mat.s.parabola-retta",
    {
      prompt: "Quanti punti hanno in comune y = x² e y = 4?",
      answer: "Risolvi x² = 4. I punti sono (−2, 4) e (2, 4).",
    },
  ],
  [
    "mat.s.segno-trinomio",
    {
      prompt: "Che segno ha x² − 4 fra −2 e 2?",
      answer:
        "Prova x = 0. Ottieni −4 e il segno resta negativo fino agli zeri.",
    },
  ],
  [
    "mat.s.disequazioni",
    {
      prompt: "Dove vale x² − 9 > 0?",
      answer: "Fuori dalle radici. Servono x < −3 oppure x > 3.",
    },
  ],
  [
    "mat.s.disequazioni-casi",
    {
      prompt: "Quando è positivo (x − 1)²?",
      answer: "Sempre tranne in x = 1, dove vale zero.",
    },
  ],
  [
    "mat.s.disequazioni-prodotto",
    {
      prompt: "Attraversando x = 2 cambia il segno di (x − 2)²(x + 1)?",
      answer:
        "Il fattore al quadrato si annulla ma non cambia segno. L’altro resta positivo vicino a 2.",
    },
  ],
  [
    "mat.s.disequazioni-fratte",
    {
      prompt:
        "Nella disequazione (x − 1)/(x + 2) ≥ 0 quali estremi tratti diversamente?",
      answer:
        "Includi 1 perché annulla il numeratore. Escludi −2 perché annulla il denominatore.",
    },
  ],
  [
    "mat.s.sistemi-disequazioni",
    {
      prompt: "Come combini x² < 9 e x ≥ 1?",
      answer: "Interseca −3 < x < 3 con x ≥ 1. Rimane 1 ≤ x < 3.",
    },
  ],
  [
    "mat.s.grado-superiore",
    {
      prompt: "Come trasformi x⁴ − 5x² + 4 = 0 in un’equazione più semplice?",
      answer:
        "Poni t = x². Risolvi t² − 5t + 4 = 0 e torna a x ricordando che t ≥ 0.",
    },
  ],
  [
    "mat.s.irrazionali",
    {
      prompt:
        "Quale condizione imponi prima di elevare al quadrato √(x + 1) = x − 1?",
      answer:
        "Il membro destro deve essere non negativo. Con x ≥ 1 è definita anche la radice.",
    },
  ],
  [
    "mat.s.valore-assoluto",
    {
      prompt: "Che cosa significa |x − 2| < 3 sulla retta?",
      answer: "La distanza da 2 è minore di 3. Quindi −1 < x < 5.",
    },
  ],

  // Funzioni
  [
    "mat.fn.concetto",
    {
      prompt: "Se f(x) = 2x + 1, quanto vale f(3)?",
      answer: "Sostituisci 3 a ogni x. Ottieni 2 × 3 + 1 = 7.",
    },
  ],
  [
    "mat.fn.classificazione",
    {
      prompt: "Che differenza vedi fra 1/x e √x?",
      answer:
        "Nella prima la variabile compare al denominatore. Nella seconda compare sotto radice.",
    },
  ],
  [
    "mat.fn.dominio-fratte",
    {
      prompt: "Dove è definita 1/(x² − 4)?",
      answer: "Il denominatore si annulla per −2 e 2. Escludi entrambi.",
    },
  ],
  [
    "mat.fn.dominio-irrazionali",
    {
      prompt: "Da dove parte il dominio di √(x + 5)?",
      answer: "Richiedi x + 5 ≥ 0. Il primo valore ammesso è −5.",
    },
  ],
  [
    "mat.fn.dominio-misto",
    {
      prompt: "Perché 1/√x richiede x > 0?",
      answer: "La radice accetta zero, ma il denominatore non può annullarsi.",
    },
  ],
  [
    "mat.fn.zeri",
    {
      prompt: "Come trovi gli zeri di una frazione?",
      answer: "Annulla il numeratore e scarta i punti fuori dominio.",
    },
  ],
  [
    "mat.fn.segno",
    {
      prompt: "Dove è negativa f(x) = 3 − x?",
      answer: "Risolvi 3 − x < 0. Ottieni x > 3.",
    },
  ],
  [
    "mat.fn.immagine",
    {
      prompt: "Se f porta i reali nei reali e f(x) = x², raggiunge −1?",
      answer:
        "No. Il codominio dichiarato è tutto ℝ, mentre l’immagine contiene solo valori non negativi.",
    },
  ],
  [
    "mat.fn.simmetrie",
    {
      prompt: "Quale simmetria ha il grafico di x³?",
      answer:
        "Sostituendo −x ottieni −x³. La funzione è dispari e il grafico è simmetrico rispetto all’origine.",
    },
  ],
  [
    "mat.fn.monotonia",
    {
      prompt: "x² cresce su tutta la retta?",
      answer: "Da −2 a −1 scende da 4 a 1. Cresce invece per x ≥ 0.",
    },
  ],
  [
    "mat.fn.iniettive",
    {
      prompt: "Perché x² non è iniettiva su ℝ?",
      answer: "Due ingressi diversi, 2 e −2, producono la stessa uscita 4.",
    },
  ],
  [
    "mat.fn.inversa",
    {
      prompt: "Come inverti la funzione y = 2x + 3?",
      answer: "Isola x. L’inversa sottrae 3 e poi divide per 2.",
    },
  ],
  [
    "mat.fn.composta",
    {
      prompt:
        "Se prima raddoppi e poi aggiungi 1 ottieni lo stesso risultato invertendo l’ordine?",
      answer: "Da 3 ottieni prima 7. Invertendo le operazioni ottieni 8.",
    },
  ],
  [
    "mat.fn.trasformazioni",
    {
      prompt: "Dove si sposta il grafico passando da f(x) a f(x − 2)?",
      answer:
        "Due unità a destra. Per ritrovare il vecchio ingresso 0 devi scegliere x = 2.",
    },
  ],
  [
    "mat.fn.a-tratti",
    {
      prompt: "Come scrivi |x| per x negativo?",
      answer: "Usa −x. Per esempio, quando x = −5 ottieni 5.",
    },
  ],

  // Esponenziali e logaritmi
  [
    "mat.x.funzione-esponenziale",
    {
      prompt: "Cosa accade a 2 elevato a x quando x aumenta di uno?",
      answer: "Il risultato raddoppia. Ogni passo aggiunge un fattore 2.",
    },
  ],
  [
    "mat.x.equazioni-stessa-base",
    {
      prompt: "Come risolvi 2 elevato a x uguale a 32?",
      answer: "Scrivi 32 come 2⁵. Le basi coincidono e quindi x = 5.",
    },
  ],
  [
    "mat.x.equazioni-sostituzione",
    {
      prompt: "Perché scarti t = −1 se hai posto t = 2 elevato a x?",
      answer: "Una potenza reale di base positiva è sempre positiva.",
    },
  ],
  [
    "mat.x.disequazioni-esponenziali",
    {
      prompt:
        "Se la base è 1/2, il risultato cresce quando aumenti l’esponente?",
      answer:
        "No. Ogni aumento di uno dimezza il valore. La funzione è decrescente.",
    },
  ],
  [
    "mat.x.numero-e",
    {
      prompt: "Quanto vale e elevato a zero?",
      answer:
        "Come ogni base positiva elevata a zero, dà 1. Il grafico passa per (0, 1).",
    },
  ],
  [
    "mat.x.logaritmo",
    {
      prompt: "Che domanda pone il logaritmo in base 2 di 8?",
      answer:
        "A quale esponente devo elevare 2 per ottenere 8? La risposta è 3.",
    },
  ],
  [
    "mat.x.logaritmo-calcolo",
    {
      prompt: "Quanto vale il logaritmo in base 10 di 0,01?",
      answer: "Poiché 10⁻² = 0,01, il logaritmo vale −2.",
    },
  ],
  [
    "mat.x.proprieta",
    {
      prompt: "Puoi separare il logaritmo di una somma?",
      answer:
        "La regola della somma di logaritmi vale per un prodotto di fattori positivi.",
    },
  ],
  [
    "mat.x.cambio-base",
    {
      prompt: "Come trovi il logaritmo in base 2 di 7 con il tasto ln?",
      answer:
        "Dividi ln 7 per ln 2. Il logaritmo della base va al denominatore.",
    },
  ],
  [
    "mat.x.funzione-logaritmo",
    {
      prompt: "In quale punto il grafico di ln x taglia l’asse x?",
      answer: "In (1, 0), perché e⁰ = 1.",
    },
  ],
  [
    "mat.x.dominio-logaritmi",
    {
      prompt: "Quali x ammette ln(3 − x)?",
      answer: "L’argomento deve essere positivo. Quindi x < 3.",
    },
  ],
  [
    "mat.x.equazioni-logaritmiche",
    {
      prompt: "Come risolvi ln(x − 1) = 0?",
      answer:
        "L’argomento deve valere 1. Ottieni x = 2, che rispetta il dominio.",
    },
  ],
  [
    "mat.x.equazioni-con-logaritmi",
    {
      prompt: "Come risolvi 2 elevato a x uguale a 7?",
      answer:
        "Prendi i logaritmi di entrambi i membri. Ottieni x = ln 7 diviso ln 2.",
    },
  ],
  [
    "mat.x.disequazioni-logaritmiche",
    {
      prompt: "Quando ln x è negativo?",
      answer: "Fra 0 e 1. Lo zero è escluso dal dominio e ln 1 vale zero.",
    },
  ],
  [
    "mat.x.crescita",
    {
      prompt:
        "Una popolazione raddoppia ogni tre ore. Quanto cresce in nove ore?",
      answer:
        "Avvengono tre raddoppi. Il valore finale è otto volte quello iniziale.",
    },
  ],

  // Goniometria
  [
    "mat.g.radianti",
    {
      prompt: "Quanti radianti misura un quarto di giro?",
      answer: "Un giro è 2π radianti. Dividi per quattro e ottieni π/2.",
    },
  ],
  [
    "mat.g.seno-coseno",
    {
      prompt: "Quale coordinata leggi per trovare il seno?",
      answer:
        "Sulla circonferenza unitaria il seno è l’ordinata e il coseno è l’ascissa.",
    },
  ],
  [
    "mat.g.valori-notevoli",
    {
      prompt: "Perché a 45° seno e coseno coincidono?",
      answer:
        "Il punto sta sulla bisettrice del primo quadrante. Entrambe le coordinate valgono √2/2.",
    },
  ],
  [
    "mat.g.tangente",
    {
      prompt: "Perché la tangente non è definita a 90°?",
      answer: "Il rapporto fra seno e coseno ha denominatore zero.",
    },
  ],
  [
    "mat.g.relazione-fondamentale",
    {
      prompt: "Se il seno vale 3/5, sai già il segno del coseno?",
      answer:
        "L’identità fondamentale dà cos² = 16/25. Per scegliere fra 4/5 e −4/5 serve il quadrante.",
    },
  ],
  [
    "mat.g.quadranti",
    {
      prompt: "Quali segni hanno seno e coseno nel secondo quadrante?",
      answer:
        "Il punto è sopra l’asse x e a sinistra dell’asse y. Seno positivo, coseno negativo.",
    },
  ],
  [
    "mat.g.grafici",
    {
      prompt: "Cosa cambia passando da sin x a 3 sin x?",
      answer: "L’ampiezza sale a 3. Il periodo resta 2π.",
    },
  ],
  [
    "mat.g.equazioni",
    {
      prompt: "Quante soluzioni ha sin x = 0 fra 0 incluso e 2π escluso?",
      answer: "Due. La circonferenza incontra l’asse orizzontale a 0 e π.",
    },
  ],
  [
    "mat.g.triangoli",
    {
      prompt: "Come trovi il cateto opposto a 30° con ipotenusa 10?",
      answer: "Moltiplica 10 per il seno di 30°. Il cateto misura 5.",
    },
  ],

  // Limiti e continuità
  [
    "mat.lim.intorni",
    {
      prompt: "Un punto di accumulazione deve appartenere all’insieme?",
      answer:
        "No. Nell’intervallo aperto fra 0 e 1 trovi punti vicini a 0 quanto vuoi, anche se 0 è escluso.",
    },
  ],
  [
    "mat.lim.concetto",
    {
      prompt: "Una funzione può avere limite dove non è definita?",
      answer:
        "Per x diverso da 1, (x² − 1)/(x − 1) coincide con x + 1. Avvicinandoti a 1 ottieni come limite 2.",
    },
  ],
  [
    "mat.lim.definizione",
    {
      prompt:
        "Chi sceglie per primo la precisione nella definizione di limite finito?",
      answer:
        "Si fissa quanto vicino al limite deve cadere il risultato. Poi si cerca un intorno del punto che garantisca quella precisione, escluso il punto stesso.",
    },
  ],
  [
    "mat.lim.destro-sinistro",
    {
      prompt: "Che cosa succede a 1/x vicino a zero?",
      answer:
        "Da destra cresce verso +∞. Da sinistra scende verso −∞. I due limiti laterali non coincidono.",
    },
  ],
  [
    "mat.lim.sostituzione",
    {
      prompt: "Quanto vale il limite di x² + 1 per x che tende a 2?",
      answer: "Il polinomio è continuo. Sostituisci 2 e ottieni 5.",
    },
  ],
  [
    "mat.lim.infinito",
    {
      prompt:
        "Basta sapere che il denominatore tende a zero per scegliere il segno dell’infinito?",
      answer:
        "Con numeratore vicino a 1 devi ancora sapere se il denominatore si avvicina a zero da valori positivi o negativi.",
    },
  ],
  [
    "mat.lim.polinomi-infinito",
    {
      prompt: "Chi prevale in x² − 100x per x che tende a +∞?",
      answer: "Raccogli x². Il fattore 1 − 100/x tende a 1. Il limite è +∞.",
    },
  ],
  [
    "mat.lim.razionali-infinito",
    {
      prompt: "Quanto vale il limite di (3x² + 1)/(2x² − 5) a +∞?",
      answer:
        "Dividi tutto per x². I termini con 1/x² svaniscono e rimane 3/2.",
    },
  ],
  [
    "mat.lim.zero-su-zero",
    {
      prompt: "Come elimini la forma 0/0 in (x² − 9)/(x − 3) vicino a 3?",
      answer:
        "Scomponi il numeratore. Per x diverso da 3 rimane x + 3 e il limite è 6.",
    },
  ],
  [
    "mat.lim.zero-su-zero-radici",
    {
      prompt: "Come studi (√(1 + x) − 1)/x vicino a zero?",
      answer:
        "Moltiplica sopra e sotto per il coniugato. Resta 1/(√(1 + x) + 1), che tende a 1/2.",
    },
  ],
  [
    "mat.lim.notevoli",
    {
      prompt: "A cosa tende sin x diviso x vicino a zero?",
      answer:
        "Con x in radianti il rapporto tende a 1. Sostituire zero direttamente darebbe 0/0.",
    },
  ],
  [
    "mat.lim.gerarchia",
    {
      prompt: "Fra ln x e x chi cresce più rapidamente a +∞?",
      answer:
        "Il rapporto (ln x)/x tende a zero. Il logaritmo cresce più lentamente.",
    },
  ],
  [
    "mat.lim.teoremi",
    {
      prompt:
        "Se una funzione resta fra due funzioni che tendono entrambe a 3, dove va?",
      answer: "Il teorema del confronto impone lo stesso limite, 3.",
    },
  ],
  [
    "mat.lim.continuita",
    {
      prompt: "Quale confronto decide la continuità in un punto interno?",
      answer:
        "Il limite deve esistere ed essere uguale al valore della funzione nel punto.",
    },
  ],
  [
    "mat.lim.discontinuita",
    {
      prompt:
        "Quando basta cambiare un solo valore per riparare una discontinuità?",
      answer:
        "Quando esiste un limite finito. Assegna quel valore alla funzione nel punto.",
    },
  ],
  [
    "mat.lim.teoremi-continue",
    {
      prompt:
        "Una funzione continua passa da −2 a 5 su un intervallo. Cosa puoi garantire?",
      answer:
        "Per il teorema degli zeri si annulla almeno una volta fra i due estremi.",
    },
  ],
  [
    "mat.lim.asintoti-verticali",
    {
      prompt: "Perché x = 2 è asintoto verticale di 1/(x − 2)?",
      answer:
        "Avvicinandoti a 2 da destra i valori crescono senza limite. Basta un limite laterale infinito.",
    },
  ],
  [
    "mat.lim.asintoti-orizzontali",
    {
      prompt: "Quale retta avvicina 3 + 1/x a +∞?",
      answer: "Il termine 1/x tende a zero. L’asintoto orizzontale è y = 3.",
    },
  ],
  [
    "mat.lim.asintoti-obliqui",
    {
      prompt: "Come controlli che y = 2x + 1 sia asintoto di 2x + 1 + 1/x?",
      answer:
        "Sottrai la retta alla funzione. La differenza 1/x tende a zero all’infinito.",
    },
  ],
  [
    "mat.lim.grafico-probabile",
    {
      prompt: "Prima di disegnare una curva, dove sai già che non può passare?",
      answer:
        "Escludi i punti fuori dominio e le zone incompatibili con il segno della funzione.",
    },
  ],

  // Derivate
  [
    "mat.der.rapporto-incrementale",
    {
      prompt:
        "Una distanza passa da 10 a 22 metri in 3 secondi. Qual è la variazione media al secondo?",
      answer:
        "Dividi la variazione di 12 metri per 3 secondi. Ottieni 4 metri al secondo.",
    },
  ],
  [
    "mat.der.definizione",
    {
      prompt: "Che cosa diventa la secante avvicinando i due punti?",
      answer:
        "Quando il rapporto incrementale ha limite finito, quel limite misura la pendenza della tangente.",
    },
  ],
  [
    "mat.der.con-definizione",
    {
      prompt: "Come compare 2x nella derivata di x²?",
      answer:
        "Sviluppa (x + h)² − x² e dividi per h diverso da zero. Resta 2x + h, che tende a 2x.",
    },
  ],
  [
    "mat.der.potenze",
    {
      prompt: "Qual è la derivata di x³ + 7?",
      answer: "Il cubo dà 3x². La costante ha variazione nulla.",
    },
  ],
  [
    "mat.der.linearita",
    {
      prompt: "Come derivi 5x² − 3x?",
      answer:
        "Mantieni i coefficienti e deriva i termini separatamente. Ottieni 10x − 3.",
    },
  ],
  [
    "mat.der.radici",
    {
      prompt: "Come derivi 1/x senza usare il quoziente?",
      answer: "Scrivi x⁻¹. La derivata è −x⁻² per x diverso da zero.",
    },
  ],
  [
    "mat.der.elementari",
    {
      prompt: "Quale segno ricordare nella derivata del coseno?",
      answer: "La derivata di cos x è −sin x. Quella di sin x è cos x.",
    },
  ],
  [
    "mat.der.prodotto",
    {
      prompt: "Perché la derivata di x sin x contiene due termini?",
      answer: "Varia ciascun fattore. Ottieni sin x + x cos x.",
    },
  ],
  [
    "mat.der.quoziente",
    {
      prompt: "Come derivi x/(x + 1)?",
      answer:
        "Al numeratore ottieni (x + 1) − x = 1. Sotto resta (x + 1)², con x diverso da −1.",
    },
  ],
  [
    "mat.der.composta",
    {
      prompt: "Quale fattore rischi di perdere derivando (3x + 1)²?",
      answer: "La derivata interna è 3. Ottieni 2(3x + 1) × 3.",
    },
  ],
  [
    "mat.der.composta-esp-log",
    {
      prompt: "Quanto vale la derivata di ln(1 + x²)?",
      answer: "Dividi la derivata interna 2x per l’argomento 1 + x².",
    },
  ],
  [
    "mat.der.miste",
    {
      prompt: "Quale regola applichi per prima a x sin(x²)?",
      answer:
        "La struttura esterna è un prodotto. Per il secondo fattore userai poi la regola della catena.",
    },
  ],
  [
    "mat.der.tangente",
    {
      prompt: "Qual è la tangente a y = x² in x = 1?",
      answer:
        "Il punto è (1, 1) e la pendenza è 2. Da y − 1 = 2(x − 1) ottieni y = 2x − 1.",
    },
  ],
  [
    "mat.der.seconda",
    {
      prompt: "Qual è la derivata seconda di x³?",
      answer: "La prima derivata è 3x². Derivando ancora ottieni 6x.",
    },
  ],
  [
    "mat.der.derivabilita",
    {
      prompt: "Perché |x| è continua ma non derivabile in zero?",
      answer: "Le pendenze laterali sono −1 e 1. Nel punto c’è uno spigolo.",
    },
  ],
  [
    "mat.der.rolle",
    {
      prompt:
        "Se una curva regolare torna alla stessa altezza, cosa garantisce Rolle?",
      answer:
        "Con continuità sull’intervallo chiuso e derivabilità all’interno, esiste almeno una tangente orizzontale interna.",
    },
  ],
  [
    "mat.der.lagrange",
    {
      prompt:
        "Che legame c’è fra pendenza media e istantanea secondo Lagrange?",
      answer:
        "Con le ipotesi di continuità e derivabilità richieste, almeno una tangente interna è parallela alla secante degli estremi.",
    },
  ],
  [
    "mat.der.de-l-hopital",
    {
      prompt: "Puoi applicare De L’Hôpital direttamente a un prodotto 0 × ∞?",
      answer:
        "Prima trasformalo in un rapporto di forma 0/0 o ∞/∞ e verifica le ipotesi della regola.",
    },
  ],
  [
    "mat.der.velocita",
    {
      prompt:
        "Se la posizione in metri è t², quanto vale la velocità a 3 secondi?",
      answer:
        "La derivata della posizione è 2t. Per t = 3 ottieni 6 metri al secondo.",
    },
  ],

  // Studio di funzione
  [
    "mat.sf.monotonia",
    {
      prompt:
        "Se f′ è negativa in tutto un intervallo, come si muove la curva?",
      answer:
        "Da sinistra verso destra la funzione scende. È strettamente decrescente.",
    },
  ],
  [
    "mat.sf.stazionari",
    {
      prompt: "Una tangente orizzontale garantisce un estremo?",
      answer:
        "Per x³ la derivata si annulla in zero ma la funzione continua a crescere. Il punto è stazionario.",
    },
  ],
  [
    "mat.sf.massimi-minimi",
    {
      prompt:
        "Da f′ positiva a f′ negativa, quale estremo incontri in un punto continuo?",
      answer:
        "La curva prima sale e poi scende. Nel punto di passaggio hai un massimo relativo.",
    },
  ],
  [
    "mat.sf.assoluti",
    {
      prompt:
        "Dove cerchi il massimo assoluto su un intervallo chiuso e limitato?",
      answer:
        "Per una funzione continua confronta i valori agli estremi, nei punti stazionari e nei punti interni non derivabili.",
    },
  ],
  [
    "mat.sf.concavita",
    {
      prompt: "Cosa indica una derivata seconda positiva?",
      answer: "La pendenza aumenta. Il grafico ha concavità verso l’alto.",
    },
  ],
  [
    "mat.sf.flessi",
    {
      prompt: "Basta che f″ si annulli per avere un flesso?",
      answer:
        "Per x⁴ la derivata seconda è 12x². Si annulla in zero ma la concavità non cambia.",
    },
  ],
  [
    "mat.sf.schema",
    {
      prompt: "Perché inizi lo studio di funzione dal dominio?",
      answer:
        "Il dominio stabilisce quali punti analizzare e da quali lati puoi avvicinarti ai confini.",
    },
  ],
  [
    "mat.sf.polinomiali",
    {
      prompt: "Che cosa sai subito del grafico di x³ − x?",
      answer: "Scomponi in x(x − 1)(x + 1). Gli zeri sono −1, 0 e 1.",
    },
  ],
  [
    "mat.sf.razionali-fratte",
    {
      prompt: "Ogni zero del denominatore dà un asintoto verticale?",
      answer:
        "Un fattore comune può cancellarsi lasciando un limite finito. Calcola i limiti laterali.",
    },
  ],
  [
    "mat.sf.irrazionali",
    {
      prompt: "Dove comincia il grafico di √(x − 1)?",
      answer: "Il dominio parte da 1 incluso. Il primo punto è (1, 0).",
    },
  ],
  [
    "mat.sf.esponenziali",
    {
      prompt:
        "Quale limite distingue i due estremi del grafico di e elevato a x?",
      answer:
        "A sinistra tende a zero, a destra cresce senza limite. L’asse x è asintoto solo a sinistra.",
    },
  ],
  [
    "mat.sf.logaritmiche",
    {
      prompt: "Perché studi ln x vicino a zero solo da destra?",
      answer:
        "Il dominio richiede x positivo. Da destra il logaritmo tende a −∞.",
    },
  ],
  [
    "mat.sf.da-grafico",
    {
      prompt: "Come riconosci f′ positiva osservando una tangente?",
      answer:
        "La retta tangente sale da sinistra a destra. La sua pendenza è positiva.",
    },
  ],
  [
    "mat.sf.ottimizzazione",
    {
      prompt:
        "Un rettangolo ha perimetro 20. Come esprimi l’area con una sola variabile?",
      answer:
        "Se un lato è x, l’altro è 10 − x. Massimizza x(10 − x) per 0 < x < 10.",
    },
  ],

  // Integrali indefiniti
  [
    "mat.int.primitiva",
    {
      prompt: "Perché x² e x² + 7 sono entrambe primitive di 2x?",
      answer:
        "Derivando, la costante scompare. Su un intervallo tutte le primitive differiscono per una costante.",
    },
  ],
  [
    "mat.int.definizione",
    {
      prompt: "Che cosa rappresenta il simbolo + C?",
      answer:
        "L’integrale indefinito descrive una famiglia di primitive. C può essere qualsiasi costante reale.",
    },
  ],
  [
    "mat.int.linearita",
    {
      prompt: "Come separi l’integrale di 3f + 2g?",
      answer:
        "Integra f e g separatamente mantenendo i coefficienti 3 e 2. Alla fine basta una costante.",
    },
  ],
  [
    "mat.int.potenze",
    {
      prompt: "Una primitiva di x³ è x⁴?",
      answer: "La derivata di x⁴ è 4x³. Dividi per 4 e ottieni x⁴/4.",
    },
  ],
  [
    "mat.int.polinomi",
    {
      prompt: "Come controlli una primitiva di 3x² + 2?",
      answer: "Deriva x³ + 2x. Ritrovi esattamente il polinomio iniziale.",
    },
  ],
  [
    "mat.int.potenze-negative",
    {
      prompt: "Come integri √x?",
      answer:
        "Scrivi x elevato a 1/2. Una primitiva per x positivo è due terzi di x elevato a 3/2.",
    },
  ],
  [
    "mat.int.uno-su-x",
    {
      prompt: "Perché la regola delle potenze fallisce per 1/x?",
      answer:
        "Aggiungendo uno all’esponente −1 divideresti per zero. Su ogni intervallo che evita zero usa ln|x|.",
    },
  ],
  [
    "mat.int.elementari",
    {
      prompt: "Quale funzione ha derivata sin x?",
      answer: "Il coseno ha derivata −sin x. Serve quindi −cos x.",
    },
  ],
  [
    "mat.int.composte-potenza",
    {
      prompt: "Quale struttura vedi in 2x(x² + 1)³?",
      answer:
        "Il fattore 2x è la derivata della parentesi. Una primitiva è (x² + 1)⁴/4.",
    },
  ],
  [
    "mat.int.composte-logaritmo",
    {
      prompt: "Come riconosci una derivata logaritmica in 2x/(x² + 1)?",
      answer:
        "Il numeratore è la derivata del denominatore positivo. Una primitiva è ln(x² + 1).",
    },
  ],
  [
    "mat.int.composte-esponenziale",
    {
      prompt: "Cosa manca a cos(3x) per essere la derivata di sin(3x)?",
      answer: "Manca il fattore 3. Una primitiva di cos(3x) è sin(3x)/3.",
    },
  ],
  [
    "mat.int.sostituzione",
    {
      prompt: "Ponendo t = x² + 1 cosa fai di 2x dx?",
      answer:
        "Sostituisci l’intero prodotto con dt. Nell’integrale trasformato deve restare una sola variabile.",
    },
  ],
  [
    "mat.int.sostituzione-radici",
    {
      prompt: "Se t = √x, come trasformi dx?",
      answer: "Ricava x = t². Derivando ottieni dx = 2t dt.",
    },
  ],
  [
    "mat.int.parti",
    {
      prompt: "In x per e elevato a x, quale fattore conviene derivare?",
      answer:
        "Deriva x perché diventa 1. L’esponenziale si integra senza cambiare forma.",
    },
  ],
  [
    "mat.int.parti-dimostrazione",
    {
      prompt: "Da dove viene il meno nella formula per parti?",
      answer:
        "Dalla derivata del prodotto. Integra i due termini e portane uno dall’altra parte dell’uguaglianza.",
    },
  ],
  [
    "mat.int.parti-doppia",
    {
      prompt: "Perché per x² per e elevato a x servono due passaggi per parti?",
      answer:
        "Derivando x² ottieni prima 2x e poi 2. A quel punto rimane un integrale immediato.",
    },
  ],
  [
    "mat.int.ricorsivi",
    {
      prompt: "Che fai se dopo due passaggi ricompare l’integrale iniziale?",
      answer:
        "Chiamalo I. Porta i termini con I nello stesso membro e risolvi l’equazione ottenuta.",
    },
  ],
  [
    "mat.int.fratte-divisione",
    {
      prompt:
        "Il numeratore ha grado maggiore del denominatore. Da dove parti?",
      answer:
        "Esegui la divisione fra polinomi. Integra il quoziente e studia la frazione rimasta.",
    },
  ],
  [
    "mat.int.fratte-delta-positivo",
    {
      prompt:
        "Un denominatore quadratico ha due radici reali distinte. Come lo sfrutti?",
      answer:
        "Scomponilo in due fattori lineari e cerca una somma di frazioni semplici.",
    },
  ],
  [
    "mat.int.fratte-delta-zero",
    {
      prompt:
        "Se il denominatore è (x − 1)², quali frazioni semplici consideri?",
      answer:
        "Prevedi un termine con denominatore x − 1 e uno con denominatore (x − 1)².",
    },
  ],
  [
    "mat.int.fratte-delta-negativo",
    {
      prompt: "Quale primitiva riconosci per 1/(1 + x²)?",
      answer:
        "L’arcotangente di x. Completare il quadrato può far emergere questa forma.",
    },
  ],
  [
    "mat.int.scelta-metodo",
    {
      prompt: "Come scegli fra sostituzione e parti?",
      answer:
        "Cerca prima una funzione accompagnata dalla sua derivata. Se invece derivare un fattore semplifica un prodotto, prova per parti.",
    },
  ],

  // Integrali definiti
  [
    "mat.def.trapezoide",
    {
      prompt: "Come approssimi l’area sotto una curva positiva?",
      answer:
        "Dividi la base in intervalli e somma aree di rettangoli. Raffina la divisione per avvicinarti all’area.",
    },
  ],
  [
    "mat.def.definizione",
    {
      prompt: "Una curva sotto l’asse x dà un integrale negativo?",
      answer:
        "Sì, se resta strettamente sotto l’asse e integri da sinistra a destra. L’area geometrica è positiva.",
    },
  ],
  [
    "mat.def.proprieta",
    {
      prompt: "Cosa cambia scambiando gli estremi di integrazione?",
      answer: "Si inverte il segno del risultato.",
    },
  ],
  [
    "mat.def.proprieta-calcolo",
    {
      prompt:
        "Da 0 a 2 l’integrale vale 5 e da 2 a 4 vale −1. Quanto vale da 0 a 4?",
      answer: "Somma i contributi con il loro segno. Ottieni 4.",
    },
  ],
  [
    "mat.def.formula-fondamentale",
    {
      prompt: "Quanto vale l’integrale di 2x da 1 a 3?",
      answer:
        "Una primitiva è x². Sottrai il valore iniziale da quello finale e ottieni 9 − 1 = 8.",
    },
  ],
  [
    "mat.def.calcolo-elementari",
    {
      prompt: "Quanto vale l’integrale di cos x da 0 a π/2?",
      answer: "Usa sin x come primitiva. Ottieni 1 − 0 = 1.",
    },
  ],
  [
    "mat.def.calcolo-sostituzione",
    {
      prompt: "Con t = x² come cambiano gli estremi x = 1 e x = 3?",
      answer:
        "I nuovi estremi sono t = 1 e t = 9. Usali se mantieni la variabile t.",
    },
  ],
  [
    "mat.def.calcolo-parti",
    {
      prompt: "Nell’integrale definito per parti dove valuti il prodotto?",
      answer:
        "Calcola il prodotto all’estremo superiore e sottrai il valore all’estremo inferiore. Poi sottrai l’integrale restante.",
    },
  ],
  [
    "mat.def.pari-dispari",
    {
      prompt: "Quanto vale l’integrale di x³ fra −2 e 2?",
      answer:
        "Zero. La funzione è dispari e i contributi sui due lati si compensano.",
    },
  ],
  [
    "mat.def.media",
    {
      prompt: "Una funzione continua raggiunge la propria altezza media?",
      answer:
        "Su un intervallo chiuso e limitato di lunghezza positiva, il teorema della media garantisce almeno un punto con quel valore.",
    },
  ],
  [
    "mat.def.valor-medio",
    {
      prompt: "Se l’integrale da 2 a 6 vale 20, quanto vale la media?",
      answer:
        "Dividi per la lunghezza dell’intervallo, 6 − 2 = 4. La media è 5.",
    },
  ],
  [
    "mat.def.funzione-integrale",
    {
      prompt: "Come cambia un integrale se l’estremo superiore diventa x?",
      answer:
        "Per ogni x ottieni l’accumulo dall’estremo fisso fino a x. Hai costruito una funzione.",
    },
  ],
  [
    "mat.def.teorema-fondamentale",
    {
      prompt:
        "Se accumuli una funzione continua da a fino a x, cosa ottieni derivando?",
      answer: "Ritrovi il valore della funzione integranda in x.",
    },
  ],
  [
    "mat.def.area-asse",
    {
      prompt: "Quando l’integrale coincide con l’area fra curva e asse x?",
      answer:
        "Quando la funzione è non negativa e gli estremi sono in ordine crescente.",
    },
  ],
  [
    "mat.def.area-cambio-segno",
    {
      prompt: "Perché l’integrale di x fra −1 e 1 vale zero ma l’area no?",
      answer:
        "Le due parti hanno segni opposti. Per l’area somma i valori assoluti delle due aree triangolari e ottieni 1.",
    },
  ],
  [
    "mat.def.area-due-curve",
    {
      prompt: "Fra y = x e y = x² da 0 a 1 quale curva sta sopra?",
      answer: "In questo intervallo x ≥ x². Integra la differenza x − x².",
    },
  ],
  [
    "mat.def.volumi",
    {
      prompt:
        "Ruoti la regione sotto y = 2 da 0 a 3 intorno all’asse x. Quale solido ottieni?",
      answer:
        "Un cilindro di raggio 2 e altezza 3. Ogni disco ha area 4π e il volume è 12π.",
    },
  ],

  // Integrali impropri e integrazione numerica
  [
    "mat.imp.definizione",
    {
      prompt: "Un intervallo infinito implica sempre area infinita?",
      answer:
        "No. Conta il limite degli integrali su intervalli finiti sempre più grandi.",
    },
  ],
  [
    "mat.imp.illimitato",
    {
      prompt: "Come integri 1/x² da 1 a +∞?",
      answer: "Ferma l’integrale a b. Ottieni 1 − 1/b, che tende a 1.",
    },
  ],
  [
    "mat.imp.potenze",
    {
      prompt: "Per quali p converge l’integrale di 1/x elevato a p da 1 a +∞?",
      answer: "Converge per p > 1. Il caso p = 1 diverge come il logaritmo.",
    },
  ],
  [
    "mat.imp.retta-reale",
    {
      prompt: "Puoi far compensare due code infinite di segno opposto?",
      answer:
        "Per la convergenza ordinaria devi verificare separatamente i due integrali fino a un punto intermedio.",
    },
  ],
  [
    "mat.imp.discontinuita",
    {
      prompt: "Come tratti 1/√x fra 0 e 1?",
      answer:
        "Sposta il primo estremo a un numero positivo e fallo tendere a zero. La primitiva 2√x dà limite 2.",
    },
  ],
  [
    "mat.imp.rettangoli",
    {
      prompt: "Come approssimi con rettangoli di larghezza 0,5?",
      answer:
        "Scegli un’altezza per ogni intervallo. Moltiplica la somma delle altezze per 0,5.",
    },
  ],
  [
    "mat.imp.trapezi",
    {
      prompt: "Un trapezio ha larghezza 2 e altezze 3 e 5. Che area ha?",
      answer: "L’altezza media è 4. Moltiplicata per 2 dà 8.",
    },
  ],
  [
    "mat.imp.parabole",
    {
      prompt:
        "Perché la regola di Simpson richiede un numero pari di sottointervalli uguali?",
      answer:
        "Ogni parabola usa tre punti consecutivi e copre due sottointervalli alla volta.",
    },
  ],
];

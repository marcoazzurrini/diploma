import type { Case } from "../cases.ts";

export const storiaCases: readonly [string, Case][] = [
  // Premesse: l’Europa e l’Italia di fine Ottocento
  [
    "s00.borghesia",
    {
      prompt: "Chi può permettersi di ammalarsi?",
      answer:
        "Un operaio pagato a giornata perde il salario se si ferma. Versando piccole quote in una cassa comune, i lavoratori possono aiutare chi si ammala. È una prima forma di solidarietà organizzata.",
    },
  ],
  [
    "s00.marx",
    {
      prompt: "Perché Marx parla di conflitto tra classi?",
      answer:
        "Chi possiede la fabbrica e chi vende il proprio lavoro hanno interessi diversi su salari e profitti. Per Marx questo conflitto attraversa i confini nazionali. Le Internazionali cercano di unire i lavoratori di paesi diversi.",
    },
  ],
  [
    "s00.destra",
    {
      prompt: "Nel 1861 l’Italia ha un re. Che cosa manca ancora?",
      answer:
        "Le regioni hanno leggi, scuole e reti di trasporto diverse. Fare di tanti territori uno Stato richiede regole comuni, strade e persone capaci di comunicare fra loro.",
    },
  ],
  [
    "s00.destra-governo",
    {
      prompt: "Chi paga il costo dell’unificazione?",
      answer:
        "La Destra vuole pareggiare il bilancio. La tassa sul macinato colpisce anche chi spende quasi tutto per il pane. Una scelta di bilancio diventa un conflitto sociale.",
    },
  ],
  [
    "s00.romana",
    {
      prompt: "Come può Roma diventare capitale contro la volontà del papa?",
      answer:
        "Nel 1870 la Francia ritira la protezione militare al papa. L’esercito italiano entra a Roma. Lo Stato conquista la città, ma il conflitto con il papato resta aperto.",
    },
  ],
  [
    "s00.meridionale",
    {
      prompt: "Perché nel Sud alcuni contadini combattono il nuovo Stato?",
      answer:
        "Alla povertà e alla concentrazione delle terre si aggiungono tasse e leva. Il brigantaggio raccoglie motivazioni diverse. La repressione militare non risolve la questione della terra.",
    },
  ],
  [
    "s00.sinistra",
    {
      prompt: "Come si governa senza una maggioranza stabile?",
      answer:
        "Depretis cerca voti anche fra gli avversari moderati. Questa pratica, il trasformismo, allarga la maggioranza e rende meno netto il confine fra governo e opposizione.",
    },
  ],
  [
    "s00.protezionismo",
    {
      prompt: "Un dazio sul grano aiuta tutti gli italiani?",
      answer:
        "Il grano estero costa di più. I produttori italiani affrontano meno concorrenza, ma chi compra il pane rischia di pagarlo di più.",
    },
  ],
  [
    "s00.estera",
    {
      prompt: "Perché l’Italia cerca alleati in Europa e colonie in Africa?",
      answer:
        "I governi italiani vogliono uscire dall’isolamento e affermarsi come grande potenza. La sconfitta di Adua mostra i limiti dell’espansione coloniale.",
    },
  ],

  // La Belle époque e l’età giolittiana
  [
    "st.massa",
    {
      prompt:
        "Che cosa cambia quando migliaia di persone fanno le stesse esperienze?",
      answer:
        "La fabbrica riunisce i lavoratori, la scuola diffonde la lettura e i giornali raggiungono un pubblico vasto. Anche la politica si organizza per coinvolgere le masse.",
    },
  ],
  [
    "st.belle-epoque",
    {
      prompt: "Per chi è bella la Belle époque?",
      answer:
        "Luce elettrica, trasporti e spettacoli trasformano le città. Chi ha tempo e denaro ne gode più degli operai che lavorano a lungo per salari bassi.",
    },
  ],
  [
    "st.rerum",
    {
      prompt: "Come risponde la Chiesa al conflitto fra capitale e lavoro?",
      answer:
        "Leone XIII difende la proprietà privata e chiede ai datori di lavoro un salario giusto. Invita operai e imprenditori a collaborare.",
    },
  ],
  [
    "st.fine-secolo",
    {
      prompt: "Perché il rincaro del pane diventa una crisi politica?",
      answer:
        "Nel 1898 la protesta contro il carovita incontra la repressione militare. Il conflitto riguarda ormai anche il diritto di protestare.",
    },
  ],
  [
    "st.giolitti-metodo",
    {
      prompt: "Che cosa succede se lo Stato non interviene in uno sciopero?",
      answer:
        "Per Giolitti, in una vertenza economica pacifica gli operai possono trattare con i datori di lavoro. Lo Stato deve garantire l’ordine senza decidere chi vince.",
    },
  ],
  [
    "st.giolitti-riforme",
    {
      prompt: "Chi resta fuori dal voto dopo la riforma del 1912?",
      answer:
        "Il voto si estende a molti uomini prima esclusi, anche analfabeti in determinate condizioni. Le donne restano escluse.",
    },
  ],
  [
    "st.industria-sud",
    {
      prompt: "Perché le fabbriche si concentrano fra Milano, Torino e Genova?",
      answer:
        "Banche, porti, ferrovie e domanda di prodotti industriali si rafforzano a vicenda. La crescita si concentra nel triangolo industriale.",
    },
  ],
  [
    "st.mezzogiorno",
    {
      prompt: "Quando il voto diventa uno scambio?",
      answer:
        "Un favore o un posto di lavoro può essere promesso in cambio del voto. La dipendenza economica limita la libertà politica dell’elettore.",
    },
  ],
  [
    "st.libia",
    {
      prompt: "A chi apparteneva la Libia prima della conquista italiana?",
      answer:
        "Nel 1911 l’Italia attacca l’Impero ottomano. La vittoria sull’impero non pone fine alla resistenza della popolazione locale.",
    },
  ],
  [
    "st.gentiloni",
    {
      prompt: "Perché i liberali cercano i voti cattolici?",
      answer:
        "Con più elettori cresce il timore di una vittoria socialista. Il patto Gentiloni offre appoggio elettorale ai candidati disposti a sostenere richieste cattoliche.",
    },
  ],

  // Venti di guerra
  [
    "s02.mussolini",
    {
      prompt: "Mussolini è sempre stato interventista?",
      answer:
        "Da dirigente socialista si oppone alla guerra. Nel 1914 passa a sostenere l’intervento italiano e rompe con il partito.",
    },
  ],
  [
    "s02.russia",
    {
      prompt:
        "Come convivono fabbriche moderne e arretratezza nella Russia zarista?",
      answer:
        "L’industria cresce in poche città. La maggioranza vive ancora nelle campagne e lo zar concentra il potere politico.",
    },
  ],
  [
    "s02.rivoluzione-1905",
    {
      prompt: "Perché una sconfitta in Asia scuote lo zar in Europa?",
      answer:
        "La guerra contro il Giappone costa uomini e risorse. Le sconfitte incrinano la fiducia nel governo e aggravano il malcontento.",
    },
  ],
  [
    "s02.rivoluzione-e-duma",
    {
      prompt: "La Duma rende la Russia una democrazia?",
      answer:
        "Le proteste del 1905 costringono lo zar a concedere un’assemblea rappresentativa. Il sovrano conserva però il potere di scioglierla.",
    },
  ],
  [
    "s02.guglielmo",
    {
      prompt: "Perché una nuova flotta tedesca preoccupa Londra?",
      answer:
        "La Gran Bretagna dipende dal controllo dei mari. La costruzione di navi da guerra tedesche trasforma la rivalità economica in competizione militare.",
    },
  ],
  [
    "s02.dreyfus",
    {
      prompt: "Come può la condanna di un ufficiale dividere un paese?",
      answer:
        "Il caso Dreyfus mette in conflitto chi difende il prestigio dell’esercito e chi chiede di rivedere una condanna ingiusta segnata dall’antisemitismo.",
    },
  ],
  [
    "s02.asburgo",
    {
      prompt: "Che cosa tiene insieme i popoli dell’Impero asburgico?",
      answer:
        "La dinastia governa comunità con lingue e aspirazioni diverse. Le richieste di autonomia mettono alla prova l’autorità imperiale.",
    },
  ],
  [
    "s02.balcani",
    {
      prompt: "Perché Austria e Russia si interessano ai Balcani?",
      answer:
        "Il ritiro ottomano apre spazi di potere. Vienna teme l’espansione serba, mentre la Russia cerca influenza sostenendo la Serbia.",
    },
  ],
  [
    "s02.irredentismo",
    {
      prompt: "Perché alcuni italiani vogliono combattere un alleato?",
      answer:
        "Trento e Trieste appartengono all’Austria-Ungheria, alleata dell’Italia. Gli irredentisti vogliono unirle al Regno d’Italia.",
    },
  ],
  [
    "s02.cause",
    {
      prompt: "Bastava un attentato per provocare una guerra europea?",
      answer:
        "Rivalità imperiali, nazionalismi e armamenti rendono la crisi pericolosa. Le decisioni dei governi e le alleanze estendono lo scontro.",
    },
  ],

  // La Prima guerra mondiale
  [
    "s03.sarajevo",
    {
      prompt: "Come si passa da Sarajevo a una guerra europea?",
      answer:
        "L’Austria-Ungheria attacca la Serbia dopo l’attentato. La mobilitazione russa e l’intervento tedesco allargano il conflitto.",
    },
  ],
  [
    "s03.trincea",
    {
      prompt: "Perché una guerra prevista in settimane dura anni?",
      answer:
        "L’avanzata tedesca si arresta sulla Marna. Trincee e mitragliatrici rendono molto costoso conquistare pochi metri.",
    },
  ],
  [
    "s03.intervento",
    {
      prompt: "Che cosa cambia fra il 1914 e il 1915 per l’Italia?",
      answer:
        "Il governo prima dichiara la neutralità. Poi negozia con l’Intesa e promette di intervenire in cambio di territori.",
    },
  ],
  [
    "s03.fronte-italiano",
    {
      prompt: "Da quale direzione arriva la Strafexpedition?",
      answer:
        "Mentre gli italiani attaccano lungo l’Isonzo, gli austro-ungarici avanzano dal Trentino. Minacciano così le retrovie italiane.",
    },
  ],
  [
    "s03.soldati",
    {
      prompt: "Come reagiscono i comandi alla stanchezza dei soldati?",
      answer:
        "Diserzioni e rifiuti di obbedire mostrano il logoramento delle truppe. I comandi ricorrono anche a punizioni esemplari.",
    },
  ],
  [
    "s03.fronte-interno",
    {
      prompt: "Che cosa ha a che fare una fabbrica con il fronte?",
      answer:
        "I soldati dipendono da armi, munizioni e viveri. Lo Stato organizza la produzione e limita i consumi dei civili.",
    },
  ],
  [
    "s03.svolta",
    {
      prompt: "Perché il 1917 cambia gli equilibri sui fronti?",
      answer:
        "Gli Stati Uniti portano risorse all’Intesa. Le rivoluzioni russe aprono invece la strada all’uscita della Russia dalla guerra.",
    },
  ],
  [
    "s03.caporetto",
    {
      prompt: "Come si passa da una ritirata a una vittoria?",
      answer:
        "Dopo Caporetto l’esercito italiano si riorganizza sul Piave. Nel 1918 avanza a Vittorio Veneto mentre l’Impero asburgico si disgrega.",
    },
  ],
  [
    "s03.fine",
    {
      prompt: "Perché l’armistizio non chiude la crisi sanitaria?",
      answer:
        "Spostamenti di massa e condizioni di vita difficili favoriscono la diffusione dell’influenza spagnola anche dopo la fine dei combattimenti.",
    },
  ],
  [
    "s03.terrore",
    {
      prompt: "Perché colpire i civili in una guerra fra eserciti?",
      answer:
        "La violenza contro le popolazioni mira anche a spezzare la volontà di resistere. Occupazione e deportazioni coinvolgono direttamente chi non combatte.",
    },
  ],
  [
    "s03.parigi",
    {
      prompt: "Chi decide i confini dopo la guerra?",
      answer:
        "Wilson propone di tener conto delle aspirazioni dei popoli. A Parigi pesano anche gli interessi strategici delle potenze vincitrici.",
    },
  ],
  [
    "s03.versailles",
    {
      prompt: "Come può un trattato di pace alimentare nuovi conflitti?",
      answer:
        "La Germania perde territori e deve pagare riparazioni. Il risentimento per queste condizioni diventa una risorsa politica per i nazionalisti.",
    },
  ],

  // La Rivoluzione russa e lo stalinismo
  [
    "s04.febbraio",
    {
      prompt: "Perché lo zar perde il potere a febbraio?",
      answer:
        "Manca il pane e la guerra continua. Quando parte dei soldati si unisce ai manifestanti, lo zar perde il sostegno necessario per reprimere la protesta.",
    },
  ],
  [
    "s04.ottobre",
    {
      prompt: "Che cosa distingue ottobre da febbraio?",
      answer:
        "Febbraio abbatte lo zar. In ottobre i bolscevichi rovesciano il governo provvisorio che aveva continuato la guerra.",
    },
  ],
  [
    "s04.lenin",
    {
      prompt: "Quanto costa alla Russia uscire dalla guerra?",
      answer:
        "A Brest-Litovsk il governo bolscevico accetta pesanti perdite territoriali per ottenere la pace.",
    },
  ],
  [
    "s04.dittatura",
    {
      prompt:
        "Che cosa succede quando i bolscevichi perdono la maggioranza alle urne?",
      answer:
        "Sciolgono l’Assemblea costituente. La polizia politica, la Čeka, diventa uno strumento di repressione degli oppositori.",
    },
  ],
  [
    "s04.guerra-civile",
    {
      prompt: "Chi combatte nella guerra civile russa?",
      answer:
        "L’Armata rossa difende il potere bolscevico. I bianchi raccolgono avversari diversi. Entrambi gli schieramenti ricorrono al terrore.",
    },
  ],
  [
    "s04.nep",
    {
      prompt: "Perché Lenin riapre spazi al mercato?",
      answer:
        "Le requisizioni scoraggiano la produzione. Con la NEP i contadini possono vendere parte del raccolto dopo aver pagato l’imposta.",
    },
  ],
  [
    "s04.urss",
    {
      prompt: "Come diventa decisivo il controllo del partito?",
      answer:
        "Da segretario generale Stalin influenza le nomine. Dopo la morte di Lenin usa questa rete di potere per isolare i rivali.",
    },
  ],
  [
    "s04.piani",
    {
      prompt: "Chi decide quante tonnellate di acciaio produrre?",
      answer:
        "Lo Stato fissa obiettivi per cinque anni e concentra le risorse sull’industria pesante. I consumi delle famiglie passano in secondo piano.",
    },
  ],
  [
    "s04.collettivizzazione",
    {
      prompt:
        "Che cosa comporta la collettivizzazione per una famiglia contadina?",
      answer:
        "Lo Stato impone di riunire terre e mezzi di lavoro. In Ucraina le requisizioni e le misure coercitive aggravano la carestia nota come Holodomor.",
    },
  ],
  [
    "s04.purghe",
    {
      prompt: "Perché anche i dirigenti comunisti temono Stalin?",
      answer:
        "Durante le purghe un’accusa di tradimento può portare al processo, alla deportazione o alla morte. Il terrore colpisce anche il partito.",
    },
  ],
  [
    "s04.totalitarismo",
    {
      prompt: "Come entra il potere politico nella vita quotidiana?",
      answer:
        "Scuola e stampa celebrano Stalin. La sorveglianza e il timore di una denuncia condizionano anche le conversazioni private.",
    },
  ],

  // Il fascismo
  [
    "s05.biennio",
    {
      prompt: "Perché gli operai occupano le fabbriche?",
      answer:
        "Salari insufficienti e speranze rivoluzionarie alimentano le lotte del dopoguerra. Nel movimento socialista cresce il contrasto su come conquistare il potere.",
    },
  ],
  [
    "s05.fiume",
    {
      prompt: "Come può una vittoria essere detta mutilata?",
      answer:
        "I nazionalisti giudicano insufficienti le conquiste italiane. D’Annunzio occupa Fiume per forzare la decisione sul destino della città.",
    },
  ],
  [
    "s05.fasci",
    {
      prompt: "A cosa servono le spedizioni punitive?",
      answer:
        "Le squadre fasciste devastano sedi sindacali e aggrediscono organizzatori e amministratori. La violenza riduce la capacità degli avversari di agire.",
    },
  ],
  [
    "s05.marcia",
    {
      prompt: "Chi affida il governo a Mussolini?",
      answer:
        "Durante la marcia su Roma il re rifiuta di firmare lo stato d’assedio e incarica Mussolini di formare il governo.",
    },
  ],
  [
    "s05.matteotti",
    {
      prompt: "Perché l’uscita dall’aula non fa cadere Mussolini?",
      answer:
        "Dopo l’assassinio di Matteotti le opposizioni abbandonano il Parlamento. Il re non interviene e Mussolini riprende l’iniziativa.",
    },
  ],
  [
    "s05.fascistissime",
    {
      prompt: "Che cosa resta delle elezioni se si eliminano gli oppositori?",
      answer:
        "Le leggi fascistissime sopprimono le libertà politiche, eliminano i partiti avversari e concentrano il potere nel capo del governo.",
    },
  ],
  [
    "s05.consenso",
    {
      prompt: "Come si chiude la questione romana aperta nel 1870?",
      answer:
        "Nel 1929 la Santa Sede riconosce il Regno d’Italia. L’Italia riconosce la sovranità del papa sulla Città del Vaticano.",
    },
  ],
  [
    "s05.propaganda",
    {
      prompt: "Come cerca il fascismo di educare un bambino al regime?",
      answer:
        "Scuola, organizzazioni giovanili e attività del tempo libero ripetono gli stessi simboli e modelli di obbedienza.",
    },
  ],
  [
    "s05.economia",
    {
      prompt: "Perché il regime vuole produrre più grano in Italia?",
      answer:
        "Ridurre le importazioni serve a limitare la dipendenza dall’estero. La battaglia del grano sposta terreni e risorse verso i cereali.",
    },
  ],
  [
    "s05.etiopia",
    {
      prompt:
        "Quale prezzo internazionale paga l’Italia per l’invasione dell’Etiopia?",
      answer:
        "La Società delle Nazioni decide sanzioni. L’Italia fascista si avvicina alla Germania nazista.",
    },
  ],

  // La crisi del ’29
  [
    "s06.ruggenti",
    {
      prompt: "Come può una famiglia comprare oggi un’auto che pagherà domani?",
      answer:
        "Le vendite a rate ampliano il mercato dei beni prodotti in serie. La spesa dipende anche dalla capacità futura di pagare i debiti.",
    },
  ],
  [
    "s06.ombre",
    {
      prompt: "Perché vietare l’alcol arricchisce alcune bande criminali?",
      answer:
        "La domanda continua. Il proibizionismo apre un mercato clandestino a chi produce e vende illegalmente alcolici.",
    },
  ],
  [
    "s06.crollo",
    {
      prompt:
        "Che cosa accade a chi compra azioni a credito quando i prezzi crollano?",
      answer:
        "Il valore delle azioni scende ma il debito resta. Le vendite per recuperare denaro accelerano il ribasso.",
    },
  ],
  [
    "s06.depressione",
    {
      prompt: "Perché un licenziamento può provocarne altri?",
      answer:
        "Chi perde il lavoro compra meno. Le imprese vendono meno, riducono la produzione e licenziano altri lavoratori.",
    },
  ],
  [
    "s06.mondo",
    {
      prompt: "Come arriva in Europa una crisi iniziata negli Stati Uniti?",
      answer:
        "Le banche americane richiamano i prestiti. I paesi che dipendono da quei capitali entrano in difficoltà e i dazi frenano gli scambi.",
    },
  ],
  [
    "s06.newdeal",
    {
      prompt:
        "Come può un cantiere pubblico aiutare anche il negoziante vicino?",
      answer:
        "Il New Deal finanzia lavori che danno un salario ai disoccupati. Parte di quel salario torna ai negozi sotto forma di acquisti.",
    },
  ],
  [
    "s06.keynes",
    {
      prompt: "Perché Keynes propone di spendere durante una crisi?",
      answer:
        "Quando famiglie e imprese riducono la spesa, lo Stato può sostenere la domanda. La ripresa del New Deal lascia comunque aperto il problema della disoccupazione.",
    },
  ],

  // Il nazismo
  [
    "s07.weimar",
    {
      prompt:
        "Perché molti tedeschi accusano la nuova repubblica della sconfitta?",
      answer:
        "Il governo democratico firma una pace durissima dopo la sconfitta militare dell’impero. I nazionalisti sfruttano questa sequenza per screditare la repubblica.",
    },
  ],
  [
    "s07.miseria",
    {
      prompt: "Come può uno stipendio perdere valore fra mattina e sera?",
      answer:
        "Durante l’occupazione della Ruhr il governo finanzia la resistenza passiva stampando moneta. I prezzi crescono così in fretta da divorare salari e risparmi.",
    },
  ],
  [
    "s07.hitler",
    {
      prompt: "Quale idea di nazione propone Hitler?",
      answer:
        "Hitler definisce la nazione in termini razzisti, presenta gli ebrei come nemici e rivendica territori a est. Queste idee guidano il progetto nazista.",
    },
  ],
  [
    "s07.cancelliere",
    {
      prompt:
        "Come diventa cancelliere Hitler senza la maggioranza assoluta dei voti?",
      answer:
        "La crisi moltiplica i consensi nazisti. Nel 1933 il presidente Hindenburg nomina Hitler cancelliere con il sostegno di conservatori convinti di poterlo controllare.",
    },
  ],
  [
    "s07.reichstag",
    {
      prompt: "Come viene usato l’incendio del Parlamento?",
      answer:
        "Il governo presenta l’incendio come una minaccia politica. Un decreto sospende diritti fondamentali e facilita gli arresti degli oppositori.",
    },
  ],
  [
    "s07.reich",
    {
      prompt: "Che cosa cambia alla morte di Hindenburg?",
      answer:
        "Hitler riunisce le funzioni di presidente e cancelliere. L’esercito giura fedeltà personale al Führer.",
    },
  ],
  [
    "s07.economia",
    {
      prompt: "Che rapporto c’è fra occupazione e riarmo?",
      answer:
        "Le commesse militari aumentano la produzione e assorbono manodopera. L’economia tedesca si prepara alla guerra.",
    },
  ],
  [
    "s07.consenso",
    {
      prompt: "Come si controlla il tempo libero di un ragazzo?",
      answer:
        "Le organizzazioni giovanili naziste uniscono sport, disciplina e propaganda. Il regime riduce gli spazi educativi indipendenti.",
    },
  ],
  [
    "s07.chiese",
    {
      prompt: "Le Chiese reagiscono tutte allo stesso modo?",
      answer:
        "Accordi e tentativi di adattamento convivono con proteste e resistenze. Occorre distinguere le scelte delle istituzioni da quelle dei singoli credenti.",
    },
  ],
  [
    "s07.ebrei",
    {
      prompt: "Che cosa cambia fra il 1935 e il 1938 per gli ebrei tedeschi?",
      answer:
        "Le leggi di Norimberga formalizzano la discriminazione. Nella Notte dei cristalli la persecuzione si manifesta con devastazioni, aggressioni e arresti di massa.",
    },
  ],

  // Verso la Seconda guerra mondiale
  [
    "s08.spagna-crisi",
    {
      prompt:
        "Perché il colpo di Stato spagnolo si trasforma in guerra civile?",
      answer:
        "I militari insorti riescono a controllare solo una parte del paese. Nelle altre zone la repubblica resiste.",
    },
  ],
  [
    "s08.spagna-guerra",
    {
      prompt: "Perché la guerra di Spagna coinvolge altri paesi?",
      answer:
        "Germania e Italia aiutano Franco. L’Unione Sovietica sostiene la repubblica e volontari stranieri combattono nelle Brigate internazionali.",
    },
  ],
  [
    "s08.instabilita",
    {
      prompt:
        "Come passa Mussolini dalla difesa dell’Austria all’intesa con Hitler?",
      answer:
        "L’isolamento dopo la guerra d’Etiopia e l’intervento comune in Spagna avvicinano i due regimi.",
    },
  ],
  [
    "s08.razziali",
    {
      prompt:
        "Che cosa significa la persecuzione razziale per uno studente italiano nel 1938?",
      answer:
        "Un alunno ebreo può essere escluso dalla scuola che frequentava. Lo Stato fascista trasforma il razzismo in norme che cambiano la vita quotidiana.",
    },
  ],
  [
    "s08.vassallo",
    {
      prompt: "Quale impegno aggiunge il Patto d’acciaio all’Asse?",
      answer:
        "L’intesa politica fra Roma e Berlino diventa un’alleanza militare. L’Italia si lega alle decisioni di una Germania pronta alla guerra.",
    },
  ],
  [
    "s08.monaco",
    {
      prompt: "Chi decide il destino dei Sudeti a Monaco?",
      answer:
        "Le grandi potenze accettano la cessione dei Sudeti alla Germania senza la partecipazione della Cecoslovacchia alla decisione. Sperano così di evitare la guerra.",
    },
  ],
  [
    "s08.patto",
    {
      prompt: "Perché Hitler firma un accordo con Stalin?",
      answer:
        "Il patto di non aggressione riduce per Hitler il rischio immediato di combattere su due fronti. Un protocollo segreto divide le zone di influenza nell’Europa orientale.",
    },
  ],
  [
    "s08.giappone",
    {
      prompt: "Perché il Giappone si espande in Cina?",
      answer:
        "Il controllo di territori, materie prime e mercati alimenta l’espansione militare giapponese in Asia.",
    },
  ],

  // La Seconda guerra mondiale
  [
    "s09.polonia",
    {
      prompt:
        "Come fa l’esercito tedesco ad avanzare così rapidamente in Polonia?",
      answer:
        "L’aviazione appoggia i mezzi corazzati che sfondano il fronte. La velocità impedisce al nemico di riorganizzare la difesa.",
    },
  ],
  [
    "s09.francia",
    {
      prompt: "Perché Mussolini entra in guerra nel giugno 1940?",
      answer:
        "La Francia sta cedendo. Mussolini prevede una vittoria tedesca imminente e vuole partecipare alla spartizione dei vantaggi.",
    },
  ],
  [
    "s09.inghilterra",
    {
      prompt: "Perché Hitler rinuncia allo sbarco in Gran Bretagna?",
      answer:
        "La difesa aerea britannica resiste ai bombardamenti. Senza il controllo dei cieli, attraversare la Manica con un esercito è troppo rischioso.",
    },
  ],
  [
    "s09.barbarossa",
    {
      prompt: "Perché la guerra lampo fallisce in Unione Sovietica?",
      answer:
        "Le distanze allungano le linee di rifornimento. La resistenza sovietica continua e l’inverno aggrava le difficoltà degli invasori.",
    },
  ],
  [
    "s09.carta-atlantica",
    {
      prompt:
        "Gli Stati Uniti sono già in guerra quando firmano la Carta atlantica?",
      answer:
        "Nell’agosto 1941 Roosevelt e Churchill indicano obiettivi comuni per il dopoguerra. Gli Stati Uniti entreranno nel conflitto in dicembre.",
    },
  ],
  [
    "s09.pearl-harbor",
    {
      prompt: "Come si collegano la guerra in Asia e quella in Europa?",
      answer:
        "Il Giappone attacca Pearl Harbor. Gli Stati Uniti entrano in guerra contro il Giappone e ricevono le dichiarazioni di guerra di Germania e Italia.",
    },
  ],
  [
    "s09.olocausto",
    {
      prompt:
        "Come si passa dall’esclusione allo sterminio degli ebrei d’Europa?",
      answer:
        "Alla discriminazione e alla segregazione seguono deportazioni, fucilazioni di massa e uccisioni nei centri di sterminio. Il regime nazista organizza il genocidio con la collaborazione di altri governi e apparati.",
    },
  ],
  [
    "s09.svolta",
    {
      prompt: "Che cosa accomuna Midway, El Alamein e Stalingrado?",
      answer:
        "Su tre fronti diversi le forze dell’Asse perdono l’iniziativa. Gli Alleati possono passare progressivamente all’offensiva.",
    },
  ],
  [
    "s09.conferenze",
    {
      prompt: "Quale problema devono risolvere insieme gli Alleati?",
      answer:
        "Devono decidere a quali condizioni accettare la resa nemica e come coordinare le offensive. A Teheran prende forma il piano per aprire un fronte in Francia.",
    },
  ],
  [
    "s09.reich",
    {
      prompt: "Come si arriva alla caduta di Berlino?",
      answer:
        "Dopo lo sbarco in Normandia gli Alleati avanzano da ovest. L’Armata rossa avanza da est e conquista la capitale tedesca.",
    },
  ],
  [
    "s09.giappone",
    {
      prompt: "Perché la guerra continua dopo la resa tedesca?",
      answer:
        "Il Giappone combatte ancora. Nell’agosto 1945 i bombardamenti atomici di Hiroshima e Nagasaki e l’intervento sovietico precedono la resa giapponese.",
    },
  ],

  // L’Italia in guerra e la Resistenza
  [
    "s10.parallela",
    {
      prompt: "Perché l’attacco alla Grecia smentisce i piani di Mussolini?",
      answer:
        "La resistenza greca costringe gli italiani a ripiegare. Per concludere la campagna serve l’intervento tedesco.",
    },
  ],
  [
    "s10.africa-russia",
    {
      prompt: "Che cosa accomuna la guerra nel deserto e la ritirata dal Don?",
      answer:
        "Su fronti lontani l’esercito italiano fatica a ricevere mezzi, equipaggiamento e rifornimenti adeguati. I soldati ne pagano il prezzo.",
    },
  ],
  [
    "s10.caduta",
    {
      prompt: "Chi fa arrestare Mussolini nel luglio 1943?",
      answer:
        "Dopo lo sbarco alleato in Sicilia e il voto del Gran Consiglio, il re destituisce Mussolini, lo fa arrestare e affida il governo a Badoglio.",
    },
  ],
  [
    "s10.otto-settembre",
    {
      prompt:
        "Perché l’annuncio dell’armistizio lascia tanti soldati senza guida?",
      answer:
        "L’Italia interrompe le ostilità con gli Alleati. I comandi non danno istruzioni efficaci per affrontare la reazione tedesca e molti reparti si disperdono.",
    },
  ],
  [
    "s10.salo",
    {
      prompt:
        "Quanti governi rivendicano l’autorità sull’Italia dopo l’armistizio?",
      answer:
        "Al Sud continua il Regno d’Italia. Nel Centro-Nord occupato dai tedeschi Mussolini guida la Repubblica sociale italiana.",
    },
  ],
  [
    "s10.resistenza",
    {
      prompt: "Perché la Resistenza è anche una guerra civile?",
      answer:
        "I partigiani combattono contro l’occupazione tedesca e contro i fascisti italiani della Repubblica sociale. Italiani si trovano su fronti opposti.",
    },
  ],
  [
    "s10.deportazione",
    {
      prompt: "Che cosa cambia per gli ebrei italiani dopo l’8 settembre?",
      answer:
        "Alla discriminazione già imposta dal fascismo si aggiungono catture e deportazioni organizzate dagli occupanti tedeschi con la collaborazione fascista.",
    },
  ],
  [
    "s10.stragi",
    {
      prompt: "Perché intere comunità civili vengono colpite dalle stragi?",
      answer:
        "Le operazioni contro i partigiani includono violenze deliberate sui civili. Il terrore serve anche a isolare la Resistenza dalla popolazione.",
    },
  ],
  [
    "s10.liberazione",
    {
      prompt: "Che cosa ricorda il 25 aprile?",
      answer:
        "Nel 1945 il Comitato di liberazione nazionale Alta Italia chiama all’insurrezione. La liberazione delle città del Nord si intreccia con l’avanzata alleata.",
    },
  ],
  [
    "s10.foibe",
    {
      prompt: "Perché distinguere le foibe dall’esodo?",
      answer:
        "Le foibe indicano le uccisioni compiute dalle forze jugoslave in diverse fasi. L’esodo è la partenza di molti abitanti dall’Istria, da Fiume e dalla Dalmazia in un contesto di violenza e cambiamenti di confine.",
    },
  ],

  // Il mondo nel dopoguerra e la guerra fredda
  [
    "s11.macerie",
    {
      prompt: "Perché dopo il 1945 il centro del potere mondiale si sposta?",
      answer:
        "Le potenze europee escono indebolite dalla guerra. Stati Uniti e Unione Sovietica dispongono delle risorse e della forza militare per condizionare il nuovo ordine.",
    },
  ],
  [
    "s11.conferenze",
    {
      prompt: "Che cosa decidere di un paese sconfitto come la Germania?",
      answer:
        "Gli Alleati devono organizzare l’occupazione, disarmare il paese ed eliminare le strutture naziste. Le divergenze sul futuro tedesco emergono già fra i vincitori.",
    },
  ],
  [
    "s11.onu",
    {
      prompt: "Come può un solo paese bloccare una decisione dell’ONU?",
      answer:
        "Nel Consiglio di sicurezza ciascuno dei cinque membri permanenti può opporre il veto a una decisione sostanziale.",
    },
  ],
  [
    "s11.norimberga",
    {
      prompt: "Chi risponde dei crimini commessi in nome dello Stato?",
      answer:
        "A Norimberga vengono processati singoli dirigenti nazisti. La funzione pubblica non li libera dalla responsabilità personale.",
    },
  ],
  [
    "s11.blocchi",
    {
      prompt: "Perché si parla di guerra fredda?",
      answer:
        "Le due superpotenze si contendono influenza, alleati e risorse evitando uno scontro militare diretto su larga scala.",
    },
  ],
  [
    "s11.marshall",
    {
      prompt: "Come può un aiuto economico diventare una scelta politica?",
      answer:
        "Il piano Marshall finanzia la ricostruzione europea. Gli Stati Uniti vogliono anche ridurre le condizioni favorevoli all’espansione comunista.",
    },
  ],
  [
    "s11.berlino",
    {
      prompt:
        "Come si rifornisce una città quando le vie di terra sono bloccate?",
      answer:
        "Durante il blocco sovietico gli occidentali riforniscono Berlino Ovest con un ponte aereo. La crisi accelera la divisione della Germania.",
    },
  ],
  [
    "s11.alleanze",
    {
      prompt: "Perché un attacco a un paese riguarda anche gli altri?",
      answer:
        "Le alleanze militari prevedono la difesa collettiva. La NATO e il Patto di Varsavia organizzano i due blocchi contrapposti.",
    },
  ],
  [
    "s11.terrore",
    {
      prompt: "Perché possedere armi più distruttive può scoraggiarne l’uso?",
      answer:
        "Chi attacca rischia di subire una risposta nucleare devastante. Questa possibilità reciproca è alla base della deterrenza.",
    },
  ],
  [
    "s11.crisi",
    {
      prompt:
        "Quale crisi porta le superpotenze più vicino allo scontro nucleare?",
      answer:
        "A Cuba i missili sovietici provocano un confronto diretto con Washington. In Corea e Vietnam la rivalità si intreccia invece con guerre locali.",
    },
  ],
  [
    "s11.muro",
    {
      prompt: "Perché nel 1961 viene chiuso il confine fra le due Berlino?",
      answer:
        "Molti abitanti della Germania orientale usano Berlino per passare a Ovest. Il muro serve a fermare questa fuga.",
    },
  ],
  [
    "s11.caduta",
    {
      prompt: "Che cosa rende possibile l’apertura del muro nel 1989?",
      answer:
        "Le proteste e le partenze di massa indeboliscono il regime della Germania orientale. L’apertura dei valichi rende visibile il crollo del suo controllo.",
    },
  ],

  // L’Italia repubblicana
  [
    "s12.dopoguerra",
    {
      prompt: "Perché partiti rivali governano insieme nel 1945?",
      answer:
        "I partiti antifascisti devono ricostruire il paese e decidere le regole del nuovo Stato. La collaborazione nasce da questi compiti comuni.",
    },
  ],
  [
    "s12.referendum",
    {
      prompt: "Perché il 2 giugno 1946 si vota due volte?",
      answer:
        "Con il referendum si sceglie fra monarchia e repubblica. Con un altro voto si eleggono le persone che scriveranno la Costituzione.",
    },
  ],
  [
    "s12.costituzione",
    {
      prompt: "Perché l’articolo 3 parla anche di ostacoli da rimuovere?",
      answer:
        "Una libertà scritta sulla carta può restare fuori portata per chi vive in povertà. La Repubblica ha il compito di rendere effettiva l’uguaglianza.",
    },
  ],
  [
    "s12.statuto",
    {
      prompt: "Può una legge ordinaria cambiare la Costituzione repubblicana?",
      answer:
        "La Costituzione è rigida. Per modificarla serve una procedura aggravata. Lo Statuto albertino era invece flessibile.",
    },
  ],
  [
    "s12.pace",
    {
      prompt:
        "Che cosa significa per l’Italia firmare la pace da paese sconfitto?",
      answer:
        "Il trattato del 1947 impone perdite territoriali, riparazioni e limiti militari. Il confine orientale diventa una questione particolarmente delicata.",
    },
  ],
  [
    "s12.elezioni48",
    {
      prompt: "Come entra la guerra fredda nelle elezioni italiane del 1948?",
      answer:
        "La competizione fra Democrazia cristiana e Fronte popolare riguarda anche la collocazione internazionale dell’Italia fra i due blocchi.",
    },
  ],
  [
    "s12.centrismo",
    {
      prompt: "Come si traduce in politica estera la scelta occidentale?",
      answer:
        "L’Italia aderisce alla NATO e partecipa alla costruzione europea. I governi centristi consolidano questi legami.",
    },
  ],
  [
    "s12.boom",
    {
      prompt: "Perché tante famiglie si trasferiscono dal Sud al Nord?",
      answer:
        "Le fabbriche del Nord cercano manodopera. Il divario nelle opportunità di lavoro spinge molte persone a lasciare le campagne meridionali.",
    },
  ],
  [
    "s12.societa",
    {
      prompt:
        "Come cambia una città che accoglie migliaia di nuovi lavoratori?",
      answer:
        "Crescono la domanda di case, scuole e trasporti e i consumi delle famiglie. Le nuove esigenze sociali entrano nel programma dei governi di centro-sinistra.",
    },
  ],
];

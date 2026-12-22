import type { Case } from "../cases.ts";

export const informaticaCases: readonly [string, Case][] = [
  // Archivi e database
  [
    "inf.db.dati",
    {
      prompt: "38 indica una temperatura o una taglia?",
      answer:
        "Il numero è lo stesso. L’etichetta «temperatura in °C» gli dà un significato.",
    },
  ],
  [
    "inf.db.sistema",
    {
      prompt: "Un registro di carta fa parte del sistema informativo?",
      answer:
        "Sì. Persone e procedure gestiscono le informazioni anche senza computer.",
    },
  ],
  [
    "inf.db.archivi",
    {
      prompt: "In una rubrica, che cosa rappresenta una persona?",
      answer: "Un record. Nome e telefono sono due campi dello stesso record.",
    },
  ],
  [
    "inf.db.limiti",
    {
      prompt:
        "Anna cambia numero. Perché in segreteria hanno ancora quello vecchio?",
      answer:
        "Due archivi conservano copie diverse. Aggiornare solo una copia crea incoerenza.",
    },
  ],
  [
    "inf.db.dbms",
    {
      prompt: "Chi controlla che due iscritti non abbiano la stessa matricola?",
      answer: "Il DBMS applica il vincolo. Il database contiene i dati.",
    },
  ],
  [
    "inf.db.funzioni",
    {
      prompt:
        "Due persone prenotano l’ultimo posto. Chi coordina le scritture?",
      answer:
        "Il DBMS gestisce gli accessi concorrenti. Servono anche vincoli e transazioni adeguati.",
    },
  ],

  // Prime query in SQL
  [
    "inf.sel.tabella",
    {
      prompt: "Dove leggi il prezzo di un libro?",
      answer: "Incrocia la riga del libro con la colonna prezzo.",
    },
  ],
  [
    "inf.sel.select",
    {
      prompt: "Vuoi solo i nomi degli iscritti. Cosa scegli?",
      answer: "SELECT nome sceglie una colonna. Le righe restano tutte.",
    },
  ],
  [
    "inf.sel.where",
    {
      prompt: "Quali prodotti costano meno di 10 euro?",
      answer:
        "WHERE prezzo < 10 elimina anche quelli che costano esattamente 10.",
    },
  ],
  [
    "inf.sel.and-or",
    {
      prompt:
        "Serve una penna rossa o blu. Come eviti di includere ogni oggetto blu?",
      answer:
        "Raggruppa i due colori fra parentesi e collega il gruppo a «penna» con AND.",
    },
  ],
  [
    "inf.sel.in-between",
    {
      prompt: "Il voto 8 rientra in BETWEEN 6 AND 8?",
      answer: "Sì. Entrambi gli estremi sono inclusi.",
    },
  ],
  [
    "inf.sel.like",
    {
      prompt: "Come trovi sia Roma sia Romagna?",
      answer: "LIKE 'Roma%' accetta anche zero caratteri dopo Roma.",
    },
  ],
  [
    "inf.sel.null",
    {
      prompt: "Un prezzo mancante equivale a zero?",
      answer: "No. IS NULL cerca un valore assente. Zero è un prezzo noto.",
    },
  ],
  [
    "inf.sel.distinct",
    {
      prompt: "Dieci clienti vivono in due città. Quante città vuoi mostrare?",
      answer: "SELECT DISTINCT città restituisce i due valori diversi.",
    },
  ],
  [
    "inf.sel.order",
    {
      prompt: "LIMIT 3 basta per trovare i tre prezzi più alti?",
      answer:
        "Prima ordina per prezzo decrescente. Poi prendi le prime tre righe.",
    },
  ],
  [
    "inf.sel.calcoli",
    {
      prompt: "Dove compare il totale di quantità per prezzo?",
      answer:
        "Nella colonna calcolata della risposta. AS totale le dà un nome.",
    },
  ],
  [
    "inf.sel.date",
    {
      prompt: "Come includi tutto dicembre se salvi anche l’ora?",
      answer:
        "Parti dal primo dicembre incluso e fermati prima del primo gennaio successivo.",
    },
  ],

  // Lo schema E/R
  [
    "inf.er.fasi",
    {
      prompt: "Prima le tabelle o le regole del cliente?",
      answer:
        "Parti dai concetti, traducili in relazioni e poi scegli i dettagli fisici.",
    },
  ],
  [
    "inf.er.entita",
    {
      prompt:
        "In biblioteca devi distinguere due copie dello stesso libro. Che cosa modelli?",
      answer:
        "La copia merita una propria identità perché può essere prestata separatamente.",
    },
  ],
  [
    "inf.er.attributi",
    {
      prompt: "La data di nascita ha una vita autonoma nel registro?",
      answer: "Di solito descrive una persona. È un attributo.",
    },
  ],
  [
    "inf.er.chiave",
    {
      prompt: "Due alunni si chiamano Luca Rossi. Come li distingui?",
      answer: "Usa una matricola univoca e stabile.",
    },
  ],
  [
    "inf.er.associazioni",
    {
      prompt: "Come esprimi che una persona prende in prestito un libro?",
      answer:
        "Collega le due entità con un’associazione. Il verbo suggerisce il legame.",
    },
  ],
  [
    "inf.er.massima",
    {
      prompt: "Un docente insegna in più classi. Basta per dire N:N?",
      answer:
        "Chiedi anche quanti docenti può avere una classe. Servono entrambe le direzioni.",
    },
  ],
  [
    "inf.er.minima",
    {
      prompt: "Un cliente può registrarsi senza ordinare?",
      answer: "Se sì, il minimo di ordini per cliente è zero.",
    },
  ],
  [
    "inf.er.lettura",
    {
      prompt: "Come controlli una cardinalità leggendo lo schema?",
      answer:
        "Parti da una singola istanza e indica il minimo e il massimo di istanze collegate.",
    },
  ],
  [
    "inf.er.attributi-associazione",
    {
      prompt: "A chi appartiene il voto di un esame?",
      answer:
        "Dipende sia dallo studente sia dall’esame. Descrive il loro legame.",
    },
  ],
  [
    "inf.er.ricorsiva",
    {
      prompt: "Un dipendente dirige altri dipendenti. Servono due entità?",
      answer:
        "Basta una sola entità con due ruoli, responsabile e collaboratore.",
    },
  ],
  [
    "inf.er.due-legami",
    {
      prompt:
        "Lo stesso utente scrive e recensisce articoli. Quanti legami servono?",
      answer: "Due. Scrivere e recensire hanno significati e vincoli diversi.",
    },
  ],
  [
    "inf.er.nn-entita",
    {
      prompt: "Una prenotazione riceve pagamenti separati. Come li colleghi?",
      answer: "Dai alla prenotazione una sua identità e collegale i pagamenti.",
    },
  ],
  [
    "inf.er.specializzazione",
    {
      prompt: "Studenti e docenti hanno tutti un indirizzo. Dove lo metti?",
      answer:
        "Nell’entità generale Persona. Le informazioni specifiche restano nei sottotipi.",
    },
  ],
  [
    "inf.er.testo",
    {
      prompt: "Cliente, ordine, prodotto. Dove metti la quantità acquistata?",
      answer:
        "Sul legame fra ordine e prodotto. Può cambiare da un ordine all’altro.",
    },
  ],
  [
    "inf.er.caso",
    {
      prompt:
        "Come verifichi che lo schema rappresenti una seconda iscrizione?",
      answer:
        "Prova a registrare due iscrizioni della stessa persona in anni diversi e controlla che restino distinguibili.",
    },
  ],
  [
    "inf.er.teoria",
    {
      prompt: "Come giustifichi una cardinalità all’orale?",
      answer:
        "Cita la frase della traccia, poi leggila da entrambe le entità con minimo e massimo.",
    },
  ],

  // Il modello relazionale
  [
    "inf.rel.relazione",
    {
      prompt:
        "Come descrivi una tabella con il lessico del modello relazionale?",
      answer:
        "La relazione contiene tuple. Ogni attributo dà un nome a un valore della tupla.",
    },
  ],
  [
    "inf.rel.grado",
    {
      prompt:
        "Una tabella ha 4 colonne e 20 righe. Aggiungi una riga. Cosa cambia?",
      answer: "La cardinalità sale a 21. Il grado resta 4.",
    },
  ],
  [
    "inf.rel.chiavi",
    {
      prompt:
        "Se la matricola basta, matricola e nome sono una chiave candidata?",
      answer:
        "Insieme identificano la riga, ma il nome è superfluo. Manca la minimalità.",
    },
  ],
  [
    "inf.rel.esterna",
    {
      prompt: "Dove leggi chi ha fatto un ordine?",
      answer:
        "Nella chiave esterna dell’ordine che richiama la chiave del cliente.",
    },
  ],
  [
    "inf.rel.integrita",
    {
      prompt: "Può esistere un ordine per il cliente 8 se il cliente 8 manca?",
      answer:
        "Un vincolo di integrità referenziale impedisce questo riferimento.",
    },
  ],
  [
    "inf.rel.regole",
    {
      prompt: "Cosa controlli prima di cancellare un cliente?",
      answer:
        "Cerca gli ordini collegati e verifica la regola di cancellazione.",
    },
  ],
  [
    "inf.rel.deriva-entita",
    {
      prompt: "Da dove nasce la tabella Libro?",
      answer:
        "Dall’entità Libro. Trasforma gli attributi semplici in colonne e indica la chiave.",
    },
  ],
  [
    "inf.rel.deriva-1n",
    {
      prompt: "Un reparto ha molti impiegati. Dove va la chiave esterna?",
      answer: "Nella tabella Impiegato. Ogni riga indica il proprio reparto.",
    },
  ],
  [
    "inf.rel.deriva-nn",
    {
      prompt: "Come registri molti studenti in molti corsi?",
      answer:
        "Crea Iscrizione con una chiave esterna per studente e una per corso.",
    },
  ],
  [
    "inf.rel.deriva-11",
    {
      prompt: "Una persona può avere una sola tessera. Come eviti duplicati?",
      answer:
        "Nella tabella Tessera rendi univoco il riferimento alla persona.",
    },
  ],
  [
    "inf.rel.deriva-ricorsiva",
    {
      prompt: "Come memorizzi il capo di un dipendente?",
      answer:
        "Una colonna può riferirsi alla chiave di un’altra riga della stessa tabella.",
    },
  ],
  [
    "inf.rel.deriva-caso",
    {
      prompt: "Come controlli la traduzione dello schema?",
      answer:
        "Percorri ogni associazione e indica quali chiavi permettono di ricostruirla.",
    },
  ],

  // Creare le tabelle: DDL
  [
    "inf.ddl.linguaggi",
    {
      prompt:
        "Creare la tabella e aggiungere un alunno sono la stessa operazione?",
      answer: "CREATE definisce la struttura. INSERT modifica i dati.",
    },
  ],
  [
    "inf.ddl.create",
    {
      prompt: "Quali informazioni servono prima di creare una tabella?",
      answer:
        "Per ogni colonna scegli nome, tipo e vincoli. Indica come identificare una riga.",
    },
  ],
  [
    "inf.ddl.tipi",
    {
      prompt: "Perché un CAP può essere testo anche se contiene solo cifre?",
      answer: "Gli zeri iniziali contano e non devi eseguire calcoli sul CAP.",
    },
  ],
  [
    "inf.ddl.primaria",
    {
      prompt: "Chi sceglie il prossimo identificatore automatico?",
      answer:
        "Il DBMS. Un identificatore generato può lasciare salti nella numerazione.",
    },
  ],
  [
    "inf.ddl.vincoli",
    {
      prompt: "Che differenza c’è fra email obbligatoria ed email unica?",
      answer:
        "NOT NULL impedisce l’assenza del valore. UNIQUE impedisce di ripetere lo stesso indirizzo.",
    },
  ],
  [
    "inf.ddl.check",
    {
      prompt: "Come impedisci di registrare un voto pari a 15?",
      answer:
        "Limita il dominio con CHECK. Se il voto è obbligatorio aggiungi NOT NULL.",
    },
  ],
  [
    "inf.ddl.esterna",
    {
      prompt: "Come colleghi Ordine a Cliente durante la creazione?",
      answer:
        "Indica la colonna locale e la chiave a cui si riferisce con REFERENCES.",
    },
  ],
  [
    "inf.ddl.cascade",
    {
      prompt:
        "Vuoi conservare la riga quando scompare il riferimento. Che cosa scegli?",
      answer: "SET NULL mantiene la riga se la colonna ammette NULL.",
    },
  ],
  [
    "inf.ddl.nn",
    {
      prompt: "Come impedisci due iscrizioni identiche allo stesso corso?",
      answer:
        "Se la coppia basta a identificare l’iscrizione, rendila chiave primaria composta.",
    },
  ],
  [
    "inf.ddl.alter",
    {
      prompt: "Vuoi aggiungere la data senza perdere le righe. Cosa usi?",
      answer:
        "ALTER TABLE modifica la struttura esistente. DROP TABLE elimina la tabella.",
    },
  ],
  [
    "inf.ddl.indici",
    {
      prompt: "Perché indicizzare una colonna cercata spesso?",
      answer:
        "Un indice può ridurre le righe da esaminare. Aggiornarlo costa lavoro a ogni scrittura.",
    },
  ],
  [
    "inf.ddl.caso",
    {
      prompt: "Quale tabella crei prima fra Cliente e Ordine?",
      answer:
        "Crea Cliente prima di dichiarare in Ordine il riferimento alla sua chiave.",
    },
  ],

  // Modificare i dati: DML
  [
    "inf.dml.insert",
    {
      prompt: "Come eviti di invertire nome e cognome in un inserimento?",
      answer: "Elenca le colonne e associa i valori nello stesso ordine.",
    },
  ],
  [
    "inf.dml.update",
    {
      prompt: "Come controlli chi riceverà un aumento di prezzo?",
      answer: "Prova la condizione con una SELECT prima di usarla in UPDATE.",
    },
  ],
  [
    "inf.dml.delete",
    {
      prompt: "Vuoi cancellare un prodotto. Come eviti di cancellarli tutti?",
      answer: "Verifica la chiave e limita DELETE con WHERE.",
    },
  ],
  [
    "inf.dml.legami",
    {
      prompt: "Devi inserire un ordine di un nuovo cliente. Da dove parti?",
      answer:
        "Inserisci il cliente. Usa la sua chiave per registrare l’ordine.",
    },
  ],
  [
    "inf.dml.phpmyadmin",
    {
      prompt: "Come sposti un database fra due installazioni?",
      answer:
        "Esporta struttura e dati, poi importa il file nella destinazione e controlla le righe.",
    },
  ],

  // Unire le tabelle: JOIN
  [
    "inf.join.prodotto",
    {
      prompt:
        "Due clienti e tre ordini senza condizione di collegamento. Quante coppie?",
      answer: "Ogni cliente compare con tutti gli ordini. Ottieni sei coppie.",
    },
  ],
  [
    "inf.join.inner",
    {
      prompt: "Quali coppie cliente e ordine vuoi conservare?",
      answer:
        "Solo quelle in cui la chiave del cliente coincide con il riferimento nell’ordine.",
    },
  ],
  [
    "inf.join.alias",
    {
      prompt: "Due tabelle hanno entrambe id. Come dici quale intendi?",
      answer:
        "Assegna nomi brevi alle tabelle e qualifica le colonne, per esempio c.id e o.id.",
    },
  ],
  [
    "inf.join.filtri",
    {
      prompt: "Come trovi in ordine di data gli ordini di Roma?",
      answer: "Collega clienti e ordini, filtra la città e ordina per data.",
    },
  ],
  [
    "inf.join.tre",
    {
      prompt: "Come risali da uno studente ai suoi corsi?",
      answer:
        "Attraversa Iscrizione con due collegamenti, uno per ciascuna chiave esterna.",
    },
  ],
  [
    "inf.join.left",
    {
      prompt: "Vuoi anche i clienti senza ordini. Da quale tabella parti?",
      answer:
        "Metti Cliente a sinistra di LEFT JOIN. I campi degli ordini mancanti saranno NULL.",
    },
  ],
  [
    "inf.join.mancanti",
    {
      prompt: "Come riconosci una riga senza corrispondenza?",
      answer:
        "Dopo LEFT JOIN cerca NULL nella chiave primaria della tabella destra.",
    },
  ],
  [
    "inf.join.full",
    {
      prompt: "Come riunisci due elenchi di città in una sola colonna?",
      answer: "UNION accoda i risultati compatibili e rimuove i doppioni.",
    },
  ],
  [
    "inf.join.self",
    {
      prompt: "Come affianchi il nome di un dipendente a quello del capo?",
      answer:
        "Usa due alias della stessa tabella. Collega il riferimento al capo con la sua chiave.",
    },
  ],
  [
    "inf.join.algebra",
    {
      prompt:
        "Filtri gli studenti di Roma e tieni solo il nome. Quali operazioni hai fatto?",
      answer:
        "La selezione sceglie le righe. La proiezione sceglie le colonne.",
    },
  ],
  [
    "inf.join.insiemi",
    {
      prompt: "Vuoi gli iscritti a entrambi i corsi. Quale insieme cerchi?",
      answer:
        "L’intersezione conserva solo chi compare in entrambi gli elenchi.",
    },
  ],

  // Contare e raggruppare
  [
    "inf.agg.count",
    {
      prompt: "Tre righe, una senza telefono. Quanto vale COUNT(*)?",
      answer: "Tre. COUNT(telefono) invece vale due.",
    },
  ],
  [
    "inf.agg.somme",
    {
      prompt: "Come descrivi gli estremi di una serie di voti?",
      answer: "MIN trova il più basso. MAX trova il più alto.",
    },
  ],
  [
    "inf.agg.null",
    {
      prompt: "Qual è la media fra 6, 8 e un voto mancante?",
      answer: "AVG ignora NULL. Divide 14 per due e restituisce 7.",
    },
  ],
  [
    "inf.agg.group",
    {
      prompt: "Vuoi un totale per cliente. Quante righe ti aspetti?",
      answer:
        "Una per ogni gruppo di ordini con lo stesso identificatore cliente.",
    },
  ],
  [
    "inf.agg.group-join",
    {
      prompt: "Due clienti si chiamano Anna. Come tieni separati i totali?",
      answer:
        "Raggruppa per identificatore del cliente, includendo il nome se lo mostri.",
    },
  ],
  [
    "inf.agg.having",
    {
      prompt: "Quali clienti hanno almeno tre ordini?",
      answer:
        "Conta le righe per cliente e filtra i gruppi con HAVING COUNT(*) >= 3.",
    },
  ],
  [
    "inf.agg.where-having",
    {
      prompt: "Dove filtri gli ordini del mese e dove il totale mensile?",
      answer:
        "WHERE sceglie le righe del mese. HAVING controlla il totale di ciascun gruppo.",
    },
  ],
  [
    "inf.agg.primo",
    {
      prompt: "Come trovi il prodotto più venduto?",
      answer:
        "Somma le quantità per prodotto e ordina i totali dal maggiore. Decidi come gestire i pari merito.",
    },
  ],
  [
    "inf.agg.zero",
    {
      prompt: "Come fai comparire zero per chi non ha ordini?",
      answer:
        "Usa LEFT JOIN e conta la chiave dell’ordine. COUNT(*) conterebbe anche la riga senza ordine.",
    },
  ],
  [
    "inf.agg.teoria",
    {
      prompt: "Perché HAVING può usare un conteggio?",
      answer:
        "Quando filtra, i gruppi sono già formati. WHERE agisce sulle singole righe prima del raggruppamento.",
    },
  ],

  // Le query annidate
  [
    "inf.sub.valore",
    {
      prompt: "Come trovi i voti superiori alla media della classe?",
      answer:
        "Una query calcola un solo valore. Quella esterna confronta ogni voto con quel valore.",
    },
  ],
  [
    "inf.sub.in",
    {
      prompt:
        "La query interna restituisce più codici. Come cerchi una corrispondenza?",
      answer: "IN verifica se il codice corrente appartiene all’elenco.",
    },
  ],
  [
    "inf.sub.exists",
    {
      prompt: "Per sapere se un cliente ha ordinato ti serve il totale?",
      answer: "No. A EXISTS basta trovare una riga collegata.",
    },
  ],
  [
    "inf.sub.any-all",
    {
      prompt: "Superare almeno un voto equivale a superarli tutti?",
      answer:
        "Con > ANY basta un confronto vero. Con > ALL devono esserlo tutti.",
    },
  ],
  [
    "inf.sub.correlata",
    {
      prompt: "Come cambia la media di riferimento per ciascuno studente?",
      answer:
        "La query interna può leggere la classe dalla riga esterna e calcolare la media di quella classe.",
    },
  ],
  [
    "inf.sub.from",
    {
      prompt: "Come calcoli la media dei totali per cliente?",
      answer:
        "Costruisci prima una tabella di totali. La query esterna calcola la media della colonna ottenuta.",
    },
  ],
  [
    "inf.sub.massimo",
    {
      prompt: "Quanti ordini ha il cliente più attivo?",
      answer:
        "Conta gli ordini per cliente. Poi cerca il massimo fra i conteggi.",
    },
  ],
  [
    "inf.sub.teoria",
    {
      prompt: "Come spieghi una query annidata all’orale?",
      answer:
        "Descrivi prima cosa restituisce quella interna. Distingui un valore, un elenco e una tabella.",
    },
  ],

  // La normalizzazione
  [
    "inf.nor.anomalie",
    {
      prompt: "Un docente cambia email. Perché devi correggere venti righe?",
      answer:
        "L’indirizzo è ripetuto per ogni corso. Basta dimenticare una riga per creare un’incoerenza.",
    },
  ],
  [
    "inf.nor.dipendenza",
    {
      prompt:
        "Conoscendo la matricola puoi ricavare il cognome. Vale anche il contrario?",
      answer:
        "Più studenti possono avere lo stesso cognome. La dipendenza ha una direzione.",
    },
  ],
  [
    "inf.nor.uno",
    {
      prompt: "Come registri tre telefoni senza una lista in una cella?",
      answer: "Usa una riga per telefono collegata alla persona.",
    },
  ],
  [
    "inf.nor.due",
    {
      prompt: "In Iscrizione, il nome dello studente dipende anche dal corso?",
      answer:
        "Dipende solo dalla matricola, una parte della chiave composta. Spostalo in Studente.",
    },
  ],
  [
    "inf.nor.tre",
    {
      prompt: "Perché separare il nome del reparto dai dati del dipendente?",
      answer:
        "Il codice del reparto determina il nome del reparto. Memorizza questa dipendenza in Reparto.",
    },
  ],
  [
    "inf.nor.caso",
    {
      prompt: "Come controlli una scomposizione?",
      answer:
        "Ricongiungi le tabelle e verifica che non manchino righe e non compaiano combinazioni spurie.",
    },
  ],
  [
    "inf.nor.bcnf",
    {
      prompt: "Quale domanda fai per ogni dipendenza non banale in BCNF?",
      answer:
        "Il determinante identifica tutta la riga? Deve essere una superchiave.",
    },
  ],
  [
    "inf.nor.teoria",
    {
      prompt: "Come giustifichi una normalizzazione all’esame?",
      answer:
        "Mostra un aggiornamento che crea incoerenza, individua la dipendenza e proponi la scomposizione.",
    },
  ],

  // Viste, permessi, trigger e transazioni
  [
    "inf.ava.viste",
    {
      prompt: "Come riusi la stessa SELECT senza riscriverla?",
      answer:
        "Dalle un nome con una vista. Potrai interrogarla come una tabella.",
    },
  ],
  [
    "inf.ava.livelli",
    {
      prompt: "Un nuovo indice deve cambiare le schermate degli utenti?",
      answer:
        "No. Riguarda l’organizzazione fisica, separata dalla vista dell’utente.",
    },
  ],
  [
    "inf.ava.utenti",
    {
      prompt:
        "Perché distinguere l’utente che consulta da quello che amministra?",
      answer: "Le due attività richiedono privilegi diversi.",
    },
  ],
  [
    "inf.ava.permessi",
    {
      prompt: "Come togli a un utente il diritto di modificare righe?",
      answer:
        "REVOKE ritira un privilegio concesso. Controlla anche quelli ricevuti tramite ruoli.",
    },
  ],
  [
    "inf.ava.trigger",
    {
      prompt: "Come registri automaticamente ogni variazione di prezzo?",
      answer:
        "Un trigger può reagire a UPDATE e scrivere il valore precedente in uno storico.",
    },
  ],
  [
    "inf.ava.transazioni",
    {
      prompt:
        "Un bonifico addebita ma non accredita. Come eviti un saldo incoerente?",
      answer:
        "Riunisci gli aggiornamenti in una transazione. Se il secondo fallisce, annulla entrambi.",
    },
  ],
  [
    "inf.ava.acid",
    {
      prompt: "Quale proprietà impedisce di salvare mezzo bonifico?",
      answer: "L’atomicità rende indivisibili le operazioni della transazione.",
    },
  ],
  [
    "inf.ava.concorrenza",
    {
      prompt:
        "Due operazioni aspettano ciascuna una risorsa dell’altra. Cosa succede?",
      answer: "Si forma un’attesa circolare, detta deadlock.",
    },
  ],
  [
    "inf.ava.modelli",
    {
      prompt: "Un albero basta se un elemento può avere più genitori?",
      answer:
        "Una gerarchia semplice impone un solo genitore. Un modello reticolare permette più collegamenti.",
    },
  ],
  [
    "inf.ava.xml-json",
    {
      prompt: "Come si rappresenta un nome nei due formati?",
      answer:
        "XML può racchiuderlo fra tag. JSON può associarlo alla chiave nome.",
    },
  ],

  // HTML e CSS
  [
    "inf.html.pagina",
    {
      prompt: "Quale parte della pagina contiene il testo visibile?",
      answer:
        "Il body contiene il contenuto. L’head raccoglie informazioni sul documento.",
    },
  ],
  [
    "inf.html.elementi",
    {
      prompt: "Che differenza c’è fra il testo di un link e la sua meta?",
      answer: "Il testo è ciò che leggi. L’attributo href indica dove vai.",
    },
  ],
  [
    "inf.html.elenchi",
    {
      prompt: "Un orario scolastico richiede un elenco o una tabella?",
      answer:
        "Una tabella mostra l’incrocio fra ora e giorno. Usa intestazioni per entrambi.",
    },
  ],
  [
    "inf.html.form",
    {
      prompt: "Come colleghi un’etichetta al campo giusto?",
      answer:
        "Il valore di for nella label deve coincidere con l’id del campo.",
    },
  ],
  [
    "inf.html.controlli",
    {
      prompt: "Vuoi permettere più risposte insieme. Quale controllo scegli?",
      answer: "Le checkbox permettono selezioni indipendenti.",
    },
  ],
  [
    "inf.html.invio",
    {
      prompt: "Con quale nome il server riceve un campo?",
      answer: "Con il valore dell’attributo name. L’id da solo non basta.",
    },
  ],
  [
    "inf.html.css",
    {
      prompt: "Come cambi il colore di tutti i paragrafi?",
      answer:
        "Il selettore p individua i paragrafi. La proprietà color cambia il testo.",
    },
  ],
  [
    "inf.html.css-dove",
    {
      prompt: "Come condividi lo stile fra dieci pagine?",
      answer: "Collega tutte le pagine allo stesso foglio CSS esterno.",
    },
  ],
  [
    "inf.html.div",
    {
      prompt: "Come riconosci più schede con lo stesso stile?",
      answer:
        "Riusa una classe. Riserva un id a un elemento unico nella pagina.",
    },
  ],

  // Le basi di PHP
  [
    "inf.php.pagina",
    {
      prompt: "Che cosa riceve il browser dopo un echo?",
      answer:
        "Riceve il testo prodotto dal server. Il codice PHP viene eseguito prima dell’invio.",
    },
  ],
  [
    "inf.php.tipi",
    {
      prompt: "Come unisci due stringhe in PHP?",
      answer: "Il punto concatena. Il segno più serve alla somma numerica.",
    },
  ],
  [
    "inf.php.if",
    {
      prompt: "Se il voto è 6, la condizione voto > 6 è vera?",
      answer: "No. Per includere il sei serve >=.",
    },
  ],
  [
    "inf.php.switch",
    {
      prompt: "Come chiedi che due condizioni siano entrambe vere?",
      answer: "Usa l’operatore logico AND, scritto anche &&.",
    },
  ],
  [
    "inf.php.for",
    {
      prompt: "Quante volte ripeti partendo da 0 e fermandoti prima di 5?",
      answer:
        "Con incremento di uno attraversi 0, 1, 2, 3 e 4. Sono cinque iterazioni.",
    },
  ],
  [
    "inf.php.while",
    {
      prompt: "Un ciclo while può eseguire zero iterazioni?",
      answer: "Sì. La condizione viene verificata prima del primo giro.",
    },
  ],
  [
    "inf.php.array",
    {
      prompt:
        "Dove trovi il primo elemento di una lista PHP creata senza chiavi esplicite?",
      answer: "All’indice zero.",
    },
  ],
  [
    "inf.php.foreach",
    {
      prompt: "Come leggi ogni coppia nome e valore?",
      answer:
        "Con foreach puoi ottenere insieme la chiave e il valore associato.",
    },
  ],
  [
    "inf.php.funzioni",
    {
      prompt: "Come riutilizzi un calcolo con dati diversi?",
      answer:
        "Passa i dati come parametri e restituisci il risultato con return.",
    },
  ],
  [
    "inf.php.casuali",
    {
      prompt: "Come simuli il lancio di un dado?",
      answer: "Estrai un intero fra 1 e 6, estremi inclusi.",
    },
  ],

  // PHP e il web
  [
    "inf.web.client-server",
    {
      prompt: "Chi prepara la risposta a una richiesta HTTP?",
      answer:
        "Il server riceve la richiesta del client, esegue il lavoro necessario e invia la risposta.",
    },
  ],
  [
    "inf.web.get",
    {
      prompt: "Dove trovi la città in una ricerca con ?citta=Roma?",
      answer: "In PHP cerca la chiave citta in $_GET.",
    },
  ],
  [
    "inf.web.post",
    {
      prompt: "Dove arrivano i campi di un normale form inviato con POST?",
      answer: "PHP li rende disponibili in $_POST usando i rispettivi name.",
    },
  ],
  [
    "inf.web.get-post",
    {
      prompt: "Vuoi condividere una ricerca con un link. Quale metodo scegli?",
      answer: "GET rende i parametri parte dell’indirizzo.",
    },
  ],
  [
    "inf.web.controlli",
    {
      prompt: "Puoi fidarti di un campo obbligatorio nel browser?",
      answer:
        "Il server deve comunque verificare presenza, tipo e valori ammessi.",
    },
  ],
  [
    "inf.web.superglobali",
    {
      prompt: "Perché scegliere $_GET invece di una raccolta generica?",
      answer: "Rendi esplicita la provenienza del parametro.",
    },
  ],
  [
    "inf.web.cookie",
    {
      prompt: "Come ricorda il browser la lingua scelta?",
      answer:
        "Può conservare un cookie e reinviarlo alle richieste successive compatibili.",
    },
  ],
  [
    "inf.web.sessioni",
    {
      prompt: "Dove resta il contenuto della sessione PHP?",
      answer:
        "Sul server. Il browser conserva normalmente solo l’identificatore.",
    },
  ],
  [
    "inf.web.protette",
    {
      prompt: "Dove controlli che la pagina sia riservata?",
      answer: "Sul server, prima di inviare dati privati.",
    },
  ],
  [
    "inf.web.redirect",
    {
      prompt: "Perché dopo un reindirizzamento si usa exit?",
      answer:
        "Inviare Location non interrompe da solo l’esecuzione dello script.",
    },
  ],

  // PHP e il database
  [
    "inf.pdb.connessione",
    {
      prompt: "Quale passaggio precede la prima query PHP?",
      answer:
        "Apri una connessione al database e gestisci gli eventuali errori.",
    },
  ],
  [
    "inf.pdb.select",
    {
      prompt: "Una SELECT produce cinque righe. Basta una sola lettura?",
      answer:
        "Una chiamata a fetch_assoc legge una riga. Ripeti finché ci sono risultati.",
    },
  ],
  [
    "inf.pdb.tabella",
    {
      prompt: "Quale parte della tabella HTML ripeti per ogni risultato?",
      answer: "Crea una riga tr per record e una cella td per campo.",
    },
  ],
  [
    "inf.pdb.prepared",
    {
      prompt: "Perché separare il testo SQL dai dati del modulo?",
      answer:
        "Una query preparata mantiene fissa la struttura e riceve i valori come parametri.",
    },
  ],
  [
    "inf.pdb.insert",
    {
      prompt: "Come eviti un doppio inserimento al refresh?",
      answer:
        "Dopo un inserimento riuscito reindirizza a una pagina di conferma.",
    },
  ],
  [
    "inf.pdb.update",
    {
      prompt: "Quale dato decide quale riga aggiornare?",
      answer:
        "Usa la chiave della riga e verifica che l’utente possa modificarla.",
    },
  ],
  [
    "inf.pdb.delete",
    {
      prompt: "Basta conoscere l’id per cancellare una riga?",
      answer:
        "No. Prima verifica autorizzazione e validità della richiesta sul server.",
    },
  ],
  [
    "inf.pdb.registrazione",
    {
      prompt: "Cosa salvi quando una persona sceglie una password?",
      answer:
        "Passa la password a password_hash. Memorizza solo il risultato e non registrare mai la password in chiaro.",
    },
  ],
  [
    "inf.pdb.login",
    {
      prompt: "Come controlli una password senza recuperare quella originale?",
      answer: "Passa la password ricevuta e l’hash salvato a password_verify.",
    },
  ],
  [
    "inf.pdb.logout",
    {
      prompt: "Cancellare il testo di benvenuto chiude la sessione?",
      answer:
        "No. Rimuovi i dati di sessione e invalida la sessione sul server.",
    },
  ],

  // Architettura e sicurezza delle applicazioni web
  [
    "inf.arc.lato",
    {
      prompt: "Chi esegue PHP e chi esegue il JavaScript della pagina?",
      answer:
        "Il server esegue PHP. Il browser esegue il JavaScript della pagina.",
    },
  ],
  [
    "inf.arc.livelli",
    {
      prompt: "Dove applichi la regola che limita i posti disponibili?",
      answer:
        "La logica applicativa controlla la richiesta e il database tutela la coerenza dei dati.",
    },
  ],
  [
    "inf.arc.hosting",
    {
      prompt: "Chi gestisce il computer che ospita il sito?",
      answer:
        "Dipende dal servizio. Distingui la proprietà delle macchine dalla responsabilità di aggiornare il software.",
    },
  ],
  [
    "inf.arc.injection",
    {
      prompt: "Come mantieni separati comandi SQL e valori ricevuti?",
      answer: "Usa query parametrizzate. I dati restano valori.",
    },
  ],
  [
    "inf.arc.xss",
    {
      prompt: "Come mostri un commento come semplice testo HTML?",
      answer:
        "Codifica i caratteri speciali per il contesto in cui inserisci il testo.",
    },
  ],
  [
    "inf.arc.password",
    {
      prompt: "Perché due password uguali possono avere hash diversi?",
      answer:
        "Un salt diverso per ogni password cambia il risultato memorizzato.",
    },
  ],
  [
    "inf.arc.due-fattori",
    {
      prompt: "Due password costituiscono due fattori?",
      answer:
        "Entrambe sono cose che sai. Per un secondo fattore serve una categoria diversa, per esempio qualcosa che possiedi.",
    },
  ],
  [
    "inf.arc.https",
    {
      prompt: "Che cosa protegge HTTPS durante una richiesta?",
      answer:
        "Protegge i dati in transito e permette di verificare l’identità del server. I permessi restano compito dell’applicazione.",
    },
  ],
  [
    "inf.arc.descrivere",
    {
      prompt: "Come presenti l’architettura alla commissione?",
      answer:
        "Segui una richiesta dal browser al server, poi al database e infine di nuovo al browser.",
    },
  ],

  // La seconda prova
  [
    "inf.esame.traccia",
    {
      prompt: "Cosa evidenzi alla prima lettura della traccia?",
      answer:
        "Distingui chi usa il sistema, quali dati conserva e quali risultati deve produrre.",
    },
  ],
  [
    "inf.esame.ipotesi",
    {
      prompt:
        "Cosa fai se la traccia tace sul numero di prenotazioni possibili?",
      answer: "Dichiara un’ipotesi coerente prima di scegliere la cardinalità.",
    },
  ],
  [
    "inf.esame.er",
    {
      prompt: "Come controlli se manca un’entità nello schema?",
      answer:
        "Prova a raccontare una richiesta concreta usando soltanto gli elementi disegnati.",
    },
  ],
  [
    "inf.esame.logico",
    {
      prompt: "Come controlli le chiavi esterne dello schema logico?",
      answer:
        "Ricostruisci ogni percorso che dovrai usare nelle query richieste.",
    },
  ],
  [
    "inf.esame.ddl",
    {
      prompt: "Da quale tabella inizi a scrivere il DDL?",
      answer:
        "Parti dalle tabelle indipendenti. Aggiungi poi quelle che ne richiamano le chiavi.",
    },
  ],
  [
    "inf.esame.query",
    {
      prompt: "Cosa rappresenta una riga del risultato richiesto?",
      answer:
        "Stabiliscilo prima di scegliere JOIN e GROUP BY. Un totale per cliente richiede un gruppo per cliente.",
    },
  ],
  [
    "inf.esame.pagina",
    {
      prompt: "Come colleghi un campo del form alla query?",
      answer:
        "Segui lo stesso valore dal name al controllo sul server e poi al parametro SQL.",
    },
  ],
  [
    "inf.esame.quesiti",
    {
      prompt: "Come organizzi una risposta teorica breve?",
      answer:
        "Definisci il termine, applicalo a un caso della traccia e spiega la conseguenza della scelta.",
    },
  ],
  [
    "inf.esame.completa",
    {
      prompt: "Come controlli la coerenza di tutta la prova?",
      answer:
        "Segui un dato dalla traccia allo schema, alla tabella, alla query e alla pagina che lo mostra.",
    },
  ],
];

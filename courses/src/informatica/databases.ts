/**
 * The databases the exercises run on. The same few come back across the whole
 * course, so that a new exercise never starts with a new story to learn. Each
 * one is SQL that creates the tables and fills them. All people are invented.
 */

/** One table: a library's books. No author or price is missing. */
export const libri = `CREATE TABLE Libro (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(60) NOT NULL,
  autore VARCHAR(40) NOT NULL,
  genere VARCHAR(20) NOT NULL,
  anno INT NOT NULL,
  pagine INT NOT NULL,
  prezzo DECIMAL(5,2) NOT NULL
);
INSERT INTO Libro (titolo, autore, genere, anno, pagine, prezzo) VALUES
  ('La coscienza di Zeno', 'Svevo', 'romanzo', 1923, 432, 11.00),
  ('Il barone rampante', 'Calvino', 'romanzo', 1957, 264, 13.00),
  ('Se questo è un uomo', 'Levi', 'memoria', 1947, 224, 12.50),
  ('Il nome della rosa', 'Eco', 'giallo', 1980, 624, 16.00),
  ('Le città invisibili', 'Calvino', 'romanzo', 1972, 176, 12.00),
  ('La tregua', 'Levi', 'memoria', 1963, 256, 13.00),
  ('Il pendolo di Foucault', 'Eco', 'romanzo', 1988, 704, 18.00),
  ('A ciascuno il suo', 'Sciascia', 'giallo', 1966, 136, 10.00);
`;

const prodotto = `CREATE TABLE Prodotto (
  codice CHAR(3) PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  categoria VARCHAR(20) NOT NULL,
  prezzo DECIMAL(6,2) NOT NULL,
  quantita INT NOT NULL
);
INSERT INTO Prodotto (codice, nome, categoria, prezzo, quantita) VALUES
  ('P01', 'Mouse', 'computer', 15.00, 40),
  ('P02', 'Tastiera', 'computer', 30.00, 12),
  ('P03', 'Monitor', 'computer', 180.00, 5),
  ('P04', 'Cuffie', 'audio', 45.00, 0),
  ('P05', 'Microfono', 'audio', 60.00, 8),
  ('P06', 'Cassa', 'audio', 80.00, 3),
  ('P07', 'Lampada', 'casa', 25.00, 20),
  ('P08', 'Sedia', 'casa', 120.00, 0);
`;

const socio = `CREATE TABLE Socio (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  cognome VARCHAR(20) NOT NULL,
  citta VARCHAR(20) NOT NULL,
  nascita DATE NOT NULL,
  telefono VARCHAR(15)
);
INSERT INTO Socio (nome, cognome, citta, nascita, telefono) VALUES
  ('Anna', 'Rossi', 'Arezzo', '1998-03-12', '055 111'),
  ('Marta', 'Bianchi', 'Firenze', '2004-07-30', NULL),
  ('Luca', 'Neri', 'Arezzo', '1985-11-02', '055 222'),
  ('Paolo', 'Verdi', 'Siena', '1992-01-25', NULL),
  ('Sara', 'Galli', 'Firenze', '1998-09-08', '055 333'),
  ('Dario', 'Rossini', 'Montevarchi', '2006-12-19', '055 444'),
  ('Elena', 'Conti', 'Arezzo', '1979-05-14', NULL);
`;

const dipendente = `CREATE TABLE Dipendente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  reparto VARCHAR(20),
  stipendio INT NOT NULL,
  premio INT,
  assunto DATE NOT NULL
);
INSERT INTO Dipendente (nome, reparto, stipendio, premio, assunto) VALUES
  ('Irene', 'vendite', 1800, 200, '2015-09-01'),
  ('Marco', 'vendite', 1500, NULL, '2021-03-15'),
  ('Giulia', 'tecnico', 2200, 300, '2012-01-10'),
  ('Fabio', 'tecnico', 1900, NULL, '2018-06-18'),
  ('Chiara', 'acquisti', 1700, 100, '2019-11-04'),
  ('Omar', NULL, 1400, NULL, '2026-09-21'),
  ('Teresa', 'tecnico', 2600, 400, '2009-02-23');
`;

/** One table: a shop's products. Two are out of stock. */
export const prodotti = prodotto;

/** One table: a gym's members. Three have no phone number. */
export const soci = socio;

/** One table: a firm's employees. One has no department, three no bonus. */
export const dipendenti = dipendente;

/**
 * A shop: customers, products, orders and their lines. One customer has no
 * orders, and the lamp and the chair were never sold.
 */
export const negozio = `CREATE TABLE Cliente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL,
  citta VARCHAR(20) NOT NULL,
  email VARCHAR(40)
);
${prodotto}CREATE TABLE Ordine (
  id INT AUTO_INCREMENT PRIMARY KEY,
  data DATE NOT NULL,
  id_cliente INT NOT NULL,
  FOREIGN KEY (id_cliente) REFERENCES Cliente(id)
);
CREATE TABLE Riga (
  id_ordine INT,
  codice CHAR(3),
  pezzi INT NOT NULL,
  PRIMARY KEY (id_ordine, codice),
  FOREIGN KEY (id_ordine) REFERENCES Ordine(id),
  FOREIGN KEY (codice) REFERENCES Prodotto(codice)
);
INSERT INTO Cliente (nome, citta, email) VALUES
  ('Bar Centrale', 'Arezzo', 'bar@example.com'),
  ('Studio Lupi', 'Firenze', 'lupi@example.com'),
  ('Scuola Verdi', 'Arezzo', NULL),
  ('Hotel Sole', 'Siena', 'sole@example.com');
INSERT INTO Ordine (data, id_cliente) VALUES
  ('2027-01-15', 1),
  ('2027-02-03', 2),
  ('2027-02-20', 1),
  ('2027-03-11', 3),
  ('2027-05-06', 2);
INSERT INTO Riga (id_ordine, codice, pezzi) VALUES
  (1, 'P01', 4), (1, 'P02', 4),
  (2, 'P03', 2), (2, 'P01', 2),
  (3, 'P06', 1),
  (4, 'P01', 20), (4, 'P05', 1), (4, 'P03', 1),
  (5, 'P04', 3), (5, 'P06', 2);
`;

/**
 * A gym: members, instructors, courses and enrolments. Two members follow no
 * course, one course has no instructor and one has no members.
 */
export const palestra = `${socio}CREATE TABLE Istruttore (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL
);
CREATE TABLE Corso (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(20) NOT NULL,
  giorno VARCHAR(10) NOT NULL,
  posti INT NOT NULL,
  id_istruttore INT,
  FOREIGN KEY (id_istruttore) REFERENCES Istruttore(id)
);
CREATE TABLE Iscrizione (
  id_socio INT,
  id_corso INT,
  data DATE NOT NULL,
  PRIMARY KEY (id_socio, id_corso),
  FOREIGN KEY (id_socio) REFERENCES Socio(id),
  FOREIGN KEY (id_corso) REFERENCES Corso(id)
);
INSERT INTO Istruttore (nome) VALUES ('Nadia'), ('Bruno'), ('Carla');
INSERT INTO Corso (titolo, giorno, posti, id_istruttore) VALUES
  ('Yoga', 'lunedì', 12, 1),
  ('Pilates', 'martedì', 10, 1),
  ('Nuoto', 'lunedì', 20, 2),
  ('Boxe', 'venerdì', 8, NULL),
  ('Danza', 'giovedì', 15, 2);
INSERT INTO Iscrizione (id_socio, id_corso, data) VALUES
  (1, 1, '2027-01-08'), (1, 3, '2027-01-08'),
  (2, 1, '2027-02-14'),
  (3, 3, '2027-01-20'), (3, 4, '2027-03-02'), (3, 1, '2027-03-02'),
  (5, 2, '2027-02-27'), (5, 3, '2027-04-10'),
  (6, 3, '2027-05-03');
`;

/** A school: classes, students, subjects and marks. One student has no marks. */
export const scuola = `CREATE TABLE Classe (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(5) NOT NULL,
  aula INT
);
CREATE TABLE Studente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  cognome VARCHAR(20) NOT NULL,
  id_classe INT NOT NULL,
  FOREIGN KEY (id_classe) REFERENCES Classe(id)
);
CREATE TABLE Materia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL
);
CREATE TABLE Voto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_studente INT NOT NULL,
  id_materia INT NOT NULL,
  voto INT NOT NULL,
  data DATE NOT NULL,
  FOREIGN KEY (id_studente) REFERENCES Studente(id),
  FOREIGN KEY (id_materia) REFERENCES Materia(id)
);
INSERT INTO Classe (nome, aula) VALUES ('4A', 12), ('5A', 20), ('5B', NULL);
INSERT INTO Studente (nome, cognome, id_classe) VALUES
  ('Ada', 'Moretti', 2), ('Leo', 'Fabbri', 2), ('Nina', 'Serra', 3),
  ('Ivan', 'Costa', 3), ('Rita', 'Leone', 1), ('Aldo', 'Costa', 1);
INSERT INTO Materia (nome) VALUES
  ('Informatica'), ('Matematica'), ('Storia'), ('Inglese');
INSERT INTO Voto (id_studente, id_materia, voto, data) VALUES
  (1, 1, 9, '2027-02-10'), (1, 2, 7, '2027-02-18'), (1, 1, 8, '2027-04-07'),
  (2, 1, 5, '2027-02-10'), (2, 2, 6, '2027-03-01'),
  (3, 1, 7, '2027-02-11'), (3, 3, 8, '2027-03-15'),
  (4, 2, 4, '2027-02-18'), (4, 3, 6, '2027-03-15'), (4, 1, 6, '2027-04-08'),
  (5, 2, 8, '2027-04-20');
`;

/**
 * A firm: departments, employees with their boss, projects and who works on
 * them. The boss has no boss, one employee has no department, the marketing
 * department is empty and one project has nobody.
 */
export const azienda = `CREATE TABLE Reparto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  citta VARCHAR(20) NOT NULL
);
CREATE TABLE Impiegato (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  stipendio INT NOT NULL,
  id_reparto INT,
  id_capo INT,
  FOREIGN KEY (id_reparto) REFERENCES Reparto(id),
  FOREIGN KEY (id_capo) REFERENCES Impiegato(id)
);
CREATE TABLE Progetto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(20) NOT NULL,
  inizio DATE NOT NULL,
  fine DATE
);
CREATE TABLE Lavora (
  id_impiegato INT,
  id_progetto INT,
  ore INT NOT NULL,
  PRIMARY KEY (id_impiegato, id_progetto),
  FOREIGN KEY (id_impiegato) REFERENCES Impiegato(id),
  FOREIGN KEY (id_progetto) REFERENCES Progetto(id)
);
INSERT INTO Reparto (nome, citta) VALUES
  ('Sviluppo', 'Arezzo'), ('Vendite', 'Firenze'), ('Marketing', 'Firenze');
INSERT INTO Impiegato (nome, stipendio, id_reparto, id_capo) VALUES
  ('Vera', 3200, 1, NULL),
  ('Enzo', 2400, 1, 1),
  ('Pia', 2100, 1, 2),
  ('Ugo', 2600, 2, 1),
  ('Lia', 1900, 2, 4),
  ('Tito', 1900, NULL, 1);
INSERT INTO Progetto (nome, inizio, fine) VALUES
  ('Sito web', '2026-10-01', '2027-03-31'),
  ('App', '2027-01-15', NULL),
  ('Archivio', '2027-05-01', NULL);
INSERT INTO Lavora (id_impiegato, id_progetto, ore) VALUES
  (1, 1, 40), (2, 1, 120), (3, 1, 90),
  (2, 2, 60), (3, 2, 150), (4, 2, 30);
`;

/** Every database, so that the tests can check the tables in the lessons. */
export const databases = [
  libri,
  prodotti,
  soci,
  dipendenti,
  negozio,
  palestra,
  scuola,
  azienda,
];

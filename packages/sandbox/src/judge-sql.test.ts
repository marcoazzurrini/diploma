import { expect, test } from "bun:test";

import type { SqlCheck } from "@diploma/course-format";
import initSqlJs from "sql.js";

import { judgeSql } from "./judge-sql.ts";
import { openSql } from "./sql-engine.ts";

const engine = await initSqlJs();

const setup = `
CREATE TABLE Autore (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(30) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE Libro (
  isbn CHAR(4) PRIMARY KEY,
  titolo VARCHAR(40) NOT NULL,
  prezzo DECIMAL(6,2),
  uscita DATE,
  idAutore INT,
  FOREIGN KEY (idAutore) REFERENCES Autore(id) ON DELETE CASCADE
);
INSERT INTO Autore (nome) VALUES ('Svevo'), ("Verga"), ('Calvino');
INSERT INTO Libro VALUES
  ('A1', 'Una vita', 10, '2027-06-01', 1),
  ('A2', 'La coscienza di Zeno', 12.5, '2026-01-10', 1),
  ('B1', 'I Malavoglia', 9, '2025-03-03', 2);
`;

const query = (solution: string, ordered = false): SqlCheck => ({
  _tag: "Sql",
  ordered,
  probes: [],
  setup,
  solution,
});

const rowsOf = (sql: string) => {
  const session = openSql(engine, setup);
  const outcome = session.run(sql);
  session.close();

  return outcome._tag === "Done"
    ? outcome.tables.at(-1)?.rows
    : outcome.message;
};

const reasonOf = (check: SqlCheck, answer: string) => {
  const verdict = judgeSql(engine, check, answer);

  return verdict.correct ? "right" : verdict.reason;
};

test("another way to write the same query is right", () => {
  const check = query(
    "SELECT nome FROM Autore WHERE id NOT IN (SELECT idAutore FROM Libro)"
  );

  expect(
    reasonOf(
      check,
      "select a.nome from Autore a left join Libro l on a.id = l.idAutore where l.isbn is null;"
    )
  ).toBe("right");
});

test("the order of the columns does not matter, the order of the rows only when asked", () => {
  const solution = "SELECT titolo, prezzo FROM Libro ORDER BY prezzo";
  const backwards = "SELECT prezzo, titolo FROM Libro ORDER BY prezzo DESC";
  expect(reasonOf(query(solution), backwards)).toBe("right");
  expect(reasonOf(query(solution, true), backwards)).toContain("ORDER BY");
});

test("a wrong answer says what differs", () => {
  const check = query("SELECT titolo FROM Libro WHERE prezzo > 9");
  expect(reasonOf(check, "SELECT titolo FROM Libro")).toContain("2 righe");
  expect(reasonOf(check, "SELECT titolo FROM Libri")).toContain("Libri");
  expect(reasonOf(check, "SELECT titolo, isbn FROM Libro")).toContain("1 col");
  expect(reasonOf(check, "DELETE FROM Libro")).toContain("SELECT");

  expect(
    reasonOf(check, "SELECT titolo FROM Libro WHERE COUNT(*) > 1")
  ).toContain("HAVING");
});

test("a column outside GROUP BY that is right by luck is refused", () => {
  const check = query(
    "SELECT idAutore, MIN(titolo) FROM Libro GROUP BY idAutore"
  );

  expect(
    reasonOf(check, "SELECT idAutore, titolo FROM Libro GROUP BY idAutore")
  ).not.toBe("right");
});

test("MySQL features of the programme run as they do in MySQL", () => {
  expect(rowsOf("SELECT 5 / 2")).toEqual([[2.5]]);
  expect(rowsOf('SELECT nome FROM Autore WHERE nome = "svevo"')).toEqual([
    ["Svevo"],
  ]);
  expect(
    rowsOf("SELECT YEAR(uscita) FROM Libro WHERE MONTH(uscita) = 3")
  ).toEqual([[2025]]);
  expect(
    rowsOf(
      "SELECT isbn FROM Libro WHERE uscita >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)"
    )
  ).toEqual([["A1"]]);
  expect(
    rowsOf("SELECT TIMESTAMPDIFF(YEAR, '2000-06-17', CURRENT_DATE)")
  ).toEqual([[26]]);
});

test("ALL and ANY work, also inside HAVING and on an empty query", () => {
  expect(
    rowsOf(
      "SELECT idAutore FROM Libro GROUP BY idAutore HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM Libro GROUP BY idAutore)"
    )
  ).toEqual([[1]]);
  expect(
    rowsOf(
      "SELECT isbn FROM Libro WHERE prezzo > ANY (SELECT prezzo FROM Libro WHERE idAutore = 1)"
    )
  ).toEqual([["A2"]]);
  expect(
    rowsOf(
      "SELECT COUNT(*) FROM Libro WHERE prezzo > ALL (SELECT prezzo FROM Libro WHERE idAutore = 9)"
    )
  ).toEqual([[3]]);
  expect(
    rowsOf(
      "SELECT nome FROM Autore WHERE id = ANY (SELECT idAutore FROM Libro) ORDER BY nome"
    )
  ).toEqual([["Svevo"], ["Verga"]]);
});

const table: SqlCheck = {
  _tag: "Sql",
  ordered: false,
  probes: [
    { says: "nullo", sql: "INSERT INTO Socio (nome) VALUES (NULL)" },
    { says: "lungo", sql: "INSERT INTO Socio (nome) VALUES ('abcdefghijkl')" },
    {
      says: "livello",
      sql: "INSERT INTO Socio (nome, livello) VALUES ('Ugo', 'x')",
    },
    {
      says: "autore",
      sql: "INSERT INTO Socio (nome, idAutore) VALUES ('Ugo', 99)",
    },
    {
      says: "numero",
      sql: "INSERT INTO Socio (nome, idAutore) VALUES ('Ugo', 1); SELECT id, nome FROM Socio",
    },
    {
      says: "cascata",
      sql: "DELETE FROM Autore WHERE id = 1; SELECT COUNT(*) FROM Socio",
    },
  ],
  setup,
  solution: `CREATE TABLE Socio (
    id INT AUTO_INCREMENT,
    nome VARCHAR(10) NOT NULL,
    livello ENUM('base', 'oro') DEFAULT 'base',
    idAutore INT,
    PRIMARY KEY (id),
    FOREIGN KEY (idAutore) REFERENCES Autore(id) ON DELETE CASCADE
  )`,
};

test("a table is judged by what it accepts and refuses", () => {
  expect(reasonOf(table, table.solution)).toBe("right");

  const without = (from: string, to = "") =>
    reasonOf(table, table.solution.replace(from, to));

  expect(without("NOT NULL")).toBe("nullo");
  expect(without("VARCHAR(10)", "VARCHAR(50)")).toBe("lungo");
  expect(without("ON DELETE CASCADE", "ON DELETE SET NULL")).toBe("cascata");
  expect(without("AUTO_INCREMENT")).toBe("numero");
  expect(without("Autore(id)", "Autori(id)")).toContain("Autori");
});

test("triggers, views and transactions run", () => {
  expect(
    rowsOf(`
      ALTER TABLE Autore ADD COLUMN libri INT DEFAULT 0;
      DELIMITER //
      CREATE TRIGGER conta AFTER INSERT ON Libro FOR EACH ROW
      BEGIN
        UPDATE Autore SET libri = libri + 1 WHERE id = NEW.idAutore;
      END //
      DELIMITER ;
      INSERT INTO Libro VALUES ('C1', 'Il barone rampante', 11, '2024-01-01', 3);
      CREATE VIEW Cari AS SELECT titolo FROM Libro WHERE prezzo > 10;
      START TRANSACTION;
      DELETE FROM Libro;
      ROLLBACK;
      SELECT libri, (SELECT COUNT(*) FROM Cari) FROM Autore WHERE id = 3`)
  ).toEqual([[1, 2]]);
});

test("a trigger can refuse a row", () => {
  const trigger = `
    DELIMITER //
    CREATE TRIGGER controllo BEFORE INSERT ON Libro FOR EACH ROW
    BEGIN
      IF NEW.prezzo > 100 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Troppo caro';
      END IF;
    END //
    DELIMITER ;`;

  const add = (price: number) =>
    `${trigger}\nINSERT INTO Libro VALUES ('C1', 'Prova', ${price}, '2024-01-01', 3);`;

  const session = openSql(engine, setup);
  expect(session.run(add(50))._tag).toBe("Done");
  session.close();

  const refused = openSql(engine, setup);

  expect(refused.run(add(500))).toEqual({
    _tag: "Failed",
    message: "Troppo caro",
  });

  refused.close();
});

const insertDay = (day: string) => {
  const session = openSql(engine, "CREATE TABLE Esame (giorno DATE);");
  const { _tag } = session.run(`INSERT INTO Esame VALUES (${day});`);
  session.close();

  return _tag;
};

test("a DATE column takes only dates", () => {
  expect(insertDay("'2027-06-16'")).toBe("Done");
  expect(insertDay("NULL")).toBe("Done");
  expect(insertDay("'ieri'")).toBe("Failed");
});

test("the tables of a database list their keys", () => {
  const session = openSql(engine, setup);
  const [, libro] = session.tables();
  session.close();
  expect(libro?.rows).toHaveLength(3);
  expect(libro?.columns.filter((column) => column.key)).toHaveLength(1);
  expect(libro?.columns.at(-1)?.refersTo).toBe("Autore");
});

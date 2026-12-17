import { expect, test } from "bun:test";

import type { PhpCheck } from "@diploma/course-format";
import { PhpBase } from "php-wasm/PhpBase";
import initSqlJs from "sql.js";

import { judgePhp, visibleText } from "./judge-php.ts";
import { phpEngine } from "./php-engine.ts";

const engine = await initSqlJs();

const php = phpEngine(
  new PhpBase(import("php-wasm/php8.4-node.mjs"), { version: "8.4" })
);

const reasonOf = async (check: PhpCheck, page: string) => {
  const verdict = await judgePhp(engine, php, check, page);

  return verdict.correct ? "right" : verdict.reason;
};

const setup = `
CREATE TABLE Utente (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(40) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);
INSERT INTO Utente (email, password) VALUES ('anna@example.com', 'x'), ('ugo@example.com', 'y');
`;

const greeting: PhpCheck = {
  _tag: "Php",
  probes: [],
  requests: [
    { post: { nome: "Anna" }, shows: ["Ciao Anna"] },
    {
      hides: ["<b>"],
      post: { nome: "<b>Ugo</b>" },
      shows: ["Ciao <b>Ugo</b>"],
    },
  ],
  setup: "",
  solution: `<p>Ciao <?= htmlspecialchars($_POST['nome']) ?></p>`,
};

test("a page is judged by what a reader sees", async () => {
  expect(await reasonOf(greeting, greeting.solution)).toBe("right");
  expect(
    await reasonOf(
      greeting,
      `<?php echo "ciao  " . htmlspecialchars($_POST["nome"]);`
    )
  ).toBe("right");
  expect(await reasonOf(greeting, `<?php echo "Ciao";`)).toContain(
    "$_POST['nome'] = 'Anna'"
  );
  expect(
    await reasonOf(greeting, `<?php echo "Ciao " . $_POST["nome"];`)
  ).toContain("<b>");
});

test("errors name the line of the page", async () => {
  expect(await reasonOf(greeting, "<?php\necho 'a'\necho 'b';")).toContain(
    "riga 3"
  );
  expect(await reasonOf(greeting, "<?php\nsaluta();")).toContain("riga 2");
});

const list: PhpCheck = {
  _tag: "Php",
  probes: [],
  requests: [
    { get: { email: "anna@example.com" }, shows: ["Utente 1"] },
    {
      get: { email: "' OR '1'='1" },
      hides: ["Utente 1", "Utente 2"],
      shows: ["Nessun utente"],
    },
  ],
  setup,
  solution: `<?php
$conn = new mysqli("localhost", "root", "", "prova");
$stmt = $conn->prepare("SELECT id FROM Utente WHERE email = ?");
$stmt->bind_param("s", $_GET["email"]);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows === 0) { echo "Nessun utente"; }
while ($row = $result->fetch_assoc()) { echo "Utente " . $row["id"]; }`,
};

test("mysqli reads the database, and an injection is caught", async () => {
  expect(await reasonOf(list, list.solution)).toBe("right");
  expect(
    await reasonOf(
      list,
      `<?php $c = mysqli_connect("localhost", "root", "", "prova");
$r = mysqli_query($c, "SELECT id FROM Utente WHERE email = '" . $_GET["email"] . "'");
if (mysqli_num_rows($r) == 0) echo "Nessun utente";
while ($u = mysqli_fetch_assoc($r)) echo "Utente $u[id] ";`
    )
  ).toContain("OR");
});

const insert: PhpCheck = {
  _tag: "Php",
  probes: [{ says: "Manca la riga.", sql: "SELECT id, email FROM Utente" }],
  requests: [
    {
      post: { email: "eva@example.com" },
      redirect: "elenco.php",
      sessionAfter: { utente: "3" },
    },
  ],
  setup,
  solution: `<?php
session_start();
$conn = new mysqli("localhost", "root", "", "prova");
$stmt = $conn->prepare("INSERT INTO Utente (email, password) VALUES (?, ?)");
$hash = password_hash("a", PASSWORD_DEFAULT, ["cost" => 4]);
$stmt->bind_param("ss", $_POST["email"], $hash);
$stmt->execute();
$_SESSION["utente"] = $conn->insert_id;
header("Location: elenco.php");
exit;`,
};

test("redirects, sessions and the rows a page writes are checked", async () => {
  expect(await reasonOf(insert, insert.solution)).toBe("right");
  expect(
    await reasonOf(insert, insert.solution.replace("$stmt->execute();", ""))
  ).not.toBe("right");
  expect(
    await reasonOf(insert, insert.solution.replace(/header.*\n/u, "\n"))
  ).toContain("elenco.php");
});

test("a page reads the session of an earlier page and can end it", async () => {
  const home: PhpCheck = {
    _tag: "Php",
    probes: [],
    requests: [
      { session: { nome: "Anna" }, shows: ["Ciao Anna"] },
      { redirect: "login.php" },
    ],
    setup: "",
    solution: `<?php session_start();
if (!isset($_SESSION["nome"])) { header("Location: login.php"); exit(); }
echo "Ciao " . $_SESSION["nome"];`,
  };

  expect(await reasonOf(home, home.solution)).toBe("right");
  expect(await reasonOf(home, `<?php die("Ciao Anna");`)).toContain(
    "login.php"
  );
});

test("a logout must empty the session", async () => {
  const logout: PhpCheck = {
    _tag: "Php",
    probes: [],
    requests: [
      {
        redirect: "login.php",
        session: { nome: "Anna" },
        sessionWithout: ["nome"],
      },
    ],
    setup: "",
    solution: `<?php session_start(); session_destroy(); header("Location: login.php");`,
  };

  expect(await reasonOf(logout, logout.solution)).toBe("right");
  expect(
    await reasonOf(
      logout,
      `<?php session_start(); session_unset(); header("Location: login.php");`
    )
  ).toBe("right");
  expect(
    await reasonOf(
      logout,
      `<?php session_start(); header("Location: login.php");`
    )
  ).toContain("non deve più esistere");
});

test("visible text leaves out tags and reads entities", () => {
  expect(visibleText("<h1>A</h1>\n<p>&lt;b&gt; &amp; c</p>")).toBe("A <b> & c");
});

test("hashing a password many times stays within the time limit", async () => {
  const hashes: PhpCheck = {
    _tag: "Php",
    probes: [],
    requests: [{ shows: ["10 giuste"] }],
    setup: "",
    solution: `<?php
$giuste = 0;
for ($i = 0; $i < 10; $i++) {
  $hash = password_hash("girasole$i", PASSWORD_DEFAULT);
  if (password_verify("girasole$i", $hash)) { $giuste++; }
}
echo "$giuste giuste";`,
  };

  const start = performance.now();
  expect(await reasonOf(hashes, hashes.solution)).toBe("right");
  expect(performance.now() - start).toBeLessThan(1000);
});

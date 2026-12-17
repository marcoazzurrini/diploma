/**
 * PHP that runs before the learner's page. It fills in the request, keeps the
 * session in memory, and gives the page a `mysqli` that talks to the SQL
 * engine of the sandbox through `diplomaSql`.
 */
export const PRELUDE = String.raw`<?php
ob_start();

final class FineDellaPagina extends Error {
  public function __construct(public readonly mixed $uscita = null) { parent::__construct(); }
}

final class SessioneInMemoria implements SessionHandlerInterface {
  public static string $dati = '';
  public function open(string $path, string $name): bool { return true; }
  public function close(): bool { return true; }
  public function read(string $id): string|false { return self::$dati; }
  public function write(string $id, string $data): bool { self::$dati = $data; return true; }
  public function destroy(string $id): bool { self::$dati = ''; return true; }
  public function gc(int $max): int|false { return 0; }
}

define('MYSQLI_ASSOC', 1);
define('MYSQLI_NUM', 2);
define('MYSQLI_BOTH', 3);
define('MYSQLI_REPORT_OFF', 0);
define('MYSQLI_REPORT_ERROR', 1);
define('MYSQLI_REPORT_STRICT', 2);

class mysqli_sql_exception extends RuntimeException {}

class mysqli_result implements IteratorAggregate {
  public int $num_rows;
  public int $field_count;
  private int $at = 0;
  public function __construct(private array $columns, private array $rows) {
    $this->num_rows = count($rows);
    $this->field_count = count($columns);
  }
  public function fetch_row(): array|null|false { return $this->rows[$this->at++] ?? null; }
  public function fetch_assoc(): array|null|false {
    $row = $this->fetch_row();
    return $row === null ? null : array_combine($this->columns, $row);
  }
  public function fetch_array(int $mode = MYSQLI_BOTH): array|null|false {
    $row = $this->fetch_row();
    if ($row === null) { return null; }
    $named = array_combine($this->columns, $row);
    return match ($mode) { MYSQLI_ASSOC => $named, MYSQLI_NUM => $row, default => $row + $named };
  }
  public function fetch_object(): object|null|false {
    $row = $this->fetch_assoc();
    return $row === null ? null : (object) $row;
  }
  public function fetch_all(int $mode = MYSQLI_NUM): array {
    $all = [];
    while ($row = $this->fetch_array($mode)) { $all[] = $row; }
    return $all;
  }
  public function data_seek(int $offset): bool { $this->at = $offset; return true; }
  public function free(): void {}
  public function close(): void {}
  public function free_result(): void {}
  public function getIterator(): Iterator { while ($row = $this->fetch_assoc()) { yield $row; } }
}

class mysqli {
  public static int $report = 3;
  public ?string $connect_error = null;
  public int $connect_errno = 0;
  public string $error = '';
  public int $errno = 0;
  public int|string $insert_id = 0;
  public int|string $affected_rows = 0;
  public function __construct(?string $host = null, ?string $user = null, ?string $password = null, ?string $database = null, ?int $port = null) {}
  public function esegui(string $sql, bool $typed): mysqli_result|bool {
    $reply = json_decode((new Vrzno)->diplomaSql($sql), true);
    $this->error = $reply['error'] ?? '';
    $this->errno = $this->error === '' ? 0 : 1064;
    if ($this->error !== '') {
      if (self::$report & MYSQLI_REPORT_STRICT) { throw new mysqli_sql_exception($this->error, 1064); }
      return false;
    }
    $this->insert_id = $reply['lastId'];
    $this->affected_rows = $reply['changed'];
    if ($reply['columns'] === null) { return true; }
    $rows = $typed ? $reply['rows'] : array_map(
      fn($row) => array_map(fn($value) => $value === null ? null : (string) $value, $row),
      $reply['rows']
    );
    return new mysqli_result($reply['columns'], $rows);
  }
  public function query(string $sql, int $mode = 0): mysqli_result|bool { return $this->esegui($sql, false); }
  public function prepare(string $sql): mysqli_stmt|false { return new mysqli_stmt($this, $sql); }
  public function real_escape_string(string $value): string { return addcslashes($value, "\\'\"\n\r\0"); }
  public function escape_string(string $value): string { return $this->real_escape_string($value); }
  public function set_charset(string $charset): bool { return true; }
  public function select_db(string $database): bool { return true; }
  public function begin_transaction(): bool { return (bool) $this->esegui('START TRANSACTION', false); }
  public function commit(): bool { return (bool) $this->esegui('COMMIT', false); }
  public function rollback(): bool { return (bool) $this->esegui('ROLLBACK', false); }
  public function close(): bool { return true; }
}

class mysqli_stmt {
  public string $error = '';
  public int $errno = 0;
  public int|string $insert_id = 0;
  public int|string $affected_rows = 0;
  public int|string $num_rows = 0;
  private string $types = '';
  private array $bound = [];
  private array $out = [];
  private mysqli_result|bool $result = false;
  public function __construct(private mysqli $link, private string $sql) {}
  public function bind_param(string $types, mixed &...$values): bool {
    if (strlen($types) !== count($values)) {
      throw new ArgumentCountError('The number of elements in the type definition string must match the number of bind variables');
    }
    $this->types = $types;
    $this->bound = &$values;
    return true;
  }
  private function literal(mixed $value, string $type): string {
    if ($value === null) { return 'NULL'; }
    return match ($type) {
      'i' => (string) (int) $value,
      'd' => (string) (float) $value,
      default => "'" . str_replace(["\\", "'"], ["\\\\", "''"], (string) $value) . "'",
    };
  }
  public function execute(?array $params = null): bool {
    $values = $params ?? $this->bound;
    $pieces = preg_split("/('(?:[^'\\\\]|\\\\.|'')*'|\"(?:[^\"\\\\]|\\\\.)*\")/", $this->sql, -1, PREG_SPLIT_DELIM_CAPTURE);
    $at = 0;
    $sql = '';
    foreach ($pieces as $index => $piece) {
      $sql .= $index % 2 === 1 ? $piece : preg_replace_callback('/\?/', function () use (&$at, $values) {
        if (!array_key_exists($at, $values)) {
          throw new mysqli_sql_exception("No data supplied for parameters in prepared statement");
        }
        $text = $this->literal($values[$at], $this->types[$at] ?? 's');
        $at++;
        return $text;
      }, $piece);
    }
    try { $this->result = $this->link->esegui($sql, true); }
    finally { $this->error = $this->link->error; $this->errno = $this->link->errno; }
    $this->insert_id = $this->link->insert_id;
    $this->affected_rows = $this->link->affected_rows;
    $this->num_rows = $this->result instanceof mysqli_result ? $this->result->num_rows : 0;
    return $this->result !== false;
  }
  public function get_result(): mysqli_result|false { return $this->result instanceof mysqli_result ? $this->result : false; }
  public function store_result(): bool { return true; }
  public function bind_result(mixed &...$values): bool { $this->out = &$values; return true; }
  public function fetch(): ?bool {
    $row = $this->result instanceof mysqli_result ? $this->result->fetch_row() : null;
    if ($row === null) { return null; }
    foreach ($row as $index => $value) { $this->out[$index] = $value; }
    return true;
  }
  public function close(): bool { return true; }
}

function mysqli_report(int $flags): bool { mysqli::$report = $flags; return true; }
function mysqli_connect(?string $host = null, ?string $user = null, ?string $password = null, ?string $database = null): mysqli|false { return new mysqli($host, $user, $password, $database); }
function mysqli_connect_error(): ?string { return null; }
function mysqli_connect_errno(): int { return 0; }
function mysqli_query(mysqli $link, string $sql): mysqli_result|bool { return $link->query($sql); }
function mysqli_fetch_assoc(mysqli_result $result): array|null|false { return $result->fetch_assoc(); }
function mysqli_fetch_row(mysqli_result $result): array|null|false { return $result->fetch_row(); }
function mysqli_fetch_array(mysqli_result $result, int $mode = MYSQLI_BOTH): array|null|false { return $result->fetch_array($mode); }
function mysqli_fetch_all(mysqli_result $result, int $mode = MYSQLI_NUM): array { return $result->fetch_all($mode); }
function mysqli_num_rows(mysqli_result $result): int { return $result->num_rows; }
function mysqli_affected_rows(mysqli $link): int|string { return $link->affected_rows; }
function mysqli_insert_id(mysqli $link): int|string { return $link->insert_id; }
function mysqli_error(mysqli $link): string { return $link->error; }
function mysqli_real_escape_string(mysqli $link, string $value): string { return $link->real_escape_string($value); }
function mysqli_prepare(mysqli $link, string $sql): mysqli_stmt|false { return $link->prepare($sql); }
function mysqli_stmt_bind_param(mysqli_stmt $statement, string $types, mixed &...$values): bool { return $statement->bind_param($types, ...$values); }
function mysqli_stmt_execute(mysqli_stmt $statement): bool { return $statement->execute(); }
function mysqli_stmt_get_result(mysqli_stmt $statement): mysqli_result|false { return $statement->get_result(); }
function mysqli_stmt_close(mysqli_stmt $statement): bool { return $statement->close(); }
function mysqli_free_result(mysqli_result $result): void {}
function mysqli_set_charset(mysqli $link, string $charset): bool { return true; }
function mysqli_close(mysqli $link): bool { return true; }

(function () {
  $richiesta = json_decode(file_get_contents('/richiesta.json'), true);
  $_GET = $richiesta['get'];
  $_POST = $richiesta['post'];
  $_REQUEST = $_GET + $_POST;
  $_COOKIE = [];
  $_SERVER['REQUEST_METHOD'] = count($_POST) > 0 ? 'POST' : 'GET';
  $_SERVER['PHP_SELF'] = '/pagina.php';
  $_SERVER['SCRIPT_NAME'] = '/pagina.php';
  foreach ($richiesta['session'] as $chiave => $valore) {
    SessioneInMemoria::$dati .= $chiave . '|' . serialize($valore);
  }
  session_set_save_handler(new SessioneInMemoria(), false);
  session_id('sandbox');
})();

// Hashing a password is slow on purpose: a page that does it twice would run
// into the time limit. Here the lowest cost is enough.
function hash_veloce(string $password, string|int|null $algo = null, array $options = []): string {
  return password_hash($password, PASSWORD_BCRYPT, ['cost' => 4]);
}

// 'exit' would end the engine together with the page, so the page is written
// anew with a throw in its place.
$pagina = '';
foreach (token_get_all(file_get_contents('/pagina.php')) as $pezzo) {
  $pagina .= match (true) {
    !is_array($pezzo) => $pezzo,
    $pezzo[0] === T_EXIT => 'throw new FineDellaPagina',
    $pezzo[0] === T_STRING && strtolower($pezzo[1]) === 'password_hash' => 'hash_veloce',
    default => $pezzo[1],
  };
}
file_put_contents('/pagina.php', $pagina);

register_shutdown_function(function () {
  $sessione = session_status() === PHP_SESSION_NONE || isset($_SESSION) ? ($_SESSION ?? []) : [];
  if (SessioneInMemoria::$dati === '' && session_status() !== PHP_SESSION_ACTIVE) { $sessione = []; }
  (new Vrzno)->diplomaReport(json_encode(['headers' => headers_list(), 'session' => (object) $sessione]));
});
unset($pagina, $pezzo);
try {
  require '/pagina.php';
} catch (FineDellaPagina $fine) {
  if (is_string($fine->uscita)) { echo $fine->uscita; }
}
`;

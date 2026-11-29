<?php
declare(strict_types=1);
// Deploy on a PHP 8.1+ HTTPS server; SQLite directory must be outside web root.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
function reply(int $code, bool $ok): never {
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}
if (!in_array($origin, ['https://starklab.art', 'https://www.starklab.art'], true)) reply(403, false);
header('Access-Control-Allow-Origin: '.$origin);
header('Vary: Origin');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') reply(204, true);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405, false);
if (getenv('LEAD_ACTIVE') !== '1') reply(503, false);
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) reply(415, false);
$raw = file_get_contents('php://input', false, null, 0, 16001);
if ($raw === false || strlen($raw) > 16000) reply(413, false);
$data = json_decode($raw, true);
if (!is_array($data) || ($data['consent'] ?? null) !== true || ($data['consent_version'] ?? null) !== '2026-11-29.2' || !empty($data['website'])) reply(422, false);
function value(array $data, string $key, int $max, bool $required = false): string {
    $v = $data[$key] ?? '';
    if (!is_string($v)) reply(422, false);
    $v = trim($v);
    if (!mb_check_encoding($v, 'UTF-8') || mb_strlen($v) > $max || ($required && $v === '')) reply(422, false);
    return $v;
}
$name=value($data,'name',100,true);
$company=value($data,'company',150);
$service=value($data,'service',100,true);
$budget=value($data,'budget',100);
$details=value($data,'details',1800);
$method=value($data,'method',20,true);
$contact=value($data,'contact',160,true);
$services=['Сайт по подписке','Лендинг','Имиджевый сайт','Telegram-бот','Telegram Mini App','ИИ-агенты для бизнеса','ИИ-штаб','Интернет-магазин','Индивидуальная автоматизация','Решения для ресторанов','Дополнительные услуги','Другое / нужна консультация'];
if (!in_array($service,$services,true) || !in_array($method,['Telegram','WhatsApp','Телефон','Email'],true)) reply(422,false);
if ($method==='Email' && !filter_var($contact,FILTER_VALIDATE_EMAIL)) reply(422,false);
if (in_array($method,['WhatsApp','Телефон'],true) && !preg_match('/^\+?[0-9() .-]{7,25}$/D',$contact)) reply(422,false);
$utm=[];
foreach(['utm_source','utm_medium','utm_campaign'] as $key) {
    $v=value($data,$key,100);
    if ($v!=='' && preg_match('/^[a-zA-Z0-9_. -]{1,100}$/D',$v)) $utm[$key]=$v;
}
$path=getenv('LEAD_DB_PATH') ?: '';
$secret=getenv('LEAD_RATE_SECRET') ?: '';
$token=getenv('TELEGRAM_BOT_TOKEN') ?: '';
$chat=getenv('TELEGRAM_CHAT_ID') ?: '';
$dir=realpath(dirname($path));
$root=realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
if (!$path || !$dir || !$root || $dir===$root || str_starts_with($dir,$root.DIRECTORY_SEPARATOR) || strlen($secret)<32 || !$token || !preg_match('/^-?[0-9]+$/D',$chat)) reply(503,false);
try {
    umask(0077);
    $db=new PDO('sqlite:'.$path,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('PRAGMA busy_timeout=5000');
    $db->exec('CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, payload TEXT NOT NULL, notified INTEGER NOT NULL DEFAULT 0)');
    $db->exec('CREATE TABLE IF NOT EXISTS rate_limits (key_hash TEXT NOT NULL, ts INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS rate_hash_ts ON rate_limits(key_hash,ts)');
    $now=time();
    $key=hash_hmac('sha256',$_SERVER['REMOTE_ADDR'] ?? '',$secret);
    $db->exec('BEGIN IMMEDIATE');
    $q=$db->prepare('DELETE FROM rate_limits WHERE ts < ?');$q->execute([$now-900]);
    $q=$db->prepare('SELECT COUNT(*) FROM rate_limits WHERE key_hash=? AND ts>=?');$q->execute([$key,$now-900]);
    if ((int)$q->fetchColumn()>=5) {$db->exec('ROLLBACK');reply(429,false);}
    $id=bin2hex(random_bytes(8));
    $payload=json_encode(compact('name','company','service','budget','details','method','contact','utm')+['consent'=>true,'consent_version'=>'2026-11-29.2','source'=>'starklab.art'],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    $q=$db->prepare('INSERT INTO leads(id,created_at,payload) VALUES(?,?,?)');$q->execute([$id,$now,$payload]);
    $q=$db->prepare('INSERT INTO rate_limits(key_hash,ts) VALUES(?,?)');$q->execute([$key,$now]);
    $db->exec('COMMIT');
} catch(Throwable $e) {
    error_log('STARK LAB enquiry storage failed');
    reply(503,false);
}
// Default: notification with an opaque ID only; contact data remains in the database.
$message="НОВАЯ ЗАЯВКА · STARK LAB\nС сайта starklab.art\nID: ".$id."\nЗаявка сохранена.";
// Enable only once the data-transfer configuration and disclosures are approved.
if (getenv('LEAD_NOTIFY_FULL')==='1') {
    $message.="\n\nИмя: ".$name."\nКомпания: ".($company?:'—')."\nУслуга: ".$service."\nБюджет: ".($budget?:'—')."\nСвязь: ".$method."\nКонтакт: ".$contact."\n\nОписание:\n".($details?:'—');
}
try {
    $curl=curl_init('https://api.telegram.org/bot'.$token.'/sendMessage');
    curl_setopt_array($curl,[CURLOPT_POST=>true,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>10,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_POSTFIELDS=>json_encode(['chat_id'=>$chat,'text'=>$message,'link_preview_options'=>['is_disabled'=>true]],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR)]);
    $response=curl_exec($curl);$http=curl_getinfo($curl,CURLINFO_RESPONSE_CODE);curl_close($curl);
    $result=is_string($response)?json_decode($response,true):null;
    if ($http===200 && ($result['ok']??false)===true) {
        $q=$db->prepare('UPDATE leads SET notified=1 WHERE id=?');$q->execute([$id]);
    } else {error_log('STARK LAB enquiry notification failed: '.$id);}
} catch(Throwable $e) {error_log('STARK LAB enquiry notification failed: '.$id);}
// Receipt is successful when durably saved; failed notifications remain marked notified=0.
reply(200,true);

<?php
declare(strict_types=1);
require __DIR__.'/model.php';
function check(bool $ok, string $name): void { if (!$ok) throw new RuntimeException($name); echo "PASS: $name\n"; }
check(quote('WEB','1')['total']===0,'Free course');
check(quote('PHOTO','2')['total']===30000,'Integer RWF calculation');
check(quote('LANG','10')['total']===50000,'Upper boundary');
check(quote('LANG','0')===null,'Reject zero');
check(quote('LANG','11')===null,'Reject large quantity');
check(quote('UNKNOWN','1')===null,'Reject unknown course');
check(e('<script>')==='&lt;script&gt;','Escape HTML');

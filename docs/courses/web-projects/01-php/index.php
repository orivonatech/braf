<?php
declare(strict_types=1);
require __DIR__.'/model.php';
$submitted = isset($_GET['code']) || isset($_GET['quantity']);
$result = $submitted && is_string($_GET['code'] ?? null) && is_string($_GET['quantity'] ?? null)
    ? quote($_GET['code'], $_GET['quantity']) : null;
if ($submitted && $result === null) http_response_code(400);
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BRAF PHP lab</title></head><body>
<main><h1>Course fee calculator</h1><p>Fictional training data. No payments are accepted.</p>
<form method="get"><label for="code">Course</label><select name="code" id="code">
<?php foreach(courses() as $code=>$course): ?>
<option value="<?=e($code)?>"><?=e($course['title'])?></option>
<?php endforeach; ?></select>
<label for="quantity">Quantity</label><input id="quantity" name="quantity" type="number" min="1" max="10" required value="1">
<button>Calculate</button></form>
<?php if($result): ?><p><?=e($result['title'])?>: <?=e((string)$result['quantity'])?> × fee = <?=e((string)$result['total'])?> RWF</p>
<?php elseif($submitted): ?><p role="alert">Select a valid course and quantity from 1 to 10.</p><?php endif; ?>
</main></body></html>

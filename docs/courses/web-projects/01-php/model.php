<?php
declare(strict_types=1);
function courses(): array {
    return ['WEB'=>['title'=>'Web Development','fee'=>0],
            'PHOTO'=>['title'=>'Photography','fee'=>15000],
            'LANG'=>['title'=>'Languages','fee'=>5000]];
}
function quote(string $code, string $quantity): ?array {
    $catalog = courses();
    $n = filter_var($quantity, FILTER_VALIDATE_INT, ['options'=>['min_range'=>1,'max_range'=>10]]);
    if (!isset($catalog[$code]) || $n === false) return null;
    return ['title'=>$catalog[$code]['title'], 'quantity'=>$n, 'total'=>$catalog[$code]['fee']*$n];
}
function e(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

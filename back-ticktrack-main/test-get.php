<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

tenancy()->initialize('moema');

$schedules = App\Models\WorkSchedule::with('workScheduleDays')->get();
echo count($schedules) . " schedules found.\n";
foreach($schedules as $s) {
    echo $s->name . " with " . $s->workScheduleDays->count() . " days.\n";
}

<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

tenancy()->initialize('moema');

try {
    $validated = [
        'name' => 'Comercial',
        'expected_daily_hours' => 8,
        'days' => [
            [
                'weekday' => 'Monday',
                'start_time' => '08:00 AM',
                'end_time' => '18:00',
                'break_minutes' => 60,
            ]
        ]
    ];

    DB::beginTransaction();
    $workSchedule = App\Models\WorkSchedule::create([
        'name' => $validated['name'],
        'expected_daily_hours' => $validated['expected_daily_hours'],
    ]);

    foreach ($validated['days'] as $day) {
        $workSchedule->workScheduleDays()->create([
            'weekday' => $day['weekday'],
            'start_time' => $day['start_time'],
            'end_time' => $day['end_time'],
            'break_minutes' => $day['break_minutes'],
        ]);
    }
    DB::commit();
    echo "Success! ID: " . $workSchedule->id . "\n";
} catch (\Throwable $e) {
    DB::rollBack();
    echo "Error: " . $e->getMessage() . "\n" . $e->getTraceAsString();
}

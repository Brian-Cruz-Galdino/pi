tenancy()->initialize('moema');
$users = App\Models\User::all();
foreach ($users as $user) {
    echo "ID: " . $user->id . ", Name: " . $user->name . ", Email: " . $user->email . "\n";
}

use App\Models\Tenant;
try {
    if (!Tenant::find('moema')) {
        $t = Tenant::create(['id' => 'moema']);
        $t->domains()->create(['domain' => 'moema.localhost']);
        echo "Tenant created";
    } else {
        echo "Tenant already exists";
    }
} catch (\Exception $e) {
    echo $e->getMessage();
}
exit;

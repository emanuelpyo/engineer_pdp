<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;

class ResetController extends Controller
{
    public function reset()
    {
        DB::transaction(function () {
            DB::table('breakdown_logs')->delete();
            DB::table('machines')->delete();
            DB::table('preventive_maintenances')->delete();
            Artisan::call('db:seed', ['--class' => 'DefaultDataSeeder']);
        });

        return response()->json(['message' => __('messages.reset_complete')]);
    }
}

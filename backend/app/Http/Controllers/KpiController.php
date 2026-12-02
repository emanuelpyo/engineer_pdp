<?php

namespace App\Http\Controllers;

use App\Services\KpiService;
use Illuminate\Http\Request;

class KpiController extends Controller
{
    public function __construct(private KpiService $service)
    {
    }

    public function index(Request $request)
    {
        return response()->json($this->service->calculate($request->query()));
    }
}

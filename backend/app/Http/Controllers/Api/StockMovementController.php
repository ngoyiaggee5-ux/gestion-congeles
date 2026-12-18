<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use App\Support\ActivityLogger;
use App\Support\DataSync;
use App\Support\ProductCost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockMovementController extends Controller
{
    public function index()
    {
        return StockMovement::with('product')->latest()->get();
    }

    public function available()
    {
        return Product::with('category')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'product_id' => 'required|exists:products,id',
            'type' => 'required|in:entrée,sortie',
            'quantity' => 'required|integer|min:1',
            'unit_cost' => 'nullable|integer|min:0',
            'reference' => 'nullable|string|max:100',
            'note' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($data) {
            $product = Product::lockForUpdate()->findOrFail($data['product_id']);

            if ($data['type'] === 'sortie' && $product->stock < $data['quantity']) {
                abort(422, 'Stock insuffisant');
            }

            if ($data['type'] === 'entrée') {
                $unitCost = (int) ($data['unit_cost'] ?? 0);
                if ($unitCost > 0) {
                    ProductCost::applyInbound(
                        $product,
                        (float) $data['quantity'],
                        $unitCost
                    );
                    $product->refresh();
                }
                $product->increment('stock', $data['quantity']);
            } else {
                $product->decrement('stock', $data['quantity']);
            }

            $movement = StockMovement::create([
                ...$data,
                'unit_cost' => $data['unit_cost'] ?? 0,
            ]);

            DataSync::bump();

            return response()->json($movement->load('product'), 201);
        });
    }

    /** Supprime une ligne du journal (le stock des produits n'est pas modifié). */
    public function destroy(Request $request, int $movement)
    {
        $record = StockMovement::find($movement);

        if (! $record) {
            return response()->json(['message' => 'Mouvement déjà supprimé ou introuvable.'], 404);
        }

        try {
            ActivityLogger::log(
                $request,
                'stock.movement.deleted',
                'stock_movement',
                $record->id,
                "Mouvement de stock #{$record->id} supprimé de l'historique"
            );
        } catch (\Throwable) {
            // Ne pas bloquer la suppression si le journal d'activité est indisponible.
        }

        $record->delete();
        DataSync::bump();

        return response()->json(['message' => 'Mouvement supprimé de l\'historique.']);
    }

    /** Vide tout le journal (le stock des produits n'est pas modifié). */
    public function destroyAll(Request $request)
    {
        return DB::transaction(function () use ($request) {
            $count = StockMovement::count();

            if ($count === 0) {
                return response()->json(['message' => 'Aucun mouvement à supprimer.', 'deleted' => 0]);
            }

            try {
                ActivityLogger::log(
                    $request,
                    'stock.purged',
                    'stock_movement',
                    null,
                    "Historique stock vidé — {$count} mouvement(s) supprimé(s)",
                    ['deleted' => $count]
                );
            } catch (\Throwable) {
                // Ne pas bloquer la suppression si le journal d'activité est indisponible.
            }

            StockMovement::query()->delete();
            DataSync::bump();

            return response()->json([
                'message' => "{$count} mouvement(s) supprimé(s).",
                'deleted' => $count,
            ]);
        });
    }
}

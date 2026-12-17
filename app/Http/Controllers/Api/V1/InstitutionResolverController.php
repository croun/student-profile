<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\InstitutionResource;
use App\Models\Institution;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InstitutionResolverController extends Controller
{
    public function resolve(Request $request): JsonResponse
    {
        $email = (string) $request->query('email', $request->input('email', ''));
        $domainInput = (string) $request->query('domain', $request->input('domain', ''));

        $domain = $email !== ''
            ? Institution::extractDomainFromEmail($email)
            : (trim($domainInput) !== '' ? strtolower(trim($domainInput)) : null);

        if ($domain === null) {
            return response()->json([
                'matched' => false,
                'domain' => null,
                'institution' => null,
                'message' => 'Enter an institutional email address to load school branding and privacy settings.',
            ]);
        }

        $institution = Institution::query()
            ->where('email_domain', $domain)
            ->where('is_active', true)
            ->first();

        if ($institution === null) {
            return response()->json([
                'matched' => false,
                'domain' => $domain,
                'institution' => null,
                'message' => "No active institution is registered for @{$domain}.",
            ]);
        }

        return response()->json([
            'matched' => true,
            'domain' => $domain,
            'institution' => new InstitutionResource($institution),
        ]);
    }

    public function publicIndex(): JsonResponse
    {
        $institutions = Institution::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => InstitutionResource::collection($institutions),
        ]);
    }
}

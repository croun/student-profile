<?php

namespace App\Http\Resources;

use App\Enums\RequirementStatus;
use App\Models\Institution;
use App\Models\StudentProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin StudentProfile
 */
class StudentProfileResource extends JsonResource
{
    public function __construct(
        mixed $resource,
        private readonly bool $respectVisibility = false,
    ) {
        parent::__construct($resource);
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $visible = $this->respectVisibility
            ? ($this->institution?->resolvedVisibleFields() ?? Institution::DEFAULT_VISIBLE_FIELDS)
            : array_fill_keys(array_keys(Institution::DEFAULT_VISIBLE_FIELDS), true);

        $requirements = $this->requirementsList();
        $submittedCount = count(array_filter(
            $requirements,
            fn (array $item): bool => $item['status'] === RequirementStatus::Submitted->value,
        ));

        $data = [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'institution_id' => $this->institution_id,
            'student_number' => $this->student_number,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->fullName(
                includeMiddleName: $visible['middle_name'],
                includeSuffix: $visible['suffix'],
            ),
            'is_transferee' => $this->is_transferee,
            'visible_fields' => $visible,
        ];

        if ($visible['middle_name']) {
            $data['middle_name'] = $this->middle_name;
        }

        if ($visible['suffix']) {
            $data['suffix'] = $this->suffix;
        }

        if ($visible['current_address']) {
            $data['current_address'] = $this->current_address;
        }

        if ($visible['permanent_address']) {
            $data['permanent_address'] = $this->permanent_address;
        }

        if ($visible['guardian']) {
            $data['guardian_full_name'] = $this->guardian_full_name;
            $data['guardian_relation'] = $this->guardian_relation;
        }

        if ($visible['course']) {
            $data['course'] = $this->course;
        }

        if ($visible['birthdate']) {
            $data['birthdate'] = $this->birthdate?->format('Y-m-d');
        }

        if ($visible['contact_info']) {
            $data['contact_email'] = $this->contact_email;
            $data['contact_phone'] = $this->contact_phone;
        }

        if ($visible['requirements']) {
            $data['requirements'] = $requirements;
            $data['requirements_map'] = [
                'req_good_moral' => ($this->req_good_moral ?? RequirementStatus::NotSubmitted)->value,
                'req_report_card' => ($this->req_report_card ?? RequirementStatus::NotSubmitted)->value,
                'req_form_137' => ($this->req_form_137 ?? RequirementStatus::NotSubmitted)->value,
                'req_birth_cert' => ($this->req_birth_cert ?? RequirementStatus::NotSubmitted)->value,
                'req_admission_slip' => ($this->req_admission_slip ?? RequirementStatus::NotSubmitted)->value,
                'req_tor' => ($this->req_tor ?? RequirementStatus::NotSubmitted)->value,
            ];
            $data['requirements_summary'] = [
                'submitted' => $submittedCount,
                'total' => count($requirements),
            ];
        }

        return $data;
    }
}

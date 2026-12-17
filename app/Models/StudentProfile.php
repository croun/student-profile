<?php

namespace App\Models;

use App\Enums\RequirementStatus;
use Database\Factories\StudentProfileFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentProfile extends Model
{
    /** @use HasFactory<StudentProfileFactory> */
    use HasFactory;

    /** @var list<string> */
    protected $fillable = [
        'user_id',
        'institution_id',
        'student_number',
        'first_name',
        'middle_name',
        'last_name',
        'suffix',
        'current_address',
        'permanent_address',
        'guardian_full_name',
        'guardian_relation',
        'is_transferee',
        'req_good_moral',
        'req_report_card',
        'req_form_137',
        'req_birth_cert',
        'req_admission_slip',
        'req_tor',
        'course',
        'birthdate',
        'contact_email',
        'contact_phone',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_transferee' => 'boolean',
            'birthdate' => 'date',
            'req_good_moral' => RequirementStatus::class,
            'req_report_card' => RequirementStatus::class,
            'req_form_137' => RequirementStatus::class,
            'req_birth_cert' => RequirementStatus::class,
            'req_admission_slip' => RequirementStatus::class,
            'req_tor' => RequirementStatus::class,
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Institution, $this>
     */
    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function fullName(bool $includeMiddleName = true, bool $includeSuffix = true): string
    {
        $parts = [$this->first_name];

        if ($includeMiddleName && filled($this->middle_name)) {
            $parts[] = $this->middle_name;
        }

        $parts[] = $this->last_name;

        if ($includeSuffix && filled($this->suffix)) {
            $parts[] = $this->suffix;
        }

        return implode(' ', $parts);
    }

    /**
     * Return structured requirements list including TOR when the student is a transferee.
     *
     * @return list<array{key: string, label: string, status: string, transferee_only: bool}>
     */
    public function requirementsList(): array
    {
        $items = [
            [
                'key' => 'good_moral',
                'label' => 'Good Moral Certificate',
                'status' => ($this->req_good_moral ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => false,
            ],
            [
                'key' => 'report_card',
                'label' => 'Report Card',
                'status' => ($this->req_report_card ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => false,
            ],
            [
                'key' => 'form_137',
                'label' => 'Form 137',
                'status' => ($this->req_form_137 ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => false,
            ],
            [
                'key' => 'birth_cert',
                'label' => 'Birth Certificate',
                'status' => ($this->req_birth_cert ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => false,
            ],
            [
                'key' => 'admission_slip',
                'label' => 'Admission Slip',
                'status' => ($this->req_admission_slip ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => false,
            ],
        ];

        if ($this->is_transferee) {
            $items[] = [
                'key' => 'tor',
                'label' => 'Transcript of Records (TOR)',
                'status' => ($this->req_tor ?? RequirementStatus::NotSubmitted)->value,
                'transferee_only' => true,
            ];
        }

        return $items;
    }
}

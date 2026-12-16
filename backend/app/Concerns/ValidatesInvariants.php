<?php

namespace App\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

trait ValidatesInvariants
{
    /**
     * Define invariant rules for model attributes.
     *
     * @return array<string, array<string, mixed>>
     */
    abstract protected function invariantRules(): array;

    /**
     * Boot the trait and register saving event.
     */
    protected static function bootValidatesInvariants(): void
    {
        static::saving(function (Model $model): void {
            if ($model instanceof self) {
                $model->validateInvariants();
            }
        });
    }

    /**
     * Validate invariant rules and throw ValidationException on failure.
     *
     * @throws ValidationException
     */
    protected function validateInvariants(): void
    {
        $rules = $this->invariantRules();

        if (empty($rules)) {
            return;
        }

        $data = $this->attributes;

        $validator = Validator::make($data, $rules);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
    }
}

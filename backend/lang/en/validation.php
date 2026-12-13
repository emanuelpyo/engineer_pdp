<?php

return [
    'required' => 'The :attribute field is required.',
    'string' => 'The :attribute field must be text.',
    'email' => 'The :attribute field must be a valid email address.',
    'min' => [
        'string' => 'The :attribute field must be at least :min characters.',
        'numeric' => 'The :attribute value must be at least :min.',
        'array' => 'The :attribute field must have at least :min items.',
    ],
    'max' => [
        'string' => 'The :attribute field may not be greater than :max characters.',
        'numeric' => 'The :attribute value may not be greater than :max.',
        'array' => 'The :attribute field may not have more than :max items.',
    ],
    'in' => 'The selected :attribute is invalid.',
    'exists' => 'The selected :attribute is invalid.',
    'date' => 'The :attribute field must be a valid date.',
    'before_or_equal' => 'The :attribute field must be a date before or equal to :date.',
    'attributes' => [],
];

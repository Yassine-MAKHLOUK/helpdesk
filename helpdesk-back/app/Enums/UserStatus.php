<?php

namespace App\Enums;

enum UserStatus
{
    case Accepted = 'accepted';
    case Rejected = 'rejected';
    case Pending = 'pending';
}
